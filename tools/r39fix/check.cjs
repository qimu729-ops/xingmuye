// Test just the player helper, with an in-memory world.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
assert.equal(process.argv.length,4);
for(const [idx,path] of process.argv.slice(2).entries()){
  const s=fs.readFileSync(path,'utf8');
  const syntax=spawnSync(process.execPath,['--input-type=module','--check'],{input:s});
  assert.equal(syntax.status,0,'JS syntax');
  const a=s.indexOf('P=class{static getInventoryComponent'), b=s.indexOf(';var Z=class{static isMultiblock',a);
  assert(a>=0 && b>a);
  let online=[];
  const P=vm.runInNewContext('let '+s.slice(a,b)+';P',{
    Oo:{getAllPlayers:()=>online.slice()},k_:{componentId:'inventory'},w_:{componentId:'gear'},
    me:0,bn:1,Do:2,c:()=>{}
  },{timeout:1000});
  function player(id,version){
    return {id,isValid:true,getComponent(type){
      assert(this.isValid);
      const read=()=>{if(!this.isValid)throw Error('stale');return version};
      return type==='gear'?{getEquipment:read}:{get container(){return read()}};
    }};
  }
  const read=p=>[P.getInventoryComponent(p).container,P.getEquippableComponent(p).getEquipment()];
  const other=player('B',9), first=player('A',1);
  online=[other];P.onWorldLoad?.();
  function spawn(p,initialSpawn){online=[other,p];P.onPlayerJoin?.({player:p,initialSpawn})}
  spawn(first,true);assert.deepEqual(read(first),[1,1]);
  P.onPlayerLeave?.({player:first});first.isValid=false;online=[other];
  assert.equal(P.getAllPlayers().length,idx?1:2);
  const next=player('A',2);spawn(next,true);
  if(idx)assert.deepEqual(read(next),[2,2]);
  else {
    assert.throws(()=>P.getInventoryComponent(next).container,/stale/);
    assert.throws(()=>P.getEquippableComponent(next).getEquipment(),/stale/);
  }
  next.isValid=false;
  const respawn=player('A',3);spawn(respawn,false);
  assert.equal(P.getAllPlayers().length,idx?2:4);
  assert.deepEqual(read(other),[9,9]);
  if(idx){
    assert.deepEqual(read(respawn),[3,3]);
    assert.equal(P.getInventoryComponent(first),undefined);
    assert.equal(P.getEquippableComponent(next),undefined);
  }
  console.log(idx?'PASS patched lifecycle':'PASS reproduced stale inventory, gear and duplicate player');
}
