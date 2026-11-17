const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const IMAGE_TYPES = [
  { mime: "image/jpeg", extension: ".jpg", matches: (data) => data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) },
  { mime: "image/png", extension: ".png", matches: (data) => data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: "image/gif", extension: ".gif", matches: (data) => data.subarray(0, 6).toString("ascii").match(/^GIF8[79]a$/) },
  { mime: "image/webp", extension: ".webp", matches: (data) => data.subarray(0, 4).toString("ascii") === "RIFF" && data.subarray(8, 12).toString("ascii") === "WEBP" }
];

function parseMultipart(body, contentType) {
  const match = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType || "");
  if (!match) throw new Error("Multipart boundary is required");
  const boundary = Buffer.from(`--${match[1] || match[2]}`);
  let cursor = 0;
  while (cursor < body.length) {
    const start = body.indexOf(boundary, cursor);
    if (start === -1) break;
    const headerStart = start + boundary.length + 2;
    const headerEnd = body.indexOf(Buffer.from("\r\n\r\n"), headerStart);
    if (headerEnd === -1) break;
    const headers = body.subarray(headerStart, headerEnd).toString("utf8");
    const next = body.indexOf(boundary, headerEnd + 4);
    if (next === -1) break;
    const content = body.subarray(headerEnd + 4, next - 2);
    if (/name="file"/i.test(headers)) return content;
    cursor = next;
  }
  throw new Error("Image file is required");
}

function createUploadService({ uploadDir, maxUploadBytes }) {
  function save(body, contentType) {
    const image = parseMultipart(body, contentType);
    if (!image.length || image.length > maxUploadBytes) throw new Error("Invalid image size");
    const type = IMAGE_TYPES.find((candidate) => candidate.matches(image));
    if (!type) throw new Error("Only JPEG, PNG, GIF, and WebP images are allowed");
    fs.mkdirSync(uploadDir, { recursive: true, mode: 0o750 });
    const filename = `${crypto.randomUUID()}${type.extension}`;
    const destination = path.join(uploadDir, filename);
    fs.writeFileSync(destination, image, { mode: 0o640, flag: "wx" });
    return { filename, mime: type.mime, url: `/media/uploads/${filename}` };
  }

  function get(filename) {
    if (!/^[0-9a-f-]{36}\.(jpg|png|gif|webp)$/.test(filename)) return null;
    const filePath = path.join(uploadDir, filename);
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) return null;
    const extension = path.extname(filename);
    return { filePath, mime: IMAGE_TYPES.find((type) => type.extension === extension).mime };
  }
  return { get, save };
}

module.exports = { createUploadService };
