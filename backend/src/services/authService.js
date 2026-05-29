const crypto = require("crypto");
const { parseCookies, timingSafeEqual } = require("../utils/http");

function createAuthService({ adminPassword, adminUser }) {
  const sessions = new Set();

  function createSession() {
    const token = crypto.randomBytes(32).toString("base64url");
    sessions.add(token);
    return token;
  }

  function destroySession(req) {
    const token = parseCookies(req.headers.cookie || "").nexus_admin;
    if (token) sessions.delete(token);
  }

  function isAuthenticated(req) {
    const token = parseCookies(req.headers.cookie || "").nexus_admin;
    return Boolean(token && sessions.has(token));
  }

  function validateCredentials({ username, password }) {
    return timingSafeEqual(username, adminUser) && timingSafeEqual(password, adminPassword);
  }

  return {
    createSession,
    destroySession,
    isAuthenticated,
    validateCredentials
  };
}

module.exports = { createAuthService };
