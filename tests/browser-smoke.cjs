"use strict";
// Requires Playwright and a separately running local HTTP server.
// Run with: node tests/browser-smoke.cjs
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
async function main(){
 const browser=await chromium.launch();
 try{
  const context=await browser.newContext({viewport:{width:375,height:812},isMobile:true,deviceScaleFactor:2,hasTouch:true});
  const page=await context.newPage();
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:8000/",{waitUntil:"load"});
  await page.getByRole("button",{name:"Load example data",exact:true}).click();
  assert.equal(await page.locator("#count").textContent(),"3");
  await page.getByRole("button",{name:"Complete next responsibility",exact:true}).click();
  assert.equal(await page.locator("#count").textContent(),"2");
  await page.locator("#completed-details summary").click();
  await page.getByRole("button",{name:"Restore Return a library book",exact:true}).click();
  assert.equal(await page.locator("#count").textContent(),"3");
  await page.locator("#visual-details summary").click();
  await page.getByLabel("Time view",{exact:true}).selectOption("ring");
  assert.equal(await page.locator("#time-chart").getAttribute("viewBox"),"0 0 240 240");
  await page.getByLabel("What needs to happen?",{exact:true}).fill("Fictional browser test");
  await page.getByRole("button",{name:"Add responsibility",exact:true}).click();
  assert.equal(await page.locator("#count").textContent(),"4");
  await page.reload();assert.equal(await page.locator("#count").textContent(),"4");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"Unexpected horizontal overflow");
  await page.keyboard.press("Tab");
  assert.ok(await page.evaluate(()=>document.activeElement!==document.body),"Keyboard focus missing");
  assert.deepEqual(errors,[]);
  console.log("PASS mobile Chromium smoke test");
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
