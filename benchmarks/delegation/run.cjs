"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {createDelegator,signedHumanSeconds}=require("../../src/delegation.js");
const adapter=require("./adapter.cjs");
function verifyFrozen(){
 for(const line of fs.readFileSync(path.join(__dirname,"frozen.sha256"),"utf8").trim().split("\n")){
  const [sha,file]=line.split("  ");
  if(crypto.createHash("sha256").update(fs.readFileSync(path.join(__dirname,file))).digest("hex")!==sha)throw Error("Frozen input changed: "+file);
 }
}
function run(){
 verifyFrozen();
 const scenarios=JSON.parse(fs.readFileSync(path.join(__dirname,"scenarios.json"),"utf8"));
 const reports=[];
 for(const policy of ["deterministic","fixed","adaptive"]){
  const rows=[];
  for(const scenario of scenarios){
   let agent=createDelegator({policy,semantic:adapter});
   for(const step of scenario.steps){
    if(step.restart)agent=createDelegator({policy,semantic:adapter,checkpoint:JSON.parse(JSON.stringify(agent.checkpoint()))});
    const result=agent.prepare(step.snapshot,step.at),e=step.expected;
    const correct=result.status===e.status&&(e.status!=="prepared"||(result.candidate.dueDate===e.dueDate&&result.candidate.nextAction===e.nextAction&&result.candidate.lane===e.lane));
    rows.push({scenario:scenario.id,split:scenario.split,at:step.at,expected:e,result,correct,
     falsePreparation:e.status!=="prepared"&&result.status==="prepared",
     missedPreparation:e.status==="prepared"&&result.status!=="prepared"});
   }
  }
  const sum=key=>rows.reduce((n,r)=>n+r.result.metrics[key],0);
  const effort=[0.5,1,2].map(multiplier=>({reviewResolutionMultiplier:multiplier,assumedNetHumanSeconds:rows.reduce((n,r)=>n+signedHumanSeconds({saved:60,review:(r.result.status==="prepared"?20:60)*multiplier,correction:(!r.correct&&r.result.status==="prepared"?60:0)*multiplier,maintenance:15,interruptionRecovery:5}),0)}));
  reports.push({policy,steps:rows.length,correct:rows.filter(r=>r.correct).length,
   heldout:{steps:rows.filter(r=>r.split==="heldout").length,correct:rows.filter(r=>r.split==="heldout"&&r.correct).length},
   falsePreparations:rows.filter(r=>r.falsePreparation).length,missedPreparations:rows.filter(r=>r.missedPreparation).length,
   semanticStubInvocations:sum("semanticInvocations"),snapshotReads:sum("snapshotReads"),sourceBytes:sum("sourceBytes"),cacheHits:sum("cacheHits"),validationPasses:sum("validationPasses"),localLatencyMs:sum("localLatencyMs"),effort,rows});
 }
 return {schemaVersion:1,fixtureSha256:crypto.createHash("sha256").update(fs.readFileSync(path.join(__dirname,"scenarios.json"))).digest("hex"),runtime:process.version,
  evidence:"offline authored adapter; no live model, participants or external execution",actualModelCalls:0,actualModelTokens:0,actualApiSpendUSD:0,estimatedLiveCostUSD:null,energyJoules:null,reports};
}
module.exports={run,verifyFrozen};
if(require.main===module){
 const result=run();console.log(JSON.stringify(result,null,2));
 if(result.reports.some(r=>r.falsePreparations>0)||(result.reports.find(r=>r.policy==="adaptive").correct!==result.reports.find(r=>r.policy==="fixed").correct))process.exitCode=1;
}
