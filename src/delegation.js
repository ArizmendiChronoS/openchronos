"use strict";
// Preparation only. Inputs are normalized synthetic snapshots, not raw account data.
const {createHash}=require("node:crypto");
const {dayNumber}=require("./engine.js");
const VERSION="offline-policy-v1";
const copy=x=>JSON.parse(JSON.stringify(x));
function canonical(x){
 if(Array.isArray(x))return "["+x.map(canonical).join(",")+"]";
 if(x&&typeof x==="object")return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
 return JSON.stringify(x);
}
const digest=x=>createHash("sha256").update(canonical(x)).digest("hex");
const text=x=>typeof x==="string"&&x.trim().length>0;
const timestamp=x=>typeof x==="string"&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().replace('.000Z','Z')===x.replace('.000Z','Z');
function createDelegator({policy="adaptive",semantic,ttlMs=60000,maxAttempts=2,checkpoint}={}){
 if(!["deterministic","fixed","adaptive"].includes(policy))throw Error("Unknown policy");
 if(!Number.isFinite(ttlMs)||ttlMs<=0||!Number.isInteger(maxAttempts)||maxAttempts<1||maxAttempts>3)throw Error("Invalid bounds");
 // Checkpoints are trusted local state, not an import format for untrusted callers.
 const state=checkpoint?copy(checkpoint):{version:VERSION,lastNow:null,cache:{},sources:{},contexts:{},failures:{}};
 if(state.version!==VERSION||!state.cache||!state.sources||!state.contexts||!state.failures||(state.lastNow!==null&&!Number.isFinite(state.lastNow)))throw Error("Incompatible checkpoint");
 function prepare(snapshot,now){
  const started=performance.now();
  const metrics={snapshotReads:1,sourceBytes:Buffer.byteLength(JSON.stringify(snapshot)),semanticInvocations:0,cacheHits:0,validationPasses:0};
  const finish=(status,reason,candidate=null)=>({status,reason,candidate,authority:"none",metrics:{...metrics,localLatencyMs:performance.now()-started}});
  if(!timestamp(now))return finish("blocked","invalid-clock");
  const clock=Date.parse(now);
  if(state.lastNow!==null&&clock<state.lastNow)return finish("blocked","clock-regression");
  state.lastNow=clock;
  if(!snapshot||!text(snapshot.id)||!Number.isInteger(snapshot.contextRevision)||snapshot.contextRevision<1||!["decide","review","explore"].includes(snapshot.lane)||!Array.isArray(snapshot.sources)||snapshot.sources.length<1)return finish("blocked","invalid-snapshot");
  if(snapshot.complete!==true)return finish("blocked","reconcile-required");
  if(snapshot.conflict===true)return finish("clarify","source-conflict");
  const sources=[...snapshot.sources].sort((a,b)=>String(a.id).localeCompare(String(b.id)));
  const ids=new Set();
  for(const s of sources){
   if(!text(s.id)||ids.has(s.id)||!Number.isInteger(s.revision)||s.revision<1||!text(s.text)||!timestamp(s.observedAt)||!timestamp(s.expiresAt))return finish("blocked","invalid-source");
   ids.add(s.id);
   if(Date.parse(s.observedAt)>clock||Date.parse(s.expiresAt)<=clock||Date.parse(s.expiresAt)<=Date.parse(s.observedAt))return finish("blocked","source-not-fresh");
   const key=JSON.stringify([snapshot.id,s.id]),old=state.sources[key];
   const hash=digest({text:s.text,structured:s.structured??null});
   if(old&&(s.revision<old.revision||(s.revision===old.revision&&hash!==old.hash)))return finish("blocked","source-version-conflict");
  }
  const stateKey=JSON.stringify([snapshot.id]);
  const prior=state.contexts[stateKey];
  const fingerprint=digest({version:VERSION,context:snapshot.contextRevision,id:snapshot.id,lane:snapshot.lane,sources});
  if(prior&&(snapshot.contextRevision<prior.revision||(snapshot.contextRevision===prior.revision&&fingerprint!==prior.fingerprint)))return finish("blocked","context-version-conflict");
  // Commit validated source metadata together, never partially on a failed batch.
  for(const s of sources)state.sources[JSON.stringify([snapshot.id,s.id])]={revision:s.revision,hash:digest({text:s.text,structured:s.structured??null})};
  state.contexts[stateKey]={revision:snapshot.contextRevision,fingerprint};
  function validate(c){
   metrics.validationPasses++;
   if(!c||!text(c.nextAction)||c.nextAction.length>500||!text(c.quote)||!text(c.sourceId)||!Object.keys(c).every(k=>["nextAction","dueDate","quote","sourceId"].includes(k)))throw Error("Invalid candidate");
   dayNumber(c.dueDate);
   const source=sources.find(s=>s.id===c.sourceId);
   if(!source||!source.text.includes(c.quote))throw Error("Unsupported evidence");
   // Exact quotation is structural support only; semantic review is still required.
   return {...copy(c),lane:snapshot.lane,responsibilityId:snapshot.id,sourceRevision:source.revision,contextRevision:snapshot.contextRevision,reviewRequired:true};
  }
  const cached=state.cache[stateKey];
  if(policy==="adaptive"&&cached?.fingerprint===fingerprint&&clock<cached.expiresAt){
   try{const c=validate(cached.raw);metrics.cacheHits++;return finish("prepared","cache",c)}catch{delete state.cache[stateKey]}
  }
  const typed=sources.filter(s=>s.structured);
  const dates=new Set(typed.map(s=>s.structured.dueDate));
  if(dates.size>1)return finish("clarify","conflicting-deadlines");
  let raw,method;
  if(policy!=="fixed"&&typed.length===sources.length){
   const actions=new Set(typed.map(s=>s.structured.nextAction));
   if(actions.size>1)return finish("clarify","conflicting-actions");
   const s=typed[0];raw={...s.structured,sourceId:s.id,quote:s.text};method="rules";
  }else if(policy==="deterministic")return finish("clarify","semantic-review-needed");
  else{
   // Same bounded adapter and retry budget for fixed and adaptive policies.
   if(typeof semantic!=="function")return finish("clarify","semantic-unavailable");
   const failure=state.failures[stateKey];
   if(failure?.fingerprint===fingerprint&&failure.attempts>=maxAttempts)return finish("blocked","semantic-failed");
   const used=failure?.fingerprint===fingerprint?failure.attempts:0;
   for(let attempt=used;attempt<maxAttempts;attempt++){
    metrics.semanticInvocations++;
    try{raw=semantic(copy({id:snapshot.id,sources}));delete state.failures[stateKey];break}catch{
     state.failures[stateKey]={fingerprint,attempts:attempt+1};
     if(attempt===maxAttempts-1)return finish("blocked","semantic-failed");
    }
   }
   method="authored-stub";
  }
  try{
   const candidate=validate(raw);
   if(policy==="adaptive")state.cache[stateKey]={fingerprint,raw:copy(raw),expiresAt:Math.min(clock+ttlMs,...sources.map(s=>Date.parse(s.expiresAt)))};
   return finish("prepared",method,candidate);
  }catch{return finish("clarify","candidate-invalid")}
 }
 return Object.freeze({prepare,checkpoint:()=>copy(state)});
}
function signedHumanSeconds({saved,preparation=0,review=0,correction=0,training=0,maintenance=0,interruptionRecovery=0}){
 const values=[saved,preparation,review,correction,training,maintenance,interruptionRecovery];
 if(values.some(x=>!Number.isFinite(x)||x<0))throw Error("Expected finite nonnegative time components");
 return saved-preparation-review-correction-training-maintenance-interruptionRecovery;
}
module.exports={createDelegator,signedHumanSeconds,VERSION,digest};
