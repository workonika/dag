#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
function runCli() {
    const entry = process.argv[2];
    if (!entry) {
        console.error("Usage: react-component-dag <entry-file>");
        process.exit(1);
    }
    const graph = (0, index_1.buildGraphFromEntry)(entry);
    process.stdout.write(JSON.stringify(graph, null, 2));
}
runCli();
