(function(root){"use strict";const createImports=function createImports(E){
 const kinds=new Set(["calendar","reminder","document","bill"]);
 function parse(raw){
  if(typeof raw!=="string"||raw.length>100000)throw new RangeError("Use JSON under 100,000 characters");
  let doc;try{doc=JSON.parse(raw)}catch{throw new Error("Invalid JSON")}
  if(!doc||doc.version!==1||doc.fictional!==true||!Array.isArray(doc.records)||doc.records.length<1||doc.records.length>100)throw new Error("Expected version 1 fictional bundle with 1–100 records");
  const rows=doc.records.map((r,i)=>{
   if(!r||!kinds.has(r.kind)||typeof r.sourceId!=="string"||typeof r.title!=="string")throw new Error("Invalid record "+(i+1));
   return E.normalize({source:"import-"+r.kind,sourceId:r.sourceId,title:r.title,dueDate:r.dueDate,status:r.status??"pending"});
  });
  return E.merge(rows);
 }
 function preview(existing,raw){
  const incoming=parse(raw),prior=E.merge(existing),merged=E.merge([...prior,...incoming]);
  return {incoming,added:merged.length-prior.length,duplicates:incoming.length-(merged.length-prior.length),merged};
 }
 return {parse,preview};
};if(typeof module==="object"&&module.exports)module.exports=createImports(require("./engine.js"));else root.OpenChronosImports=createImports(root.OpenChronosEngine);})(typeof globalThis!=="undefined"?globalThis:this);
