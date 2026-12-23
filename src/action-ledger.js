// In-memory synthetic action lifecycle; no external execution or identity verification.
"use strict";
function createActionLedger(){
 const entries=new Map();
 function requireText(v){if(typeof v!=="string"||!v.trim())throw new TypeError("Expected nonempty text");return v}
 function proposal(p){return Object.freeze({id:requireText(p.id),responsibilityId:requireText(p.responsibilityId),source:requireText(p.source),destination:requireText(p.destination),content:requireText(p.content)})}
 function get(id){const e=entries.get(id);if(!e)throw new Error("Unknown action");return e}
 function check(id,revision,status){const e=get(id);if(e.revision!==revision||e.status!==status)throw new Error("Stale or invalid transition");return e}
 function put(e){const frozen=Object.freeze(e);entries.set(e.proposal.id,frozen);return frozen}
 function prepare(p){const v=proposal(p);if(entries.has(v.id))throw new Error("Duplicate action");return put({proposal:v,revision:1,status:"prepared",outcome:null})}
 function revise(id,revision,changes){const e=check(id,revision,"prepared");return put({proposal:proposal({...e.proposal,destination:changes.destination,content:changes.content}),revision:revision+1,status:"prepared",outcome:null})}
 function reject(id,revision){const e=check(id,revision,"prepared");return put({...e,status:"rejected"})}
 function authorize(id,revision){const e=check(id,revision,"prepared");return put({...e,status:"authorized"})}
 // Revocation blocks a future start. An in-flight attempt still needs an observed outcome.
 function revoke(id,revision){const e=get(id);if(e.revision!==revision||!["authorized","simulating"].includes(e.status)||e.authorizationRevoked)throw new Error("Stale or invalid revocation");return put({...e,status:e.status==="authorized"?"revoked":"simulating",authorizationRevoked:true})}
 function beginSimulation(id,revision){const e=check(id,revision,"authorized");return put({...e,status:"simulating"})}
 function recordSimulation(id,revision,outcome){const e=check(id,revision,"simulating");if(!["success","failure","unknown"].includes(outcome))throw new Error("Invalid outcome");return put({...e,status:"simulation-recorded",outcome})}
 return Object.freeze({prepare,revise,reject,authorize,revoke,beginSimulation,recordSimulation,get});
}
if(typeof module==="object"&&module.exports)module.exports=createActionLedger;
