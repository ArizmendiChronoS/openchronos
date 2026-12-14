"use strict";
// Run each dependency-free suite in a fresh process; propagate failure to CI.
const {readdirSync}=require("node:fs");
const {join,resolve}=require("node:path");
const {spawnSync}=require("node:child_process");
const root=resolve(__dirname,"..");
const files=readdirSync(join(root,"tests")).filter(f=>f.endsWith(".test.js")).sort();
let failed=0;
for(const file of files){
 console.log("\nSuite: "+file);
 const result=spawnSync(process.execPath,[join(root,"tests",file)],{cwd:root,stdio:"inherit",timeout:60000});
 if(result.error||result.status!==0){failed++;console.error(result.error?.message||"Suite exited "+result.status);}
}
console.log(`\n${files.length-failed}/${files.length} suites passed`);
process.exitCode=failed?1:0;
