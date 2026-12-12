// Bundle src/*.js into one Worker module (dist/worker.bundle.js) for API deploy.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");
const strip = (code) =>
  code
    .replace(/^import[\s\S]*?;\n/gm, "")
    .replace(/^export (const|function|async function)/gm, "$1")
    .replace(/^export default /m, "const workerDefault = ");

const bundle = [
  "// Raven's Christmas Case — bundled worker, built " + new Date().toISOString(),
  strip(read("cases.js")),
  strip(read("engine.js")),
  strip(read("llm.js")),
  strip(read("page.js")),
  strip(read("worker.js")),
  "export default workerDefault;",
].join("\n");

mkdirSync(new URL("../dist", import.meta.url), { recursive: true });
writeFileSync(new URL("../dist/worker.bundle.js", import.meta.url), bundle);
console.log("bundle bytes:", bundle.length);
