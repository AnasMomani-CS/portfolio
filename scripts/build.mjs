// Bundles React + Framer Motion + Lucide and the compiled Tailwind CSS into one dist/index.html.
import { build } from "esbuild";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from "node:fs";
mkdirSync("dist", { recursive: true });
execSync("npx tailwindcss -i src/index.css -o dist/app.css --minify", { stdio: "inherit" });
await build({
  entryPoints: ["src/main.jsx"], bundle: true, minify: true, format: "iife", target: "es2019",
  define: { "process.env.NODE_ENV": '"production"' }, jsx: "automatic", outfile: "dist/app.js", legalComments: "none",
});
const css = readFileSync("dist/app.css", "utf8");
const js = readFileSync("dist/app.js", "utf8").replace(/<\/script/gi, "<\\/script");
const html = readFileSync("src/template.html", "utf8").replace("/*__CSS__*/", () => css).replace("/*__JS__*/", () => js);
writeFileSync("dist/index.html", html);
console.log("dist/index.html", (html.length / 1024).toFixed(0) + " KB");

// Copy public/ (your screenshots in public/screens/...) next to index.html
if (existsSync("public")) cpSync("public", "dist", { recursive: true });
