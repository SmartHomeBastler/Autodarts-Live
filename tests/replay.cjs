const fs=require('fs'),vm=require('vm'),assert=require('assert');
const url=process.argv[2],origin='https://play.autodarts.com',ui='chrome-extension://test/popup.html';
function storage(){return {data:{},setAccessLevel:async()=>{},async get(){return {...this.data}},async set(x){Object.assign(this.data,x)},async remove(keys){for(const k of keys) delete this.data[k]}}}
const local=storage(),session=storage();
let listener,pending,relay;
const chrome={storage:{local,session},runtime:{id:'test',getURL:()=>ui,onMessage:{addListener:x=>listener=x},
 sendMessage:d=>pending=new Promise(resolve=>listener(d,{origin,tab:{id:3},frameId:0},resolve))},tabs:{onRemoved:{addListener(){}}}};
const window={WebSocket:class extends EventTarget{},addEventListener:(k,fn)=>{if(k==='message')relay=fn},postMessage:data=>relay({source:window,origin,data})};
for(const name of ['worker','relay','capture'])vm.runInNewContext(fs.readFileSync('Autodarts-Chrome/'+name+'.js','utf8'),{chrome,window,location:{origin,pathname:'/test'},setInterval(){},URL,fetch,AbortSignal});
(async()=>{
 assert(await new Promise(resolve=>listener({type:'test',url},{url:ui},resolve)));
 const ws=new window.WebSocket();
 async function replay(frame) {
   pending=null;
   ws.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(frame)}));
   if(!pending && frame.data.event==="finish")return;
   assert(await pending);
   assert.equal(session.data.status,'Empfang bestätigt');
 }
 if(process.argv[3]){
   for(const frame of JSON.parse(fs.readFileSync(process.argv[3]))) await replay(frame);
 }
 else {
   const players=[{name:"A",index:0},{name:"B",index:1}];
   for(const sets of [null,2]){
     const id=sets?"sets":"legs";
     const scores=sets?[{sets:2,legs:0},{sets:0,legs:0}]:[{legs:2},{legs:1}];
     const data={id,variant:"X01",players,scores,sets,leg:2,set:2,gameScores:[0,34],
       gameFinished:true,gameWinner:0,finished:true,winner:0};
     const state=data=>replay({channel:"autodarts.matches",topic:id+".state",data});
     if(sets)await state({...data,players:[...players].reverse(),scores:[{sets:0},{sets:1}],
       gameFinished:false,gameWinner:-1,finished:false,winner:-1});
     if(!sets){
       // The starter changes for leg two. A keeps match index 0 but now throws second.
       data.players=[...players].reverse();
       data.player=1;
       data.gameWinner=1;
       data.gameScores=[79,0];
       data.scores=[{legs:0},{legs:2}];
     }
     await state(data);
     assert.equal(session.data.match.legWinner,"A");
     assert.equal(session.data.match.matchWinner,"A");
     assert.equal(session.data.match.winner,sets?0:1);
     await state(data);
     await replay({channel:"autodarts.matches",topic:id+".events",data:{id,event:"finish",body:data}});
     assert.equal(session.data.match.matchWinner,"A");
   }
 }
 const data={id:'test',players:[{name:'A',index:0},{name:'B',index:1}],round:1,
   player:0,gameScores:[30,20],stats:[{legStats:{mpr:2.5}}],state:{targets:[20]},
   turns:[{id:'one',throws:[1,2,3].map(multiplier=>({segment:{number:20,multiplier,name:'hit'}}))}]};
 for(const variant of ['Cricket','Killer','Gotcha','Shanghai','Bermuda']){
   await replay({channel:'autodarts.matches',topic:'test.state',data:{...data,variant,turnScore:variant==='Bermuda'?-30:30}});
 }
 const finish={channel:'autodarts.matches',topic:'test.events',data:{id:'test',event:'finish',
   body:{players:data.players,scores:[{legs:1},{legs:1}]}}};
 await replay(finish);
 await replay(finish);
 ws.dispatchEvent(new Event('close'));await pending;assert(!session.data.match);
})().catch(e=>{console.error(e);process.exit(1)});
