const fs = require("fs");
const path = require("path");

function createCmsStore(filePath) {
  function read() {
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch {
      return {};
    }
  }

  function write(data) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data || {}, null, 2));
    return data || {};
  }

  return { read, write };
}

module.exports = { createCmsStore };
