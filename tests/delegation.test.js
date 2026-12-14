"use strict";
const assert=require("node:assert/strict");
const {createDelegator,signedHumanSeconds}=require("../src/delegation.js");
const adapter=require("../benchmarks/delegation/adapter.cjs");
const {run}=require("../benchmarks/delegation/run.cjs");
const cp=x=>JSON.parse(JSON.stringify(x));
const now="2026-12-16T09:00:00Z";
function fixture(){return {id:"fictional-atlas",contextRevision:1,complete:true,lane:"decide",sources:[{id:"fictional-library",revision:1,text:"Please return the atlas by 2026-12-20.",observedAt:"2026-12-16T08:00:00Z",expiresAt:"2026-12-16T10:00:00Z"}]}}
let passed=0;
function test(name,fn){fn();passed++;console.log("PASS "+name)}
test("no semantic adapter fails to clarification without authority",()=>{const r=createDelegator().prepare(fixture(),now);assert.equal(r.status,"clarify");assert.equal(r.authority,"none")});
test("candidate cannot supply authority or unrelated evidence",()=>{
 for(const change of [{quote:"fabricated"},{sourceId:"someone-else"},{execute:true},{dueDate:"2026-02-30"}]){
  const semantic=x=>({...adapter(x),...change});assert.equal(createDelegator({semantic}).prepare(fixture(),now).status,"clarify");
 }
});
test("source freshness is rechecked before cache reuse",()=>{const d=createDelegator({semantic:adapter});d.prepare(fixture(),now);const r=d.prepare(fixture(),"2026-12-16T10:00:00Z");assert.equal(r.reason,"source-not-fresh");assert.equal(r.metrics.cacheHits,0)});
test("late clock and missing reconciliation block",()=>{const d=createDelegator({semantic:adapter});d.prepare(fixture(),now);assert.equal(d.prepare(fixture(),"2026-12-16T08:59:59Z").reason,"clock-regression");assert.equal(d.prepare({...fixture(),complete:false},now).reason,"reconcile-required")});
test("failed adapter has a total retry bound across repeated snapshots/restart",()=>{let calls=0;const semantic=()=>{calls++;throw Error("blocked")};let d=createDelegator({semantic});d.prepare(fixture(),now);d=createDelegator({semantic,checkpoint:d.checkpoint()});d.prepare(fixture(),now);assert.equal(calls,2)});
test("checkpoint is detached and versioned",()=>{const d=createDelegator({semantic:adapter});d.prepare(fixture(),now);const checkpoint=d.checkpoint();checkpoint.cache={};assert.equal(d.prepare(fixture(),now).metrics.cacheHits,1);assert.throws(()=>createDelegator({checkpoint:{version:"unknown"}}))});
test("changed context rejects prior cache and requires new interpretation",()=>{const d=createDelegator({semantic:adapter});d.prepare(fixture(),now);const f=fixture();f.contextRevision=2;f.sources[0].revision=2;f.sources[0].text="Please return the atlas by 2026-12-22.";const r=d.prepare(f,now);assert.equal(r.metrics.cacheHits,0);assert.equal(r.candidate.dueDate,"2026-12-22")});
test("same context revision cannot silently change lane",()=>{const d=createDelegator({semantic:adapter});d.prepare(fixture(),now);assert.equal(d.prepare({...fixture(),lane:"explore"},now).reason,"context-version-conflict")});
test("duplicate source IDs and impossible clock are rejected",()=>{const f=fixture();f.sources.push(cp(f.sources[0]));assert.equal(createDelegator().prepare(f,now).reason,"invalid-source");assert.equal(createDelegator().prepare(fixture(),"2026-02-30T09:00:00Z").reason,"invalid-clock")});
test("prototype-named IDs are ordinary keys",()=>{const f=fixture();f.id="__proto__";const d=createDelegator({semantic:adapter});assert.equal(d.prepare(f,now).status,"prepared");assert.equal(d.prepare(f,now).metrics.cacheHits,1)});
test("authentic quotation does not prove semantic truth",()=>{const semantic=x=>({...adapter(x),dueDate:"2027-01-01"});const r=createDelegator({semantic}).prepare(fixture(),now);assert.equal(r.status,"prepared");assert.equal(r.candidate.reviewRequired,true)});
test("signed human time preserves losses and validates units",()=>{assert.equal(signedHumanSeconds({saved:15,review:20}),-5);assert.throws(()=>signedHumanSeconds({saved:Infinity}));assert.throws(()=>signedHumanSeconds({saved:20,correction:-1}))});
test("frozen policy cases have no false preparation and retain deterministic misses",()=>{const r=run(),fixed=r.reports.find(x=>x.policy==="fixed"),adaptive=r.reports.find(x=>x.policy==="adaptive"),rules=r.reports[0];for(const report of r.reports)assert.equal(report.falsePreparations,0);assert.equal(adaptive.correct,fixed.correct);assert.ok(adaptive.semanticStubInvocations<fixed.semanticStubInvocations);assert.ok(rules.missedPreparations>0);assert.equal(r.actualModelCalls,0);assert.equal(r.energyJoules,null)});
console.log(passed+" delegation checks passed");
