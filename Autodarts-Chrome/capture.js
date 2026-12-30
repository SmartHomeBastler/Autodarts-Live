(() => {
  const num=x=>Number.isFinite(x)?x:null;
  const str=x=>typeof x==='string'?x.slice(0,100):'';
  const send=data=>window.postMessage({tag:'adl-v2',data},location.origin);
  let current;
  function extract(d) {
    const t=d.turns?.[0], ps=d.players;
    const players=ps.map((p,i)=>{
      const s=d.stats?.[i]?.matchStats;
      return {name:str(p.name),remaining:num(d.gameScores?.[i]),
        average:num(s?.average)==null?null:+s.average.toFixed(2),
        checkout:s?.checkouts>0 && num(s.checkoutsHit)!=null?+(100*s.checkoutsHit/s.checkouts).toFixed(1):null,
        darts:num(s?.dartsThrown),guide:(d.state?.checkoutGuides?.[i]??[]).map(x=>str(x.name)).join(' ')};
    });
    return {type:'state',v:2,players,mode:str(d.variant),kind:str(d.type),out:str(d.settings?.outMode),
      board:str(ps[0]?.boardName),base:num(d.settings?.baseScore),active:num(d.player),
      finished:d.finished===true,winner:num(d.winner),round:num(d.round),set:num(d.set),leg:num(d.leg),
      bust:!!d.turnBusted,turn:num(d.turnScore),thrower:t?.playerId?ps.findIndex(p=>p.id===t.playerId):num(d.player),
      throws:(t?.throws??[]).slice(0,3).map(x=>str(x.segment?.name))};
  }
  window.WebSocket=new Proxy(window.WebSocket,{construct(Target,args,ctor){
    const ws=Reflect.construct(Target,args,ctor);
    ws.addEventListener('message',e=>{
      if(typeof e.data!=='string'||!e.data.includes('autodarts.matches'))return;
      try{
        const m=JSON.parse(e.data);
        if(m.channel!=='autodarts.matches'||!m.topic?.endsWith('.state')||!Array.isArray(m.data?.players))return;
        const data=extract(m.data);
        current=ws;
        send(data);
      }catch{}
    });
    ws.addEventListener('close',()=>{if(current===ws){current=null;send({type:'offline',v:2})}});
    return ws;
  }});
})();
