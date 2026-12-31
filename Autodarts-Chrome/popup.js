const el=id=>document.getElementById(id);
el('version').textContent = chrome.runtime.getManifest().version;
function add(parent,tag,text){
 const child=document.createElement(tag);child.textContent=text;parent.append(child);return child;
}
async function show(){
 const {match:m,status,received}=await chrome.storage.session.get(null);
 el('status').textContent=status||'Noch nicht verbunden';
 const g=el('game');g.replaceChildren();
 if(!m)return add(g,'small','Warte auf Spieldaten von play.autodarts.com …');
 add(g,'small',[m.mode,m.base,'Runde '+m.round,received?new Date(received).toLocaleTimeString():''].join(' · '));
 m.players.forEach((p,i)=>{
   const a=add(g,'article',''), div=add(a,'div','');
   add(div,(!m.finished&&i===m.active)||m.finished&&m.winner===i?'b':'div',
     (m.finished&&i===m.winner?'Sieger · ':!m.finished&&m.active===i?'▶ ':'')+p.name);
   add(div,'small','Ø '+(p.average??'–')+' · Checkout '+(p.checkout==null?'–':p.checkout+' %'));
   add(a,'strong',p.remaining??'–');
 });
 add(g,'p',(m.throws.join(' · ')||'–')+'  /  '+(m.bust?'BUST':m.turn??'–'));
 add(g,'b',m.finished?'Match beendet':'Checkout · '+(m.players[m.active]?.guide||'–'));
}
chrome.storage.local.get('url').then(({url})=>el('url').value=url||'');
chrome.storage.onChanged.addListener(show);show();
el('test').onclick=async()=>{
 const note=el('note');
 try{
   const url=new URL(el('url').value.trim());
   if(!['http:','https:'].includes(url.protocol)||!/^\/api\/webhook\/[a-f0-9]{64}$/.test(url.pathname))throw Error();
   note.textContent='Verbindung wird geprüft …';
   if(!await chrome.permissions.request({origins:[url.protocol+'//'+url.hostname+'/*']}))throw Error();
   const ok=await chrome.runtime.sendMessage({type:'test',url:url.href});
   note.textContent=ok?'Adresse gespeichert.':'Test fehlgeschlagen. Lokale Adresse, Netzwerk und Integration prüfen. Bisherige Einstellung bleibt aktiv.';
 }catch{note.textContent='Adresse oder Chrome-Berechtigung prüfen.'}
};
el('clear').onclick=async()=>{
 await chrome.runtime.sendMessage({type:'clear'});el('url').value='';el('note').textContent='Adresse gelöscht.';
 const perms=await chrome.permissions.getAll();
 const origins=perms.origins.filter(x=>!x.includes('play.autodarts.com'));
 if(origins.length)await chrome.permissions.remove({origins});
};
