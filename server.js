const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const root = __dirname;
const port = Number(process.env.PORT) || 5173;
const apiOrigin = "https://api.nexus.edu.np";
const cmsFile = path.join(root, "cms-data.json");
const adminUser = process.env.ADMIN_USER || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "nexus-admin";
const sessions = new Set();

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

function openInChrome(url) {
  const chromeTargets = process.platform === "win32"
    ? [
        "chrome",
        "google-chrome",
        "Google Chrome"
      ]
    : process.platform === "darwin"
      ? ["Google Chrome"]
      : ["google-chrome", "google-chrome-stable", "chromium-browser", "chromium"];

  for (const target of chromeTargets) {
    const opener = process.platform === "win32"
      ? spawn("cmd", ["/c", "start", "", target, url], {
          detached: true,
          stdio: "ignore"
        })
      : process.platform === "darwin"
        ? spawn("open", ["-a", target, url], {
            detached: true,
            stdio: "ignore"
          })
        : spawn(target, [url], {
            detached: true,
            stdio: "ignore"
          });

    opener.on("error", () => {});
    opener.unref();
    return;
  }
}

function readCms() {
  try {
    return JSON.parse(fs.readFileSync(cmsFile, "utf8"));
  } catch {
    return {};
  }
}

function readBody(req, limit = 5_000_000) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > limit) {
        reject(new Error("Request body is too large"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function parseCookies(header = "") {
  return Object.fromEntries(
    header.split(";")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        const index = item.indexOf("=");
        return index === -1
          ? [decodeURIComponent(item), ""]
          : [decodeURIComponent(item.slice(0, index)), decodeURIComponent(item.slice(index + 1))];
      })
  );
}

function createSession() {
  const token = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  sessions.add(token);
  return token;
}

function isAdmin(req) {
  const token = parseCookies(req.headers.cookie || "").nexus_admin;
  return Boolean(token && sessions.has(token));
}

function writeJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-cache"
  });
  res.end(JSON.stringify(data, null, 2));
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": types[ext] || "application/octet-stream",
    "Cache-Control": "no-cache"
  });
  fs.createReadStream(filePath).pipe(res);
}

async function proxyApi(req, res, pathname) {
  const targetPath = pathname.startsWith("/api/")
    ? pathname.replace(/^\/api/, "")
    : pathname;
  const target = `${apiOrigin}${targetPath}${new URL(req.url, `http://${req.headers.host}`).search}`;

  try {
    const response = await fetch(target, {
      method: req.method,
      headers: {
        accept: req.headers.accept || "*/*",
        "user-agent": "Nexus school website local server"
      }
    });

    const headers = Object.fromEntries(response.headers.entries());
    delete headers["content-encoding"];
    delete headers["content-length"];
    delete headers["transfer-encoding"];
    headers["access-control-allow-origin"] = "*";
    res.writeHead(response.status, headers);

    const buffer = Buffer.from(await response.arrayBuffer());
    res.end(buffer);
  } catch (error) {
    res.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`API proxy error: ${error.message}`);
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/cms/session") {
    writeJson(res, 200, { authenticated: isAdmin(req) });
    return;
  }

  if (url.pathname === "/cms/login") {
    if (req.method !== "POST") {
      writeJson(res, 405, { ok: false, error: "Method not allowed" });
      return;
    }

    readBody(req, 50_000).then((body) => {
      const credentials = JSON.parse(body || "{}");
      if (credentials.username === adminUser && credentials.password === adminPassword) {
        const token = createSession();
        res.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
          "Set-Cookie": `nexus_admin=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`,
          "Cache-Control": "no-cache"
        });
        res.end(JSON.stringify({ ok: true }));
        return;
      }
      writeJson(res, 401, { ok: false, error: "Invalid username or password" });
    }).catch((error) => writeJson(res, 400, { ok: false, error: error.message }));
    return;
  }

  if (url.pathname === "/cms/logout") {
    const token = parseCookies(req.headers.cookie || "").nexus_admin;
    if (token) sessions.delete(token);
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Set-Cookie": "nexus_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
      "Cache-Control": "no-cache"
    });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (url.pathname === "/cms") {
    if (req.method === "GET") {
      writeJson(res, 200, readCms());
      return;
    }

    if (req.method === "POST") {
      if (!isAdmin(req)) {
        writeJson(res, 401, { ok: false, error: "Admin login required" });
        return;
      }

      readBody(req).then((body) => {
        try {
          const data = JSON.parse(body || "{}");
          fs.writeFileSync(cmsFile, JSON.stringify(data, null, 2));
          writeJson(res, 200, { ok: true, data });
        } catch (error) {
          writeJson(res, 400, { ok: false, error: error.message });
        }
      }).catch((error) => writeJson(res, 400, { ok: false, error: error.message }));
      return;
    }

    writeJson(res, 405, { ok: false, error: "Method not allowed" });
    return;
  }

  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/media/")) {
    proxyApi(req, res, url.pathname);
    return;
  }

  const cleanPath = decodeURIComponent(url.pathname).replace(/^\/+/, "");
  const requested = path.resolve(root, cleanPath);

  if (!requested.startsWith(root)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(requested, (error, stats) => {
    if (!error && stats.isFile()) {
      sendFile(res, requested);
      return;
    }

    sendFile(res, path.join(root, "index.html"));
  });
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already running. Open http://localhost:${port}/ or stop the existing server first.`);
    process.exit(0);
  }

  console.error(error);
  process.exit(1);
});

server.listen(port, () => {
  const localUrl = `http://localhost:${port}`;
  console.log(`Nexus School website running at ${localUrl}`);
  openInChrome(localUrl);
});
