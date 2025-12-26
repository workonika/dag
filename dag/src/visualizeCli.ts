#!/usr/bin/env node

import * as fs from "fs";
import * as path from "path";

function copyRecursive(srcDir: string, destDir: string) {
  if (!fs.existsSync(srcDir)) {
    throw new Error(`Viewer template dir not found: ${srcDir}`);
  }

  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  for (const file of fs.readdirSync(srcDir)) {
    const srcFile = path.join(srcDir, file);
    const destFile = path.join(destDir, file);

    if (fs.statSync(srcFile).isDirectory()) {
      copyRecursive(srcFile, destFile);
    } else {
      fs.copyFileSync(srcFile, destFile);
    }
  }
}

function runVisualizeCli() {
  const graphFile = process.argv[2];
  if (!graphFile) {
    console.error("Usage: react-component-dag-visualize <graph.json>");
    process.exit(1);
  }

  const graphPath = path.resolve(graphFile);
  if (!fs.existsSync(graphPath)) {
    console.error(`Graph file not found: ${graphPath}`);
    process.exit(1);
  }

  const graphJson = fs.readFileSync(graphPath, "utf8");
  const graph = JSON.parse(graphJson);

  const outputDir = path.resolve("react-dag-viewer");
  console.log(`📦 Creating viewer in: ${outputDir}`);

  const viewerTemplateDir = path.join(__dirname, "..", "viewer"); // ВАЖНО
  copyRecursive(viewerTemplateDir, outputDir);

  const indexHtmlPath = path.join(outputDir, "index.html");
  let html = fs.readFileSync(indexHtmlPath, "utf8");

  // Вставляем граф
  html = html.replace(
    "window.__GRAPH_DATA__ = window.__GRAPH_DATA__ || { nodes: {} };",
    `window.__GRAPH_DATA__ = ${JSON.stringify(graph, null, 2)};`
  );

  fs.writeFileSync(indexHtmlPath, html, "utf8");
  console.log("✅ Viewer ready. Open react-dag-viewer/index.html in browser.");
}

runVisualizeCli();
