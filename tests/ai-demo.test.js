"use strict";
const {planDemo,openAIProvider}=require("../server/ai-demo.js");
async function run(){
 let passed=0,failed=0;
 async function test(name,fn){try{await fn();console.log("PASS "+name);passed++}catch(e){console.log("FAIL "+name+": "+e.message);failed++}}
 function assert(x){if(!x)throw Error("Assertion failed")}
 async function rejects(fn){let rejected=false;try{await fn()}catch{rejected=true}assert(rejected)}
 const json=JSON.stringify({suggestions:[{ref:"example-1",step:"Check the return date",reason:"Recorded due date is today"}]});
 const provider=async()=>json;
 await test("consent required before provider call",async()=>{let called=false;await rejects(()=>planDemo({provider:async()=>{called=true;return json}}));assert(!called)});
 await test("fixed demo context and source linkage",async()=>{const out=await planDemo({consent:true,provider:async prompt=>{assert(prompt.includes("fictional library book"));return json}});assert(out[0].source==="example-reminder")});
 await test("rejects unknown model reference",()=>rejects(()=>planDemo({consent:true,provider:async()=>JSON.stringify({suggestions:[{ref:"invented",step:"Do this",reason:"Because"}]})})));
 await test("bounds suggestion count",()=>rejects(()=>planDemo({consent:true,limit:3,provider})));
 await test("provider errors propagate without fake results",()=>rejects(()=>planDemo({consent:true,provider:async()=>{throw Error("offline")}})));
 await test("REST provider accepts mocked structured output",async()=>{const mock=async(url,opts)=>{const body=JSON.parse(opts.body);assert(url==="https://api.openai.com/v1/responses"&&body.store===false&&body.text.format.strict===true);return {ok:true,json:async()=>({status:"completed",output:[{type:"message",content:[{type:"output_text",text:json}]}]})}};const p=openAIProvider({apiKey:"test-not-a-real-key",model:"mock-model",fetchImpl:mock});assert((await planDemo({consent:true,provider:p})).length===1)});
 await test("REST provider rejects mocked error response",()=>rejects(()=>openAIProvider({apiKey:"test-not-a-real-key",model:"mock-model",fetchImpl:async()=>({ok:false})})("fictional")));
 console.log(passed+" passed, "+failed+" failed");if(failed)process.exitCode=1;
}
module.exports=run();
