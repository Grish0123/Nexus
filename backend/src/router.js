const fs = require("fs");
const { parseJsonBody, readBody, securityHeaders, sendJson } = require("./utils/http");
const { proxyApi } = require("./services/apiProxy");
const { validateCms } = require("./services/cmsValidation");

function cookieHeader(token, config, maxAge) {
  return `nexus_admin=${encodeURIComponent(token || "")}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${config.isProduction ? "; Secure" : ""}`;
}

function createRouter({ auth, cmsStore, config, auditLogger, loginLimiter, uploadService }) {
  return async function route(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const origin = req.headers.origin;
    const json = (status, data, headers = {}) => sendJson(res, status, data, { origin, allowedOrigins: config.allowedOrigins, headers });
    const unauthorized = () => { auditLogger.log("authorization_failure", req); json(401, { ok: false, error: "Authentication required" }); };

    // Preserve the legacy CMS aliases while enforcing the same protected handlers.
    if (url.pathname === "/cms" || url.pathname.startsWith("/cms/")) {
      req.url = req.url.replace(/^\/cms/, "/api/cms");
      return route(req, res);
    }

    if (req.method === "OPTIONS") {
      if (!origin || !config.allowedOrigins.includes(origin)) { res.writeHead(403); res.end(); return; }
      res.writeHead(204, { ...securityHeaders(origin, config.allowedOrigins), "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "600" });
      res.end(); return;
    }
    if (url.pathname === "/api/cms/session") {
      if (req.method !== "GET") return json(405, { ok: false, error: "Method not allowed" }, { Allow: "GET" });
      return json(200, { authenticated: auth.isAuthenticated(req) });
    }
    if (url.pathname === "/api/cms/login") {
      if (req.method !== "POST") return json(405, { ok: false, error: "Method not allowed" }, { Allow: "POST" });
      const allowance = loginLimiter.check(req);
      if (!allowance.allowed) { auditLogger.log("login_rate_limited", req); return json(429, { ok: false, error: "Too many login attempts. Try again later." }, { "Retry-After": String(allowance.retryAfterSeconds) }); }
      try {
        if (!String(req.headers["content-type"] || "").startsWith("application/json")) throw new Error("Invalid request");
        if (!auth.validateCredentials(parseJsonBody(await readBody(req, 50_000)))) {
          loginLimiter.recordFailure(req); auditLogger.log("login_failure", req); return json(401, { ok: false, error: "Invalid credentials" });
        }
        loginLimiter.reset(req);
        const token = auth.createSession(); auditLogger.log("login_success", req);
        return json(200, { ok: true }, { "Set-Cookie": cookieHeader(token, config, Math.floor(config.sessionTtlMs / 1000)) });
      } catch (error) { auditLogger.log("login_invalid_request", req); return json(error.statusCode || 400, { ok: false, error: "Invalid login request" }); }
    }
    if (url.pathname === "/api/cms/logout") {
      if (req.method !== "POST") return json(405, { ok: false, error: "Method not allowed" }, { Allow: "POST" });
      auth.destroySession(req); auditLogger.log("logout", req);
      return json(200, { ok: true }, { "Set-Cookie": cookieHeader("", config, 0) });
    }
    if (url.pathname === "/api/cms") {
      if (req.method === "GET") return json(200, cmsStore.read());
      if (req.method !== "POST") return json(405, { ok: false, error: "Method not allowed" }, { Allow: "GET, POST" });
      if (!auth.isAuthenticated(req)) return unauthorized();
      try {
        if (!String(req.headers["content-type"] || "").startsWith("application/json")) throw new Error("Invalid content type");
        const data = validateCms(parseJsonBody(await readBody(req, config.maxJsonBodyBytes)), { allowedMediaOrigins: config.allowedMediaOrigins });
        const result = cmsStore.write(data); auditLogger.log("cms_modified", req, { fields: Object.keys(data).sort() });
        return json(200, { ok: true, data: result });
      } catch (error) { auditLogger.log("cms_validation_failure", req); return json(error.statusCode || 400, { ok: false, error: "Invalid CMS data" }); }
    }
    if (url.pathname === "/api/cms/upload") {
      if (req.method !== "POST") return json(405, { ok: false, error: "Method not allowed" }, { Allow: "POST" });
      if (!auth.isAuthenticated(req)) return unauthorized();
      try {
        const upload = uploadService.save(await readBody(req, config.maxUploadBytes), req.headers["content-type"]);
        auditLogger.log("cms_upload", req, { filename: upload.filename }); return json(201, { ok: true, url: upload.url });
      } catch (error) { auditLogger.log("cms_upload_failure", req); return json(error.statusCode || 400, { ok: false, error: "Invalid image upload" }); }
    }
    const uploadMatch = /^\/media\/uploads\/([0-9a-f-]{36}\.(?:jpg|png|gif|webp))$/.exec(url.pathname);
    if (uploadMatch) {
      if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405, { Allow: "GET, HEAD" }); res.end(); return; }
      const upload = uploadService.get(uploadMatch[1]); if (!upload) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { "Content-Type": upload.mime, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" });
      if (req.method === "GET") fs.createReadStream(upload.filePath).pipe(res); else res.end(); return;
    }
    if (url.pathname.startsWith("/api/")) { await proxyApi(req, res, { apiOrigin: config.apiOrigin, pathname: url.pathname, origin, allowedOrigins: config.allowedOrigins }); return; }
    return json(404, { ok: false, error: "Backend API route not found" });
  };
}
module.exports = { createRouter };
