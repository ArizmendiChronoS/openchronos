(function(root){"use strict";const createViews=function createViews(){
 function timeline(groups){
  const keys=["overdue","today","next7","next30","later"];
  if(!groups||keys.some(k=>!Array.isArray(groups[k])))throw new TypeError("Invalid groups");
  const days=Array.from({length:31},(_,day)=>({day,records:[]}));
  const overdue=[],later=[];
  for(const key of keys)for(const r of groups[key]){
   if(!r||!Number.isInteger(r.days))throw new TypeError("Invalid day distance");
   if(r.days<0)overdue.push(r);else if(r.days>30)later.push(r);else days[r.days].records.push(r);
  }
  return {days,overdue,later};
 }
 function point(day,radius=80){
  if(!Number.isInteger(day)||day<0||day>30||!Number.isFinite(radius)||radius<=0)throw new RangeError("Invalid ring coordinates");
  const angle=day/31*Math.PI*2-Math.PI/2;
  return {x:Math.cos(angle)*radius,y:Math.sin(angle)*radius};
 }
 return {timeline,point};
};const V=createViews();if(typeof module==="object"&&module.exports)module.exports=V;else root.OpenChronosViews=V;})(typeof globalThis!=="undefined"?globalThis:this);
