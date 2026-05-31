const { readBody, sendJson } = require("./utils/http");
const { proxyApi } = require("./services/apiProxy");

function createRouter({ auth, cmsStore, config }) {
  return async function route(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const json = (status, data, headers = {}) => sendJson(res, status, data, {
      origin: req.headers.origin || "*",
      ...headers
    });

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
      json(200, { authenticated: auth.isAuthenticated(req) });
      return;
    }

    if (url.pathname === "/api/cms/login") {
      if (req.method !== "POST") {
        json(405, { ok: false, error: "Method not allowed" });
        return;
      }

      try {
        const credentials = JSON.parse(await readBody(req, 50_000) || "{}");
        if (!auth.validateCredentials(credentials)) {
          json(401, { ok: false, error: "Invalid username or password" });
          return;
        }

        const token = auth.createSession();
        json(200, { ok: true }, {
          "Set-Cookie": `nexus_admin=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`
        });
      } catch (error) {
        json(400, { ok: false, error: error.message });
      }
      return;
    }

    if (url.pathname === "/api/cms/logout") {
      auth.destroySession(req);
      json(200, { ok: true }, {
        "Set-Cookie": "nexus_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"
      });
      return;
    }

    if (url.pathname === "/api/cms") {
      if (req.method === "GET") {
        json(200, cmsStore.read());
        return;
      }

      if (req.method === "POST") {
        if (!auth.isAuthenticated(req)) {
          json(401, { ok: false, error: "Admin login required" });
          return;
        }

        try {
          const data = JSON.parse(await readBody(req) || "{}");
          json(200, { ok: true, data: cmsStore.write(data) });
        } catch (error) {
          json(400, { ok: false, error: error.message });
        }
        return;
      }

      json(405, { ok: false, error: "Method not allowed" });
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

    if (url.pathname === "/") {
      json(200, {
        ok: true,
        service: "Nexus backend API",
        message: "Open the frontend dev server for the website. This server only handles API routes.",
        routes: ["/api/cms", "/api/cms/session", "/api/*", "/media/*"]
      });
      return;
    }

    json(404, { ok: false, error: "Backend API route not found" });
  };
}

module.exports = { createRouter };
