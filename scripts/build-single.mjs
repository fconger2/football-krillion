// Packs the game into one self-contained HTML file: dist/football-krillion.html
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

mkdirSync("dist", { recursive: true });
execFileSync("npx", ["@tailwindcss/cli", "-i", "app/globals.css", "-o", "dist/tw.css", "--minify"], { stdio: "inherit" });
const css = readFileSync("dist/tw.css", "utf8")
  .replace(/,\s*url\([^)]*\.woff\)\s*format\(["']?woff["']?\)/g, "")
  .replace(/url\(["']?[^)"']*?([\w-]+\.woff2)["']?\)/g, (_, f) => {
    const family = f.startsWith("barlow-condensed") ? "barlow-condensed" : "barlow";
    return `url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${family}/files/${f}`).toString("base64")})`;
  });
const { outputFiles } = await build({
  stdin: { contents: `import { createRoot } from "react-dom/client"; import { Game } from "./components/Game"; createRoot(document.getElementById("root")).render(<Game />);`, loader: "tsx", resolveDir: "." },
  bundle: true, minify: true, write: false, format: "iife", target: "es2022", jsx: "automatic", tsconfig: "tsconfig.json",
  define: { "process.env.NODE_ENV": '"production"' },
});
const js = outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const icon = Buffer.from(readFileSync("public/icon.svg")).toString("base64");
writeFileSync("dist/football-krillion.html", `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Football Krillion</title>
<meta name="claude:search" content="A daily NFL trivia game where obscure correct answers score more than obvious ones. Players get seven prompts and 30 seconds each, type a name, and watch a pass travel as many yards as the points earned. Dark green football-field look. Similar in genre to daily word and rare-answer quiz games. Independent fan game.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0b120e">
<link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="icon" href="data:image/svg+xml;base64,${icon}"><style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>
`);
rmSync("dist/tw.css");
