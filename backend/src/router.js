const { readBody, sendJson } = require("./utils/http");
const { proxyApi } = require("./services/apiProxy");
const { trySendStatic } = require("./services/staticFiles");

function createRouter({ auth, cmsStore, config }) {
  return async function route(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
        "Access-Control-Allow-Origin": req.headers.origin || "*"
      });
      res.end();
      return;
    }

    if (url.pathname === "/api/cms/session") {
      sendJson(res, 200, { authenticated: auth.isAuthenticated(req) });
      return;
    }

    if (url.pathname === "/api/cms/login") {
      if (req.method !== "POST") {
        sendJson(res, 405, { ok: false, error: "Method not allowed" });
        return;
      }

      try {
        const credentials = JSON.parse(await readBody(req, 50_000) || "{}");
        if (!auth.validateCredentials(credentials)) {
          sendJson(res, 401, { ok: false, error: "Invalid username or password" });
          return;
        }

        const token = auth.createSession();
        sendJson(res, 200, { ok: true }, {
          "Set-Cookie": `nexus_admin=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`
        });
      } catch (error) {
        sendJson(res, 400, { ok: false, error: error.message });
      }
      return;
    }

    if (url.pathname === "/api/cms/logout") {
      auth.destroySession(req);
      sendJson(res, 200, { ok: true }, {
        "Set-Cookie": "nexus_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"
      });
      return;
    }

    if (url.pathname === "/api/cms") {
      if (req.method === "GET") {
        sendJson(res, 200, cmsStore.read());
        return;
      }

      if (req.method === "POST") {
        if (!auth.isAuthenticated(req)) {
          sendJson(res, 401, { ok: false, error: "Admin login required" });
          return;
        }

        try {
          const data = JSON.parse(await readBody(req) || "{}");
          sendJson(res, 200, { ok: true, data: cmsStore.write(data) });
        } catch (error) {
          sendJson(res, 400, { ok: false, error: error.message });
        }
        return;
      }

      sendJson(res, 405, { ok: false, error: "Method not allowed" });
      return;
    }

    if (url.pathname === "/cms" || url.pathname.startsWith("/cms/")) {
      req.url = req.url.replace(/^\/cms/, "/api/cms");
      await route(req, res);
      return;
    }

    if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/media/")) {
      await proxyApi(req, res, { apiOrigin: config.apiOrigin, pathname: url.pathname });
      return;
    }

    if (!trySendStatic(req, res, {
      distRoot: config.frontendDist,
      legacyRoot: config.legacyPublicRoot
    })) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
    }
  };
}

module.exports = { createRouter };
