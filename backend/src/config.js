const path = require("path");

const backendRoot = path.resolve(__dirname, "..");

const config = {
  apiOrigin: process.env.API_ORIGIN || "https://api.nexus.edu.np",
  adminPassword: process.env.ADMIN_PASSWORD || "nexus-admin",
  adminUser: process.env.ADMIN_USER || "admin",
  cmsFile: process.env.CMS_FILE || path.join(backendRoot, "cms-data.json"),
  openBrowser: process.env.OPEN_BROWSER !== "false",
  port: Number(process.env.PORT || 5173)
};

module.exports = { config, backendRoot };