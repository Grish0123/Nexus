const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createAuthService } = require("../src/services/authService");
const { createRateLimiter } = require("../src/services/rateLimiter");
const { validateCms } = require("../src/services/cmsValidation");
const { createUploadService } = require("../src/services/uploadService");
const { createCmsStore } = require("../src/services/cmsStore");
const { securityHeaders } = require("../src/utils/http");
const { ALLOWED_API_PATHS } = require("../src/services/apiProxy");

function hash(password) {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}
function request(cookie = "") { return { headers: { cookie }, socket: { remoteAddress: "127.0.0.1" } }; }

test("authentication rejects bad credentials and expires sessions", () => {
  const auth = createAuthService({ adminUser: "admin", adminPasswordHash: hash("correct horse battery staple"), sessionTtlMs: 60_000 });
  assert.equal(auth.validateCredentials({ username: "admin", password: "wrong" }), false);
  assert.equal(auth.validateCredentials({ username: "admin", password: "correct horse battery staple" }), true);
  const token = auth.createSession();
  assert.equal(auth.isAuthenticated(request(`nexus_admin=${token}`)), true);
  auth.destroySession(request(`nexus_admin=${token}`));
  assert.equal(auth.isAuthenticated(request(`nexus_admin=${token}`)), false);
});
test("rate limiter blocks repeated failures", () => {
  const limiter = createRateLimiter({ windowMs: 60_000, maxAttempts: 2 }); const req = request();
  limiter.recordFailure(req); limiter.recordFailure(req);
  assert.equal(limiter.check(req).allowed, false);
});
test("CORS grants credentials only to an allowed origin", () => {
  assert.equal(securityHeaders("https://www.nexus.edu.np", ["https://www.nexus.edu.np"])["Access-Control-Allow-Origin"], "https://www.nexus.edu.np");
  assert.equal(securityHeaders("https://evil.example", ["https://www.nexus.edu.np"])["Access-Control-Allow-Origin"], undefined);
  assert.equal(ALLOWED_API_PATHS.has("/cms/upload"), false);
});
test("CMS validation rejects scripts, unknown fields, and unsafe image URLs", () => {
  assert.throws(() => validateCms({ unknown: [] }));
  assert.throws(() => validateCms({ identity: { tagline: "<script>" } }));
  assert.throws(() => validateCms({ homeHeroSlides: [{ title: "x", image_url: "https://evil.example/a.png" }] }, { allowedMediaOrigins: ["https://backend.nexus.edu.np"] }));
  assert.doesNotThrow(() => validateCms({ homeHeroSlides: [{ title: "x", image_url: "/media/uploads/image.png" }] }));
  assert.doesNotThrow(() => validateCms({ tagline: "Existing legacy CMS value" }));
});
test("uploads verify file signatures and generate safe names", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-upload-"));
  const service = createUploadService({ uploadDir: directory, maxUploadBytes: 1024 });
  const boundary = "test-boundary"; const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const body = Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="bad.php"\r\n\r\n`), png, Buffer.from(`\r\n--${boundary}--\r\n`)]);
  const upload = service.save(body, `multipart/form-data; boundary=${boundary}`);
  assert.match(upload.url, /^\/media\/uploads\/[0-9a-f-]{36}\.png$/);
  assert.ok(service.get(path.basename(upload.url)));
  assert.throws(() => service.save(Buffer.from("not an image"), `multipart/form-data; boundary=${boundary}`));
  fs.rmSync(directory, { recursive: true, force: true });
});
test("CMS writes remain valid JSON after atomic replacement", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "nexus-cms-")); const file = path.join(directory, "cms.json");
  const store = createCmsStore(file); store.write({ tagline: "Safe" });
  assert.deepEqual(JSON.parse(fs.readFileSync(file, "utf8")), { tagline: "Safe" });
  fs.rmSync(directory, { recursive: true, force: true });
});
