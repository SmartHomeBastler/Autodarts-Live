
(() => {
  const num=x=>Number.isFinite(x)?x:null;
  const str=x=>typeof x==='string'?x.slice(0,100):'';
  const send=data=>window.postMessage({tag:'adl-v2',data},location.origin);
  let current;
  const matches=new Map();
  const variants=new Set(['X01','Cricket','Killer','Gotcha','Shanghai','Bermuda']);
  const winnerAt=(ps,i)=>Number.isInteger(i)&&i>=0?str(ps[i]?.name):'';
  function finalResult(b){
    const ps=b.players??[], scores=b.scores??[];
    const values=ps.map((p,i)=>({name:str(p.name),value:num(b.sets?scores[i]?.sets:scores[i]?.legs)}));
    if(!values.length||values.some(x=>x.value===null))return {name:'',tie:false};
    const max=Math.max(...values.map(x=>x.value));
    const top=values.filter(x=>x.value===max);
    return {name:top.length===1?top[0].name:'',tie:top.length>1};
  }
  function extract(d) {
    const t=d.turns?.[0], ps=d.players;
    // X01 winner uses the match index, gameWinner uses the current leg order.
    // The popup and webhook consume positions in the current players array.
    const resolve=d.variant==='X01' && d.finished===true && Number.isInteger(d.winner) && d.winner>=0 &&
      ps.every(p=>Number.isInteger(p.index)) && new Set(ps.map(p=>p.index)).size===ps.length;
    const pos=resolve?ps.findIndex(p=>p.index===d.winner):-1;
    const players=ps.map((p,i)=>{
      const s=d.stats?.[i]?.matchStats;
      return {name:str(p.name),index:num(p.index),legs:num(d.scores?.[i]?.legs),sets:num(d.scores?.[i]?.sets),mpr:num(d.stats?.[i]?.legStats?.mpr),remaining:num(d.gameScores?.[i]),
        average:num(s?.average)==null?null:+s.average.toFixed(2),
        checkout:s?.checkouts>0 && num(s.checkoutsHit)!=null?+(100*s.checkoutsHit/s.checkouts).toFixed(1):null,
        darts:num(s?.dartsThrown),guide:(d.state?.checkoutGuides?.[i]??[]).map(x=>str(x.name)).join(' ')};
    });
    const target=d.state?.targets?.[d.round-1]??null;
    const hits=(t?.throws??[]).filter(x=>x.segment?.number===target).map(x=>x.segment.multiplier);
    return {type:'state',v:2,players,matchId:str(d.id),turnId:str(t?.id),
      gameFinished:d.gameFinished===true,gameWinner:num(d.gameWinner),legWinner:winnerAt(ps,d.gameWinner),
      matchEnded:false,matchWinner:winnerAt(ps,pos),matchTie:false,legsTarget:num(d.legs),setsTarget:num(d.sets),
      variantState:d.state??{},variantSettings:d.settings??{},target,
      shanghai:d.variant==='Shanghai'&&[1,2,3].every(x=>hits.includes(x)),
      bermudaHalved:d.variant==='Bermuda'&&d.turnScore<0,
      mode:str(d.variant),kind:str(d.type),out:str(d.settings?.outMode),
      board:str(ps[0]?.boardName),base:num(d.settings?.baseScore),active:num(d.player),
      finished:d.finished===true,winner:pos>=0?pos:num(d.winner),round:num(d.round),set:num(d.set),leg:num(d.leg),
      bust:!!d.turnBusted,turn:num(d.turnScore),thrower:t?.playerId?ps.findIndex(p=>p.id===t.playerId):num(d.player),
      throws:(t?.throws??[]).slice(0,3).map(x=>str(x.segment?.name))};
  }
  window.WebSocket=new Proxy(window.WebSocket,{construct(Target,args,ctor){
    const ws=Reflect.construct(Target,args,ctor);
    ws.addEventListener('message',e=>{
      if(typeof e.data!=='string'||!e.data.includes('autodarts.matches'))return;
      try{
        const m=JSON.parse(e.data);
        if(m.channel!=='autodarts.matches')return;
        if(m.topic?.endsWith('.state')&&Array.isArray(m.data?.players)&&variants.has(m.data.variant)){
          const data=extract(m.data);
          matches.set(data.matchId,data);
          if(matches.size>8)matches.delete(matches.keys().next().value);
          current=ws; send(data);
        }else if(m.topic?.endsWith('.events')&&m.data?.event==='finish'){
          const b=m.data.body, old=matches.get(m.data.id);
          if(!old||!b||old.matchEnded)return;
          const result=finalResult(b);
          const data={...old,matchEnded:true,matchWinner:old.matchWinner||result.name,matchTie:!old.matchWinner&&result.tie};
          matches.set(old.matchId,data);send(data);
        }
      }catch{}
    });
    ws.addEventListener('close',()=>{if(current===ws){current=null;send({type:'offline',v:2})}});
    return ws;
  }});
})();
