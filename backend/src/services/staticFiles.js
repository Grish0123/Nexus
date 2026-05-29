const fs = require("fs");
const path = require("path");

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".webp": "image/webp"
};

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Cache-Control": "no-cache",
    "Content-Type": contentTypes[ext] || "application/octet-stream"
  });
  fs.createReadStream(filePath).pipe(res);
}

function trySendStatic(req, res, { distRoot, legacyRoot }) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const cleanPath = decodeURIComponent(url.pathname).replace(/^\/+/, "");
  const candidates = [
    path.resolve(legacyRoot, cleanPath),
    path.resolve(distRoot, cleanPath)
  ];

  for (const candidate of candidates) {
    const root = candidate.startsWith(distRoot) ? distRoot : legacyRoot;
    if (!candidate.startsWith(root)) continue;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      sendFile(res, candidate);
      return true;
    }
  }

  const legacyIndex = path.join(legacyRoot, "index.html");
  if (fs.existsSync(legacyIndex)) {
    sendFile(res, legacyIndex);
    return true;
  }

  const indexPath = path.join(distRoot, "index.html");
  if (fs.existsSync(indexPath)) {
    sendFile(res, indexPath);
    return true;
  }

  return false;
}

module.exports = { trySendStatic };
