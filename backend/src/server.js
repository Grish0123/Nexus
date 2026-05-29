const http = require("http");
const { spawn } = require("child_process");
const { config } = require("./config");
const { createAuthService } = require("./services/authService");
const { createCmsStore } = require("./services/cmsStore");
const { createRouter } = require("./router");

function openInBrowser(url) {
  if (!config.openBrowser) return;
  const command = process.platform === "win32" ? "cmd" : process.platform === "darwin" ? "open" : "xdg-open";
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  const child = spawn(command, args, { detached: true, stdio: "ignore" });
  child.on("error", () => {});
  child.unref();
}

const auth = createAuthService(config);
const cmsStore = createCmsStore(config.cmsFile);
const router = createRouter({ auth, cmsStore, config });
const server = http.createServer(router);

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${config.port} is already running.`);
    process.exit(0);
  }
  console.error(error);
  process.exit(1);
});

server.listen(config.port, () => {
  const url = `http://localhost:${config.port}`;
  console.log(`Nexus backend running at ${url}`);
  openInBrowser(url);
});
