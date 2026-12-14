"use strict";
const engine=require("../src/engine.js");
const testSuite=function testSuite(e){
 const results=[];
 function test(name,fn){try{fn();results.push({name,passed:true})}catch(err){results.push({name,passed:false,error:String(err)})}}
 function equal(a,b){if(JSON.stringify(a)!==JSON.stringify(b))throw new Error(`Expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`)}
 function throws(fn){let failed=false;try{fn()}catch{failed=true}if(!failed)throw new Error("Expected rejection")}
 const sample=(overrides={})=>({title:"Library book",dueDate:"2027-01-01",source:"demo-calendar",sourceId:"event-1",...overrides});
 test("today and tomorrow",()=>equal([e.daysUntil("2026-12-31","2026-12-31"),e.daysUntil("2027-01-01","2026-12-31")],[0,1]));
 test("overdue",()=>equal(e.daysUntil("2026-12-30","2026-12-31"),-1));
 test("leap year",()=>equal(e.daysUntil("2028-03-01","2028-02-28"),2));
 test("invalid dates rejected",()=>{for(const d of ["2027-02-29","2026-04-31","2026-13-01","2026-1-1","0000-01-01"])throws(()=>e.dayNumber(d))});
 test("spring daylight-saving boundary",()=>equal(e.daysUntil("2027-03-15","2027-03-13"),2));
 test("fall daylight-saving boundary",()=>equal(e.daysUntil("2027-11-08","2027-11-06"),2));
 test("labels",()=>equal([-2,-1,0,1,2].map(e.distanceLabel),["2 days overdue","1 day overdue","Today","Tomorrow","2 days away"]));
 test("urgency bounds",()=>equal([-1,0,15,30,31].map(x=>e.urgency(x)),[1,1,0.5,0,0]));
 test("horizon boundaries",()=>equal([-1,0,1,7,8,30,31].map(e.horizonGroup),["overdue","today","next7","next7","next30","next30","later"]));
 test("normalization preserves provenance",()=>{const x=e.normalize(sample());equal([x.source,x.sourceId,x.status],["demo-calendar","event-1","pending"])});
 test("invalid responsibility rejected",()=>{throws(()=>e.normalize(sample({title:" "})));throws(()=>e.normalize(sample({status:"unknown"})))});
 test("deduplicates identical source records",()=>equal(e.merge([sample(),sample()]).length,1));
 test("distinct sources are not silently merged",()=>equal(e.merge([sample(),sample({source:"demo-reminder"})]).length,2));
 test("conflicts require review",()=>throws(()=>e.merge([sample(),sample({dueDate:"2027-01-02"})])));
 test("groups only pending records",()=>{const g=e.group([sample(),sample({sourceId:"event-2",status:"completed"}),sample({sourceId:"event-3",dueDate:"2026-12-30"})],"2026-12-31");equal([g.overdue.length,g.today.length,g.next7.length,g.next30.length,g.later.length],[1,0,1,0,0])});
 return results;
};
const results=testSuite(engine);
for(const r of results)console.log((r.passed?"PASS ":"FAIL ")+r.name+(r.error?": "+r.error:""));
if(results.some(r=>!r.passed))process.exitCode=1;
