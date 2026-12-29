const assert=require("node:assert/strict"),test=require("node:test");
const {engine,store,rules:C,pools:P}=require("./build");
const fixed=n=>engine(C,P,()=>n);
const E=fixed(.8),now=Date.parse("2026-12-29T19:59:59Z");
const sum=a=>a.reduce((s,x)=>s+x.weight,0);
test("所有奖池权重及套装数量",()=>{
  for(const [l,n,w] of [[P.A[3],18,100],[P.A[4],15,600],[P.F[3],95,250],[P.F[4],11,100],[P.H[3],36,36],[P.H[4],12,12],[P.S,9,100]]){
    assert.equal(l.length,n);assert.equal(sum(l),w);
    for(const x of l){assert.ok(x.weight>0);for(const [id,n] of x.items){
      assert.match(id,/^[a-z_0-9]+:[a-z0-9_.-]+$/);assert.ok(!id.startsWith("minecraft:")&&n>0);
    }}
  }
});
test("经验塔、突破暂存、直升满级与防重复奖励",()=>{
  const s=E.fresh();E.event(s,now,"mine","gravel",32);assert.equal(s.xp,64);
  E.event(s,now,"xp","",C.xpTotal);assert.equal(s.xp,16417500);
  for(const l of [20,40,60,80]){assert.equal(s.level,l);assert.equal(E.ascend(s).take[0],C.gates[l][0])}
  assert.equal(s.level,90);assert.equal(s.coins,9000);assert.equal(s.mail["minecraft:diamond"],18);
  const copy=JSON.stringify(s);E.advance(s,10000);assert.equal(JSON.stringify(s),copy);assert.throws(()=>E.ascend(s));
});
test("四星跨池共享，撞五星顺延，36抽软保底",()=>{
  const s=E.fresh();s.gold=44;s.purple=9;
  E.draw(s,"F",1);assert.equal(s.gold,0);assert.equal(s.purple,10);
  E.draw(s,"H",1);assert.equal(s.purple,0);assert.match(s.history[1][2],/^4/);
  s.gold=34;const e=fixed(.099);e.draw(s,"A",1);assert.equal(s.gold,35);e.draw(s,"F",1);assert.equal(s.gold,0);
});
test("十连内补齐最后宠物，集齐后材料占半、武器占半",()=>{
  const s=E.fresh();s.pets=["slade","dogumaru","monowl","wolfive"];s.purple=9;
  const op=E.draw(s,"A",10,{4:"斯芬克"});assert.equal(op.take[1],10);assert.equal(s.draws,10);
  assert.equal(new Set(s.pets).size,5);
  const l=E.pool(s,"A",4);assert.equal(l.length,10);assert.equal(sum(l),600);
  assert.equal(sum(l.filter(x=>x.id.includes("weapon."))),300);
});
test("定轨跨池兑现、坐骑去重和契约退出",()=>{
  const s=E.fresh();E.setPath(s,"蛙魂");s.gold=44;
  E.draw(s,"H",1,{5:"娜迦"});assert.equal(s.guarantee,true);
  s.contract=3;s.gold=44;E.draw(s,"F",1);assert.equal(s.mounts.join(","),"娜迦,蛙魂");assert.equal(s.path,"");
  assert.equal(s.contract,2);assert.equal(E.pool(s,"H",5).length,7);
  const a=E.pool(s,"A",3);assert.equal(a.length,17);assert.ok(Math.abs(sum(a)-100)<1e-8);assert.equal(sum(a.slice(-5)),22);
});
test("四类不重复、扣货、每日即时 240、NPC 另领 60、跨天防重",()=>{
  const s=E.fresh(),d=E.today(s,now);assert.equal(new Set(d.rows.map(x=>x.id)).size,4);
  d.rows.forEach((x,i)=>{
    if(x.action==="give")assert.equal(E.task(s,now,d.date,i,x.id,"give").take[1],x.goal);
    else E.event(s,now,x.action,x.id,x.goal+1);
    assert.throws(()=>E.task(s,now,d.date,i,x.id,"refresh"));
  });
  assert.equal(s.coins,240);assert.throws(()=>E.claim(s,false));assert.equal(s.bonusDays.length,1);
  assert.notEqual(E.today(s,now+1000).date,d.date);assert.throws(()=>E.task(s,now+1000,d.date,0,d.rows[0].id,"refresh"));
  E.claim(s,true);assert.equal(s.coins,300);assert.throws(()=>E.claim(s,true));
});
test("刷新排除旧题，旧表单失效，缺钱不改变存档",()=>{
  let raw;const db=store({read:()=>raw,write:(_,r)=>{raw=r;return true}},E);
  db.transact("p",s=>{E.today(s,now)});const d=db.get("p").day,old=raw;
  const f=s=>E.task(s,now,d.date,0,d.rows[0].id,"refresh");
  assert.throws(()=>db.transact("p",f,{prepare:()=>{throw Error("不足")}}));assert.equal(raw,old);
  let paid=0;db.transact("p",f,{prepare:op=>()=>{paid+=op.fee}});
  assert.equal(paid,20);assert.notEqual(db.get("p").day.rows[0].id,d.rows[0].id);
  assert.throws(()=>db.transact("p",f));
});
test("扣钻后中断冻结，核对后只恢复一次",()=>{
  let raw;const db=store({read:()=>raw,write:(_,r)=>{raw=r;return true}},E);
  const f=s=>E.draw(s,"A",10);
  assert.throws(()=>db.transact("p",f,{prepare:()=>()=>{throw Error("模拟故障")}}));
  assert.throws(()=>db.get("p"));db.resolve("p",true);assert.equal(db.get("p").draws,10);
  assert.throws(()=>db.resolve("p",true));
});
test("连续轮换 3 万抽的保底边界和永久收藏",()=>{
  let seed=42;const e=engine(C,P,()=>((seed=seed*16807%2147483647)/2147483647)),s=e.fresh();
  let lastGold=0,lastGood=0;
  for(let i=1;i<=30000;i++){
    const p="AFH"[i%3];e.draw(s,p,1);const star=+s.history.at(-1)[2][0];
    if(star===5)lastGold=i;if(star>=4)lastGood=i;
    assert.ok(i-lastGold<45&&i-lastGood<10&&s.contract+s.mounts.length<=4);
  }
  assert.equal(s.pets.length,5);assert.equal(s.mounts.length,4);assert.equal(s.history.length,50);
});
test("自由栏免费选定仅一次，其他栏不可借此改选",()=>{
  const s=E.fresh(),d=E.today(s,now),pick=i=>E.task(s,now,d.date,i,d.rows[i].id,"choose",E.options(i,d.rows)[0].id);
  assert.throws(()=>pick(0));pick(3);assert.throws(()=>pick(3));
});
test("模拟 LSE 菜单：拆堆扣钻、满包留存、重登、金币刷新与主城核销",()=>{
  const vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
  const events={},commands={},timers=[],data=new Map(),logs=[];
  let cash=40,full=true,tag=false,buttons,callback;
  const inv=[{type:"minecraft:diamond",count:4},{type:"minecraft:diamond",count:6}];
  const bag={getAllItems:()=>inv,removeItem(i,n){inv[i].count-=n;return true},
    hasRoomFor:()=>!full,addItem(it){inv.push(it);return true}};
  const p={xuid:"101",pos:{dimid:0,x:0,y:80,z:0},isOP:()=>true,isSimulatedPlayer:()=>false,
    getInventory:()=>bag,refreshItems(){},tell(msg){logs.push(msg)},setMaxHealth(){},setAbility(){},
    hasTag:()=>tag,removeTag(){tag=false},sendForm(f,cb){buttons=f.entries;callback=cb}};
  const ctx={ll:{registerPlugin(){}},logger:{warn:m=>logs.push(m)},KVDatabase:class{
    get(id){return data.get(id)}set(id,x){data.set(id,x);return true}
  },money:{get:()=>cash,add(_,n){cash+=n;return true},reduce(_,n){cash-=n;return true}},
  setInterval:fn=>timers.push(fn),setTimeout:fn=>fn(),mc:{
    getPlayer:()=>p,getOnlinePlayers:()=>[p],listen:(k,fn)=>events[k]=fn,regConsoleCmd(){},
    regPlayerCmd:(k,desc,fn)=>commands[k]=fn,newItem:(type,count)=>({type,count,maxStackSize:64}),
    newSimpleForm:()=>({entries:[],setTitle(){},setContent(){},addButton(t){this.entries.push(t)}})
  }};
  const script=fs.readFileSync(path.join(__dirname,"../../deploy/plugins/XingMuYeS3/XingMuYeS3.js"),"utf8");
  vm.runInNewContext("Math.random=()=>0.8;"+script,ctx);
  function click(part){const i=buttons.findIndex(x=>x.includes(part));assert.ok(i>=0,buttons.join());callback(p,i)}
  const saved=()=>JSON.parse(data.get(p.xuid)).state;
  commands.xmy(p);click("祈愿");click("冒险");click("狼五");click("鲨龙");
  const replay=callback,i=buttons.findIndex(x=>x.includes("10 钻石"));click("10 钻石");replay(p,i);
  assert.equal(inv[0].count+inv[1].count,0);assert.equal(saved().draws,10);
  assert.deepEqual(saved().pets,["wolfive"]);
  commands.xmy(p);click("奖励箱");const id=Object.keys(saved().mail)[0],n=saved().mail[id];click(id);
  assert.equal(saved().mail[id],n);full=false;events.onLeft(p);events.onJoin(p);
  commands.xmy(p);click("奖励箱");click(id);assert.equal(inv.at(-1).type,id);
  commands.xmy(p);click("每日");click("采集");click("换一项");assert.equal(cash,20);
  const x=saved();x.bonusDays.push("2026-01-01");data.set(p.xuid,JSON.stringify({state:x}));
  commands.xmyanchor(p);p.pos.x=30;tag=true;timers[0]();assert.equal(cash,20);
  p.pos.x=0;tag=true;timers[0]();assert.equal(cash,80);tag=true;timers[0]();assert.equal(cash,80);
  events.onExperienceAdd(p,400);timers[0]();assert.equal(saved().xp,400);
});
