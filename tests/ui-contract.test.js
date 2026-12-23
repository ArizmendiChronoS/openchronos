"use strict";
// Lightweight DOM contract test, not a real-browser or accessibility audit.
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const assert=require("node:assert/strict");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,1);
function boot(initial={}){
 const elements=new Map(),storage=new Map(Object.entries(initial));
 class Element{
  constructor(tag="div"){this.tagName=tag;this.children=[];this.value="";this.textContent="";this.style={};this.hidden=false;this.disabled=false;this.checked=false;this.attrs={}}
  append(...children){this.children.push(...children)}
  replaceChildren(...children){this.children=children}
  setAttribute(k,v){this.attrs[k]=String(v)}
  querySelector(){return this.summary??=(new Element("summary"))}
  focus(){this.focused=true}
 }
 for(const match of html.matchAll(/\bid="([^"]+)"/g))elements.set(match[1],new Element());
 elements.get("focus-limit").value="1";elements.get("view-mode").value="linear";
 const window={OpenChronosEngine:require("../src/engine.js"),OpenChronosPlanner:require("../src/planner.js"),OpenChronosViews:require("../src/views.js"),OpenChronosImports:require("../src/imports.js"),addEventListener(){}};
 // Required modules use this realm; share Date so instanceof checks match a browser.
 const context={Date,window,document:{getElementById:id=>elements.get(id)??null,createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag)},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},setInterval(){},crypto:{randomUUID:()=>"manual-unique"}};
 vm.runInNewContext(scripts[0][1],context,{filename:"index-inline.js"});
 return {get:id=>elements.get(id),storage};
}
function run(){
 const key="openchronos.records.v2";
 const t=boot(),$=t.get;
 assert.equal($("count").textContent,0);
 $("demo").onclick();assert.equal($("count").textContent,3);
 $("demo").onclick();assert.equal($("count").textContent,3);
 $("complete-next").onclick();assert.equal($("count").textContent,2);
 assert.equal(JSON.parse(t.storage.get(key)).filter(r=>r.status==="completed").length,1);
 $("archive").children[0].children.at(-1).onclick();assert.equal($("count").textContent,3);
 $("view-mode").value="ring";$("view-mode").onchange();assert.equal($("time-chart").attrs.viewBox,"0 0 240 240");
 $("name").value="Fictional manual responsibility";$("form").onsubmit({preventDefault(){}});assert.equal($("count").textContent,4);
 $("make-prompt").onclick();assert.ok(!$("ai-prompt").value.includes("Fictional manual responsibility"));
 $("sample-import").onclick();$("fictional-confirm").checked=true;$("preview-import").onclick();assert.equal($("apply-import").disabled,false);$("apply-import").onclick();assert.equal($("count").textContent,6);
 const restarted=boot(Object.fromEntries(t.storage));assert.equal(restarted.get("count").textContent,6);
 const bad=boot({[key]:"broken JSON"});assert.equal(bad.get("storage-warning").hidden,false);bad.get("demo").onclick();assert.equal(bad.storage.get(key),"broken JSON");
 console.log("PASS DOM contract: empty state, sample idempotence, completion, restoration, ring view, manual entry, AI exclusion, import, reload and corrupt storage preservation");
}
module.exports={boot,run};if(require.main===module)run();
