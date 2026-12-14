"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "../research-preview.html"), "utf8");
const [, script] = html.match(/<script>([\s\S]*?)<\/script>/);
let focused;

class Element {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.attributes = {};
  }
  append(child) { this.children.push(child); }
  replaceChildren(...children) {
    if (find(this, node => node === focused)) focused = undefined;
    this.children = children;
  }
  addEventListener(type, callback) { this[type] = callback; }
  setAttribute(name, value) { this.attributes[name] = value; }
  focus() { focused = this; }
}

function find(node, matches) {
  if (matches(node)) return node;
  for (const child of node.children) {
    const result = find(child, matches);
    if (result) return result;
  }
}

const content = new Element("main");
const status = new Element("p");
const modes = ["decide", "review", "explore"].map(mode => {
  const control = new Element("button");
  control.dataset = {mode};
  return control;
});
vm.runInNewContext(script, {document: {
  querySelector: selector => ({"#content": content, "#preview-status": status})[selector],
  querySelectorAll: selector => selector === "[data-mode]" ? modes : [],
  createElement: tag => new Element(tag)
}});

function control(label) {
  const node = find(content, x => x.tag === "button" && x.textContent === label);
  assert.ok(node, "Missing " + label);
  node.focus();
  node.click();
}

find(content, node => node.tag === "details").open = true;
control("Revise");
assert.equal(focused?.textContent, "Restore original");
assert.equal(find(content, node => node.tag === "details").open, true);
assert.match(status.textContent, /Alternative prepared/);
control("Restore original");
assert.equal(focused?.textContent, "Revise");
control("Execute simulation");
assert.match(focused?.textContent, /equipment return remains open/);
control("Reset example");
assert.equal(focused?.textContent, "Send a prepared reply");
modes[1].focus();
modes[1].click();
assert.equal(focused, modes[1]);
assert.deepEqual(modes.map(x => x.attributes["aria-pressed"]), ["false", "true", "false"]);
control("Reject");
assert.equal(focused?.textContent, "Dismissed");
modes[0].click();
assert.ok(find(content, node => node.tag === "h3" && node.textContent === "Send a prepared reply"));
console.log("PASS research preview retains or restores focus through revise, execute, reset, mode selection and reject");
