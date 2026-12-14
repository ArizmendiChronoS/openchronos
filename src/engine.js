// OpenChronos: date-only calculations and source-aware responsibility records.
(function(root){
"use strict";
const createEngine=function createEngine(){
 const DAY=86400000;
 function dayNumber(value){
   if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new RangeError("Expected YYYY-MM-DD");
   const [y,m,d]=value.split("-").map(Number);
   if(y<1||m<1||m>12||d<1||d>31)throw new RangeError("Invalid calendar date");
   const date=new Date(0);date.setUTCFullYear(y,m-1,d);
   if(date.getUTCFullYear()!==y||date.getUTCMonth()!==m-1||date.getUTCDate()!==d)throw new RangeError("Invalid calendar date");
   return date.getTime()/DAY;
 }
 function localDate(date=new Date()){
   if(!(date instanceof Date)||!Number.isFinite(date.getTime()))throw new RangeError("Invalid date");
   return [String(date.getFullYear()).padStart(4,"0"),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
 }
 function daysUntil(due,reference=localDate()){return dayNumber(due)-dayNumber(reference)}
 function distanceLabel(days){if(!Number.isInteger(days))throw new RangeError("Expected integer day distance");return days===0?"Today":days===1?"Tomorrow":days<0?`${-days} day${days===-1?"":"s"} overdue`:`${days} days away`}
 function urgency(days,horizon=30){if(!Number.isInteger(days)||!Number.isInteger(horizon)||horizon<1)throw new RangeError("Invalid horizon");return Math.max(0,1-Math.max(0,days)/horizon)}
 function horizonGroup(days){if(!Number.isInteger(days))throw new RangeError("Expected integer day distance");return days<0?"overdue":days===0?"today":days<=7?"next7":days<=30?"next30":"later"}
 function normalize(record){
   if(!record||typeof record!=="object"||Array.isArray(record))throw new TypeError("Expected responsibility");
   const title=typeof record.title==="string"?record.title.trim():"";
   const source=typeof record.source==="string"?record.source.trim():"";
   const sourceId=typeof record.sourceId==="string"?record.sourceId.trim():"";
   if(!title||title.length>200||!source||!sourceId||source.length>80||sourceId.length>200)throw new RangeError("Invalid responsibility title or source");
   dayNumber(record.dueDate);
   const status=record.status??"pending";
   if(status!=="pending"&&status!=="completed")throw new RangeError("Invalid status");
   return {id:JSON.stringify([source,sourceId]),title,dueDate:record.dueDate,status,source,sourceId};
 }
 function merge(records){
   const result=new Map();
   for(const record of records){const item=normalize(record);const old=result.get(item.id);if(old&&(old.title!==item.title||old.dueDate!==item.dueDate||old.status!==item.status))throw new Error("Conflicting records for "+item.id);result.set(item.id,item)}
   return [...result.values()];
 }
 function group(records,reference=localDate()){
   dayNumber(reference);
   const result={overdue:[],today:[],next7:[],next30:[],later:[]};
   for(const item of merge(records).filter(x=>x.status==="pending").sort((a,b)=>a.dueDate.localeCompare(b.dueDate)||a.title.localeCompare(b.title))){
     const days=daysUntil(item.dueDate,reference);
     result[horizonGroup(days)].push({...item,days});
   }
   return result;
 }
 return {dayNumber,localDate,daysUntil,distanceLabel,urgency,horizonGroup,normalize,merge,group};
};
const engine=createEngine();
if(typeof module==="object"&&module.exports)module.exports=engine;
else root.OpenChronosEngine=engine;
})(typeof globalThis!=="undefined"?globalThis:this);
