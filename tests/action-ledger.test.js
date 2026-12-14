"use strict";
const create=require("../src/action-ledger.js");
function testLedger(create){
 const results=[];
 function test(name,fn){try{fn();results.push({name,passed:true})}catch(e){results.push({name,passed:false,error:String(e)})}}
 function eq(a,b){if(a!==b)throw new Error("Expected "+b+", got "+a)}
 function throws(fn){let caught=false;try{fn()}catch{caught=true}if(!caught)throw new Error("Expected rejection")}
 function fixture(){const l=create();l.prepare({id:"a",responsibilityId:"r",source:"fictional-message",destination:"fictional studio",content:"Confirm return hours"});return l}
 test("preparation is not authorization",()=>{const l=fixture();eq(l.get("a").status,"prepared");throws(()=>l.beginSimulation("a",1))});
 test("revision invalidates stale authorization",()=>{const l=fixture();l.revise("a",1,{destination:"fictional library",content:"Confirm opening hours"});throws(()=>l.authorize("a",1));eq(l.authorize("a",2).proposal.content,"Confirm opening hours")});
 test("rejected action cannot execute",()=>{const l=fixture();l.reject("a",1);throws(()=>l.authorize("a",1));throws(()=>l.beginSimulation("a",1))});
 test("duplicate action IDs rejected",()=>{const l=fixture();throws(()=>l.prepare(l.get("a").proposal))});
 test("authorized payload cannot be revised",()=>{const l=fixture();l.authorize("a",1);throws(()=>l.revise("a",1,{destination:"other",content:"other"}))});
 test("simulation cannot start twice",()=>{const l=fixture();l.authorize("a",1);l.beginSimulation("a",1);throws(()=>l.beginSimulation("a",1))});
 test("outcome requires simulation start",()=>{const l=fixture();throws(()=>l.recordSimulation("a",1,"success"))});
 test("unknown outcome retained without success claim",()=>{const l=fixture();l.authorize("a",1);l.beginSimulation("a",1);eq(l.recordSimulation("a",1,"unknown").outcome,"unknown")});
 test("success is explicitly simulated and not responsibility completion",()=>{const l=fixture();l.authorize("a",1);l.beginSimulation("a",1);const e=l.recordSimulation("a",1,"success");eq(e.status,"simulation-recorded");eq(e.proposal.responsibilityId,"r");eq(e.responsibilityCompleted,undefined)});
 test("recorded outcome cannot be overwritten",()=>{const l=fixture();l.authorize("a",1);l.beginSimulation("a",1);l.recordSimulation("a",1,"failure");throws(()=>l.recordSimulation("a",1,"success"))});
 test("returned proposal cannot be mutated",()=>{const l=fixture();eq(Object.isFrozen(l.get("a").proposal),true);eq(Object.isFrozen(l.get("a")),true)});
 test("missing provenance rejected",()=>{const l=create();throws(()=>l.prepare({id:"a",responsibilityId:"r",destination:"d",content:"c"}))});
 return results;
}
const results=testLedger(create);
for(const r of results)console.log((r.passed?"PASS ":"FAIL ")+r.name+(r.error?": "+r.error:""));
if(results.some(r=>!r.passed))process.exitCode=1;
