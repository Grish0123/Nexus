const path = require("path");

const backendRoot = path.resolve(__dirname, "..");

function splitList(value) {
  return String(value || "").split(",").map((item) => item.trim()).filter(Boolean);
}

function isProduction() {
  return process.env.NODE_ENV === "production";
}

const config = {
  apiOrigin: process.env.API_ORIGIN || "https://api.nexus.edu.np",
  adminUser: process.env.ADMIN_USER || "",
  adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || "",
  allowedOrigins: splitList(process.env.ALLOWED_ORIGINS || (isProduction() ? "" : "http://localhost:3000,http://localhost:5173,http://localhost:5174")),
  allowedMediaOrigins: splitList(process.env.ALLOWED_MEDIA_ORIGINS || "https://backend.nexus.edu.np,https://api.nexus.edu.np"),
  cmsFile: process.env.CMS_FILE || path.join(backendRoot, "cms-data.json"),
  uploadDir: process.env.UPLOAD_DIR || path.join(backendRoot, "uploads"),
  openBrowser: process.env.OPEN_BROWSER === "true" && !isProduction(),
  port: Number(process.env.PORT || 5173),
  sessionTtlMs: Number(process.env.SESSION_TTL_MS || 86_400_000),
  loginWindowMs: Number(process.env.LOGIN_WINDOW_MS || 900_000),
  loginMaxAttempts: Number(process.env.LOGIN_MAX_ATTEMPTS || 5),
  maxJsonBodyBytes: Number(process.env.MAX_JSON_BODY_BYTES || 1_000_000),
  maxUploadBytes: Number(process.env.MAX_UPLOAD_BYTES || 5_000_000),
  isProduction: isProduction()
};

function validateConfig(candidate = config) {
  const errors = [];
  if (!candidate.adminUser) errors.push("ADMIN_USER is required");
  if (!candidate.adminPasswordHash) errors.push("ADMIN_PASSWORD_HASH is required");
  if (!candidate.allowedOrigins.length) errors.push("ALLOWED_ORIGINS is required");
  if (!/^scrypt\$\d+\$\d+\$\d+\$[A-Za-z0-9_-]+\$[A-Za-z0-9_-]+$/.test(candidate.adminPasswordHash || "")) errors.push("ADMIN_PASSWORD_HASH must use the documented scrypt format");
  if (!Number.isInteger(candidate.port) || candidate.port < 1 || candidate.port > 65535) errors.push("PORT must be valid");
  if (!Number.isFinite(candidate.sessionTtlMs) || candidate.sessionTtlMs < 60_000) errors.push("SESSION_TTL_MS must be at least 60000");
  if (!Number.isFinite(candidate.maxJsonBodyBytes) || candidate.maxJsonBodyBytes < 1_024) errors.push("MAX_JSON_BODY_BYTES is too small");
  if (!Number.isFinite(candidate.maxUploadBytes) || candidate.maxUploadBytes < 1_024) errors.push("MAX_UPLOAD_BYTES is too small");
  if (errors.length) throw new Error(`Invalid backend configuration: ${errors.join("; ")}`);
}

module.exports = { config, backendRoot, splitList, validateConfig };
