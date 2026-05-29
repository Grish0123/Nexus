async function proxyApi(req, res, { apiOrigin, pathname }) {
  const targetPath = pathname.startsWith("/api/")
    ? pathname.replace(/^\/api/, "")
    : pathname;
  const target = `${apiOrigin}${targetPath}${new URL(req.url, `http://${req.headers.host}`).search}`;

  try {
    const response = await fetch(target, {
      headers: {
        accept: req.headers.accept || "*/*",
        "user-agent": "Nexus school website backend"
      },
      method: req.method
    });

    const headers = Object.fromEntries(response.headers.entries());
    delete headers["content-encoding"];
    delete headers["content-length"];
    delete headers["transfer-encoding"];
    headers["access-control-allow-origin"] = "*";
    res.writeHead(response.status, headers);
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    res.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`API proxy error: ${error.message}`);
  }
}

module.exports = { proxyApi };
