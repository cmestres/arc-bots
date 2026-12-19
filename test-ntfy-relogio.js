const assert=require('node:assert/strict'),api=require('./unificado/integracao');
const db=new Map(),calls=[],out=[],t=1700000000;
global.GM_getValue=(k,v)=>db.get(k)??v;
global.GM_setValue=(k,v)=>db.set(k,v);
global.ARCCompletoRuntime={motores:{upar:{follow:c=>{calls.push(c);return c;}}}};
const storage={getItem:()=>JSON.stringify({ntfy:'teste'})};
let linhas=[],headers='Date: '+new Date(t*1000).toUTCString();
global.GM_xmlhttpRequest=r=>{
 if(r.method==='POST'){out.push(JSON.parse(r.data));return;}
 assert(r.url.endsWith('since=10m'));
 r.onload({status:200,responseHeaders:headers,responseText:linhas.join('\n')});
};
const tick=()=>api.verificarComandos({},storage);
const add=(id,time,message)=>linhas.push(JSON.stringify({event:'message',id,time,message}));
const old=Date.now;
try{
 add('a',t-1,'/follow');tick();assert.equal(calls.length,0);
 Date.now=()=>(t+86400)*1000;
 add('b',t-2,'/follow');tick();tick();assert.deepEqual(calls,['follow']);
 Date.now=()=>(t-86400)*1000;
 add('c',t-605,'/follow off');tick();assert.equal(calls.length,1);
 add('d',t,'/follow status');tick();assert.equal(calls.at(-1),'followStatus');
 headers='';add('e',t,'/follow off');tick();assert.equal(calls.at(-1),'followOff');
 assert.deepEqual(out.at(-1).actions.map(a=>a.body),['/follow','/follow status','/follow off']);
 console.log('OK · servidor, PC ±24h, histórico, repetição, expiração e botões');
}finally{Date.now=old;}
