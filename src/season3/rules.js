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
