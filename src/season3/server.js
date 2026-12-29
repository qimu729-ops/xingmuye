ll.registerPlugin("XingMuYeS3","星沐野三周目测试核心",[0,1,0],{Author:"Astra"});
const C=rules,E=engine(C,pools),kv=new KVDatabase("plugins/XingMuYeS3/db");
const repo=store({read:id=>kv.get(id),write:(id,raw)=>kv.set(id,raw)},E);
const buffers=new Map(),forms=new Map(),refreshing=new Set();
function isReal(p){return p&&p.xuid&&p.xuid!=="0"&&!p.isSimulatedPlayer()}
function eligible(p){return isReal(p)&&!p.isCreative&&p.gameMode!==3}
function report(p,err){logger.warn("[S3] "+p.xuid+" "+err.message);p.tell("§c"+err.message)}
function io(p){
  return {prepare(op){
    if(op.fee||op.pay){
      const n=op.fee||op.pay;
      E.check(typeof money!=="undefined","LegacyMoney 未加载");
      const old=money.get(p.xuid);
      E.check(Number.isFinite(old)&&(!op.fee||old>=n),"金币不足或经济账户不可用");
      return ()=>{
        const ok=op.fee?money.reduce(p.xuid,n):money.add(p.xuid,n);
        const after=money.get(p.xuid);
        if(ok===false&&after===old)return false;
        E.check(after===old+(op.fee?-n:n),"金币结果待核对");return true;
      };
    }
    const bag=p.getInventory(),[id,n]=op.take||op.give;
    const all=()=>bag.getAllItems();
    const amount=()=>all().reduce((v,it)=>v+(it&&it.type===id?it.count:0),0);
    const before=amount();
    if(op.take){
      E.check(before>=n,"背包缺少 "+id+" ×"+(n-before));
      return ()=>{
        let rest=n;
        all().forEach((it,i)=>{
          if(rest>0&&it&&it.type===id){
            const used=Math.min(rest,it.count);
            E.check(bag.removeItem(i,used)!==false,"扣除物品待核对");rest-=used;
          }
        });
        p.refreshItems();E.check(amount()===before-n,"扣除结果待核对");return true;
      };
    }
    const item=mc.newItem(id,n);
    E.check(item&&item.type===id&&item.count===n,"物品未注册或数量错误 "+id);
    E.check(bag.hasRoomFor(item),"请先整理背包");
    return ()=>{
      const ok=bag.addItem(item);p.refreshItems();
      if(ok===false&&amount()===before)return false;
      E.check(amount()===before+n,"物品发放待核对");return true;
    };
  }};
}
function sync(p,s){
  if(!eligible(p))return;
  p.setMaxHealth(20+Math.floor(s.level/C.hpEvery)*C.hpStep);
  if(s.level>=C.flyAt)p.setAbility(10,!!s.fly);
}
function settle(p){
  if(refreshing.has(p.xuid))return;
  const s=repo.get(p.xuid);
  if(!s.coins)return;
  refreshing.add(p.xuid);
  try{repo.transact(p.xuid,x=>{const pay=x.coins;x.coins=0;return {pay}},io(p))}
  finally{refreshing.delete(p.xuid)}
}
function edit(p,fn){
  const id=p.xuid,old=repo.get(id);
  const {state:s,op}=repo.transact(id,fn,io(p));
  if(s.level!==old.level||s.fly!==old.fly){
    sync(p,s);
    if(s.level!==old.level)p.tell("§a角色升至 "+s.level+" 级，物品已存入奖励箱");
  }
  if(s.coins>old.coins)p.tell("§6奖励 +"+(s.coins-old.coins)+" 金币");
  if(op.text)p.tell(op.text);
  if(s.coins)settle(p);
  return s;
}
function queue(p,kind,id,n=1){
  if(!eligible(p)||!Number.isSafeInteger(n)||n<1)return;
  const time=Date.now(),date=E.day(time);
  const k=p.xuid;
  if(!buffers.has(k))buffers.set(k,new Map());
  const b=buffers.get(k),key=date+"|"+kind+"|"+id;
  if(!b.has(key))b.set(key,{kind,id,n:0,time});
  b.get(key).n+=n;
}
function flush(p){
  const b=buffers.get(p.xuid);
  if(!b)return;
  const old=repo.get(p.xuid);
  const {state:s}=repo.transact(p.xuid,x=>{
    for(const v of b.values())E.event(x,v.time,v.kind,v.id,v.n);
  });
  buffers.delete(p.xuid);
  if(s.level!==old.level){sync(p,s);p.tell("§a已升至 "+s.level+" 级，请查收奖励箱")}
  if(s.coins>old.coins){p.tell("§6获得 "+(s.coins-old.coins)+" 金币");settle(p)}
}
function guard(p,fn){
  if(!eligible(p))return;
  try{flush(p);fn()}catch(err){report(p,err)}
}
function menu(p,title,content,entries){
  const form=mc.newSimpleForm();form.setTitle(title);form.setContent(content);
  for(const row of entries)form.addButton(row[0]);
  const token={};forms.set(p.xuid,token);
  p.sendForm(form,(who,index)=>{
    if(!who||forms.get(who.xuid)!==token)return;
    forms.delete(who.xuid);
    if(entries[index])guard(who,()=>entries[index][1]());
  });
}
function root(p){
  settle(p);
  const s=repo.get(p.xuid);
  menu(p,"星沐野 · 三周目","角色 Lv."+s.level+"  |  祈愿 "+s.draws+" 次  |  待领全清 "+s.bonusDays.length+" 天",[
    ["角色成长",()=>role(p)],["祈愿",()=>wish(p)],["每日委托",()=>daily(p)],
    ["奖励箱与收藏",()=>box(p)]]);
}
function role(p){
  const s=repo.get(p.xuid),g=E.gate(s),l=s.level;
  const buttons=[];
  if(g)buttons.push(["突破 · "+g[2]+" ×"+g[1],()=>{edit(p,a=>{E.check(a.level===l,"等级已变化");return E.ascend(a)});role(p)}]);
  if(l>=C.flyAt)buttons.push([s.fly?"关闭飞行":"开启飞行",()=>{edit(p,a=>{a.fly=!a.fly});role(p)}]);
  buttons.push(["返回",()=>root(p)]);
  menu(p,"角色 Lv."+l+" / "+C.cap,
    (l===C.cap?"已满级":"累计经验 "+s.xp+" / "+E.need(l+1))+"\n生命上限 "+(20+Math.floor(l/C.hpEvery)*C.hpStep)+" · "+C.flyAt+" 级解锁飞行"+(g?"\n突破前继续积累经验":""),buttons);
}
function daily(p){
  const s=edit(p,a=>{E.today(a,Date.now())}),d=s.day;
  const cats=["采集","生产","战斗","自由"],actions={give:"交付",mine:"采集",kill:"击杀"};
  const list=d.rows.map((x,i)=>[cats[i]+" · "+actions[x.action]+x.name+" "+x.done+"/"+x.goal,()=>{
    const options=[];
    function perform(mode){edit(p,a=>E.task(a,Date.now(),d.date,i,x.id,mode));daily(p)}
    if(x.done<x.goal){
      if(i===3&&!d.chosen&&x.done===0){
        for(const alt of E.options(i,d.rows))options.push(["免费选定一次 · "+actions[alt.action]+alt.name+" ×"+alt.goal,()=>{
          edit(p,a=>E.task(a,Date.now(),d.date,i,x.id,"choose",alt.id));daily(p);
        }]);
      }
      if(x.action==="give")options.push(["确认扣除 "+x.name+" ×"+x.goal,()=>perform("give")]);
      options.push(["换一项 · "+C.refresh+" 金币，清空本项进度",()=>perform("refresh")]);
    }
    options.push(["返回",()=>daily(p)]);
    menu(p,cats[i],x.done===x.goal?"已结算":actions[x.action]+x.name+" "+x.done+"/"+x.goal,options);
  }]);
  list.push(["返回",()=>root(p)]);
  menu(p,"每日委托 · "+d.date,"每项 "+C.daily+" 金币。全清后与主城 NPC 对话另领 "+C.bonus+"。待领 "+s.bonusDays.length+" 天。",list);
}
function box(p){
  const s=repo.get(p.xuid),list=Object.keys(s.mail).map(id=>[id+" ×"+s.mail[id],()=>{
    edit(p,a=>{
      E.check(a.mail[id]>0,"物品已取出");
      const n=Math.min(a.mail[id],16);
      const test=mc.newItem(id,n);
      const count=test&&test.count===n&&n<=(test.maxStackSize||1)?n:1;
      a.mail[id]-=count;if(!a.mail[id])delete a.mail[id];return {give:[id,count]};
    });box(p);
  }]);
  list.push(["返回",()=>root(p)]);
  const pets=pools.A[4].filter(x=>s.pets.includes(x.id)).map(x=>x.name);
  menu(p,"奖励箱 · 点击领取","已解锁宠物 "+pets.join("、")+"\n坐骑 "+s.mounts.join("、")+"\n坐骑契约 "+s.contract+" · 住宅许可 "+s.house,list);
}
function wish(p){
  const s=repo.get(p.xuid);
  const list=[["冒险祈愿","A"],["田园祈愿","F"],["家园祈愿","H"]].map(([name,key])=>[name,()=>banner(p,key,name,{})]);
  if(C.path)list.push(["五星定轨 · "+(s.path||"未选"),()=>{
    const opts=E.pool(s,"A",5).map(x=>[x.name,()=>{edit(p,a=>{E.setPath(a,x.name)});wish(p)}]);
    opts.push(["取消定轨",()=>{edit(p,a=>{E.setPath(a,"")});wish(p)}]);
    menu(p,"五星定轨","切换或取消会清除必中进度",opts);
  }]);
  list.push(["最近 50 抽",()=>menu(p,"记录",s.history.slice().reverse().map(x=>x.join(" ")).join("\n"),[["返回",()=>wish(p)]])],["返回",()=>root(p)]);
  menu(p,"祈愿 · 三池共享","距上次四星 "+s.purple+" 抽，五星 "+s.gold+" 抽。"+(s.guarantee?"下次五星必中定轨。":""),list);
}
function banner(p,key,title,choice){
  const s=repo.get(p.xuid);
  for(const star of [4,5])if(C.firstSelect&&s["first"+star]&&!choice[star]){
    const opts=E.pool(s,key,star).map(x=>[x.name,()=>{choice[star]=x.name;banner(p,key,title,choice)}]);
    menu(p,title,"首个 "+star+" 星自选 · 三池共享，仅本次抽取使用。未抽到该星级可重新选。",opts);return;
  }
  const opts=[1,10].map(n=>["确认消耗 "+n+" 钻石 · "+n+" 抽",()=>{
    edit(p,a=>E.draw(a,key,n,choice));wish(p);
  }]);
  opts.push(["返回",()=>wish(p)]);
  menu(p,title,"测试服 · 物品存入奖励箱，宠物和坐骑登记收藏\n基础概率 90% / 9% / 1% · 10 抽四星以上，45 抽五星\n"+Object.values(choice).join("、"),opts);
}

// 事件仅入缓冲，按玩家合并写一次。不在进服时打开表单或遍历背包。
function onBlock(p,b){
  if(!eligible(p)||!b.type.startsWith("minecraft:"))return;
  const id=b.type.slice(10);
  if(!C.mine[id]&&!C.tasks.some(t=>t[1]==="mine"&&t[2]===id))return;
  const pos=b.pos,xuid=p.xuid;
  const tool=p.getHand();
  if(tool&&tool.isEnchanted&&tool.getNbt){
    const tag=tool.getNbt().toObject().tag;
    if(tag&&Array.isArray(tag.ench)&&tag.ench.some(x=>Number(x.id)===16))return;
  }
  setTimeout(()=>{
    const who=mc.getPlayer(xuid),after=mc.getBlock(pos);
    if(who&&after&&after.type==="minecraft:air")queue(who,"mine",id);
  },100);
}
mc.listen("onExperienceAdd",(p,n)=>{queue(p,"xp","",n)});
mc.listen("onDestroyBlock",onBlock);
mc.listen("onMobDie",(mob,killer)=>{
  if(!killer||!mob.type.startsWith("minecraft:"))return;
  const id=mob.type.slice(10);
  if(C.kill[id]||C.tasks.some(t=>t[1]==="kill"&&t[2]===id))queue(killer.toPlayer(),"kill",id);
});
mc.listen("onAte",(p,item)=>{
  if(item.type.startsWith("minecraft:")&&C.eat[item.type.slice(10)])queue(p,"eat",item.type.slice(10));
});
function join(p){
  if(!isReal(p))return;
  const id=p.xuid;
  setTimeout(()=>{
    const who=mc.getPlayer(id);
    if(who)guard(who,()=>{const s=repo.get(id);sync(who,s);if(s.coins)settle(who)});
  },1500);
}
mc.listen("onJoin",join);
mc.listen("onRespawn",join);
mc.listen("onLeft",p=>{
  forms.delete(p.xuid);
  try{flush(p)}catch(err){logger.warn("离线写入 "+p.xuid+" "+err.message)}
});
function nearNpc(p){
  const raw=kv.get("@npc");
  if(!raw)return false;
  const a=JSON.parse(raw),b=p.pos;
  return a.dimid===b.dimid&&(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2<=C.npcRadius**2;
}
mc.regPlayerCmd("xmy","星沐野三周目",p=>guard(p,()=>root(p)));
mc.regPlayerCmd("xmyanchor","设置主城委托 NPC 交互位置",p=>{
  if(!p.isOP())return;
  const {dimid,x,y,z}=p.pos;
  if(kv.set("@npc",JSON.stringify({dimid,x,y,z})))p.tell("已记录主城委托点");
},1);
setInterval(()=>{
  for(const p of mc.getOnlinePlayers()){
    if(!isReal(p))continue;
    try{
      if(buffers.has(p.xuid))flush(p);
      if(!p.hasTag(C.npcTag))continue;
      p.removeTag(C.npcTag);
      if(eligible(p))edit(p,s=>E.claim(s,nearNpc(p)));
    }catch(err){report(p,err)}
  }
},1000);
// 只供控制台核账，处置前先核实外部交易是否完整发生。
mc.regConsoleCmd("xmyreconcile","核账 XUID [applied|unchanged]",args=>{
  const [id,decision]=String(args||"").trim().split(/\s+/);
  if(!/^[0-9]+$/.test(id))return;
  try{
    const row=repo.load(id);
    if(!row.pending){logger.info("无待核交易");return}
    logger.warn(JSON.stringify({id,time:row.pending.time,op:row.pending.op}));
    if(["applied","unchanged"].includes(decision))repo.resolve(id,decision==="applied");
  }catch(err){logger.warn(err.message)}
});
