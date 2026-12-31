const local=chrome.storage.local, session=chrome.storage.session;
const lock=local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
const safe=x=>typeof x==='string'?x.slice(0,100):'';
const n=x=>Number.isFinite(x)?x:null;
// Bound and sanitize variant data before sending it to HA.
function clean(x,depth=0){
 if(depth>6)return null;
 if(x===null||typeof x==='boolean')return x;
 if(typeof x==='number')return n(x);
 if(typeof x==='string')return safe(x);
 if(Array.isArray(x))return x.slice(0,64).map(v=>clean(v,depth+1));
 if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).slice(0,64)
   .filter(([k])=>!['__proto__','constructor','prototype'].includes(k))
   .map(([k,v])=>[safe(k),clean(v,depth+1)]));
 return null;
}
function state(d){
 if(!Array.isArray(d.players)||!d.players.length||d.players.length>32||!Array.isArray(d.throws))throw Error();
 const m={type:'state',v:2,finished:d.finished===true,bust:d.bust===true,
   players:d.players.map(p=>({name:safe(p.name),index:n(p.index),legs:n(p.legs),sets:n(p.sets),mpr:n(p.mpr),guide:safe(p.guide),remaining:n(p.remaining),
     average:n(p.average),checkout:n(p.checkout),darts:n(p.darts)})),throws:d.throws.slice(0,3).map(safe)};
 for(const k of ['mode','kind','out','board'])m[k]=safe(d[k]);
 for(const k of ['base','round','leg','set','turn','winner','active','thrower'])m[k]=n(d[k]);
 for(const k of ['matchId','turnId','legWinner','matchWinner'])m[k]=safe(d[k]);
 for(const k of ['gameWinner','legsTarget','setsTarget'])m[k]=n(d[k]);
 for(const k of ['gameFinished','matchEnded','matchTie','shanghai','bermudaHalved'])m[k]=d[k]===true;
 for(const k of ['variantState','variantSettings','target'])m[k]=clean(d[k]);
 return m;
}
async function post(url,m){
 const r=await fetch(url,{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',
   headers:{'Content-Type':'application/json'},body:JSON.stringify(m),signal:AbortSignal.timeout(4500)});
 const answer=await r.json();
 if(!r.ok||answer.autodarts_live!==2||answer.ack!==m.type)throw Error();
}
async function handle(d,sender){
 await lock;
 const ui=sender.url===chrome.runtime.getURL('popup.html');
 const {url}=await local.get('url');
 const {match,owner}=await session.get(['match','owner']);
 if(ui){
   if(d.type==='clear'){
     await local.remove('url');
     await session.set({status:'Übertragung aus'});
     if(url)await post(url,{type:'offline',v:2}).catch(()=>{});
     return true;
   }
   if(d.type!=='test')return false;
   const u=new URL(d.url);
   if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.search||u.hash||
     !/^\/api\/webhook\/[a-f0-9]{64}$/.test(u.pathname))return false;
   await post(u.href,{type:'test',v:2});
   await local.set({url:u.href});
   await session.set({status:'Verbindung getestet'});
   if(match)await transmit(u.href,match);
   return true;
 }
 if(sender.origin!=='https://play.autodarts.com'||!sender.tab||sender.frameId!==0)return false;
 const tab=sender.tab.id;
 if(d.type==='offline'){
   if(owner!==tab)return false;
   await session.remove(['match','owner']);
   if(url)await transmit(url,{type:'offline',v:2});
   return true;
 }
 if(d.type!=='state'||(d.heartbeat&&owner!=null&&owner!==tab))return false;
 const next=state(d);
 await session.set({match:next,owner:tab,...(d.heartbeat?{}:{received:Date.now()})});
 if(url)await transmit(url,next);
 return true;
}
async function transmit(url,m){
 try{await post(url,m);await session.set({status:m.type==='state'?'Empfang bestätigt':'Spielseite getrennt'})}
 catch{await session.set({status:'Keine Bestätigung von Home Assistant'})}
}
let queue=Promise.resolve();
chrome.runtime.onMessage.addListener((d,s,reply)=>{
 queue=queue.then(()=>handle(d,s)).then(reply,()=>reply(false));
 return true;
});
chrome.tabs.onRemoved.addListener(tab=>{
 queue=queue.then(async()=>{
   if((await session.get('owner')).owner!==tab)return;
   await session.remove(['match','owner']);
   const {url}=await local.get('url');
   if(url)await transmit(url,{type:'offline',v:2});
 }).catch(()=>{});
});
