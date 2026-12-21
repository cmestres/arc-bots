const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/ARC-Bot-de-Upar.user.js','utf8');
const trecho=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a))+b.length);
const codigo=trecho('const MAPAS = [','\n    ];')+trecho('function mapaAlvo(nv)','\n    }')+
 trecho('// Grupo e progressão em campo.','// ===================== LAÇO PRINCIPAL')+
 '\n;Object.assign(globalThis,{MAPAS,limparOfertaForaDaFaixa,follow,ritmoCampo,aceitarConvite,aceitarPedidoGrupo,protegerGrupoFixo,limparTerceirosOffline,anunciarPtFixa,convocarPtFixa,membrosPtFixa,nivelBasePtFixa,mapaAlvoPtFixa,pendentesPtFixa,podeMudarMapaPtFixa,lerMembros,lerGrupos,revisarGrupo,ajudaCurta,punicao,rotinaCampo,observarQueda,combateCampo,revisao,rendimento})';
function setup(){
 let agora=100000000,cache=new Map([['arc_drop_cfg','{"bossGate":true}']]),last={},els={},qs={},ids={},mensagens=[],acoes=[],sistema=[];
 const el=(text,fn,classes=[])=>({text,click:fn,classList:{contains:x=>classes.includes(x)},isConnected:true});
 const eu={nick:'Eu',serv:1,level:36,online:true},a={nick:'VIRUS',level:35,room:'portal25',online:true,serv:1};
 const x={a,eu,els,qs,ids,mensagens,acoes,sistema,el,modo:'upar',chefe:true,nv:36,lista:[eu,a],outros:[{nick:'VIRUS',moving:true}],agora:()=>agora,avanca:n=>agora+=n*1000,
 Date:{now:()=>agora},cfg:{ligado:true},RT:{config:{grupo:true,ptFixa:false,chatGrupo:true,anunciarGrupo:true,trocarServidor:true,combateCampo:true},canAct:m=>m===x.modo,atividadeAtual:()=>x.modo,pausar(m){x.cfg.ligado=false;acoes.push('pausa '+m);}},
 document:{getElementById:k=>ids[k],querySelector:k=>els[k],querySelectorAll:k=>qs[k]||[]},log(){},nivel:()=>x.nv,mapaAtual:()=>x.m[1],txt:b=>b?.text||'',visivel:Boolean,clicar:b=>b?.click?.(),
 localStorage:{setItem:(k,v)=>cache.set(k,v),getItem:k=>cache.get(k)},naArenaChefe:()=>false,naLutaPainel:()=>false,
 pausaAuto:false,espera:async()=>{},pode:(k,t)=>{if(last[k]+t>agora)return false;last[k]=agora;return true;},rel:{grupos:0},salvarRel(){},
 enfrentarChefe:async m=>acoes.push('chefe '+m[0]),irParaMapa:async m=>acoes.push('ir '+m[0]),fecharMundo(){},ultimoXpEm:0};
 const p={aberto:true,nivelMin:50,combate:false};
 const j=x.window={ARC_PARTY:{you:()=>eu.nick,inGroup:()=>x.lista.length>1,members:()=>x.lista,party:()=>({leader:x.lista[1]?.nick}),isLeader:()=>!!x.lider,sendChat:o=>mensagens.push(o.value),bonusPct:n=>n===6?10:n>=4?8:n>=2?3:0,leave:()=>acoes.push('sair')},
 ARC_PLAZA:{outros:()=>x.outros},arcCampoPen:()=>50,arcUI:{chat:{history:()=>({sistema})}},TELEPORT_MAPS:[{key:'portal25',boss:'b'}],MAP_BOSS_DEFS:{b:{}},ArcChar:{bossCleared:()=>x.chefe},
 arcTpEstado:k=>!x.chefe&&k==='portal26'?{ok:false,rot:'Chefe: x'}:{ok:true},
 ARC_PK:{estado:()=>p,emLuta:()=>!!x.luta,alternar(){if(p.combate){p.combate=false;return;}
 ids.cfmBox={text:'Ligar o Modo Combate?',querySelector:()=>el('Ligar',()=>{p.combate=true;delete ids.cfmBox;})};}}};
 x.p=p;vm.runInNewContext(codigo,x);x.m=x.MAPAS[4];x.dest=x.MAPAS[5];
 x.anuncio=(lider,n,serv='S1',nome=x.m[1])=>{
 const q={'.rgp-ac-l1 b':el('Caçada: '+nome+' (Nv 31–35)'),'.rgp-ac-l2':el(lider+' · Nv 33–35'),'.rgp-ac-n':el(n+'/6'),'.rgp-ac-serv':el(serv),button:el('Pedir',()=>acoes.push('pedir '+lider))};
 return {...el('',null,serv==='S1'?[]:['outro-serv']),querySelector:k=>q[k]};
 };
 els['.rgp-box']={};x.rows=[];
 j.ARC_RGP_ACHAR={abrir(){ids.rgpAchar={querySelector:()=>({firstChild:{}}),querySelectorAll:()=>x.rows}},fechar(){delete ids.rgpAchar}};
 let srv=1;
 j.ARC_SERVIDORES={nome:k=>'S'+k,atual:()=>srv,abrir(){
 const b=el('S2',()=>{b.classList.contains=k=>k==='sel';});b.dataset={srv:2};b.disabled=x.lotado;qs['.srv-it[data-srv]']=[b];
 els['.srv-win .srv-entrar']=el('Entrar',()=>{els['#srvConf .srv-h']=el('Trocar de servidor');els['#srvConf .srv-sim']=el('Trocar',()=>{srv=2;x.lista=[eu];acoes.push('trocar');})});
 }};
 x.ver=()=>x.revisarGrupo(x.m,x.nv,x.lerMembros(x.m));return x;
}
function fixa(x){x.RT.config.ptFixa=true;x.eu.nick='3nvull';return x;}
function prepararKick(x,online=false){
 x.lider=true;x.a.nick='VIRUS';x.a.online=true;
 const terceiro={...x.a,nick:'susuzinho',online};x.lista.push(terceiro);
 x.window.ARC_PARTY.kick=async nick=>{x.acoes.push('kick '+nick);return {ok:true};};return terceiro;
}
function prepararAnuncio(x){
 x.lider=true;x.a.nick='VIRUS';x.a.online=true;
 const select={value:'livre',dispatchEvent(){}},input={value:'',dispatchEvent(){}};
 const botao=x.el('Publicar',()=>x.acoes.push('anuncio '+select.value+' '+input.value));
 const post={querySelector:s=>s==='select'?select:s==='input'?input:null,querySelectorAll:s=>s==='button'?[botao]:[]};
 x.window.MAP_LEVELS=[{id:'bamboo',name:x.MAPAS[4][1],min:31}];
 x.window.ARC_RGP_ACHAR={abrir(){x.ids.rgpAchar={querySelector:s=>s==='.rgp-post'?post:null};},fechar(){delete x.ids.rgpAchar;}};
 return {select,input,botao,post};
}
function prepararConvocacao(x){
 x.lider=true;x.a.nick='VIRUS';x.a.online=true;x.a.inHunt=false;x.a.serv=1;x.eu.serv=1;x.a.level=35;x.a.room=x.dest[0];
 const botao=x.el('',()=>x.acoes.push('convocar'));x.els['.rgp-bt-convocar']=botao;return botao;
}
(async()=>{
 {
 const z=setup(),t='Enfrentar o chefe do mapa Ashkar? Tentativas hoje: 0/50';
 let cancela=0;
 z.ids.cfmBox={text:t,querySelector:k=>k==='#cfmNo'?z.el('Cancelar',()=>cancela++):z.el('Enfrentar')};
 const checar=()=>z.limparOfertaForaDaFaixa(z.m,z.dest,36);
 assert(checar());assert.equal(cancela,0);z.avanca(9);assert(checar());assert.equal(cancela,1);
 z.ids.cfmBox.text='Trocar de servidor?';assert(!checar());assert.equal(cancela,1);
 }
 let x=setup();const ms=()=>x.lerMembros(x.m);
 x.chefe=false;await x.rotinaCampo(36);assert.deepEqual(x.acoes,['chefe portal25']);assert.equal(x.mensagens.length,0);
 x.chefe=true;x.avanca(22);await x.rotinaCampo(36);assert.deepEqual(x.mensagens,[]);assert.equal(x.acoes.length,1);
 x.avanca(46);await x.rotinaCampo(36);assert.equal(x.mensagens.length,0);assert.equal(x.acoes.at(-1),'ir portal26');
 x.m=x.dest;x.a.level=36;x.avanca(100);await x.rotinaCampo(36);
 x.avanca(300);await x.rotinaCampo(36);assert.deepEqual(x.mensagens,[]);
 x.lider=true;
 const janela={querySelectorAll:s=>{assert.equal(s,'.rgp-ped');return [];}};
 assert.equal(x.aceitarPedidoGrupo(janela,x.m),false);
 assert.doesNotMatch(src,/sendChat|\/api\/party\/board\/post/);
 x=setup();x.nv=35;x.chefe=false;await x.rotinaCampo(35);assert.equal(x.acoes[0],'chefe portal25');
 x=setup();x.nv=35;await x.rotinaCampo(35);assert(!x.acoes.length);
 for(const patch of [{serv:2},{room:'portal26'},{online:false},{inHunt:true}]){
  x=setup();Object.assign(x.a,patch);assert(!ms()[0].aqui);assert(!x.ajudaCurta(x.m,36,ms()));
 }
 x=setup();assert.equal(x.punicao(x.m,36),50);x.sistema.push({id:1,text:'+25 XP · PUNIÇÃO -30% (XP e drop) — você passou do nível do mapa'});
 assert.equal(x.punicao(x.m,36),30);assert.equal(x.punicao(x.m,37),50);
 assert.equal(x.rendimento(2,50),1.03);assert.equal(x.rendimento(4,50),2.16);assert(Math.abs(x.rendimento(6,50)-3.3)<.001);
 x=setup();x.punicao(x.m,35);x.avanca(10);
 for(let i=1;i<=5;i++)x.sistema.push({id:i,text:'+20 XP'});
 x.punicao(x.m,35);x.avanca(80);x.punicao(x.m,35);assert.equal(x.ritmoCampo(x.agora()).queda,true);
 for(let i=6;i<=10;i++)x.sistema.push({id:i,text:'+30 XP'});
 x.punicao(x.m,35);assert.equal(x.ritmoCampo(x.agora()).forte,true);
 x=setup();x.lista=[x.eu];x.nv=34;x.rows=[x.anuncio('cheio',6),x.anuncio('fora',5,'S1','Outra'),x.anuncio('melhor',4),x.anuncio('pior',2)];
 await x.ver();assert.deepEqual(x.acoes,['pedir melhor']);
 for(const solo of [true,false])for(const falha of ['ok','lotado','sumiu','pausa']){
  x=setup();x.nv=34;if(solo)x.lista=[x.eu];x.rows=[x.anuncio('distante',5,'S2')];
  await x.ver();assert(!x.acoes.length);x.avanca(16);x.lotado=falha==='lotado';
  if(falha==='sumiu')x.rows=[];if(falha==='pausa')x.modo='mapa';
  await x.ver();assert.deepEqual(x.acoes,falha==='ok'?['trocar']:[],falha);
  if(falha==='ok'){x.rows=[];x.avanca(20);await x.ver();assert.deepEqual(x.acoes,['trocar']);}
 }
 x=setup();x.nv=35;x.rows=[x.anuncio('melhor',5)];await x.ver();assert(!x.acoes.length);x.avanca(46);await x.ver();assert.deepEqual(x.acoes,['sair']);
 x=setup();x.nv=34;x.lider=true;x.rows=[x.anuncio('distante',5,'S2')];
 await x.ver();x.avanca(20);await x.ver();assert.deepEqual(x.acoes,[]);
 x=setup();x.nv=34;x.RT.config.trocarServidor=false;x.rows=[x.anuncio('distante',5,'S2')];await x.ver();x.avanca(46);await x.ver();assert.deepEqual(x.acoes,[]);
 x=setup();x.RT.config.grupo=false;await x.rotinaCampo(36);assert(!x.mensagens.length);assert.deepEqual(x.acoes,['ir portal26']);
 x=setup();x.window.arcCampoPen=()=>95;await x.rotinaCampo(36);assert.deepEqual(x.acoes,['ir portal26']);
 // Sem PT fixa ou para terceiros, a regra especial não se aplica.
 x=setup();x.a.nick='Caio';x.a.level=55;assert(!x.protegerGrupoFixo());
 x=setup();x.RT.config.ptFixa=true;x.a.nick='Caio';assert(!x.protegerGrupoFixo(),'Hitmaker ignora PT fixa mesmo marcada');
 assert.equal(x.mapaAlvoPtFixa(36)[0],'portal26');
 // Qualquer integrante pode ser o usuário ou o líder; a presença na PT protege, inclusive o próprio Caio.
 for(const eu of ['Caio','VIRUS','3nvull','Unm4ker'])for(const outro of ['Caio','VIRUS','3nvull','Unm4ker']){
  if(eu===outro)continue;
  x=setup();x.RT.config.ptFixa=true;x.eu.nick=eu;x.a.nick=outro;x.a.level=35;x.nv=35;x.eu.level=35;
  assert(x.protegerGrupoFixo(),eu+' com '+outro);x.rows=[x.anuncio('melhor',5)];await x.ver();assert.deepEqual(x.acoes,[]);
 }
 for(const patch of [{},{online:false},{inHunt:true},{serv:2},{room:'portal26'}]){
  x=fixa(setup());Object.assign(x.a,patch,{nick:'Caio',level:56});x.nv=35;x.eu.level=35;
  x.rows=[x.anuncio('melhor',5)];await x.ver();x.avanca(400);await x.ver();
  assert(x.protegerGrupoFixo());assert.deepEqual(x.acoes,[],JSON.stringify(patch));
 }
 x=fixa(setup());x.a.nick='Caio2';assert(!x.protegerGrupoFixo(),'nick parecido não integra a PT fixa');
 // Somente o líder da equipe remove terceiros após 30 s offline contínuo.
 x=fixa(setup());let terceiro=prepararKick(x);await x.limparTerceirosOffline();x.avanca(29);await x.limparTerceirosOffline();assert.deepEqual(x.acoes,[]);
 x.avanca(1);await x.limparTerceirosOffline();assert.deepEqual(x.acoes,['kick susuzinho']);
 x=fixa(setup());terceiro=prepararKick(x);await x.limparTerceirosOffline();x.avanca(15);terceiro.online=true;await x.limparTerceirosOffline();
 terceiro.online=false;await x.limparTerceirosOffline();x.avanca(29);await x.limparTerceirosOffline();assert.deepEqual(x.acoes,[],'reconexão reinicia o prazo');
 x.avanca(1);await x.limparTerceirosOffline();assert.deepEqual(x.acoes,['kick susuzinho']);
 x=fixa(setup());terceiro=prepararKick(x);terceiro.online=true;x.a.online=false;x.avanca(60);await x.limparTerceirosOffline();assert.deepEqual(x.acoes,[],'integrante fixo offline nunca é removido');
 x=fixa(setup());prepararKick(x,true);x.avanca(60);await x.limparTerceirosOffline();assert.deepEqual(x.acoes,[],'terceiro online permanece');
 x=fixa(setup());prepararKick(x);x.lider=false;x.avanca(60);await x.limparTerceirosOffline();assert.deepEqual(x.acoes,[],'membro não líder não kika');
 x=setup();x.RT.config.ptFixa=true;prepararKick(x);x.avanca(60);await x.limparTerceirosOffline();assert.deepEqual(x.acoes,[],'Hitmaker não executa a limpeza');
 // Só o líder anuncia com vaga e renova no máximo uma vez a cada 10 minutos.
 x=fixa(setup());let anuncio=prepararAnuncio(x);assert.equal(await x.anunciarPtFixa(36),true);
 assert.deepEqual(x.acoes,['anuncio map:bamboo PT fixa']);await x.anunciarPtFixa(36);assert.equal(x.acoes.length,1,'sem anúncio duplicado');
 x.avanca(601);await x.anunciarPtFixa(36);assert.equal(x.acoes.length,2,'renova após 10 minutos');
 x=fixa(setup());prepararAnuncio(x);x.lista.push({...x.a,nick:'A'},{...x.a,nick:'B'},{...x.a,nick:'C'},{...x.a,nick:'D'});
 await x.anunciarPtFixa(36);assert.deepEqual(x.acoes,[],'PT 6/6 não anuncia');
 x=fixa(setup());prepararAnuncio(x);x.lider=false;await x.anunciarPtFixa(36);assert.deepEqual(x.acoes,[],'não líder não anuncia');
 x=setup();x.RT.config.ptFixa=true;prepararAnuncio(x);await x.anunciarPtFixa(36);assert.deepEqual(x.acoes,[],'Hitmaker não anuncia');
 x=fixa(setup());prepararAnuncio(x);x.a.nick='Hitmaker';await x.anunciarPtFixa(36);assert.deepEqual(x.acoes,[],'PT sem outro fixo não anuncia');
 x=fixa(setup());prepararAnuncio(x);x.cfg.ligado=false;await x.anunciarPtFixa(36);assert.deepEqual(x.acoes,[],'bot pausado não anuncia');
 x=fixa(setup());anuncio=prepararAnuncio(x);anuncio.botao.disabled=true;await x.anunciarPtFixa(36);assert.deepEqual(x.acoes,[],'recarga nativa é respeitada');
 x=fixa(setup());prepararAnuncio(x);x.ids.rgpAchar={};await x.anunciarPtFixa(36);assert.deepEqual(x.acoes,[],'não interfere no quadro aberto manualmente');
 // O líder convoca após 15 s de divergência estável, inclusive se o nick estiver visível por perto.
 x=fixa(setup());prepararConvocacao(x);assert.equal(x.convocarPtFixa(x.m,36),false);x.avanca(14);x.convocarPtFixa(x.m,36);assert.deepEqual(x.acoes,[]);
 x.avanca(1);assert.equal(x.convocarPtFixa(x.m,36),true);assert.deepEqual(x.acoes,['convocar']);
 x.convocarPtFixa(x.m,36);x.avanca(15);x.convocarPtFixa(x.m,36);assert.equal(x.acoes.length,1,'cooldown evita convocação em rajada');
 x=fixa(setup());prepararConvocacao(x);x.convocarPtFixa(x.m,36);x.a.room=x.m[0];x.avanca(20);x.convocarPtFixa(x.m,36);assert.deepEqual(x.acoes,[],'estado corrigido antes do prazo não convoca');
 x=fixa(setup());prepararConvocacao(x);x.lider=false;x.avanca(20);x.convocarPtFixa(x.m,36);assert.deepEqual(x.acoes,[],'não líder não convoca');
 for(const patch of [{online:false},{inHunt:true},{serv:2},{room:'chefe_taurgon'}]){
  x=fixa(setup());prepararConvocacao(x);Object.assign(x.a,patch);x.convocarPtFixa(x.m,36);x.avanca(20);x.convocarPtFixa(x.m,36);
  assert.deepEqual(x.acoes,[],JSON.stringify(patch));
 }
 x=fixa(setup());prepararConvocacao(x);x.a.nick='Hitmaker';x.avanca(20);x.convocarPtFixa(x.m,36);assert.deepEqual(x.acoes,[],'terceiro em outro mapa não dispara');
 x=fixa(setup());prepararConvocacao(x);x.m=x.dest;x.avanca(20);x.convocarPtFixa(x.m,36);assert.deepEqual(x.acoes,[],'líder fora do destino comum não convoca');
 x=setup();x.RT.config.ptFixa=true;prepararConvocacao(x);x.avanca(20);x.convocarPtFixa(x.m,36);assert.deepEqual(x.acoes,[],'Hitmaker não convoca pela regra');
 // Convites de qualquer integrante fixo são aceitos; terceiros, divergências e diferença maior que 20 não.
 for(const c of [{from:'Caio',lv:55,card:'Caio',ok:true},{from:'VIRUS',lv:55,card:'VIRUS',ok:true},{from:'Unm4ker',lv:56,card:'Unm4ker',ok:false},{from:'Hitmaker',lv:55,card:'Hitmaker',ok:false},{from:'Caio2',lv:55,card:'Caio2',ok:false},{from:'Caio',lv:55,card:'VIRUS',ok:false}]){
  x=fixa(setup());x.lista=[x.eu];x.nv=35;x.eu.level=35;
  x.window.ARC_PARTY.state=()=>({invite:{from:c.from,level:c.lv}});
  x.ids.partyInviteCard=x.el(c.card+' · líder Nv '+c.lv);
  x.ids.ptyInvAccept=x.el('Aceitar',()=>x.acoes.push('entrar '+c.from));
  assert.equal(x.aceitarConvite(),c.ok);assert.deepEqual(x.acoes,c.ok?['entrar '+c.from]:[],JSON.stringify(c));
 }
 // PT fixa só pede anúncios de integrantes; líder não precisa ser Caio.
 x=fixa(setup());x.lista=[x.eu];x.nv=34;x.rows=[x.anuncio('melhor',5),x.anuncio('VIRUS',1,'S1','Outro campo')];
 await x.ver();assert.deepEqual(x.acoes,['pedir VIRUS']);
 x=fixa(setup());x.lista=[x.eu];x.nv=34;x.rows=[x.anuncio('melhor',5)];await x.ver();assert.deepEqual(x.acoes,[],'grupo comum é ignorado');
 x=fixa(setup());x.lista=[x.eu];x.nv=34;x.rows=[x.anuncio('Caio',6,'S1','Outro campo')];await x.ver();assert.deepEqual(x.acoes,[]);
 // Em PT comum, só sai após duas leituras de uma candidatura fixa válida.
 x=fixa(setup());x.a.nick='Hitmaker';x.nv=35;x.rows=[x.anuncio('Caio',1,'S1','Outro campo')];
 await x.ver();assert.deepEqual(x.acoes,[]);x.avanca(46);await x.ver();assert.deepEqual(x.acoes,['sair']);
 x=fixa(setup());x.a.nick='Hitmaker';x.nv=35;x.window.ARC_PARTY.leave=async()=>({ok:false});x.rows=[x.anuncio('Caio',1,'S1','Outro campo')];
 await x.ver();x.avanca(46);await x.ver();assert.deepEqual(x.acoes,[]);assert.equal(x.revisao.saida,0,'falha de saída pode ser tentada novamente');
 x=fixa(setup());x.lista=[x.eu];x.nv=34;x.rows=[x.anuncio('VIRUS',1,'S2','Outro campo')];
 await x.ver();assert.deepEqual(x.acoes,[]);x.avanca(16);await x.ver();assert.deepEqual(x.acoes,['trocar']);
 x=fixa(setup());x.a.nick='Hitmaker';x.nv=35;let partyId='antiga';const party=x.window.ARC_PARTY.party,abrir=x.window.ARC_RGP_ACHAR.abrir;
 x.window.ARC_PARTY.party=()=>({...party(),id:partyId});x.window.ARC_RGP_ACHAR.abrir=()=>{partyId='nova';abrir();};
 x.rows=[x.anuncio('Caio',1,'S1','Outro campo')];await x.ver();assert.deepEqual(x.acoes,[]);
 // O mapa comum acompanha o menor nível em todos os quatro papéis.
 for(const eu of ['Caio','VIRUS','3nvull','Unm4ker']){
  x=setup();x.RT.config.ptFixa=true;x.eu.nick=eu;x.a.nick=eu==='VIRUS'?'Caio':'VIRUS';x.a.level=35;
  assert.equal(x.mapaAlvoPtFixa(40)[0],'portal25',eu+' aguarda menor 35');
  x.a.level=36;assert.equal(x.mapaAlvoPtFixa(40)[0],'portal26',eu+' libera 36');
  x.a.level=40;assert.equal(x.mapaAlvoPtFixa(40)[0],'portal27',eu+' libera 40');
 }
 // O personagem mais alto volta ao mapa comum e avança com o menor.
 x=fixa(setup());x.nv=40;x.eu.level=40;x.a.level=35;x.m=x.dest;
 await x.rotinaCampo(40);assert.deepEqual(x.acoes,['ir portal25']);
 x.m=x.MAPAS[4];x.a.level=36;x.avanca(20);await x.rotinaCampo(40);assert.deepEqual(x.acoes,['ir portal25','ir portal26']);
 x=fixa(setup());x.nv=40;delete x.a.level;assert.equal(x.mapaAlvoPtFixa(40),null);await x.rotinaCampo(40);assert.deepEqual(x.acoes,[]);
 x=fixa(setup());x.a.nick='Hitmaker';x.a.level=1;await x.rotinaCampo(36);assert.deepEqual(x.acoes,['ir portal26'],'Hitmaker na PT não bloqueia');
 x=fixa(setup());x.lista=[x.eu];await x.rotinaCampo(36);assert.deepEqual(x.acoes,['ir portal26'],'integrante ausente não bloqueia');
 x=fixa(setup());x.a.serv=2;x.follow('follow');await x.rotinaCampo(36);assert.deepEqual(x.acoes,[],'Follow não desfaz a PT fixa trocando de servidor');
 for(const sala of ['portal25',null]){
  x=fixa(setup());x.outros=[];x.a.room=sala;x.eu.serv='Gama';x.a.serv='Ômega';
  x.RT.config.trocarServidor=false;x.RT.config.campos={upar:{modo:'fixo',mapa:'portal26'}};
  const srv=x.window.ARC_SERVIDORES;
  srv.nome=k=>({1:'Gama',2:'Ômega'})[Number(k)]||'';
  x.follow('vem');await x.rotinaCampo(36);
  assert.deepEqual(x.acoes,['trocar'],'@vem Gama → Ômega, mapa '+sala);
  assert.equal(x.memoriaUp().v.follow.transferencia.serv,'Ômega');
  x.eu.serv='Ômega';x.lista=[x.eu,x.a];x.a.room='portal25';x.m=x.dest;
  await x.rotinaCampo(36);
  assert.equal(x.memoriaUp().v.follow.transferencia,undefined);
  assert.equal(x.acoes.at(-1),'ir portal25');
 }
 x=setup();x.a.serv=2;x.outros=[];delete x.a.room;x.follow('vem');await x.rotinaCampo(36);
 assert.deepEqual(x.acoes,['trocar'],'@vem aceita servidor numérico sem sala');
 x=setup();x.a.serv=2;x.a.online=false;x.follow('vem');await x.rotinaCampo(36);assert.deepEqual(x.acoes,[]);
 x=setup();x.a.serv=2;x.follow('vem');
 const abrirServidor=x.window.ARC_SERVIDORES.abrir;
 x.window.ARC_SERVIDORES.abrir=()=>{abrirServidor();x.a.serv=3;};
 await x.rotinaCampo(36);assert.deepEqual(x.acoes,[],'não confirma servidor antigo');
 x=fixa(setup());x.a.serv=2;x.RT.config.trocarServidor=false;
 x.RT.config.campos={upar:{modo:'fixo',mapa:'portal26'}};
 x.follow('vem');await x.rotinaCampo(36);assert.deepEqual(x.acoes,['trocar'],'@vem prioriza a convocação explícita');
 x.follow('followOff');assert(!x.memoriaUp().v.follow);
 x=fixa(setup());x.m=x.dest;x.a.level=30;x.follow('follow');await x.rotinaCampo(36);assert.deepEqual(x.acoes,[],'Follow também aguarda o mapa comum');
 x.a.level=31;await x.rotinaCampo(36);assert.deepEqual(x.acoes,['ir portal25']);
 for(const vence of [true,false]){
  x=setup();x.lista.push({...x.a,nick:'B'},{...x.a,nick:'C'});
  const xp=v=>{for(let i=0;i<5;i++)x.sistema.push({id:x.sistema.length+1,text:'+'+v+' XP'});};
  await x.rotinaCampo(36);x.avanca(20);xp(100);await x.rotinaCampo(36);x.avanca(26);await x.rotinaCampo(36);
  assert.deepEqual(x.acoes,['ir portal26']);
  x.m=x.dest;await x.rotinaCampo(36);x.avanca(20);xp(vence?50:110);await x.rotinaCampo(36);
  x.avanca(26);await x.rotinaCampo(36);
  assert.deepEqual(x.acoes,vence?['ir portal26','ir portal25']:['ir portal26']);
  if(vence){
   x.m=x.MAPAS[4];await x.rotinaCampo(36);x.avanca(20);xp(100);await x.rotinaCampo(36);x.avanca(26);await x.rotinaCampo(36);
   assert.equal(x.acoes.length,2);
   for(const colega of x.lista.slice(1))colega.room='portal26';
   await x.rotinaCampo(36);assert.equal(x.acoes.at(-1),'ir portal26');
  }
 }
 x=setup();x.m=x.dest;
 const api=require('./unificado/integracao');
 global.ARCCompletoRuntime={motores:{upar:{follow:x.follow}}};
 const cmd=t=>api.responderComando(t,{},{}).corpo;
 assert.equal(api.entenderComando('/follow off agora'),null);
 assert.match(cmd('/follow'),/ligado/);await x.rotinaCampo(36);
 assert.deepEqual(x.acoes,['ir portal25']);
 x.m=x.MAPAS[4];x.avanca(300);await x.rotinaCampo(36);assert.equal(x.acoes.length,1);
 assert.equal(x.mensagens.length,0);assert.match(cmd('/follow status'),/Farmando/);
 x.a.serv=2;await x.rotinaCampo(36);assert.equal(x.acoes.at(-1),'trocar');
 const transferido=x.acoes.length;await x.rotinaCampo(36);assert.equal(x.acoes.length,transferido,'mantém Follow pendente sem party');
 x.ids.partyInviteCard=x.el('VIRUS · líder Nv 35');x.ids.ptyInvAccept=x.el('Aceitar',()=>{x.eu.serv=2;x.lista=[x.eu,x.a];x.acoes.push('convite lider');});
 await x.rotinaCampo(36);assert.equal(x.acoes.at(-1),'convite lider');await x.rotinaCampo(36);
 assert.match(cmd('/follow off'),/desligado/);x.a.online=false;await x.rotinaCampo(36);assert.equal(x.acoes.at(-1),'ir portal26',JSON.stringify({acoes:x.acoes,follow:x.memoriaUp().v,pausa:x.pausaAuto,mapa:x.m}));
 assert.deepEqual(api.botoes('teste-cmd',false,'follow').map(b=>b.body),['/follow','/follow status','/follow off']);
 delete global.ARCCompletoRuntime;
 // Reconvite após troca: a identificação precisa ser exata e a nova party deve estar confirmada.
 for(const convite of ['cartao','estado']){
  x=setup();
  let grupo='antigo', remetente='';
  x.window.ARC_PARTY.party=()=>({leader:x.lista[1]?.nick,id:grupo});
  x.window.ARC_PARTY.state=()=>({invite:{from:remetente}});
  x.follow('follow');x.a.serv=2;
  await x.rotinaCampo(36);
  assert.deepEqual(x.acoes,['trocar']);
  x.ids.ptyInvAccept=x.el('Aceitar',()=>{grupo=null;x.eu.serv=2;x.lista=[x.eu,x.a];x.acoes.push('aceitou');});
  for(const texto of ['VIRUS2 · líder Nv 35','X VIRUS · líder Nv 35','VIRUS','']){
   x.ids.partyInviteCard=x.el(texto);
   await x.rotinaCampo(36);
  }
  x.ids.partyInviteCard=x.el('VIRUS · líder Nv 35');remetente='VIRUS2';
  await x.rotinaCampo(36);
  assert.deepEqual(x.acoes,['trocar']);
  remetente=convite==='estado'?'VIRUS':'';
  if(remetente)delete x.ids.partyInviteCard;
  await x.rotinaCampo(36);
  assert.deepEqual(x.acoes,['trocar','aceitou']);
  await x.rotinaCampo(36);
  assert.equal(x.memoriaUp().v.follow.grupo,'antigo','aguarda ID do novo grupo');
  grupo='novo';x.m=x.dest;
  await x.rotinaCampo(36);
  assert.equal(x.memoriaUp().v.follow.grupo,'novo');
  assert.equal(x.memoriaUp().v.follow.transferencia,undefined);
  assert.equal(x.acoes.at(-1),'ir portal25');
  x.avanca(362);await x.rotinaCampo(36);
  assert.equal(x.memoriaUp().v.follow.grupo,'novo');
  grupo='terceiro';await x.rotinaCampo(36);
  assert.equal(x.memoriaUp().v.follow.grupo,'novo','fora da transferência não altera o ID');
 }
 x=setup();x.m=x.dest;x.follow('follow');let seguirOn=false;
 x.els['.rgp-bt-seguir']={classList:{contains:c=>c==='on'&&seguirOn},click(){seguirOn=true;x.acoes.push('seguir nativo');x.ids.cfmYes=x.el('Ir',()=>{seguirOn=false;x.acoes.push('confirmar seguir');x.m=x.MAPAS[4];delete x.ids.cfmBox;});x.ids.cfmBox={text:'VIRUS está em Bambuzal Prateado. Teleportar até o líder?',querySelectorAll:()=>[]};}};
 await x.rotinaCampo(36);assert.deepEqual(x.acoes,['seguir nativo','confirmar seguir']);
 const inicioSpot=src.indexOf('function escolherSpotSemVaga'),fimSpot=src.indexOf('let estranhoDesde',inicioSpot);
 const escolherSpot=Function(src.slice(inicioSpot,fimSpot)+';return escolherSpotSemVaga')();
 const spots=[{n:9},{n:8},{n:7}],ocupacao=s=>[2,1,1][spots.indexOf(s)];
 assert.equal(escolherSpot(spots,ocupacao,-1),1,'sem vaga, escolhe o menos disputado e mais denso');
 assert.equal(escolherSpot(spots,ocupacao,1),2,'não fica esperando um spot livre');
 x=setup();x.m=x.MAPAS.find(m=>m[2]===48);x.nv=49;await x.combateCampo(x.m,49);assert(!x.p.combate);
 x.nv=50;await x.combateCampo(x.m,50);assert(x.p.combate);x.avanca(20);
 x.ids.vtMorte={};x.observarQueda();x.observarQueda();await x.combateCampo(x.m,50);assert(x.p.combate);
 delete x.ids.vtMorte;x.observarQueda();x.avanca(25);x.ids.vtMorte={};x.observarQueda();x.luta=true;await x.combateCampo(x.m,50);assert(x.p.combate);
 x.luta=false;await x.combateCampo(x.m,50);assert(!x.p.combate);delete x.ids.vtMorte;x.avanca(100);await x.combateCampo(x.m,50);assert(!x.p.combate);
 x.avanca(1801);await x.combateCampo(x.m,50);assert(x.p.combate);
 for(const modo of ['upar','chefesXP']){
  x=setup();x.modo=modo;x.nv=70;x.RT.config.combateCampo=false;
  x.RT.config.campos={[modo]:{modo:'fixo',mapa:'portal25'}};
  await x.rotinaCampo(70);assert(!x.acoes.some(a=>a.startsWith('ir ')),'fixo não progride por nível em '+modo);
  x.m=x.dest;x.avanca(30);await x.rotinaCampo(70);assert.equal(x.acoes.at(-1),'ir portal25','retorno ao mapa fixo em '+modo);
  x=setup();x.modo=modo;x.m=x.dest;x.RT.config.combateCampo=false;
  x.RT.config.campos={[modo]:{modo:'fixo',mapa:'portal26'}};x.follow('follow');
  await x.rotinaCampo(36);assert(!x.acoes.length,'Follow não tira do mapa fixo em '+modo);
  x=setup();x.modo=modo;x.nv=35;x.RT.config.campos={[modo]:{modo:'fixo',mapa:'portal26'}};
  await x.rotinaCampo(35);assert.equal(x.cfg.ligado,false,'fixo inválido deve pausar '+modo);
  assert(!x.acoes.some(a=>a.startsWith('ir ')));
  x=setup();x.modo=modo;x.nv=70;x.RT.config.campos={[modo]:{modo:'fixo',mapa:'portal34'}};
  x.window.arcTpEstado=()=>({ok:false,rot:'Manutenção'});
  await x.rotinaCampo(70);assert.equal(x.cfg.ligado,false,'fixo bloqueado não usa outro mapa em '+modo);
  assert(!x.p.combate,'não ativa PvP antes de validar o campo fixo');
  x=fixa(setup());x.modo=modo;x.nv=70;x.eu.level=70;x.a.level=64;x.a.nick='Caio';
  x.m=x.MAPAS.find(m=>m[0]==='portal35');x.RT.config.combateCampo=false;
  await x.rotinaCampo(70);assert.equal(x.acoes.at(-1),'ir portal33','automático usa menor nível da PT em '+modo);
  x=fixa(setup());x.modo=modo;x.nv=34;prepararKick(x);
  await x.rotinaCampo(34);x.avanca(30);await x.rotinaCampo(34);
  assert.equal(x.acoes.at(-1),'kick susuzinho','limpeza offline atual também vale em '+modo);
 }
 for(const modo of ['upar','chefesXP'])for(const ordem of ['follow','vem']){
  for(const sala of ['praca','chefe_cristalith','dungeon_tumba','caca','sem-sala']){
   x=setup();x.modo=modo;x.nv=x.eu.level=251;x.RT.config.combateCampo=false;x.outros=[];
   x.m=['cidade','Praça'];x.a.nick='Unm4ker';x.a.level=255;x.a.room=sala==='sem-sala'?null:sala;
   x.a.inHunt=sala==='caca';x.follow(ordem);
   await x.rotinaCampo(251);assert.deepEqual(x.acoes,['ir portal52'],modo+' '+ordem+' '+sala);
   x.m=x.MAPAS.find(m=>m[0]==='portal52');x.avanca(95);await x.rotinaCampo(251);
   assert.match(x.follow('status'),/Farm por nível · Geleira Eterna/);
   assert.equal(x.memoriaUp().v.follow.nick,'Unm4ker');assert.equal(x.mensagens.length,0);
   x.a.inHunt=false;x.a.room='portal51';await x.rotinaCampo(251);
   assert.deepEqual(x.acoes,['ir portal52','ir portal51']);assert.equal(x.lista.length,2);
  }
  x=setup();x.modo=modo;x.a.room='praca';x.follow(ordem);delete x.a.serv;
  await x.rotinaCampo(36);assert.deepEqual(x.acoes,['ir portal26']);
  x=setup();x.modo=modo;x.a.room='portal52';x.follow(ordem);
  await x.rotinaCampo(36);assert.deepEqual(x.acoes,['ir portal26']);
  x=setup();x.modo=modo;x.a.room='chefe_taurgon';x.follow(ordem);
  x.irParaMapa=async(m,valido)=>{assert.ok(valido());x.a.room='portal25';assert.ok(!valido());return 'cancelado';};
  await x.rotinaCampo(36);assert.deepEqual(x.acoes,[]);
  x=setup();x.modo=modo;x.a.room='praca';x.follow(ordem);x.naArenaChefe=()=>true;
  await x.rotinaCampo(36);assert.deepEqual(x.acoes,[]);
  x=setup();x.modo=modo;x.chefe=false;x.a.room='praca';x.follow(ordem);
  await x.rotinaCampo(36);assert.deepEqual(x.acoes,['chefe portal25']);
 }
 console.log('OK · grupo, penalidades, boss, sem chat, anúncio nativo só do líder, servidores, proteção PvP e pausa');
})().catch(e=>{console.error(e);process.exitCode=1});

{
 const x=setup();x.a.room='sala_desconhecida';x.outros=[];
 const colega=x.lerMembros(x.m)[0];assert.equal(colega.aqui,false);assert.equal(colega.ativo,false);
 x.a.room=x.m[0];assert.equal(x.lerMembros(x.m)[0].aqui,true);
}
