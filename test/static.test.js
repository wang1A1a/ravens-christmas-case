import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import vm from "node:vm";

test("static build: inlined scripts are syntactically valid and engine works", () => {
  execFileSync("node", ["scripts/build-static.js"], { cwd: new URL("..", import.meta.url).pathname });
  const html = readFileSync(new URL("../static/index.html", import.meta.url), "utf8");
  assert.ok(!html.includes("/api/chat") && !html.includes("__LINQ"));
  const counter = '<script src="https://app.merryshipmas.com/u.js" data-project="raven-s-christmas-case-8a83a3" defer></script>';
  assert.equal(html.split(counter).length - 1, 1, "official Merry Shipmas counter present exactly once");
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.length >= 2, "engine + page scripts present");
  for (const src of scripts) new vm.Script(src); // throws on syntax error
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  new vm.Script(scripts[0]).runInContext(sandbox);
  const eng = sandbox.window.RavenEngine;
  assert.ok(eng, "RavenEngine exposed");
  let st = eng.reply(eng.newState(), "start").state;
  st = eng.reply(st, "examine vault").state;
  assert.equal(eng.reply(st, "accuse rudy").event, "solved");
});
