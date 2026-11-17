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
    const directory = path.dirname(filePath);
    const temporary = path.join(directory, `.${path.basename(filePath)}.${process.pid}.${Date.now()}.tmp`);
    fs.writeFileSync(temporary, JSON.stringify(data || {}, null, 2), { encoding: "utf8", mode: 0o600 });
    fs.renameSync(temporary, filePath);
    return data || {};
  }

  return { read, write };
}

module.exports = { createCmsStore };
