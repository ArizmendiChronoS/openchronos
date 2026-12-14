"use strict";
// A fictional prepared briefing; no CLI input, inference, approvals or side effects.
const {createDelegator}=require("../src/delegation.js");
const snapshot={id:"fictional-atlas",contextRevision:1,complete:true,lane:"decide",sources:[{
 id:"fictional-library",revision:1,text:"Fictional library: return the atlas by 2026-12-20.",
 observedAt:"2026-12-16T08:00:00Z",expiresAt:"2026-12-16T10:00:00Z",
 structured:{dueDate:"2026-12-20",nextAction:"Put the atlas by the door for its return"}
}]};
const result=createDelegator().prepare(snapshot,"2026-12-16T09:00:00Z");
if(result.status!=="prepared")throw Error(result.reason);
console.log("One thing to consider: return the fictional library atlas by "+result.candidate.dueDate+".");
console.log("Prepared next step: "+result.candidate.nextAction+".");
console.log("Source: "+result.candidate.quote);
console.log("Review this interpretation. You may reject or revise it. No action has been authorized or executed.");
