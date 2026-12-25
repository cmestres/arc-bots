const assert = require('node:assert/strict');
const test = require('node:test');
const farm = require('./unificado/farm');
const { criarRuntime, CHAVE, MODOS, FARM_KEY } = require('./unificado/runtime');
function ambiente(modo, rotina, presetFarm, build, reposicao = false) {
    const dados = {modo:rotina?'rotina':modo,rotinaAtividade:modo,presetFarm,
        builds:{upar:build,chefesXP:build}};
    const storage={getItem:k=>k===CHAVE?JSON.stringify(dados):k===FARM_KEY&&reposicao?'{"ativo":true}':null,setItem(){}};
    const rt=criarRuntime({storage});
    const estado={livre:true,ativo:build,luta:false,mapa:false,bloqueado:false};
    rt.registrarCore({cfg:{ligado:true},buildAtiva:()=>estado.ativo,emEncontro:()=>estado.luta,bloqueado:()=>estado.bloqueado});
    rt.registrar('chefesXP',{permitido:()=>estado.livre,emChefeMapa:()=>estado.mapa});
    return {rt,estado};
}
test('matriz de atividades, Rotina, planos e builds',()=>{
    for(const atividade of Object.keys(MODOS).filter(x=>!['rotina','pocoes'].includes(x))){
        for(const rotina of [false,true]){
            if(rotina&&atividade==='sobrevivencia')continue;
            for(const [plano,slot] of Object.entries({manual:0,farm:1,skills:1,joias:2,pvp:3})){
                for(const b of [1,2,3]){
                    const {rt}=ambiente(atividade,rotina,plano,b);
                    assert.equal(farm.podeDistribuir(rt),['upar','chefesXP'].includes(atividade)&&slot===b,
                        [atividade,rotina,plano,b].join('/'));
                }
            }
        }
    }
    assert.equal(farm.podeDistribuir(ambiente('upar',false,'farm',1,true).rt),true);
    assert.equal(farm.podeDistribuir(ambiente('globais',false,'farm',1,true).rt),false);
});
test('o favorito, o chefe de mapa, a pausa e a build divergente revogam a autorização',()=>{
    const {rt,estado}=ambiente('chefesXP',true,'farm',1);
    for(const [k,v] of Object.entries({livre:false,ativo:2,luta:true,mapa:true,bloqueado:true})){
        const antes=estado[k]; estado[k]=v;assert.equal(farm.podeDistribuir(rt),false,k);estado[k]=antes;
    }
    rt.core.cfg.ligado=false;assert.ok(!farm.podeDistribuir(rt));rt.core.cfg.ligado=true;
    rt.config.builds.upar=2;assert.ok(!farm.podeDistribuir(rt));rt.config.builds.upar=1;
    assert.ok(farm.podeDistribuir(rt));rt.ativarPontosManuais();assert.ok(!farm.podeDistribuir(rt));
});
test('T1 a T3 exigem a build correta também no modo misto',()=>{
    for(const t of [1,2,3]){
        const abas=['I','II','III','IV'].map((nome,i)=>({nome,lock:i>=t}));
        const {rt}=ambiente('chefesXP',false,'farm',1);
        assert.ok(farm.autorizado(rt,'farm',t,abas,'0'));
        assert.ok(!farm.autorizado(rt,'farm',t,abas,'1'));
        assert.ok(!farm.autorizado(rt,'farm',4,abas,'0'));
    }
});
