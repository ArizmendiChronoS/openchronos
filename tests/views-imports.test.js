"use strict";const suite=function suite(V,I){
 const out=[];function test(name,fn){try{fn();out.push({name,passed:true})}catch(e){out.push({name,passed:false,error:String(e)})}}
 function eq(a,b){if(JSON.stringify(a)!==JSON.stringify(b))throw Error("Unexpected "+JSON.stringify(a))}
 function rejects(fn){let ok=false;try{fn()}catch{ok=true}if(!ok)throw Error("Expected rejection")}
 const groups={overdue:[{days:-1}],today:[{days:0}],next7:[{days:7},{days:7}],next30:[{days:30}],later:[{days:31}]};
 const rec={kind:"calendar",sourceId:"fictional-1",title:"Example appointment",dueDate:"2027-01-01"};
 const bundle=(records=[rec],extra={})=>JSON.stringify({version:1,fictional:true,records,...extra});
 test("timeline keeps outside-window records separate",()=>{const x=V.timeline(groups);eq([x.overdue.length,x.later.length,x.days.length],[1,1,31])});
 test("same-day responsibilities grouped",()=>eq(V.timeline(groups).days[7].records.length,2));
 test("day 30 retained",()=>eq(V.timeline(groups).days[30].records.length,1));
 test("ring starts at top",()=>{const p=V.point(0);if(Math.abs(p.x)>1e-9||p.y!==-80)throw Error("Invalid point")});
 test("ring day bounds",()=>rejects(()=>V.point(31)));
 test("valid bundle retains provenance",()=>eq(I.parse(bundle())[0].source,"import-calendar"));
 test("fictional declaration required",()=>rejects(()=>I.parse(bundle([rec],{fictional:false}))));
 test("unsupported source rejected",()=>rejects(()=>I.parse(bundle([{...rec,kind:"example-calendar"}]))));
 test("invalid date rejected",()=>rejects(()=>I.parse(bundle([{...rec,dueDate:"2027-02-30"}]))));
 test("duplicate source ignored",()=>{const x=I.preview(I.parse(bundle()),bundle());eq([x.added,x.duplicates],[0,1])});
 test("conflicting import rejected",()=>rejects(()=>I.preview(I.parse(bundle()),bundle([{...rec,title:"Changed"}]))));
 test("different sources remain distinct",()=>eq(I.parse(bundle([rec,{...rec,kind:"bill"}])).length,2));
 test("invalid JSON rejected",()=>rejects(()=>I.parse("not JSON")));
 test("size bounded",()=>rejects(()=>I.parse("x".repeat(100001))));
 return out;
};const results=suite(require("../src/views.js"),require("../src/imports.js"));for(const r of results)console.log((r.passed?"PASS ":"FAIL ")+r.name+(r.error?": "+r.error:""));if(results.some(r=>!r.passed))process.exitCode=1;
