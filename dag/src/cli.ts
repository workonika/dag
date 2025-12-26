#!/usr/bin/env node

import { buildGraphFromEntry } from "./index";

function runCli() {
  const entry = process.argv[2];
  if (!entry) {
    console.error("Usage: react-component-dag <entry-file>");
    process.exit(1);
  }

  const graph = buildGraphFromEntry(entry);
  process.stdout.write(JSON.stringify(graph, null, 2));
}

runCli();
