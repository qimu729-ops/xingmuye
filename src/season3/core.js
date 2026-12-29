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
