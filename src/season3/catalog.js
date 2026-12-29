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
