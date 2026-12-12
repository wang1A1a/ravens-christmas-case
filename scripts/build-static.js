// Build a fully static, playable single-file edition: cases + engine inlined
// into the page, chat runs locally (no /api/chat, no server needed).
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PAGE_HTML } from "../src/page.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const strip = (src) =>
  src
    .replace(/^import .*$/gm, "")
    .replace(/^export (const|function)/gm, "$1");

const cases = strip(readFileSync(join(root, "src/cases.js"), "utf8"));
const engine = strip(readFileSync(join(root, "src/engine.js"), "utf8"));
const engineScript = `<script>\n// Raven case engine (inlined from src/cases.js + src/engine.js)\nwindow.RavenEngine = (() => {\n${cases}\n${engine}\nreturn { reply, newState, SCORE };\n})();\n</script>\n`;

let html = PAGE_HTML;
// Public copy: no unfinished placeholder, no invented number.
html = html.replace(
  'Text <b>START</b> to Raven at <b>__LINQ_NUMBER__</b>. __LINQ_NOTE__',
  "The texting edition is opening soon for Merry Shipmas. Until Raven's number goes live, play the full game right here — same cases, same engine, no signup."
);
// Local engine instead of /api/chat.
html = html.replace(
  "try{const r=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text,state})});const d=await r.json();",
  "try{const d=window.RavenEngine.reply(state||window.RavenEngine.newState(),text);"
);
html = html.replace(
  "add('Connection hiccup — try again.','agent')",
  "add('Raven lost the trail for a second — try again.','agent')"
);
// Persist progress across reloads.
html = html.replace(
  "const log=document.getElementById('log'),input=document.getElementById('in');let state=null;",
  "const log=document.getElementById('log'),input=document.getElementById('in');let state=null;try{state=JSON.parse(localStorage.getItem('raven-state')||'null');}catch(e){}"
);
html = html.replace(
  "typing.remove();state=d.state;add(d.reply,'agent');updateHud(state);",
  "typing.remove();state=d.state;try{localStorage.setItem('raven-state',JSON.stringify(state));}catch(e){}add(d.reply,'agent');updateHud(state);"
);
// Inject engine before the page script.
// Function replacer: engine source contains "$&" which String.replace
// would otherwise expand into the matched text and corrupt the script.
html = html.replace("<script>\n(function(){if(matchMedia", () => engineScript + "<script>\n(function(){if(matchMedia");
if (!html.includes("window.RavenEngine")) throw new Error("engine injection failed");
if (html.includes("/api/chat") || html.includes("__LINQ")) throw new Error("static html still has server dependency/placeholder");

mkdirSync(join(root, "static"), { recursive: true });
writeFileSync(join(root, "static/index.html"), html);
console.log("static/index.html bytes:", Buffer.byteLength(html));
