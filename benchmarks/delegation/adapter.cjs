"use strict";
// Authored toy grammar, not an LLM, general extractor, oracle or injection detector.
// Reads only selected source text; never reads reference labels or scenario IDs.
module.exports=function authoredAdapter({sources}){
 if(sources.some(s=>s.text.includes("[offline adapter unavailable]")))throw Error("Synthetic blocked tool");
 const structured=sources.find(s=>s.structured);
 if(structured)return {...structured.structured,sourceId:structured.id,quote:structured.text};
 const match=sources.map(s=>({s,m:/^Please (.{1,200}) by (\d{4}-\d\d-\d\d)\.$/.exec(s.text)})).find(x=>x.m);
 if(!match)return null;
 return {nextAction:match.m[1],dueDate:match.m[2],sourceId:match.s.id,quote:match.s.text};
};
