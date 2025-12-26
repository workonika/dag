"use strict";
// ====================================================================
// React Component DAG – ADVANCED ANALYZER
// Supports:
//  - JSX component extraction
//  - React Router v6 (createBrowserRouter, children, element)
//  - Re-export chains (export { X } from './X')
//  - Nested index.js barrel files
//  - Categorized assets (styles, images, icons, selectors, other)
// ====================================================================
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildGraphFromEntry = buildGraphFromEntry;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const babelParser = __importStar(require("@babel/parser"));
const traverse_1 = __importDefault(require("@babel/traverse"));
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
function readFileOrNull(file) {
    if (!fs_1.default.existsSync(file))
        return null;
    try {
        return fs_1.default.readFileSync(file, "utf8");
    }
    catch (_a) {
        return null;
    }
}
function getSnippet(filePath) {
    const text = readFileOrNull(filePath);
    if (!text)
        return "";
    return text.split("\n").slice(0, 20).join("\n");
}
function isImportFromLibrary(p) {
    return !p.startsWith(".") && !p.startsWith("/");
}
function resolveImport(baseFile, importPath) {
    if (isImportFromLibrary(importPath))
        return null;
    const dir = path_1.default.dirname(baseFile);
    const full = path_1.default.resolve(dir, importPath);
    const exts = ["", ".js", ".jsx", ".ts", ".tsx"];
    for (const ext of exts) {
        const p = full + ext;
        if (fs_1.default.existsSync(p) && fs_1.default.statSync(p).isFile())
            return p;
    }
    // folder with index.js
    const idx = path_1.default.join(full, "index.js");
    if (fs_1.default.existsSync(idx))
        return idx;
    const idtsx = path_1.default.join(full, "index.tsx");
    if (fs_1.default.existsSync(idtsx))
        return idtsx;
    return null;
}
function categorizeImport(importPath) {
    const lower = importPath.toLowerCase();
    if (STYLE_EXT.some((ext) => lower.endsWith(ext)))
        return "styles";
    if (IMAGE_EXT.some((ext) => lower.endsWith(ext)))
        return "images";
    if (ICON_MODULES.some((mod) => importPath.startsWith(mod)))
        return "icons";
    if (lower.endsWith(".svg"))
        return "icons";
    if (lower.includes("selector") || lower.includes("select"))
        return "selectors";
    return "other";
}
function extractJsxComponents(code) {
    const out = new Set();
    const ast = babelParser.parse(code, {
        sourceType: "module",
        plugins: ["jsx", "typescript"],
    });
    (0, traverse_1.default)(ast, {
        JSXOpeningElement(p) {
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
function extractReExports(filePath) {
    const content = readFileOrNull(filePath);
    if (!content)
        return [];
    let ast;
    try {
        ast = babelParser.parse(content, {
            sourceType: "module",
            plugins: ["jsx", "typescript"],
        });
    }
    catch (_a) {
        return [];
    }
    const result = [];
    (0, traverse_1.default)(ast, {
        ExportNamedDeclaration(p) {
            var _a;
            if ((_a = p.node.source) === null || _a === void 0 ? void 0 : _a.value) {
                result.push(p.node.source.value);
            }
        },
        ExportAllDeclaration(p) {
            var _a;
            if ((_a = p.node.source) === null || _a === void 0 ? void 0 : _a.value) {
                result.push(p.node.source.value);
            }
        },
    });
    return result;
}
// ---------------------------------------------------------
// ROUTER EXTRACTION
// ---------------------------------------------------------
function extractRouterComponents(filePath) {
    const code = readFileOrNull(filePath);
    if (!code)
        return [];
    let ast;
    try {
        ast = babelParser.parse(code, {
            sourceType: "module",
            plugins: ["jsx", "typescript"],
        });
    }
    catch (_a) {
        return [];
    }
    const found = new Set();
    function extractObjects(elements) {
        for (const el of elements) {
            if (!el)
                continue;
            if (el.type !== "ObjectExpression")
                continue;
            for (const prop of el.properties) {
                if (prop.type !== "ObjectProperty")
                    continue;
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
    (0, traverse_1.default)(ast, {
        CallExpression(p) {
            const callee = p.node.callee;
            if (callee.type === "Identifier" &&
                ["createBrowserRouter", "createHashRouter"].includes(callee.name)) {
                const arg = p.node.arguments[0];
                if (arg && arg.type === "ArrayExpression") {
                    extractObjects(arg.elements);
                }
            }
        },
    });
    return Array.from(found);
}
function analyzeFile(filePath) {
    const result = {
        children: [],
        assets: {},
        importedFiles: [],
    };
    const code = readFileOrNull(filePath);
    if (!code)
        return result;
    let ast;
    try {
        ast = babelParser.parse(code, {
            sourceType: "module",
            plugins: ["jsx", "typescript"],
        });
    }
    catch (_a) {
        return result;
    }
    const jsxComponents = new Set();
    const importedComponents = new Set();
    // Collect JSX components
    extractJsxComponents(code).forEach((c) => jsxComponents.add(c));
    // Detect imports
    (0, traverse_1.default)(ast, {
        ImportDeclaration(p) {
            const source = p.node.source.value;
            // Categorize assets
            const cat = categorizeImport(source);
            if (!result.assets[cat])
                result.assets[cat] = [];
            result.assets[cat].push(source);
            // Library — ignore for subtree but keep as dependency
            if (isImportFromLibrary(source))
                return;
            // Local file
            const abs = resolveImport(filePath, source);
            if (abs)
                result.importedFiles.push(abs);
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
    extractRouterComponents(filePath).forEach((c) => importedComponents.add(c));
    // Re-export resolution
    extractReExports(filePath).forEach((imp) => {
        const abs = resolveImport(filePath, imp);
        if (abs)
            result.importedFiles.push(abs);
    });
    result.children = Array.from(new Set([...jsxComponents, ...importedComponents]));
    return result;
}
// ---------------------------------------------------------
// BUILD GRAPH
// ---------------------------------------------------------
function buildGraphFromEntry(entryFile) {
    const graph = { nodes: {} };
    const visited = new Set();
    function processFile(fp) {
        const real = path_1.default.resolve(fp);
        if (visited.has(real))
            return;
        visited.add(real);
        const content = readFileOrNull(real);
        if (!content)
            return;
        const name = path_1.default.basename(real).replace(/\.(jsx?|tsx?)$/, "");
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
