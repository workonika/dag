const fs = require("fs");
const path = require("path");

const src = path.join(__dirname, "..", "viewer");
const dest = path.join(__dirname, "..", "dist", "viewer");

function copyDir(srcDir, destDir) {
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  for (const file of fs.readdirSync(srcDir)) {
    const srcFile = path.join(srcDir, file);
    const destFile = path.join(destDir, file);

    if (fs.statSync(srcFile).isDirectory()) {
      copyDir(srcFile, destFile);
    } else {
      fs.copyFileSync(srcFile, destFile);
    }
  }
}

copyDir(src, dest);
console.log("Viewer copied to dist/viewer");
