// Node.js，读入按大小排序的各池抽数组合及出现次数。没有玩家标识符。
const groups = {"1":33,"2":4,"3":3,"4":2,"5":2,"7":1,"10":5,"12":2,"14":1,"31":1,"41":1,"60":3,"81":1,"154":1,"30,20,10":1,"42,20,12":1,"15,10":1,"20,1":1,"50,10":1,"40,24":1,"10,1":2,"22,12,12":1,"70,70":1,"1,1":6,"36,20":1,"285,104,60":1,"129,69":1,"420,420,240":1,"20,10":1,"60,60,10":1,"64,64":1,"2,1":1,"242,234,182":1,"16,3":1,"120,120,60":1,"22,1":1,"30,10":1,"15,1":1,"34,1":1};
const profiles = Object.entries(groups).flatMap(([key,count])=>Array(count).fill(key.split(',').map(Number)));
const sum = xs=>xs.reduce((a,b)=>a+b,0);
if(profiles.length!==91 || sum(profiles.map(sum))!==4339)throw Error("输入不符");
function replay(old,limit){
  let states=new Map([[0,1]]),five=0,four=0,mean=0,survival=1;
  const history=[[0,0,1]];
  const chance=n=>old?Math.min(1,.006+Math.max(0,n-44)/15):n>=45?1:.01+.09*Math.max(0,n-35);
  for(let n=1;n<=Math.max(...profiles.map(sum));n++){
    mean+=survival;
    survival*=1-chance(n);
    const next=new Map();
    function add(i,j,w){
      const key=100*i+j;
      if(w>0)next.set(key,(next.get(key)||0)+w);
    }
    for(const [key,w] of states){
      const i=Math.floor(key/100), j=key%100;
      const p=chance(i+1),q=(1-p)*(j+1>=limit?1:old ? .051/.994 : .09/.99);
      five+=p*w; four+=q*w;
      // 旧版五星命中后 break。新版四星计数照增，到期遇五星顺延。
      add(0,old?j:Math.min(j+1,limit-1),w*p);
      add(i+1,0,w*q);
      add(i+1,j+1,w*(1-p-q));
    }
    if(Math.abs(sum([...next.values()])-1)>1e-9)throw Error("概率总量异常");
    states=next; history.push([five,four,survival]);
  }
  console.log(old?'旧':'新','四星保底',limit,'平均五星间隔',mean.toFixed(3));
  for(const n of [10,30,38,40,45,60]){
    const [f,g,s]=history[n];
    console.log(n,'抽，至少一金%',((1-s)*100).toFixed(2),'五星',f.toFixed(3),'四星',g.toFixed(3));
  }
  for(const shared of [false,true]){
    const runs=shared?profiles.map(p=>[sum(p)]):profiles;
    const totals=[0,1].map(i=>sum(runs.flat().map(n=>history[n][i])));
    const people=sum(runs.map(p=>1-p.reduce((s,n)=>s*history[n][2],1)));
    console.log(shared?'共享':'分池','五星、四星、见金账号',...totals.concat(people).map(v=>v.toFixed(2)));
  }
}
replay(true,10);
replay(false,10);
replay(false,8);
