const ALLOWED_API_PATHS = new Set([
  "/aboutus-page/", "/admission-page/", "/career-hero-image/", "/clubs-page/", "/school-config/",
  "/courses-page/", "/contact-faqs/", "/home-page/", "/memories-page/", "/notices-hero-image/", "/notices/", "/social-links/"
]);

async function proxyApi(req, res, { apiOrigin, pathname, origin, allowedOrigins }) {
  const targetPath = pathname.replace(/^\/api/, "");
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405, { Allow: "GET, HEAD" }); res.end(); return; }
  if (!ALLOWED_API_PATHS.has(targetPath)) { res.writeHead(404); res.end(); return; }
  const target = new URL(targetPath, apiOrigin).toString() + new URL(req.url, `http://${req.headers.host}`).search;
  try {
    const response = await fetch(target, { headers: { accept: req.headers.accept || "application/json", "user-agent": "Nexus school website backend" }, method: req.method, redirect: "error", signal: AbortSignal.timeout(10_000) });
    const headers = { "Cache-Control": "public, max-age=300", "Content-Type": response.headers.get("content-type") || "application/octet-stream", "X-Content-Type-Options": "nosniff" };
    if (origin && allowedOrigins.includes(origin)) { headers["Access-Control-Allow-Origin"] = origin; headers.Vary = "Origin"; }
    res.writeHead(response.status, headers);
    res.end(req.method === "HEAD" ? undefined : Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(502, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify({ ok: false, error: "Upstream API unavailable" }));
  }
}

module.exports = { ALLOWED_API_PATHS, proxyApi };
