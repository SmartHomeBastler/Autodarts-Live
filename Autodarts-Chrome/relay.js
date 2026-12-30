(() => {
 let last=null, path='';
 function push(data){
   if(chrome.runtime?.id) chrome.runtime.sendMessage(data).catch(()=>{});
 }
 function stop(){if(last)push({type:'offline',v:2});last=null}
 window.addEventListener('message',event=>{
   if(event.source!==window||event.origin!==location.origin||event.data?.tag!=='adl-v2')return;
   const d=event.data.data;
   if(d?.type==='offline')return stop();
   if(d?.type!=='state'||!Array.isArray(d.players))return;
   path=location.pathname;
   last=d;
   push(d);
 });
 window.addEventListener('pagehide',stop);
 setInterval(()=>{if(last&&path!==location.pathname)stop()},1500);
 setInterval(()=>{if(last)push({...last,heartbeat:true})},20000);
})();
