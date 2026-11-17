const crypto = require("crypto");
const { parseCookies, timingSafeEqual } = require("../utils/http");

function verifyScrypt(password, encoded) {
  const [algorithm, nText, rText, pText, saltText, hashText] = String(encoded || "").split("$");
  if (algorithm !== "scrypt") return false;
  const N = Number(nText);
  const r = Number(rText);
  const p = Number(pText);
  if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p) || N < 16_384 || (N & (N - 1)) !== 0) return false;
  try {
    const salt = Buffer.from(saltText, "base64url");
    const expected = Buffer.from(hashText, "base64url");
    const actual = crypto.scryptSync(String(password), salt, expected.length, { N, r, p, maxmem: 128 * N * r + 1_048_576 });
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function createAuthService({ adminPasswordHash, adminUser, sessionTtlMs }) {
  const sessions = new Map();

  function pruneExpired(now = Date.now()) {
    for (const [token, session] of sessions) if (session.expiresAt <= now) sessions.delete(token);
  }

  function createSession() {
    const token = crypto.randomBytes(32).toString("base64url");
    pruneExpired();
    sessions.set(token, { expiresAt: Date.now() + sessionTtlMs });
    return token;
  }

  function destroySession(req) {
    const token = parseCookies(req.headers.cookie || "").nexus_admin;
    if (token) sessions.delete(token);
  }

  function isAuthenticated(req) {
    pruneExpired();
    const token = parseCookies(req.headers.cookie || "").nexus_admin;
    return Boolean(token && sessions.has(token));
  }

  function validateCredentials({ username, password } = {}) {
    const usernameMatches = timingSafeEqual(username, adminUser);
    const passwordMatches = verifyScrypt(password, adminPasswordHash);
    return usernameMatches && passwordMatches;
  }

  return {
    createSession,
    destroySession,
    isAuthenticated,
    pruneExpired,
    validateCredentials
  };
}

module.exports = { createAuthService, verifyScrypt };
