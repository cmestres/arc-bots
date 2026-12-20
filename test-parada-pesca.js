const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=require('node:fs').readFileSync(__dirname+'/ARC-Bot-Completo.user.js','utf8');
const fun=src.slice(src.indexOf('function pararOndasParaAtividade(atividade)'),src.indexOf('if (RT) RT.registrarCore'));
const metodo=src.slice(src.indexOf('        prepararPesca() {'),src.indexOf('        },',src.indexOf('        prepararPesca() {'))+9);
function criar(modo){
    const s={t:0,ativo:true,cliques:[],texto:'',chefe:false};
    let anterior=-1000;
    const x={RT:{atividadeAtual:()=>modo},lerCac:()=>({ativa:s.ativo,chefe:s.chefe}),
        document:{querySelector:q=>q==='.vlb-ctl button.vlb-parar'&&s.ativo?{nome:'Parar',disabled:s.desativado}:null,
            getElementById:()=>s.texto?{nome:s.texto,querySelector:()=>({nome:'Sim'})}:null},
        visivel:Boolean,txtC:b=>b.nome,clicar:b=>s.cliques.push(b.nome),evento(){},cac:{},todos:()=>[],paineisCac:()=>[],
        pode(k,ms){if(s.t-anterior<ms)return false;anterior=s.t;return true;}};
    vm.runInNewContext(fun+';globalThis.passar=({'+metodo+'}).prepararPesca',x);
    s.passo=ms=>{s.t+=ms;return x.passar();};
    return s;
}
for(const modo of ['pesca','chefesPesca']){
    test(modo+' · só libera a Enseada depois de parar as ondas',()=>{
        const s=criar(modo);
        assert.equal(s.passo(0),false);assert.equal(s.passo(40),false);assert.deepEqual(s.cliques,['Parar']);
        s.texto='Parar a Caçada?';assert.equal(s.passo(700),false);assert.deepEqual(s.cliques,['Parar','Sim']);
        s.texto='';s.ativo=false;assert.equal(s.passo(700),true);
    });
    test(modo+' · não confirma compras, não para chefes e não repete cliques bloqueados',()=>{
        const s=criar(modo);
        s.texto='Comprar equipamento?';assert.equal(s.passo(700),false);
        s.texto='';s.chefe=true;assert.equal(s.passo(700),false);
        s.chefe=false;s.desativado=true;assert.equal(s.passo(700),false);
        assert.deepEqual(s.cliques,[]);
    });
}
