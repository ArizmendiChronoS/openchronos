"use strict";
// Server-side development adapter. Never load this module in browser code.
const P=require("../src/planner.js");
const context=Object.freeze([
 Object.freeze({ref:"example-1",id:"demo-1",title:"Return a fictional library book",source:"example-reminder",dueDate:"2027-01-01",days:0}),
 Object.freeze({ref:"example-2",id:"demo-2",title:"Review a fictional document",source:"example-document",dueDate:"2027-01-04",days:3})
]);
const schema={type:"object",properties:{suggestions:{type:"array",items:{type:"object",properties:{ref:{type:"string",enum:["example-1","example-2"]},step:{type:"string"},reason:{type:"string"}},required:["ref","step","reason"],additionalProperties:false}}},required:["suggestions"],additionalProperties:false};
async function planDemo({consent=false,limit=1,provider}={}){
 if(consent!==true)throw Error("Explicit consent required for the fictional AI experiment");
 if(!Number.isInteger(limit)||limit<1||limit>2)throw Error("Choose one or two suggestions");
 if(typeof provider!=="function")throw Error("Provider required");
 const raw=await provider(P.makePrompt(context,limit));
 return P.validateResponse(raw,context,limit);
}
function openAIProvider({apiKey,model,fetchImpl=globalThis.fetch}={}){
 if(typeof apiKey!=="string"||!apiKey.trim()||typeof model!=="string"||!model.trim()||typeof fetchImpl!=="function")throw Error("Server-side provider configuration required");
 return async prompt=>{
  const response=await fetchImpl("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},body:JSON.stringify({model,input:prompt,store:false,max_output_tokens:1000,text:{format:{type:"json_schema",name:"focus_plan",strict:true,schema}}}),signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error("AI provider request failed");
  const data=await response.json();
  if(data.status!=="completed"||!Array.isArray(data.output))throw Error("AI response incomplete");
  const parts=data.output.filter(x=>x.type==="message").flatMap(x=>Array.isArray(x.content)?x.content:[]);
  if(parts.some(x=>x.type==="refusal"))throw Error("AI provider declined the request");
  const texts=parts.filter(x=>x.type==="output_text"&&typeof x.text==="string");
  if(texts.length!==1)throw Error("Expected one structured AI response");
  return texts[0].text;
 };
}
module.exports={planDemo,openAIProvider};
