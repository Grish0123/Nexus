const path = require("path");

const backendRoot = path.resolve(__dirname, "..");
const projectRoot = path.resolve(backendRoot, "..");

const config = {
  apiOrigin: process.env.API_ORIGIN || "https://api.nexus.edu.np",
  adminPassword: process.env.ADMIN_PASSWORD || "nexus-admin",
  adminUser: process.env.ADMIN_USER || "admin",
  cmsFile: process.env.CMS_FILE || path.join(projectRoot, "cms-data.json"),
  frontendDist: process.env.FRONTEND_DIST || path.join(projectRoot, "frontend", "dist"),
  legacyPublicRoot: projectRoot,
  openBrowser: process.env.OPEN_BROWSER !== "false",
  port: Number(process.env.PORT || 5173)
};

module.exports = { config, projectRoot };
