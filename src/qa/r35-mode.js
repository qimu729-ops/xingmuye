'use strict';
// Node 24. Run only against your trusted, installed private bridge copy.
// No DSH, config, sessions, live transports, or MCP tool calls. Output is a
// candidate file in a NEW directory, never a change to the input installation.
const fs = require('node:fs'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const hash = data => require('node:crypto').createHash('sha256').update(data).digest('hex');
const assert = require('node:assert/strict');
const [root, out] = process.argv.slice(2);
assert(root && out, 'node r35-mode.js <private bridge root> <new output directory>');
const src = path.resolve(root, 'src');
const name = 'mcp-snowluma-safe.js';
const raw = fs.readFileSync(path.join(src,name));
assert.equal(hash(raw),'7fd72198e98cb49a39242d1aa6051b4da9e0e20ca8ab62dab2fdaef41590c85e','Expected R30 original; use the unmodified copy. Never overwrite local edits.');
const original = raw.toString('utf8');
const fixed = original.replace("bootBridgeMode === '' || bootBridgeMode === 'closed-agent'", "bootBridgeMode === 'closed-agent'");
assert.notEqual(fixed,original);
const env = {QQ_BRIDGE_SELF_KEY:'group:123456'};
for (const k of ['SystemRoot','WINDIR','PATH','TEMP','TMP']) if (process.env[k]) env[k]=process.env[k];
const modules = ['@modelcontextprotocol/sdk/server/mcp.js','@modelcontextprotocol/sdk/server/stdio.js','zod'];
const urls=spawnSync(process.execPath,['--input-type=module','-e',
  'console.log(JSON.stringify('+JSON.stringify(modules)+'.map(m=>import.meta.resolve(m))))'],{cwd:src,env,encoding:'utf8',timeout:10000});
assert.equal(urls.status,0,'Missing bridge dependencies');
const resolved=JSON.parse(urls.stdout);
const legacy=['qq_get_group_history','qq_list_groups'];
const required=['qq_get_group_members','qq_wait_for_messages','qq_set_wake_config','qq_memory_query','qq_send_sticker','qq_send_message'];
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'r35-lab-'));
const state=path.join(tmp,'state'), lab=path.join(tmp,'src');
const send = [
 {id:1,method:'initialize',params:{protocolVersion:'2024-11-05',capabilities:{},clientInfo:{name:'offline',version:'1'}}},
 {method:'notifications/initialized'},
 {id:2,method:'tools/list',params:{}}
].map(m=>JSON.stringify({jsonrpc:'2.0',...m})).join('\n')+'\n';
function list(code,mode){
 const modePath=path.join(state,'mode.json');
 if(mode===null) fs.rmSync(modePath,{force:true}); else fs.writeFileSync(modePath,mode);
 modules.forEach((m,i)=>{code=code.replace("'"+m+"'",JSON.stringify(resolved[i]));});
 const file=path.join(lab,name);
 fs.writeFileSync(file,code);
 const p=spawnSync(process.execPath,[file],{cwd:tmp,env,input:send,encoding:'utf8',timeout:12000,maxBuffer:4*1024*1024});
 assert.equal(p.status,0,'MCP child failure. Check Node version and peer dependencies.');
 const responses=p.stdout.trim().split(/\r?\n/).map(s=>JSON.parse(s));
 assert(responses.find(x=>x.id===1)?.result?.protocolVersion);
 const result=responses.find(x=>x.id===2)?.result;
 assert(result?.tools && !result.nextCursor,'Incomplete listing');
 const names=result.tools.map(t=>t.name).sort();
 for(const k of required) assert(names.includes(k),'Missing '+k);
 return names;
}
try{
 fs.mkdirSync(state); fs.mkdirSync(lab);
 fs.writeFileSync(path.join(tmp,'package.json'),'{"type":"module"}');
 fs.writeFileSync(path.join(tmp,'config.json'),'{}');
 for(const f of ['sensitive.js','qq-model-view.js'])fs.copyFileSync(path.join(src,f),path.join(lab,f));
 const v2='{"mode":"reserved2"}';
 const baseline=list(original,v2);
 assert(legacy.every(k=>!baseline.includes(k)));
 for(const [label,mode] of Object.entries({missing:null,invalid:'{',blank:'{}',bom:'\uFEFF'+v2,reserved2:v2,chat:'{"mode":"chat"}',closed:'{"mode":"closed-agent"}'})){
  const before=list(original,mode), after=list(fixed,mode);
  const expanded=[...baseline,...legacy].sort();
  assert.deepEqual(before,['chat','reserved2'].includes(label)?baseline:expanded);
  assert.deepEqual(after,label==='closed'?expanded:baseline);
  console.log(label,before.length,'->',after.length,'PASS');
 }
 fs.mkdirSync(out);
 fs.writeFileSync(path.join(out,name),fixed,{flag:'wx'});
 console.log('candidate sha256',hash(fixed));
}finally{
 for(const f of [path.join(state,'mode.json'),path.join(tmp,'config.json'),path.join(tmp,'package.json'),...['sensitive.js','qq-model-view.js',name].map(f=>path.join(lab,f))])fs.rmSync(f,{force:true});
 for(const d of [lab,state,tmp]) if(fs.existsSync(d)) fs.rmdirSync(d);
}
