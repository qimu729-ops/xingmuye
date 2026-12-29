(function(){
'use strict';
// 测试服参数。只改此文件后重建，正式服未确认项见 R23。
const rules = {
  cap:90, xpTotal:16417500, flyAt:70, hpEvery:15, hpStep:2,
  rewardCoins:500, rewardEvery:5, diamondEvery:10, diamondCount:2,
  // 试验门槛。可用 {} 关闭。积压经验不丢弃。
  gates:{20:["kubo_aj:condensed_fur",2,"淬炼毛皮"],40:["kubo_aj:enraged_soul",1,"暴怒之魂"],
    60:["kubo_aj:hollow_orb",1,"空洞宝珠"],80:["kubo_aj:creation_shard",1,"造物碎片"]},
  mine:{sand:2,gravel:2,soul_soil:3,clay:5,glowstone:5,coal_ore:5,deepslate_coal_ore:6,lapis_ore:15,deepslate_lapis_ore:16,diamond_ore:50,deepslate_diamond_ore:51,emerald_ore:100,deepslate_emerald_ore:101,gold_ore:15,deepslate_gold_ore:16,iron_ore:20,deepslate_iron_ore:21,quartz_ore:3,redstone_ore:10,lit_redstone_ore:10,deepslate_redstone_ore:11,nether_gold_ore:5,ancient_debris:50,copper_ore:5,deepslate_copper_ore:6},
  kill:{zombie:10,skeleton:15,spider:15,witch:20,enderman:20,silverfish:5,ghast:15,slime:5,husk:10,stray:10,phantom:20,drowned:10,pillager:10,vindicator:10,ravager:10,blaze:10,creeper:15,sheep:3,pig:3,cow:3,ender_dragon:500},
  eat:{apple:5,bread:5,carrot:2,melon_slice:2,pumpkin_pie:5,rabbit_stew:12,beetroot_soup:8},
  daily:60, refresh:20, bonus:60, resetHour:4, zone:8,
  // 类别、事件、完整物品/实体名（省略命名空间时默认原版）、目标数、显示名
  tasks:[
    [0,"mine","gravel",64,"砂砾"],[0,"mine","sand",64,"沙子"],[0,"mine","stone",96,"石头"],
    [1,"give","wheat",32,"小麦"],[1,"give","carrot",32,"胡萝卜"],[1,"give","farmersdelight:rice",16,"稻米"],
    [2,"kill","zombie",12,"僵尸"],[2,"kill","skeleton",10,"骷髅"],[2,"kill","spider",8,"蜘蛛"],
    [3,"mine","coal_ore",6,"煤矿石"],[3,"give","cobblestone",128,"圆石"],[3,"kill","creeper",4,"苦力怕"]
  ],
  firstSelect:true, path:true, npcTag:"xmy_s3_bonus", npcRadius:5
};

// 用原表生成套装，运行时不依赖文件解析器。
function catalog(farm,home) {
  const A={3:[],4:[]}, F={3:[],4:[]}, H={3:[],4:[]}, S=[];
  function put(list,name,weight,id,n=1,kind="item"){
    list.push({name,weight,kind,id,n,items:kind==="item"?[[id,n]]:[]});
  }
  const aj="kubo_aj:";
  put(A[3],"坐骑召唤契约",10,"contract",1,"contract");
  for(const [name,id,n,w] of [
    ["召唤卷轴","summoning_scroll",1,10],["祭坛契约","altar_pact",1,6],["淬炼毛皮","condensed_fur",2,8],
    ["末地碎片","end_scrap",1,8],["羽脂","feather_resin",1,6],["封存秘卷","preserved_script",1,6],
    ["涂抹珍珠","better_on_bedrock:smeared_pearl",2,6],["愤怒药水","better_on_bedrock:rage_potion",1,4],
    ["基础符文","better_on_bedrock:rune",1,4],["金质升级组件","thunderay_backpacks:gold_upgrade",1,4],
    ["照明饰品","thunderay_backpacks:lamp_trinket",1,3],["漏斗饰品","thunderay_backpacks:hopper_trinket",1,3],
    ["汉堡","farmersdelight:hamburger",4,5],["饺子","farmersdelight:dumplings",6,5],
    ["紫颂花茶","ends_delight:chorus_flower_tea",1,5],["炽足兽肉片","nethersdelight:strider_slice",2,4],
    ["紫颂果派切片","ends_delight:chorus_fruit_pie_slice",2,3]
  ]) put(A[3],name,w,id.includes(":")?id:aj+id,n);
  for(const [name,id] of [["暴怒之魂","enraged_soul"],["魔力围巾","mana_scarf"],["空间裂隙","space_fracture"]])
    put(A[4],name,100,aj+id);
  for(const [name,id] of [["狼五","wolfive"],["犬丸","dogumaru"],["斯莱德","slade"],["魔鸮","monowl"],["斯芬克","sphynkh"]])
    put(A[4],name,30,id,1,"pet");
  for(const [name,id,w] of [["以太焰刃","blade_of_sanguine",21],["召唤之书","summoner_book",18],["幻影卡牌","phantasm_card",24],["永恒感知","eternal_sense",21],["狂战护手","berserk_gauntlet",24],["终焉太刀","katana_of_finality",21],["降临者之笔","descender_brush",21]])
    put(A[4],name+"Ⅰ",w,aj+"weapon."+id);
  for(const name of ["鲨龙","蛙魂","云魂","娜迦"])put(S,name,12,name,1,"mount");
  for(const [name,id] of [["封印苦无","sealed_kunai"],["探寻者之眼","unseeker_eye"],["造物之剑","sword_of_creation"],["附身双刃","possessed_blades"]])
    put(S,name+"Ⅰ",10,aj+"weapon."+id);
  put(S,"自选住宅建造许可证",12,"house",1,"house");
  for(const row of farm)put(F[3],row[0],Number(row[10]),row[1],Number(row[9]));
  for(const [name,weight,spec] of [
    ["拖拉机",10,"tractor_spawn_egg"],["整地与播种",9,"mach_plough mach_seed"],["收割设备",9,"mach_harvest watering_can"],
    ["田间灌溉",10,"fun_pump fun_pipe*12 fun_sprinkler*2"],["牧场挤奶",7,"auto_milk bottle*8"],
    ["羊毛工坊",7,"auto_wool flax_spinner"],["葡萄园",10,"grape_red_seed*2 grape_green_seed*2 vine_frame*4"],
    ["菌菇房",9,"shiitake_seed*2 oyster_seed*2 box_mush*4"],["果树园",10,"fruit_cherry_seed*2 fruit_avocado_seed*2 fruit_lemon_seed*2"],
    ["水生农场",9,"lotus_seed*4 water_chestnut_seed*4 taro_seed*4 watering_can"],["蔬菜棚",10,"tomato_cherry_seed*2 peas_garden_seed*2 cucumber_seed*2 a_frame*6"]
  ])F[4].push({name,weight,kind:"bundle",items:spec.split(" ").map(x=>{const pair=x.split("*");return ["sgs_farm:"+pair[0],Number(pair[1]||1)]})});
  for(const [key,,star,name,,id,n] of home){
    let lot=H[star].find(x=>x.id===key);
    if(!lot){lot={id:key,name,weight:1,kind:"bundle",items:[]};H[star].push(lot)}
    lot.items.push([id,Number(n)]);
  }
  return {A,F,H,S};
}

function engine(C,P,random=Math.random){
  function check(ok,msg){if(!ok)throw new Error(msg)}
  function fresh(){return {v:1,level:1,xp:0,gates:[],fly:false,coins:0,mail:{},bonusDays:[],day:null,
    gold:0,purple:0,first4:true,first5:true,path:"",guarantee:false,pets:[],mounts:[],contract:0,house:0,draws:0,history:[]}}
  function pick(list){
    const total=list.reduce((s,x)=>s+x.weight,0);
    check(total>0,"没有可抽取项目");
    let k=random()*total;
    for(const x of list)if((k-=x.weight)<0)return x;
    return list[list.length-1];
  }
  function mail(s,id,n){s.mail[id]=(s.mail[id]||0)+n}
  function need(l){
    const sum=n=>n*(n+1)*(2*n+1);
    return Math.round(C.xpTotal*sum(l-1)/sum(C.cap-1));
  }
  function gate(s){return s.gates.includes(s.level)?null:C.gates[s.level]}
  function advance(s,n){
    check(Number.isSafeInteger(n)&&n>=0,"经验无效");
    s.xp=Math.min(C.xpTotal,s.xp+n);
    while(s.level<C.cap&&!gate(s)&&s.xp>=need(s.level+1)){
      const l=++s.level;
      if(l%2===0)mail(s,"minecraft:emerald",1);
      if([5,10,15].includes(l))mail(s,"minecraft:emerald",3);
      if(l%C.rewardEvery===0)s.coins+=C.rewardCoins;
      if(l%C.diamondEvery===0)mail(s,"minecraft:diamond",C.diamondCount);
    }
  }
  function ascend(s){
    const g=gate(s);
    check(g&&s.xp>=need(s.level+1),"尚未达到突破条件");
    s.gates.push(s.level);advance(s,0);return {take:[g[0],g[1]]};
  }
  function pool(s,p,star){
    check(["A","F","H"].includes(p),"未知祈愿池");
    if(star===5)return P.S.filter(x=>x.kind!=="mount"||!s.mounts.includes(x.id));
    const list=P[p][star];
    if(p!=="A")return list;
    if(star===3){
      if(s.contract+s.mounts.length<4)return list;
      // 撤下契约后其余非食品 68 份承接 10 份，食品保持 22。
      return list.slice(1).map((x,i)=>({...x,weight:x.weight*(i<12?78/68:1)}));
    }
    const left=list.filter(x=>x.kind==="pet"&&!s.pets.includes(x.id));
    return list.filter(x=>x.kind!=="pet"||left.includes(x)).map(x=>({...x,weight:
      x.kind==="pet"?150/left.length:!left.length&&x.id.includes(":weapon.")?x.weight*2:x.weight}));
  }
  function setPath(s,name){
    check(!name||pool(s,"A",5).some(x=>x.name===name),"不可定轨");
    if(s.path!==name){s.path=name;s.guarantee=false}
  }
  function draw(s,p,count,choice={}){
    check(count===1||count===10,"仅支持单抽和十连");
    const result=[];
    for(let i=0;i<count;i++){
      const g=++s.gold;
      s.purple=Math.min(10,s.purple+1);
      const chance=g<36?1:Math.min(100,10+9*(g-36));
      let star=3;
      if(random()*100<chance){star=5;s.gold=0}
      else if(s.purple===10||random()<9/99){star=4;s.purple=0}
      const list=pool(s,p,star),first=star>3&&s["first"+star];
      let desired=C.firstSelect&&first?choice[star]:"";
      if(star===5&&C.path&&s.guarantee)desired=s.path;
      const x=desired?list.find(t=>t.name===desired):pick(list);
      check(x,"自选项目已变化，请重新选择");
      if(star>3)s["first"+star]=false;
      if(star===5&&s.path&&C.path){
        s.guarantee=s.path!==x.name;
        if(!s.guarantee&&x.kind==="mount")s.path="";
      }
      if(x.kind==="pet")s.pets.push(x.id);
      if(x.kind==="mount"){
        s.mounts.push(x.id);
        if(s.contract+s.mounts.length>4){
          s.contract--;
          const extra=pick(pool(s,"A",3).filter(t=>t.kind==="item"));
          for(const [id,n] of extra.items)mail(s,id,n);
          result.push("多余契约折换 "+extra.name);
        }
      }
      if(["contract","house"].includes(x.kind))s[x.kind]++;
      for(const [id,n] of x.items)mail(s,id,n);
      const line=star+"★ "+x.name+(x.n>1?" ×"+x.n:"");
      result.push(line);s.history.push([++s.draws,p,line]);if(s.history.length>50)s.history.shift();
    }
    return {take:["minecraft:diamond",count],text:result.join("\n")};
  }
  function day(now){return new Date(now+(C.zone-C.resetHour)*3600000).toISOString().slice(0,10)}
  function options(i,rows){
    return C.tasks.filter(([slot,,id])=>slot===i&&!rows.some(x=>x.id===id))
      .map(([,action,id,goal,name])=>({action,id,goal,name,done:0}));
  }
  function randomTask(i,rows){
    const a=options(i,rows);check(a.length,"暂无替换任务");return a[Math.floor(random()*a.length)];
  }
  function today(s,now){
    const date=day(now);
    if(!s.day||s.day.date<date){
      const rows=[];for(let i=0;i<4;i++)rows.push(randomTask(i,rows));
      s.day={date,rows};
    }
    check(s.day.date===date,"服务器日期异常");return s.day;
  }
  function finish(s,row){
    row.done=row.goal;s.coins+=C.daily;
    if(s.day.rows.every(x=>x.done===x.goal))s.bonusDays.push(s.day.date);
  }
  function event(s,now,action,id,n=1){
    check(Number.isSafeInteger(n)&&n>0,"无效进度");
    if(action==="xp"){advance(s,n);return}
    check(["kill","mine","eat"].includes(action),"不支持的事件");
    advance(s,(C[action][id]||0)*n);
    if(action==="eat")return;
    for(const x of today(s,now).rows)if(x.action===action&&x.id===id&&x.done<x.goal){
      x.done=Math.min(x.goal,x.done+n);
      if(x.done===x.goal)finish(s,x);
    }
  }
  function task(s,now,date,i,id,mode,target){
    const d=today(s,now),x=d.rows[i];
    check(date===d.date&&x&&x.id===id&&x.done<x.goal,"委托已完成或已变更");
    if(mode==="choose"){
      const alt=options(i,d.rows).find(t=>t.id===target);
      check(i===3&&!d.chosen&&x.done===0&&alt,"不能免费改选");
      d.chosen=true;d.rows[i]=alt;return {};
    }
    if(mode==="refresh"){d.rows[i]=randomTask(i,d.rows);if(i===3)d.chosen=true;return {fee:C.refresh}}
    check(mode==="give"&&x.action==="give","不是交付任务");
    finish(s,x);return {take:[x.id.includes(":")?x.id:"minecraft:"+x.id,x.goal]};
  }
  function claim(s,verified){
    check(verified,"请在主城与委托 NPC 对话");
    check(s.bonusDays.length,"没有待领全清奖励");
    const date=s.bonusDays.shift();s.coins+=C.bonus;return {text:date+" 全清奖励 +"+C.bonus};
  }
  return {day,fresh,advance,need,gate,ascend,pool,setPath,draw,today,event,task,claim,options,check};
}

// 每个 XUID 单独写入。外部背包与金币不共享事务，结果不明时冻结而非重试扣费。
function store(db,E){
  const busy=new Set();
  function save(id,row){if(!db.write(id,JSON.stringify(row)))throw Error("玩家存档写入失败")}
  function load(id){
    const raw=db.read(id);
    if(raw===undefined||raw===null)return {state:E.fresh()};
    const row=JSON.parse(raw);
    E.check(row.state.v===1,"档案版本不符");return row;
  }
  function get(id){const row=load(id);E.check(!row.pending,"交易待核对，请联系管理员");return row.state}
  function transact(id,edit,io){
    E.check(id&&!busy.has(id),"操作处理中");
    busy.add(id);
    try{
      const before=get(id),state=JSON.parse(JSON.stringify(before)),op=edit(state)||{};
      if(op.take||op.fee||op.give||op.pay){
        const apply=io.prepare(op);
        save(id,{state:before,pending:{time:Date.now(),op,next:state}});
        // false 仅用于外部接口确认未改变任何资产的情况。
        if(apply()===false){save(id,{state:before});throw Error("交易未执行")}
      }
      save(id,{state});return {state,op};
    }finally{busy.delete(id)}
  }
  function resolve(id,applied){
    E.check(!busy.has(id)&&typeof applied==="boolean","无效恢复请求");
    const row=load(id);E.check(row.pending,"无待核交易");
    save(id,{state:applied?row.pending.next:row.state});
  }
  return {get,load,transact,resolve};
}

const pools=catalog([["卷心菜种子","farmersdelight:cabbage_seeds","农夫乐事","非寒冷河岸或海滩","不适用","另计","另计","4","0","2","15","6.00%","5.400%"],["稻米","farmersdelight:rice","农夫乐事","丛林或沼泽或红树林沼泽","不适用","另计","另计","8","0","2","15","6.00%","5.400%"],["洋葱","farmersdelight:onion","农夫乐事","温和群系","不适用","另计","另计","9","0","2","10","4.00%","3.600%"],["番茄种子","farmersdelight:tomato_seeds","农夫乐事","温暖群系","不适用","另计","另计","4","0","2","10","4.00%","3.600%"],["红薯种子","sgs_farm:sweet_potato_seed","耕地","森林","未列入","4","参数 1/3","0","0","2","4","1.60%","1.440%"],["蔓越莓种子","sgs_farm:cranberries_seed","耕地","针叶林","未列入","4","参数 1/3","0","0","2","4","1.60%","1.440%"],["梨树苗","sgs_farm:fruit_pear_seed","果树","针叶林","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["青苹果树苗","sgs_farm:fruit_apple_green_seed","果树","森林","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["粉苹果树苗","sgs_farm:fruit_apple_pink_seed","果树","森林","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["桃子树苗","sgs_farm:fruit_peach_seed","果树","平原","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["栗子树苗","sgs_farm:fruit_chestnut_seed","果树","沼泽","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["樱桃树苗","sgs_farm:fruit_cherry_seed","果树","平原","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["柠檬树苗","sgs_farm:fruit_lemon_seed","果树","热带草原","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["青柠树苗","sgs_farm:fruit_lime_seed","果树","热带草原","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["橙子树苗","sgs_farm:fruit_orange_seed","果树","热带草原","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["榛子树苗","sgs_farm:fruit_hazelnut_seed","果树","沼泽","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["橄榄树苗","sgs_farm:fruit_olive_seed","果树","丛林","候选","1","参数 1/4","2","0","1","3","1.20%","1.080%"],["牛油果树苗","sgs_farm:fruit_avocado_seed","果树","丛林","候选","1","参数 1/4","2","12","1","3","1.20%","1.080%"],["杏树苗","sgs_farm:fruit_apricot_seed","果树","平原","候选","1","参数 1/4","0","0","1","3","1.20%","1.080%"],["石榴树苗","sgs_farm:fruit_pomegranate_seed","果树","热带草原","候选","1","参数 1/4","0","0","1","3","1.20%","1.080%"],["大蒜种子","sgs_farm:garlic_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["春葱种子","sgs_farm:onions_spring_seed","耕地","森林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["红洋葱种子","sgs_farm:onions_red_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["白洋葱种子","sgs_farm:onions_white_seed","耕地","沼泽","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["萝卜种子","sgs_farm:radish_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["韭葱种子","sgs_farm:leeks_seed","耕地","森林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["菠菜种子","sgs_farm:spinach_seed","耕地","丛林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["芦笋种子","sgs_farm:asparagus_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["大黄种子","sgs_farm:rhubarb_seed","耕地","沼泽","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["花生种子","sgs_farm:peanuts_seed","耕地","热带草原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["山药种子","sgs_farm:yam_seed","耕地","丛林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["欧防风种子","sgs_farm:parsnip_seed","耕地","热带草原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["生姜种子","sgs_farm:ginger_seed","耕地","丛林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["玉米种子","sgs_farm:maize_seed","耕地","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["黑麦种子","sgs_farm:rye_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["甜玉米种子","sgs_farm:sweetcorn_seed","耕地","沼泽","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["水芹种子","sgs_farm:cress_seed","耕地","丛林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["绿甘蓝种子","sgs_farm:cabbage_green_seed","耕地","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["紫甘蓝种子","sgs_farm:cabbage_red_seed","耕地","丛林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["花椰菜种子","sgs_farm:cauliflower_seed","耕地","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["生菜种子","sgs_farm:lettuce_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["小白菜种子","sgs_farm:pak_choi_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["西兰花种子","sgs_farm:broccoli_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["洋蓟种子","sgs_farm:artichoke_seed","耕地","森林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["菠萝种子","sgs_farm:pineapple_seed","耕地","热带草原","候选","4","参数 1/3","2","12","2","2","0.80%","0.720%"],["芜菁种子","sgs_farm:turnip_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["瑞典芜菁种子","sgs_farm:swede_seed","耕地","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["茴香种子","sgs_farm:fennel_seed","耕地","热带草原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["冬南瓜种子","sgs_farm:butternut_squash_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["夏南瓜种子","sgs_farm:summer_squash_seed","耕地","热带草原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["西葫芦种子","sgs_farm:zucchini_seed","耕地","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["金丝瓜种子","sgs_farm:melon_canary_seed","耕地","丛林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["哈密瓜种子","sgs_farm:melon_cantaloupe_seed","耕地","森林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["草莓种子","sgs_farm:strawberries_seed","耕地","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["树莓种子","sgs_farm:raspberries_seed","耕地","森林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["黑莓种子","sgs_farm:blackberries_seed","耕地","森林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["蓝莓种子","sgs_farm:blueberries_seed","耕地","森林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["醋栗种子","sgs_farm:gooseberry_seed","耕地","沼泽","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["百里香种子","sgs_farm:thyme_seed","耕地","热带草原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["迷迭香种子","sgs_farm:rosemary_seed","耕地","热带草原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["薰衣草种子","sgs_farm:lavender_seed","耕地","针叶林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["罗勒种子","sgs_farm:basil_seed","耕地","沼泽","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["薄荷种子","sgs_farm:mint_seed","耕地","丛林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["香菜种子","sgs_farm:cilantro_seed","耕地","丛林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["亚麻种子","sgs_farm:flax_seed","耕地","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["木薯种子","sgs_farm:cassava_seed","耕地","丛林","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["大豆种子","sgs_farm:soybeans_seed","耕地","沼泽","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["鹰嘴豆种子","sgs_farm:chickpeas_seed","耕地","热带草原","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["芥菜种子","sgs_farm:mustard_seed","耕地","平原","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["抱子甘蓝种子","sgs_farm:brussel_sprout_seed","耕地","针叶林","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["姜黄种子","sgs_farm:turmeric_seed","耕地","森林","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["水稻种子","sgs_farm:rice_seed","浸水耕地","沼泽","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["西洋菜种子","sgs_farm:watercress_seed","浸水耕地","沼泽","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["山葵种子","sgs_farm:wasabi_seed","浸水耕地","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["莲子","sgs_farm:lotus_seed","浸水耕地","沼泽","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["芋头种子","sgs_farm:taro_seed","浸水耕地","沼泽","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["荸荠种子","sgs_farm:water_chestnut_seed","浸水耕地","丛林","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["香蒲种子","sgs_farm:cattail_seed","浸水耕地","沼泽","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["香菇种子","sgs_farm:shiitake_seed","蘑菇箱","森林","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["平菇种子","sgs_farm:oyster_seed","蘑菇箱","针叶林","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["米曲霉种子","sgs_farm:koji_seed","蘑菇箱","森林","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["红葡萄种子","sgs_farm:grape_red_seed","藤蔓架","沼泽","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["绿葡萄种子","sgs_farm:grape_green_seed","藤蔓架","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["百香果种子","sgs_farm:passionfruit_seed","藤蔓架","丛林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["樱桃番茄种子","sgs_farm:tomato_cherry_seed","A型架","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["牛排番茄种子","sgs_farm:tomato_beef_seed","A型架","平原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["豌豆种子","sgs_farm:peas_garden_seed","A型架","森林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["四季豆种子","sgs_farm:beans_green_seed","A型架","沼泽","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["黄瓜种子","sgs_farm:cucumber_seed","A型架","沼泽","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["茄子种子","sgs_farm:eggplant_seed","A型架","丛林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["红豆种子","sgs_farm:adzuki_seed","A型架","森林","候选","4","参数 1/3","0","0","2","2","0.80%","0.720%"],["甜椒种子","sgs_farm:peppers_bell_seed","P型架","热带草原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["辣椒种子","sgs_farm:peppers_chili_seed","P型架","热带草原","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["黑加仑种子","sgs_farm:blackcurrants_seed","P型架","森林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"],["红加仑种子","sgs_farm:redcurrants_seed","P型架","森林","候选","4","参数 1/3","2","0","2","2","0.80%","0.720%"]],[["H3-01","原有","3","樱木床头","樱木边桌","xp_furniture:cherry_side_table","1","等权 1/36","2.5%","3.25%"],["H3-01","原有","3","樱木床头","樱木台灯","xp_furniture:cherry_table_lamp","1","等权 1/36","2.5%","4%"],["H3-02","原有","3","猫咪书角","猫咪玩偶","xp_furniture:cat_plushie","1","等权 1/36","2.5%","3.25%"],["H3-02","原有","3","猫咪书角","书堆","xp_furniture:book_pile","1","等权 1/36","2.5%","5.75%"],["H3-03","原有","3","蜂与花","蜜蜂玩偶","xp_furniture:bee_plushie","1","等权 1/36","2.5%","2.5%"],["H3-03","原有","3","蜂与花","陶制花箱","xp_furniture:clay_planter_box","2","等权 1/36","2.5%","2.5%"],["H3-04","原有","3","水族陈列","鱼缸","xp_furniture:aquarium","1","等权 1/36","2.5%","3.25%"],["H3-04","原有","3","水族陈列","橡木边柜","xp_furniture:oak_sideboard","1","等权 1/36","2.5%","3.25%"],["H3-05","原有","3","窗边摇椅","橡木摇椅","xp_furniture:oak_rocking_chair_v2","1","等权 1/36","2.5%","2.5%"],["H3-05","原有","3","窗边摇椅","橡木边桌","xp_furniture:oak_side_table","1","等权 1/36","2.5%","2.5%"],["H3-06","原有","3","双人茶座","橡木小桌","xp_furniture:small_oak_table","1","等权 1/36","2.5%","3.25%"],["H3-06","原有","3","双人茶座","橡木凳","xp_furniture:oak_stool","2","等权 1/36","2.5%","5%"],["H3-07","原有","3","露台野餐","白色遮阳伞","xp_furniture:white_umbrella","1","等权 1/36","2.5%","3.25%"],["H3-07","原有","3","露台野餐","空野餐篮","xp_furniture:empty_basket","1","等权 1/36","2.5%","2.5%"],["H3-08","原有","3","观星角","望远镜","xp_furniture:telescope","1","等权 1/36","2.5%","2.5%"],["H3-08","原有","3","观星角","橡木凳","xp_furniture:oak_stool","1","等权 1/36","2.5%","5%"],["H3-09","原有","3","读书灯","橡木落地灯","xp_furniture:oak_standing_lamp_v2","1","等权 1/36","2.5%","3.25%"],["H3-09","原有","3","读书灯","橡木搁架","xp_furniture:oak_shelf","2","等权 1/36","2.5%","2.5%"],["H3-10","原有","3","樱木收纳","樱木柜","xp_furniture:cherry_cabinet","1","等权 1/36","2.5%","3.25%"],["H3-10","原有","3","樱木收纳","樱木搁架","xp_furniture:cherry_shelf","2","等权 1/36","2.5%","2.5%"],["H3-11","原有","3","白色窗景","白色双层窗帘","xp_furniture:white_double_curtain_v2","2","等权 1/36","2.5%","3.25%"],["H3-11","原有","3","白色窗景","白色扶手椅","xp_furniture:white_armchair","1","等权 1/36","2.5%","4%"],["H3-12","原有","3","小庭院","金属小喷泉","xp_furniture:metal_small_fountain_v2","1","等权 1/36","2.5%","2.5%"],["H3-12","原有","3","小庭院","砖制花箱","xp_furniture:brick_planter_box","2","等权 1/36","2.5%","2.5%"],["H3-13","新增","3","末地收藏","末影龙玩偶","xp_furniture:dragon_plushie","1","等权 1/36","2.5%","2.5%"],["H3-13","新增","3","末地收藏","末影人玩偶","xp_furniture:enderman_plushie","1","等权 1/36","2.5%","2.5%"],["H3-14","新增","3","洞穴探险","蝙蝠玩偶","xp_furniture:bat_plushie","1","等权 1/36","2.5%","2.5%"],["H3-14","新增","3","洞穴探险","洞穴居民玩偶","xp_furniture:cave_dweller_plushie","1","等权 1/36","2.5%","2.5%"],["H3-14","新增","3","洞穴探险","蜘蛛玩偶","xp_furniture:spider_plushie","1","等权 1/36","2.5%","2.5%"],["H3-15","新增","3","牧场伙伴","牛玩偶","xp_furniture:cow_plushie","1","等权 1/36","2.5%","2.5%"],["H3-15","新增","3","牧场伙伴","羊玩偶","xp_furniture:sheep_plushie","1","等权 1/36","2.5%","2.5%"],["H3-15","新增","3","牧场伙伴","猪玩偶","xp_furniture:pig_plushie","1","等权 1/36","2.5%","2.5%"],["H3-16","新增","3","深夜来客","苦力怕玩偶","xp_furniture:creeper_plushie","1","等权 1/36","2.5%","2.5%"],["H3-16","新增","3","深夜来客","僵尸玩偶","xp_furniture:zombie_plushie","1","等权 1/36","2.5%","2.5%"],["H3-16","新增","3","深夜来客","骷髅玩偶","xp_furniture:skeleton_plushie","1","等权 1/36","2.5%","2.5%"],["H3-17","新增","3","林地伙伴","狐狸玩偶","xp_furniture:fox_plushie","1","等权 1/36","2.5%","3.25%"],["H3-17","新增","3","林地伙伴","狼玩偶","xp_furniture:wolf_plushie","1","等权 1/36","2.5%","2.5%"],["H3-17","新增","3","林地伙伴","犰狳玩偶","xp_furniture:armadillo_plushie","1","等权 1/36","2.5%","2.5%"],["H3-18","新增","3","冰雪伙伴","北极熊玩偶","xp_furniture:polar_bear_plushie","1","等权 1/36","2.5%","2.5%"],["H3-18","新增","3","冰雪伙伴","雪傀儡玩偶","xp_furniture:snow_golem_pumpkin_plushie","1","等权 1/36","2.5%","2.5%"],["H3-19","新增","3","奇趣伙伴","美西螈玩偶","xp_furniture:axolotl_plushie","1","等权 1/36","2.5%","2.5%"],["H3-19","新增","3","奇趣伙伴","哞菇玩偶","xp_furniture:mooshroom_plushie","1","等权 1/36","2.5%","2.5%"],["H3-20","新增","3","宠物小窝","蓝色宠物床","xp_furniture:blue_pet_bed","1","等权 1/36","2.5%","2.5%"],["H3-20","新增","3","宠物小窝","蓝色木枕","xp_furniture:blue_wood_pillow","1","等权 1/36","2.5%","2.5%"],["H3-20","新增","3","宠物小窝","蓝地毯","xp_furniture:carpet_blue","4","等权 1/36","2.5%","2.5%"],["H3-21","新增","3","林间午休","绿色吊床","xp_furniture:green_hammock","1","等权 1/36","2.5%","2.5%"],["H3-21","新增","3","林间午休","竹风铃","xp_furniture:bamboo_wind_chimes","1","等权 1/36","2.5%","4%"],["H3-22","新增","3","海风假日","蓝色吊床","xp_furniture:blue_hammock","1","等权 1/36","2.5%","2.5%"],["H3-22","新增","3","海风假日","红色阳伞","xp_furniture:red_umbrella","1","等权 1/36","2.5%","2.5%"],["H3-23","新增","3","风铃工坊","铜风铃","xp_furniture:copper_wind_chimes","1","等权 1/36","2.5%","2.5%"],["H3-23","新增","3","风铃工坊","铁风铃","xp_furniture:iron_wind_chimes","1","等权 1/36","2.5%","2.5%"],["H3-23","新增","3","风铃工坊","小风轮","xp_furniture:small_wind_wheel","1","等权 1/36","2.5%","2.5%"],["H3-24","新增","3","旅行地图室","彩色地球仪","xp_furniture:globe_colored","1","等权 1/36","2.5%","2.5%"],["H3-24","新增","3","旅行地图室","深色橡木边桌","xp_furniture:dark_oak_side_table","1","等权 1/36","2.5%","2.5%"],["H3-25","新增","3","壁画山海","山景画","xp_furniture:wooden_picture_frame_mountain","1","等权 1/36","2.5%","2.5%"],["H3-25","新增","3","壁画山海","落日画","xp_furniture:wooden_picture_frame_sunset","1","等权 1/36","2.5%","2.5%"],["H3-25","新增","3","壁画山海","沙漠画","xp_furniture:wooden_picture_frame_desert","1","等权 1/36","2.5%","2.5%"],["H3-26","新增","3","壁画趣味","猫咪画","xp_furniture:wooden_picture_frame_cat","1","等权 1/36","2.5%","2.5%"],["H3-26","新增","3","壁画趣味","水豚画","xp_furniture:wooden_picture_frame_capybara","1","等权 1/36","2.5%","2.5%"],["H3-26","新增","3","壁画趣味","香蕉画","xp_furniture:wooden_picture_frame_banana","1","等权 1/36","2.5%","2.5%"],["H3-27","新增","3","陶器展台","陶罐一","xp_furniture:urn_1","1","等权 1/36","2.5%","2.5%"],["H3-27","新增","3","陶器展台","陶罐二","xp_furniture:urn_2","1","等权 1/36","2.5%","2.5%"],["H3-27","新增","3","陶器展台","陶罐三","xp_furniture:urn_3","1","等权 1/36","2.5%","2.5%"],["H3-27","新增","3","陶器展台","陶罐四","xp_furniture:urn_4","1","等权 1/36","2.5%","2.5%"],["H3-28","新增","3","烛光晚餐","金色大烛台","xp_furniture:big_gold_candle_holder_v2","1","等权 1/36","2.5%","2.5%"],["H3-28","新增","3","烛光晚餐","铁质小烛台","xp_furniture:small_iron_candle_holder_v2","2","等权 1/36","2.5%","2.5%"],["H3-29","新增","3","和风隔间","纸屏风","xp_furniture:paper_divider_v2","1","等权 1/36","2.5%","2.5%"],["H3-29","新增","3","和风隔间","编织屏风","xp_furniture:woven_divider_v2","1","等权 1/36","2.5%","3.25%"],["H3-29","新增","3","和风隔间","竹灯","xp_furniture:bamboo_lamp_v2","1","等权 1/36","2.5%","2.5%"],["H3-30","新增","3","林间乐手","排箫","xp_furniture:panflute","1","等权 1/36","2.5%","2.5%"],["H3-30","新增","3","林间乐手","尤克里里","xp_furniture:ukulele","1","等权 1/36","2.5%","2.5%"],["H3-30","新增","3","林间乐手","云杉木凳","xp_furniture:spruce_stool","1","等权 1/36","2.5%","2.5%"],["H3-31","新增","3","工具角","工具架","xp_furniture:tool_rack","1","等权 1/36","2.5%","2.5%"],["H3-31","新增","3","工具角","扫帚","xp_furniture:broom","1","等权 1/36","2.5%","2.5%"],["H3-31","新增","3","工具角","云杉木搁架","xp_furniture:spruce_shelf","2","等权 1/36","2.5%","2.5%"],["H3-32","新增","3","花园小径","木板路","xp_furniture:planks_path","12","等权 1/36","2.5%","3.25%"],["H3-32","新增","3","花园小径","小石子","xp_furniture:pebbles_item","4","等权 1/36","2.5%","2.5%"],["H3-32","新增","3","花园小径","覆苔石子","xp_furniture:mossy_pebbles_item","4","等权 1/36","2.5%","2.5%"],["H3-33","新增","3","庭院守卫","狼雕像","xp_furniture:wolf_statue","1","等权 1/36","2.5%","2.5%"],["H3-33","新增","3","庭院守卫","青蛙雕像","xp_furniture:frog_statue","1","等权 1/36","2.5%","2.5%"],["H3-34","新增","3","野餐小摊","小木车","xp_furniture:small_wooden_cart","1","等权 1/36","2.5%","2.5%"],["H3-34","新增","3","野餐小摊","果汁桶","xp_furniture:juice_barrel_v2","1","等权 1/36","2.5%","2.5%"],["H3-34","新增","3","野餐小摊","玻璃罐","xp_furniture:glass_jar","2","等权 1/36","2.5%","2.5%"],["H3-35","新增","3","暖色墙饰","粉色花纹墙纸","xp_furniture:decorated_pink_wallpaper","16","等权 1/36","2.5%","2.5%"],["H3-35","新增","3","暖色墙饰","白色素墙纸","xp_furniture:plain_white_wallpaper","16","等权 1/36","2.5%","2.5%"],["H3-35","新增","3","暖色墙饰","粉色窗帘","xp_furniture:pink_curtain_v2","2","等权 1/36","2.5%","2.5%"],["H3-36","新增","3","书房展柜","展示柜","xp_furniture:display_case","2","等权 1/36","2.5%","2.5%"],["H3-36","新增","3","书房展柜","深色橡木柜","xp_furniture:dark_oak_cabinet","1","等权 1/36","2.5%","2.5%"],["H3-36","新增","3","书房展柜","书堆","xp_furniture:book_pile","1","等权 1/36","2.5%","5.75%"],["H4-01","原有","4","樱花卧室","樱木白色双人床","xp_furniture:white_cherry_queen_bed","1","等权 1/12","0.75%","0.75%"],["H4-01","原有","4","樱花卧室","樱木边桌","xp_furniture:cherry_side_table","2","等权 1/12","0.75%","3.25%"],["H4-01","原有","4","樱花卧室","樱木台灯","xp_furniture:cherry_table_lamp","2","等权 1/12","0.75%","4%"],["H4-01","原有","4","樱花卧室","樱木柜","xp_furniture:cherry_cabinet","2","等权 1/12","0.75%","3.25%"],["H4-01","原有","4","樱花卧室","白色双层窗帘","xp_furniture:white_double_curtain_v2","2","等权 1/12","0.75%","3.25%"],["H4-02","原有","4","音乐沙龙","豪华钢琴","xp_furniture:piano_fancy","1","等权 1/12","0.75%","0.75%"],["H4-02","原有","4","音乐沙龙","竖琴","xp_furniture:harp","1","等权 1/12","0.75%","0.75%"],["H4-02","原有","4","音乐沙龙","手鼓","xp_furniture:bongos","1","等权 1/12","0.75%","0.75%"],["H4-02","原有","4","音乐沙龙","樱木凳","xp_furniture:cherry_stool","2","等权 1/12","0.75%","0.75%"],["H4-02","原有","4","音乐沙龙","黄金吊灯","xp_furniture:chandelier_golden_v2","1","等权 1/12","0.75%","0.75%"],["H4-02","原有","4","音乐沙龙","白色扶手椅","xp_furniture:white_armchair","2","等权 1/12","0.75%","4%"],["H4-03","原有","4","开放厨房","铁制炉灶","xp_furniture:iron_stove_v2","1","等权 1/12","0.75%","0.75%"],["H4-03","原有","4","开放厨房","橡木水槽","xp_furniture:oak_sink","1","等权 1/12","0.75%","0.75%"],["H4-03","原有","4","开放厨房","橡木操作台","xp_furniture:oak_counter","4","等权 1/12","0.75%","0.75%"],["H4-03","原有","4","开放厨房","橡木橱柜","xp_furniture:oak_cupboard","3","等权 1/12","0.75%","0.75%"],["H4-03","原有","4","开放厨房","平底锅","xp_furniture:cooking_pan","1","等权 1/12","0.75%","0.75%"],["H4-04","原有","4","图书室","樱木书柜","xp_furniture:cherry_bookshelf","6","等权 1/12","0.75%","0.75%"],["H4-04","原有","4","图书室","樱木大桌","xp_furniture:big_cherry_table","1","等权 1/12","0.75%","0.75%"],["H4-04","原有","4","图书室","樱木椅","xp_furniture:cherry_chair","4","等权 1/12","0.75%","0.75%"],["H4-04","原有","4","图书室","樱木台灯","xp_furniture:cherry_table_lamp","2","等权 1/12","0.75%","4%"],["H4-04","原有","4","图书室","书堆","xp_furniture:book_pile","3","等权 1/12","0.75%","5.75%"],["H4-04","原有","4","图书室","豪华落地钟","xp_furniture:fancy_grandfather_clock","1","等权 1/12","0.75%","0.75%"],["H4-05","原有","4","水景花园","闪长岩小喷泉","xp_furniture:diorite_small_fountain_v2","1","等权 1/12","0.75%","0.75%"],["H4-05","原有","4","水景花园","樱木长椅","xp_furniture:cherry_bench","2","等权 1/12","0.75%","0.75%"],["H4-05","原有","4","水景花园","精致陶制花箱","xp_furniture:fancy_clay_planter_box","4","等权 1/12","0.75%","0.75%"],["H4-05","原有","4","水景花园","悬挂装饰花盆","xp_furniture:big_flower_pot_hanging_decorated","4","等权 1/12","0.75%","0.75%"],["H4-05","原有","4","水景花园","白色遮阳伞","xp_furniture:white_umbrella","2","等权 1/12","0.75%","3.25%"],["H4-06","原有","4","温馨客厅","白色沙发","xp_furniture:white_sofa","2","等权 1/12","0.75%","0.75%"],["H4-06","原有","4","温馨客厅","白色扶手椅","xp_furniture:white_armchair","2","等权 1/12","0.75%","4%"],["H4-06","原有","4","温馨客厅","橡木小桌","xp_furniture:small_oak_table","1","等权 1/12","0.75%","3.25%"],["H4-06","原有","4","温馨客厅","橡木边柜","xp_furniture:oak_sideboard","2","等权 1/12","0.75%","3.25%"],["H4-06","原有","4","温馨客厅","鱼缸","xp_furniture:aquarium","1","等权 1/12","0.75%","3.25%"],["H4-06","原有","4","温馨客厅","落地钟","xp_furniture:grandfather_clock","1","等权 1/12","0.75%","0.75%"],["H4-06","原有","4","温馨客厅","橡木落地灯","xp_furniture:oak_standing_lamp_v2","2","等权 1/12","0.75%","3.25%"],["H4-07","新增","4","复古摄影室","立式相机","xp_furniture:standing_camera_v2","1","等权 1/12","0.75%","0.75%"],["H4-07","新增","4","复古摄影室","豪华展示柜","xp_furniture:display_case_fancy","2","等权 1/12","0.75%","0.75%"],["H4-07","新增","4","复古摄影室","房屋画","xp_furniture:wooden_picture_frame_house","1","等权 1/12","0.75%","0.75%"],["H4-07","新增","4","复古摄影室","卧室画","xp_furniture:wooden_picture_frame_bedroom","1","等权 1/12","0.75%","0.75%"],["H4-07","新增","4","复古摄影室","隧道画","xp_furniture:wooden_picture_frame_tunnel","1","等权 1/12","0.75%","0.75%"],["H4-07","新增","4","复古摄影室","黑色沙发","xp_furniture:black_sofa","1","等权 1/12","0.75%","0.75%"],["H4-07","新增","4","复古摄影室","云杉木落地灯","xp_furniture:spruce_standing_lamp_v2","2","等权 1/12","0.75%","0.75%"],["H4-08","新增","4","风车农庄","风车","xp_furniture:wind_mill","1","等权 1/12","0.75%","0.75%"],["H4-08","新增","4","风车农庄","稻草人","xp_furniture:scarecrow","1","等权 1/12","0.75%","0.75%"],["H4-08","新增","4","风车农庄","干草堆","xp_furniture:haystack","2","等权 1/12","0.75%","0.75%"],["H4-08","新增","4","风车农庄","大木车","xp_furniture:large_wooden_cart","1","等权 1/12","0.75%","0.75%"],["H4-08","新增","4","风车农庄","木料堆","xp_furniture:log_stack","2","等权 1/12","0.75%","0.75%"],["H4-08","新增","4","风车农庄","橡木长椅","xp_furniture:oak_bench","1","等权 1/12","0.75%","0.75%"],["H4-09","新增","4","水岸庭院","水车","xp_furniture:water_mill","1","等权 1/12","0.75%","0.75%"],["H4-09","新增","4","水岸庭院","木板路","xp_furniture:planks_path","16","等权 1/12","0.75%","3.25%"],["H4-09","新增","4","水岸庭院","石花箱","xp_furniture:stone_planter_box","4","等权 1/12","0.75%","0.75%"],["H4-09","新增","4","水岸庭院","竹长椅","xp_furniture:bamboo_bench","2","等权 1/12","0.75%","0.75%"],["H4-09","新增","4","水岸庭院","竹风铃","xp_furniture:bamboo_wind_chimes","2","等权 1/12","0.75%","4%"],["H4-10","新增","4","粉色宠物房","粉色宠物床","xp_furniture:pink_pet_bed","2","等权 1/12","0.75%","0.75%"],["H4-10","新增","4","粉色宠物房","粉色沙发","xp_furniture:pink_sofa","1","等权 1/12","0.75%","0.75%"],["H4-10","新增","4","粉色宠物房","粉色扶手椅","xp_furniture:pink_armchair","1","等权 1/12","0.75%","0.75%"],["H4-10","新增","4","粉色宠物房","粉色双层窗帘","xp_furniture:pink_double_curtain_v2","2","等权 1/12","0.75%","0.75%"],["H4-10","新增","4","粉色宠物房","猫咪玩偶","xp_furniture:cat_plushie","1","等权 1/12","0.75%","3.25%"],["H4-10","新增","4","粉色宠物房","狐狸玩偶","xp_furniture:fox_plushie","1","等权 1/12","0.75%","3.25%"],["H4-10","新增","4","粉色宠物房","粉色木枕","xp_furniture:pink_wood_pillow","2","等权 1/12","0.75%","0.75%"],["H4-11","新增","4","深色书斋","深色橡木书柜","xp_furniture:dark_oak_bookshelf","4","等权 1/12","0.75%","0.75%"],["H4-11","新增","4","深色书斋","深色橡木中桌","xp_furniture:medium_dark_oak_table","1","等权 1/12","0.75%","0.75%"],["H4-11","新增","4","深色书斋","深色橡木椅","xp_furniture:dark_oak_chair","2","等权 1/12","0.75%","0.75%"],["H4-11","新增","4","深色书斋","地球仪","xp_furniture:globe","1","等权 1/12","0.75%","0.75%"],["H4-11","新增","4","深色书斋","豪华小落地钟","xp_furniture:small_fancy_grandfather_clock","1","等权 1/12","0.75%","0.75%"],["H4-11","新增","4","深色书斋","深色橡木台灯","xp_furniture:dark_oak_table_lamp","2","等权 1/12","0.75%","0.75%"],["H4-12","新增","4","竹林茶室","竹大桌","xp_furniture:big_bamboo_table","1","等权 1/12","0.75%","0.75%"],["H4-12","新增","4","竹林茶室","竹木凳","xp_furniture:bamboo_stool","4","等权 1/12","0.75%","0.75%"],["H4-12","新增","4","竹林茶室","竹柜","xp_furniture:bamboo_cabinet","2","等权 1/12","0.75%","0.75%"],["H4-12","新增","4","竹林茶室","竹落地灯","xp_furniture:bamboo_standing_lamp_v2","2","等权 1/12","0.75%","0.75%"],["H4-12","新增","4","竹林茶室","编织屏风","xp_furniture:woven_divider_v2","2","等权 1/12","0.75%","3.25%"],["H4-12","新增","4","竹林茶室","竹风铃","xp_furniture:bamboo_wind_chimes","1","等权 1/12","0.75%","4%"]]);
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

})();
