// ====================================================================
// React Component DAG – ADVANCED ANALYZER
// Supports:
//  - JSX component extraction
//  - React Router v6 (createBrowserRouter, children, element)
//  - Re-export chains (export { X } from './X')
//  - Nested index.js barrel files
//  - Categorized assets (styles, images, icons, selectors, other)
// ====================================================================

import fs from "fs";
import path from "path";
import * as babelParser from "@babel/parser";
import traverse from "@babel/traverse";

// ---------------------------------------------------------
// TYPES
// ---------------------------------------------------------
export type AssetCategory =
  | "styles"
  | "images"
  | "icons"
  | "selectors"
  | "other";

export interface AssetsMap {
  styles?: string[];
  images?: string[];
  icons?: string[];
  selectors?: string[];
  other?: string[];
}

export interface GraphNode {
  name: string;
  filePath: string;
  children: string[];
  snippet: string;
  isLibrary?: boolean;
  assets: AssetsMap;
}

export interface Graph {
  nodes: Record<string, GraphNode>;
}

// ---------------------------------------------------------
// CONFIG
// ---------------------------------------------------------
const IMAGE_EXT = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"];
const STYLE_EXT = [".css", ".scss", ".sass", ".less", ".styl"];
const ICON_MODULES = [
  "lucide-react",
  "react-icons",
  "@mui/icons-material",
  "@heroicons/react",
  "phosphor-react",
];

// ---------------------------------------------------------
// UTILS
// ---------------------------------------------------------
function readFileOrNull(file: string): string | null {
  if (!fs.existsSync(file)) return null;
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

function getSnippet(filePath: string): string {
  const text = readFileOrNull(filePath);
  if (!text) return "";
  return text.split("\n").slice(0, 20).join("\n");
}

function isImportFromLibrary(p: string): boolean {
  return !p.startsWith(".") && !p.startsWith("/");
}

function resolveImport(baseFile: string, importPath: string): string | null {
  if (isImportFromLibrary(importPath)) return null;

  const dir = path.dirname(baseFile);
  const full = path.resolve(dir, importPath);
  const exts = ["", ".js", ".jsx", ".ts", ".tsx"];

  for (const ext of exts) {
    const p = full + ext;
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }

  // folder with index.js
  const idx = path.join(full, "index.js");
  if (fs.existsSync(idx)) return idx;

  const idtsx = path.join(full, "index.tsx");
  if (fs.existsSync(idtsx)) return idtsx;

  return null;
}

function categorizeImport(importPath: string): AssetCategory {
  const lower = importPath.toLowerCase();

  if (STYLE_EXT.some((ext) => lower.endsWith(ext))) return "styles";
  if (IMAGE_EXT.some((ext) => lower.endsWith(ext))) return "images";
  if (ICON_MODULES.some((mod) => importPath.startsWith(mod))) return "icons";
  if (lower.endsWith(".svg")) return "icons";

  if (lower.includes("selector") || lower.includes("select"))
    return "selectors";

  return "other";
}

function extractJsxComponents(code: string): string[] {
  const out = new Set<string>();

  const ast = babelParser.parse(code, {
    sourceType: "module",
    plugins: ["jsx", "typescript"],
  });

  traverse(ast, {
    JSXOpeningElement(p: any) {
      const n = p.node.name;

      if (n.type === "JSXIdentifier" && /^[A-Z]/.test(n.name)) {
        out.add(n.name);
      }

      if (n.type === "JSXMemberExpression") {
        if (n.object.type === "JSXIdentifier")
          out.add(n.object.name);
      }
    },
  });

  return Array.from(out);
}

// ---------------------------------------------------------
// RE-EXPORT RESOLUTION
// ---------------------------------------------------------
function extractReExports(filePath: string): string[] {
  const content = readFileOrNull(filePath);
  if (!content) return [];

  let ast;
  try {
    ast = babelParser.parse(content, {
      sourceType: "module",
      plugins: ["jsx", "typescript"],
    });
  } catch {
    return [];
  }

  const result: string[] = [];

  traverse(ast, {
    ExportNamedDeclaration(p: any) {
      if (p.node.source?.value) {
        result.push(p.node.source.value);
      }
    },
    ExportAllDeclaration(p: any) {
      if (p.node.source?.value) {
        result.push(p.node.source.value);
      }
    },
  });

  return result;
}

// ---------------------------------------------------------
// ROUTER EXTRACTION
// ---------------------------------------------------------
function extractRouterComponents(filePath: string): string[] {
  const code = readFileOrNull(filePath);
  if (!code) return [];

  let ast;
  try {
    ast = babelParser.parse(code, {
      sourceType: "module",
      plugins: ["jsx", "typescript"],
    });
  } catch {
    return [];
  }

  const found = new Set<string>();

  function extractObjects(elements: any[]) {
    for (const el of elements) {
      if (!el) continue;
      if (el.type !== "ObjectExpression") continue;

      for (const prop of el.properties) {
        if (prop.type !== "ObjectProperty") continue;

        const key = prop.key.name;

        // element: <MyComp />
        if (key === "element") {
          if (prop.value.type === "JSXElement") {
            const name = prop.value.openingElement.name;
            if (name.type === "JSXIdentifier") {
              found.add(name.name);
            }
          }
        }

        // children: []
        if (key === "children" && prop.value.type === "ArrayExpression") {
          extractObjects(prop.value.elements);
        }
      }
    }
  }

  traverse(ast, {
    CallExpression(p: any) {
      const callee = p.node.callee;

      if (
        callee.type === "Identifier" &&
        ["createBrowserRouter", "createHashRouter"].includes(
          callee.name
        )
      ) {
        const arg = p.node.arguments[0];
        if (arg && arg.type === "ArrayExpression") {
          extractObjects(arg.elements);
        }
      }
    },
  });

  return Array.from(found);
}

// ---------------------------------------------------------
// ANALYZE FILE
// ---------------------------------------------------------
interface FileAnalysis {
  children: string[];
  assets: AssetsMap;
  importedFiles: string[];
}

function analyzeFile(filePath: string): FileAnalysis {
  const result: FileAnalysis = {
    children: [],
    assets: {},
    importedFiles: [],
  };

  const code = readFileOrNull(filePath);
  if (!code) return result;

  let ast;
  try {
    ast = babelParser.parse(code, {
      sourceType: "module",
      plugins: ["jsx", "typescript"],
    });
  } catch {
    return result;
  }

  const jsxComponents = new Set<string>();
  const importedComponents = new Set<string>();

  // Collect JSX components
  extractJsxComponents(code).forEach((c) => jsxComponents.add(c));

  // Detect imports
  traverse(ast, {
    ImportDeclaration(p: any) {
      const source = p.node.source.value;

      // Categorize assets
      const cat = categorizeImport(source);
      if (!result.assets[cat]) result.assets[cat] = [];
      result.assets[cat]!.push(source);

      // Library — ignore for subtree but keep as dependency
      if (isImportFromLibrary(source)) return;

      // Local file
      const abs = resolveImport(filePath, source);
      if (abs) result.importedFiles.push(abs);

      // Check component imports (capitalized)
      for (const spec of p.node.specifiers) {
        if (spec.type === "ImportSpecifier") {
          if (/^[A-Z]/.test(spec.imported.name))
            importedComponents.add(spec.imported.name);
        }
        if (spec.type === "ImportDefaultSpecifier") {
          if (/^[A-Z]/.test(spec.local.name))
            importedComponents.add(spec.local.name);
        }
      }
    },
  });

  // Router elements
  extractRouterComponents(filePath).forEach((c) =>
    importedComponents.add(c)
  );

  // Re-export resolution
  extractReExports(filePath).forEach((imp) => {
    const abs = resolveImport(filePath, imp);
    if (abs) result.importedFiles.push(abs);
  });

  result.children = Array.from(
    new Set([...jsxComponents, ...importedComponents])
  );

  return result;
}

// ---------------------------------------------------------
// BUILD GRAPH
// ---------------------------------------------------------
export function buildGraphFromEntry(entryFile: string): Graph {
  const graph: Graph = { nodes: {} };
  const visited = new Set<string>();

  function processFile(fp: string) {
    const real = path.resolve(fp);
    if (visited.has(real)) return;
    visited.add(real);

    const content = readFileOrNull(real);
    if (!content) return;

    const name = path.basename(real).replace(/\.(jsx?|tsx?)$/, "");

    const analysis = analyzeFile(real);

    graph.nodes[name] = {
      name,
      filePath: real,
      children: analysis.children,
      snippet: getSnippet(real),
      isLibrary: false,
      assets: analysis.assets,
    };

    // Recurse to imported files
    for (const dep of analysis.importedFiles) {
      processFile(dep);
    }
  }

  processFile(entryFile);

  return graph;
}
