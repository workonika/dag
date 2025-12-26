#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function copyRecursive(srcDir, destDir) {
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
        }
        else {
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
    html = html.replace("window.__GRAPH_DATA__ = window.__GRAPH_DATA__ || { nodes: {} };", `window.__GRAPH_DATA__ = ${JSON.stringify(graph, null, 2)};`);
    fs.writeFileSync(indexHtmlPath, html, "utf8");
    console.log("✅ Viewer ready. Open react-dag-viewer/index.html in browser.");
}
runVisualizeCli();
