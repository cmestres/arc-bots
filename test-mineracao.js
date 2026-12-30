const assert=require('node:assert/strict');
const {normalizarConfig}=require('./unificado/runtime');
const {criar,ficha,ganho,escolher,ferro,gemas}=require('./unificado/mineracao');
const cfg=normalizarConfig({modo:'mineracao'});
assert.equal(cfg.modo,'mineracao');assert.equal(cfg.comprarFerro,false);
assert.equal(cfg.builds.mineracao,2);
const f=(xp,d)=>ficha('Mineração · Nv 1 '+xp+' / 300 XP SUA PICARETA Picareta de Ferro Durabilidade '+d+' / 81');
assert.deepEqual(f(10,80),{nv:1,meta:300,xp:10,dur:80,max:81,sem:false});
assert(ganho(f(0,81),f(10,80)));assert(!ganho(f(0,81),f(0,80)));
assert(ganho(f(290,80),{nv:2,xp:0}));
const cooldown=new Map(ferro.map(p=>[p,8000]));
assert.equal(escolher([32,31],cooldown,0,1),undefined);
assert(gemas.includes(escolher([32,31],cooldown,0,2)));
assert(ferro.includes(escolher([32,31],cooldown,8000,1)));
let t=0,ligado=true,n=0,cliques=0,paradas=[],logs=[],abriu=0,viagem=0;
let cacada=true;
const rt={config:cfg,prepararColeta:()=>!cacada,canAct:m=>ligado&&m===cfg.modo,prepararModo:()=>true,status(){},log:m=>logs.push(m),pausar:m=>{paradas.push(m);ligado=false}};
let s={pos:[114,42],praca:true,mina:false,el:{},info:{sem:true},t:'Sem picareta Picareta de Ferro O Grumbar vende por 5.000 de ouro.'};
const ui={ler:()=>s,comprar(){n++;return true},viajar(){viagem++;return true},fechar(){s.el=null;return true},campo(){cliques++;return true},abrir(){abriu++;s.el={}}};
const m=criar(rt,ui,()=>t);const tick=(ms=2000)=>{t+=ms;m.tick()};
tick();assert(ligado);assert.equal(n,0);assert.equal(viagem,0);cacada=false;
tick();assert(ligado);tick();assert.equal(n,0);assert(!ligado);
cfg.comprarFerro=true;ligado=true;tick();tick(5000);assert.equal(n,1);assert(!ligado);
m.parar();ligado=true;s.info=f(0,81);tick();assert.equal(viagem,0);
cacada=true;tick();assert.equal(viagem,0);cacada=false;tick();tick();assert.equal(viagem,1);
s.mina=true;s.praca=false;s.pos=[20,22];tick(7000);tick();assert.equal(cliques,1);
tick(2000);assert.equal(cliques,1);
tick(4000);assert.equal(cliques,2);assert.equal(abriu,0);
tick(6000);tick(6000);assert.equal(cliques,4);assert.equal(abriu,0);
for(let i=0;i<5 && !abriu;i++)tick(6000);
assert.equal(abriu,1,'releitura periódica da profissão durante o lote');
assert.ok(cliques>=4 && cliques<=8);
const feitas=cliques;
s.info=f(feitas*10,81-feitas);tick();assert(logs.some(x=>x.includes('ganho de XP confirmado')));
s.stop='mochila cheia';tick();assert(!ligado);assert.equal(cliques,feitas);
ligado=true;s.stop='';s.el={};s.info=f(20,0);tick();assert(!ligado);assert.equal(n,1);
console.log('OK: níveis, XP, pausa, troca de mapa, compra única, mochila e quebra');
const {lerRotulos,escolherRara,criarOportunista}=require('./unificado/mineracao');
const c={},linha=(s,y)=>({c,s,x:150,y,t:100});
const nome=linha('Jazida de Astralita',50);
const par=lerRotulos([nome,linha('NV 3',65)],110);
assert.equal(par.length,1);
assert.equal(lerRotulos([nome,linha('NV 3 · VOCÊ É NV 1',65)],110).length,0);
assert.equal(lerRotulos([nome],110).length,0);
assert.equal(lerRotulos([nome,linha('NV 3',65)],1200).length,0);
assert(!escolherRara(par,{nv:2,dur:80}));
assert(!escolherRara(par,{nv:3,dur:0}));
assert(!escolherRara(par,{dur:80}));
assert.equal(escolherRara(par,{nv:3,dur:80}).nv,3);
let leituras=0, raras=0, xp=25;
const sim={canAct:m=>m==='upar',log:m=>logs.push(m),status(){}};
let aberta=false;
const interfaceSim={ler:()=>({pos:[22,30],el:aberta,info:{nv:3,dur:80,xp}}),abrir(){aberta=true;leituras++},fechar(){aberta=false;return true},campo(){raras++;return true}};
const op=criarOportunista(sim,interfaceSim,{limpar(){},ler:()=>par},()=>t);
const roda=(hp,ms=2000)=>{t+=ms;return op.tentar('Salinas dos Ossos',hp,()=>false)};
assert(!roda(80));assert.equal(leituras,0);
assert(roda(100));assert(roda(100));assert(roda(100));assert.equal(raras,1);
assert(roda(100));assert.equal(raras,1);xp=35;
assert(roda(100,16000));assert(!roda(100));assert.match(logs.at(-1),/XP confirmado/);
assert(!roda(100));assert.equal(raras,1);
console.log('OK: raras, nível, leitura expirada, HP, XP e retorno à caça');

const ritmo=require('./unificado/mineracao').estimador();
ritmo.iniciar(0);
ritmo.medir(f(0,81),f(80,73),8,80000);
ritmo.iniciar(80000);
assert.match(ritmo.resumo(f(80,73),4),/≈69\/81.*≈120\/300.*3min 0s/);
assert(!ritmo.conferir(f(80,73),4,120000,true));
assert(ritmo.conferir(f(260,73),4,120000,false));
assert(ritmo.conferir(f(80,5),4,120000,false));
assert(ritmo.conferir(f(80,73),12,260000,false));
ritmo.medir(f(80,73),f(152,70),6,140000);
assert.match(ritmo.resumo(f(152,70),2),/≈176\/300/);
ritmo.medir(f(260,73),{...f(10,69),nv:2},4,200000);
assert.match(ritmo.resumo(f(10,69),0),/medindo XP/);
console.log('OK: estimativa adaptativa, variação de XP, troca de nível, ferramenta e tempo limite');

const coreSrc=require('node:fs').readFileSync('ARC-Bot-de-Chefes.user.js','utf8');
const trecho=coreSrc.slice(coreSrc.indexOf('function pararOndasParaAtividade(atividade)'),coreSrc.indexOf('if (RT) RT.registrarCore'));
let ativo=true, acionado=null;
const botao=(nome,contexto)=>({nome,parentElement:{nome:contexto},closest:()=>null,getAttribute:()=>null});
const falso=botao('Parar','Pesca'), certo=botao('Parar','Parar Onda 66');
const checar=Function('lerCac','document','visivel','todos','txtC','clicar','evento','paineisCac','cac',trecho+';return pararOndasParaAtividade')(
()=>({ativa:ativo}),{getElementById:()=>null,querySelector:()=>null},Boolean,
()=>ativo?[falso,certo]:[falso],x=>x.nome,x=>acionado=x,()=>{},()=>[],{});
assert.equal(checar(),false);assert.equal(acionado,certo);
ativo=false;acionado=null;assert(checar());assert.equal(acionado,null);
console.log('OK: parada compacta só nas ondas, rechecagem da Caçada após carregamento');

const {motivoPausa}=require('./unificado/mineracao');
const livre='Mochila 27% cheia — 136 de 500 vagas';
assert.equal(motivoPausa('Mochila cheia',livre,false),undefined);
assert.equal(motivoPausa('Mochila cheia',livre,true),'Mochila cheia');
assert.equal(motivoPausa('Mochila cheia','',false),'Mochila cheia');
assert.equal(motivoPausa('','Mochila 500 de 500 vagas',false),'Mochila cheia');
assert.equal(motivoPausa('Mochila cheia Picareta quebrada',livre,false),'Picareta quebrada');
console.log('OK: aviso antigo da Caçada, lotação real, alerta nas Minas e ferramenta quebrada');

let lista=[],acoes=[],ms=0;
const mapa={mina:true,pos:[86,24],info:f(122,68),el:{}};
const prova=criar({...rt,canAct:()=>true,prepararColeta:()=>true,pausar:m=>assert.fail(m)},
{ler:()=>mapa,fechar:()=>{mapa.el=null;return true},campo:(pos,p,r)=>{acoes.push([p,r]);return true}},
()=>ms,{ler:()=>lista,ocupado:()=>false,limpar(){}});
prova.tick();ms=1200;prova.tick();ms=2000;prova.tick();ms=3000;prova.tick();ms=3400;prova.tick();
assert(acoes[0][0]);assert(!acoes[0][1]);
lista=[{nv:2,x:330,y:300,s:'Jazida de Jade',dist:12,t:4500},{nv:1,x:640,y:593,s:'Jazida de Ferro',dist:90,t:4500}];
ms=4500;prova.tick();assert.equal(acoes[1][1].y,573); // 3.43.166: texto usa 35 px abaixo (593 - 20)assert.equal(acoes[1][1].nv,1);
assert.match(prova.resumo(),/tentativa 1/);
console.log('OK: deslocamento não conta, centro da jazida, filtro de nível');

const {lerImagem}=require('./unificado/mineracao');
const pixels=new Uint8ClampedArray(200*140*4);
function retangulo(x,y,width,height,nome){
    for(let i=y;i<y+height;i++)for(let j=x;j<x+width;j++)pixels.set([255,235,190,255],(i*200+j)*4);
    return {nome,width,height,bits:Array(width*height).fill(1)};
}
const modelos={nomes:[retangulo(55,40,90,8,'Ferro')],niveis:[retangulo(90,52,20,7,1)]};
assert.equal(lerImagem(pixels,200,140,{},modelos)[0].nv,1);
modelos.niveis[0].nome=2;
assert.equal(lerImagem(pixels,200,140,{},modelos).length,0);
console.log('OK: validação cruzada de nome e nível na imagem');

modelos.nomes=[retangulo(42,39,116,11,'Ferro')];
modelos.niveis=[retangulo(87,54,26,9,1)];
assert.equal(lerImagem(pixels,200,140,{},modelos).length,1);
console.log('OK: rótulo ampliado de 116 px');

const {nasMinas}=require('./unificado/mineracao');
assert(nasMinas('Guilda dos Aventureiros','', '?campo=1&mapa=minas_profundas&classe=arqueira'));
assert(!nasMinas('Guilda dos Aventureiros','Ir para as Minas Profundas','?mapa=guilda'));
assert(!nasMinas('Praça','Minas Profundas: 5 andares','?mapa=minas_profundas'));
assert(nasMinas('Guilda dos Aventureiros','Você está nas Minas Profundas',''));
console.log('OK: mapa confirmado após recarregar na Guilda');

mapa.ocupado=true;ms=4800;prova.tick();ms=5200;prova.tick();assert.equal(acoes.length,2);
mapa.ocupado=false;lista[1].dist=150;ms=5500;prova.tick();assert.equal(acoes.length,3);
ms=5800;mapa.premio={};prova.tick();assert.equal(acoes.length,4);
console.log('OK: mantém a barra ativa e passa à próxima jazida com fim da barra ou prêmio');
const trechoCupom=coreSrc.slice(coreSrc.indexOf('function dispensarCupom'),coreSrc.indexOf('function fecharPopups'));
const dispensar=Function('visivel','POPUPS','proibido','txtC','evento','VTAHK',trechoCupom+';return dispensarCupom')(Boolean,/Cupom Relâmpago/i,b=>b.txt==='Resgatar',b=>b.txt,()=>{},{clique:b=>b.click()});
let fechou=0;
const x={txt:'×',getAttribute:()=>null,click(){fechou++}}, resgatar={txt:'Resgatar',click(){assert.fail()}};
let titulo='Cupom Relâmpago';
const modal={closest:()=>null,getAttribute:()=>titulo,querySelectorAll:()=>[resgatar,x]};
const docCupom={querySelectorAll:()=>[modal]};
assert(dispensar(docCupom));titulo='Outro diálogo';assert(!dispensar(docCupom));assert.equal(fechou,1);
console.log('OK: fecha somente cupom, sem resgatar');

const {passoBusca}=require('./unificado/mineracao');
assert.deepEqual([0,1,2,3].map(n=>passoBusca([0,0],[40,0],n)[0]),[20,25,30,30]);
assert(passoBusca([0,0],[3,0],2)[0]<3);
console.log('OK: busca progressiva em 20, 25 e 30 casas sem ultrapassar o destino');

const setor=require('./unificado/mineracao').setorBusca;
assert.deepEqual(setor([35,31],new Map(),0,1,0),[16.5,39]);
assert.deepEqual(setor([35,31],new Map(),0,1,8),[58.5,29.5]);
