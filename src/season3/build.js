// node src/season3/build.js [测试输出目录]
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(p,"utf8").replace(/^\uFEFF/,"");
function csv(name){
  return read(path.join(__dirname,"../../inventory",name+".csv")).trim().split(/\r?\n/).slice(1)
    .map(row=>row.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(x=>x.replace(/^"|"$/g,"").replace(/""/g,'"')));
}
const base=["rules","catalog","core","store"].map(k=>read(path.join(__dirname,k+".js"))).join("\n")+
  "\nconst pools=catalog("+JSON.stringify(csv("farm-wish"))+","+JSON.stringify(csv("home-lots-r18"))+");\n";
const api=vm.runInNewContext(base+";({rules,pools,engine,store})");
module.exports=api;
if(require.main===module){
  const dir=path.resolve(process.argv[2]||path.join(__dirname,"../../../test-pack"));
  const plugin="(function(){\n'use strict';\n"+base+read(path.join(__dirname,"server.js"))+"\n})();\n";
  new vm.Script(plugin);fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"XingMuYeS3.js"),plugin);
  console.log("Built",dir);
}
