function createAuditLogger({ sink = console } = {}) {
  function log(event, req, details = {}) {
    sink.info(JSON.stringify({ at: new Date().toISOString(), event, ip: req?.socket?.remoteAddress || "unknown", method: req?.method, path: req?.url?.split("?")[0], ...details }));
  }
  return { log };
}

module.exports = { createAuditLogger };
