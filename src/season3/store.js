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
