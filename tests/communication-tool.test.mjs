import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { track } from "../src/lib/analytics.ts";

const html = readFileSync(new URL("../public/communication-tool.html", import.meta.url), "utf8");
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const fields = ["goal", "steps", "deadline", "done", "example"];
const modes = ["visual", "steps", "example", "checklist", "voice", "rhythm"];
const samples = ["school", "work", "home"];

function harness() {
  const ids = {};
  class Elem {
    constructor(tag = "div") {
      this.tag = tag; this.children = []; this.listeners = {}; this.attributes = {};
      this.dataset = {}; this.value = ""; this.textContent = ""; this.disabled = false; this.className = "";
    }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; this.textContent = ""; }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(name, fn) { this.listeners[name] = fn; }
    reset() { for (const key of fields) ids[key].value = ""; }
    focus() {}
    scrollIntoView() {}
    select() {}
    click() { if (this.listeners.click) this.listeners.click({}); }
    allText() { return [this.textContent, ...this.children.map((child) => child.allText())].join(" "); }
  }
  for (const id of ["form", "generate", "reset", "output", "output-title", "input-title", "input-status", "copy-status", "copy", "edit-input", ...fields]) {
    ids[id] = new Elem();
  }
  const tabs = modes.map((mode) => { const item = new Elem("button"); item.dataset.mode = mode; item.disabled = true; return item; });
  const cases = samples.map((name) => { const item = new Elem("button"); item.dataset.case = name; return item; });
  let copied = "";
  vm.runInContext(source, vm.createContext({
    document: { createElement: (tag) => new Elem(tag), getElementById: (id) => ids[id], querySelectorAll: (sel) => sel === ".format-tab" ? tabs : cases },
    window: { matchMedia: () => ({ matches: false }) },
    navigator: { clipboard: { writeText: async (text) => { copied = text; } } },
  }));
  return { ids, tabs, cases, copied: () => copied };
}

test("all three samples retain every instruction field in six formats and in copied text", async () => {
  const { ids, tabs, cases, copied } = harness();
  for (const sample of cases) {
    sample.click();
    assert.equal(ids.copy.disabled, false);
    for (const tab of tabs) {
      tab.click();
      assert.equal(tab.attributes["aria-selected"], "true");
      const content = ids.output.allText();
      await ids.copy.listeners.click();
      for (const key of fields) {
        for (const line of ids[key].value.split("\n").filter(Boolean)) {
          assert(content.includes(line), "display is missing a field");
          assert(copied().includes(line), "copy is missing a field");
        }
      }
    }
  }
});

test("input stays literal; changes invalidate old output; validation and reset work", () => {
  const { ids } = harness();
  ids.goal.value = "<img src=x onerror=alert(1)>";
  ids.steps.value = "テスト\n二つめ";
  ids.form.listeners.submit({ preventDefault() {} });
  assert(ids.output.allText().includes("<img src=x onerror=alert(1)>"));
  ids.steps.listeners.input({});
  assert.equal(ids.copy.disabled, true);
  ids.steps.value = "1\n2\n3\n4\n5\n6\n7";
  ids.form.listeners.submit({ preventDefault() {} });
  assert(ids["input-status"].textContent.includes("6行以内"));
  ids.reset.click();
  assert.equal(ids.goal.value, "");
  assert.equal(ids.copy.disabled, true);
});

test("the static tool cannot send or store inputs or load external dependencies", () => {
  assert.match(html, /default-src 'none'/);
  assert.match(html, /form-action 'none'/);
  assert.doesNotMatch(html, /fetch\s*\(|XMLHttpRequest|\bgtag\b|localStorage|sessionStorage|<script[^>]+src=|<link[^>]+href=/);
  assert.doesNotMatch(source, /innerHTML\s*=/);
});

test("only the guide CTA logs an open intent without user data", () => {
  const calls = [];
  globalThis.window = { gtag: (...args) => calls.push(args) };
  try {
    track({ name: "communication_tool_open" });
    assert.deepEqual(calls, [["event", "communication_tool_open", {}]]);
  } finally {
    delete globalThis.window;
  }
});
