(function(factory){
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else setTimeout(() => api.iniciar(document, globalThis.ARCCompletoRuntime), 0);
})(function(){
    'use strict';
    // Rota inicial de ferro no salão de Osric. Coordenadas do minimapa, não da janela.
    const ferro = [[35,31],[40,26],[45,28.5],[48,19],[58.5,29.5],[31,40],[16.5,39],[23,46],[37.5,47]];
    // Jade e Granada no mesmo salão, habilitadas só com a profissão no Nv 2.
    const gemas = [[31,25.5,'Jade'],[28,31,'Jade'],[24.5,27.5,'Granada']];
    const osric=[20,12],inicio=[20,22],fim=[185,116];
    // Ponto de clique do Osric no chão do HD2D (x, z do mundo), medido no jogo em 21/12 de duas posições.
    const OSRIC_HD2D=[411,265];
    // Minerar (pepita): ponto de espera na entrada da mina, entre o Osric e o Ferro do salão inicial.
    const ENTRADA_PEPITA=[24,22];
    // 3.43.177: escolhe um servidor diferente por personagem (hash estável do nick).
    // Assim as VMs que estavam no mesmo grupo/servidor não competem pela mesma jazida.
    function distribuirServidor(nick, ids){
        const lista=[...new Set((Array.isArray(ids)?ids:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=0))].sort((a,b)=>a-b);
        if(!lista.length)return null;
        let h=2166136261;
        for(const ch of String(nick||'').toLowerCase()){h^=ch.codePointAt(0);h=Math.imul(h,16777619)>>>0;}
        return lista[h%lista.length];
    }
    // 3.43.176: contagem diária persistente (lotes com XP e tentativas), por perfil do navegador.
    const CONTAGEM_KEY='arcMineracaoContagemV1';
    function diaContagem(runtime=null){
        try{return runtime?.diaBrasilia?runtime.diaBrasilia():new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});}catch(_){return 'sem-dia';}
    }
    function lerContagemMinas(runtime=null){
        const dia=diaContagem(runtime);const st=globalThis.localStorage||null;let x=null;
        try{x=st?JSON.parse(st.getItem(CONTAGEM_KEY)||'null'):null;}catch(_){}
        if(x&&x.dia===dia)return{dia,lotes:Math.max(0,Math.trunc(+x.lotes||0)),tentativas:Math.max(0,Math.trunc(+x.tentativas||0))};
        return{dia,lotes:0,tentativas:0};
    }
    function contarMinas(runtime,campo,n=1){
        const c=lerContagemMinas(runtime);if(!['lotes','tentativas'].includes(campo))return c;
        c[campo]=Math.max(0,Math.trunc(Number(c[campo])||0)+Math.max(0,Math.trunc(Number(n)||0)));
        try{if(globalThis.localStorage)globalThis.localStorage.setItem(CONTAGEM_KEY,JSON.stringify(c));}catch(_){}
        return c;
    }
    const distancia=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    // Corredores e salões adicionais percorridos na gravação com Mineração
    // Nv 7. Os vértices delimitam a cobertura, sem impor a ordem da caminhada.
    const trechosAvancados=[
        [[35,26],[39,42],[42,50],[47,41],[54,30]],
        [[173,23],[174,34],[182,47],[193,60],[193,82],[196,97],[195,99],[178,99],
            [174,88],[171,88],[170,95],[178,97],[182,106],[182,116]],
        [[182,116],[169,117],[158,128],[139,128],[136,123],[138,116],[134,106],[129,99],
            [124,99],[123,108],[119,114],[115,123],[110,134],[103,141],[96,146],
            [99,149],[110,149],[113,143],[122,137]]
    ];
    const margemAvancada=10;
    function distanciaAoTrecho(p,a,b){
        const dx=b[0]-a[0],dy=b[1]-a[1];
        const f=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
        return distancia(p,[a[0]+f*dx,a[1]+f*dy]);
    }
    function amostrarTrechos(area,trechos){
        const presentes=new Set(area.map(p=>p.join(',')));
        for(const linha of trechos){
            for(let i=1;i<linha.length;i++){
                const a=linha[i-1],b=linha[i];
                const passos=Math.max(1,Math.ceil(distancia(a,b)/5));
                for(let j=0;j<=passos;j++){
                    const p=a.map((v,k)=>Math.round(v+(b[k]-v)*j/passos));
                    const chave=p.join(',');
                    if(!presentes.has(chave)){presentes.add(chave);area.push(p);}
                }
            }
        }
    }
    // A entrada fica junto à borda. Deixa margem para as rochas ao redor dos extremos.
    function pontoJazida(pos,r){
        if(!pos || !Number.isFinite(r.x) || !Number.isFinite(r.y))return null;
        const escala=19.2*(Number(r.c?.ownerDocument?.defaultView?.VT_MAPA?.ks)||1.3);
        if(!r.c?.clientWidth || !r.c?.clientHeight)return [pos[0]+r.x/escala,pos[1]+r.y/escala];
        return [Math.max(0,pos[0]-r.c.clientWidth/(2*escala))+r.x/escala,
            Math.max(0,pos[1]-r.c.clientHeight/(2*escala))+r.y/escala];
    }
    function naRegiao(pos,r,nivel=5){
        if(!r.c?.clientWidth || !r.c?.clientHeight)return true;
        if(r.x<24 || r.y-10<24 || r.x>r.c.clientWidth-24 || r.y-10>r.c.clientHeight-24)return false;
        const ponto=pontoJazida(pos,r);
        if(!ponto)return false;
        const [x,y]=ponto;
        if(nivel<=2)return x>=inicio[0]-8 && x<=65 && y>=osric[1] && y<=55;
        if(x>=inicio[0]-8 && x<=fim[0]+6 && y>=osric[1] && y<=fim[1]+6)return true;
        // A margem inclui rochas visíveis nas laterais do corredor gravado,
        // evitando habilitar todo o retângulo que contém os novos extremos.
        return nivel>=6 && trechosAvancados.some(linha=>linha.some((b,i)=>i>0 &&
            distanciaAoTrecho([x,y],linha[i-1],b)<=margemAvancada));
    }
    // Amostras de cobertura dos salões e do corredor. Não são destinos obrigatórios.
    // Cada leitura sem alvos elimina de uma vez toda a parte visível.
    function varredura(nivel=5){
        const area=[];
        const limiteX=nivel<=2?60:fim[0];
        for(let x=inicio[0];x<=limiteX;x+=5){
            const sul=nivel<=2?50:x<130?42:x<160?62:fim[1];
            for(let y=inicio[1];y<sul;y+=5)area.push([x,y]);
            area.push([x,sul]);
        }
        if(nivel>=6)amostrarTrechos(area,trechosAvancados);
        let pendentes=area.slice(),evitar=[];
        function proximo(pos,alcance=[18,10]){
            const [rx,ry]=alcance;
            const cobre=(a,b)=>Math.abs(a[0]-b[0])<=rx && Math.abs(a[1]-b[1])<=ry;
            pendentes=pendentes.filter(p=>!cobre(pos,p));
            if(!pendentes.length)return null;
            // Prefere cobrir mais área nova num deslocamento curto. A posição pós-coleta
            // determina a próxima busca, mesmo se o personagem atravessou o salão.
            let melhor=null,nota=-1;
            for(const p of area){
                if(cobre(pos,p) && distancia(pos,p)<5)continue;
                if(evitar.some(b=>distancia(b,p)<6))continue;
                const d=distancia(pos,p);
                const ganho=pendentes.reduce((n,q)=>n+Number(cobre(p,q)),0);
                if(!ganho)continue;
                const valor=ganho/((8+d)**1.35);
                if(valor>nota){melhor=p;nota=valor;}
            }
            if(!melhor){evitar=[];return pendentes[0];}
            return melhor;
        }
        return {proximo,bloquear(p){evitar.push(p);},reiniciar(){pendentes=area.slice();evitar=[];},
            progresso:()=>Math.round(100*(1-pendentes.length/area.length))};
    }
    const norm = s => String(s || '').replace(/\s+/g,' ').trim();
    const nivelValido=n=>Number.isSafeInteger(n) && n>0;
    function limiteMinerio(nivel,teto){
        if(!nivelValido(nivel))return null;
        return nivelValido(teto)?Math.min(nivel,teto):nivel;
    }
    const niveisIniciais={ferro:1,jade:2,granada:2};
    function nivelPeloNome(s){
        const m=norm(s).match(/^Jazida (?:de |da |do )?(Ferro|Jade|Granada)$/i);
        return m?niveisIniciais[m[1].toLowerCase()]:null;
    }
    function jazidaCompativel(j,nivel){
        if(!nivelValido(nivel) || !nivelValido(j?.nv) || j.nv>nivel)return false;
        const conhecido=nivelPeloNome(j.s);
        // Os níveis iniciais só são liberados pelos nomes já confirmados.
        // Uma leitura ambígua de outra rocha nunca autoriza Ferro/Jade/Granada.
        return conhecido!==null?conhecido===j.nv:j.nv>=3;
    }
    function ficha(t) {
        t=norm(t);
        const d=t.match(/Durabilidade\s*:?\s*(\d+)\s*\/\s*(\d+)/i);
        // Vincula o XP ao cabeçalho de Mineração da ficha atual. Não confunde
        // a exigência da próxima picareta ou o XP de Pesca com a profissão.
        const progresso=[...t.matchAll(/([\d.]+)\s*\/\s*([\d.]+)\s*XP\b/gi)];
        const cabecalhos=[...t.matchAll(/Mineração\s*[·:-]?\s*Nv\.?\s*(\d+)\b/gi)];
        const candidatos=[];
        for(const xp of progresso){
            const cab=cabecalhos.findLast(m=>m.index<xp.index);
            if(!cab)continue;
            const antes=t.slice(Math.max(0,cab.index-40),cab.index);
            const entre=t.slice(cab.index+cab[0].length,xp.index);
            if(entre.length>100 || /Pesca|Nv\.?\s*\d|Requer|Precisa|Próxima|Herói|Ranking/i.test(entre) ||
                /(?:Requer|Exige|Necessita|Precisa(?: de)?|Próxima|Herói)\s*[:·-]?\s*$/i.test(antes))continue;
            const nv=+cab[1],atual=+xp[1].replace(/\./g,''),meta=+xp[2].replace(/\./g,'');
            if(nivelValido(nv) && Number.isSafeInteger(atual) && atual>=0 && Number.isSafeInteger(meta) && meta>0)
                candidatos.push({nv,xp:atual,meta});
        }
        const niveis=new Set(candidatos.map(c=>c.nv));
        const dados=niveis.size===1?candidatos[0]:{nv:null,xp:null,meta:null};
        return {sem:/sem picareta/i.test(t),dur:d?+d[1]:/Quebrada:\s*conserte/i.test(t)?0:null,
            max:d?+d[2]:null,...dados};
    }
    function ganho(a,b) {
        return a.xp!==null && b.xp!==null && (b.nv>a.nv || b.xp>a.xp);
    }
    function escolher(pos, ate, agora, nivel=1) {
        const dist = p => Math.hypot(pos[0]-p[0],pos[1]-p[1]);
        const pontos = nivel>=2 ? [...ferro,...gemas] : ferro;
        return pontos.filter(p => !(ate.get(p)>agora) && dist(p)>1.6)
            .sort((a,b)=>dist(a)-dist(b))[0];
    }
    // Só associa o nível desenhado na linha imediatamente abaixo do nome, no mesmo quadro.
    function lerRotulos(linhas,agora) {
        const recentes=linhas.filter(l=>agora-l.t<240);
        const saida=[];
        for(const n of recentes){
            if(!/^Jazida (?:de |da |do )?.+/i.test(n.s))continue;
            const v=recentes.filter(l=>l.c===n.c && Math.abs(l.t-n.t)<25 && Math.abs(l.x-n.x)<5 &&
                l.y-n.y>=7 && l.y-n.y<=26 && /^Nv\.?\s*\d+$/i.test(l.s));
            if(!v.length || v.some(l=>/voc[eê]|requer/i.test(l.s)))continue;
            const niveis=new Set(v.map(l=>+l.s.match(/\d+/)[0]));
            if(niveis.size!==1)continue;
            const nv=[...niveis][0];
            if(jazidaCompativel({...n,nv},100) && !saida.some(a=>Math.hypot(a.x-n.x,a.y-55-n.y)<8))
                saida.push({...n,nv,y:n.y+55});
        }
        return saida;
    }
    function escolherRara(lista,info,teto=0){
        const limite=limiteMinerio(info?.nv,teto);
        if(!limite || info.sem || !(info.dur>0))return null;
        return lista.filter(j=>jazidaCompativel(j,limite)).sort((a,b)=>a.dist-b.dist)[0] || null;
    }
    // OCR local por comparação de palavras e dígitos. Somente o canvas do campo.
    function lerImagem(rgba,w,h,c,modelos,ferreiro=false,escuro=false){
        const claro=new Uint8Array(w*h);
        for(let i=0,k=0;i<claro.length;i++,k+=4)
            claro[i]=+(rgba[k]>(escuro?105:172) && rgba[k+1]>(escuro?90:142) && rgba[k+2]>(escuro?55:86) && rgba[k+2]<=rgba[k]+16 && rgba[k+3]>160);
        // Junta traços em várias linhas antes de separar as palavras.
        const grupos=[],col=new Int16Array(w);
        for(let y=0;y<h-35;y++){
            let inicio=-1,fim=-1,n=0;
            for(let x=0;x<=w;x++){
                if(x<w){
                    col[x]+=claro[y*w+x]-(y>=9?claro[(y-9)*w+x]:0);
                    if(col[x]>0){
                        if(inicio<0)inicio=x;
                        fim=x;n+=col[x];continue;
                    }
                }
                if(inicio>=0 && (x-fim>8 || x===w)){
                    // Títulos como "Jazida de Ouro Rúnico" são maiores que os
                    // nomes das jazidas iniciais, principalmente com zoom.
                    const largura=fim-inicio+1;
                    if(n>=84 && largura>62 && largura<=(ferreiro?165:220)){
                        const cx=Math.round((inicio+fim)/2);
                        const grupo=grupos.findLast(p=>Math.abs(p.x-cx)<12 && y-p.y<10);
                        if(!grupo)grupos.push({x:cx,y,n,largura});
                        else if(grupo.n<n)Object.assign(grupo,{x:cx,y,n,largura});
                    }
                    inicio=-1;n=0;
                }
            }
        }
        modelos.diag=w+'x'+h+' · '+grupos.length+' linhas';let melhor=0;
        const resultado=[];
        for(const g of grupos.slice(0,90)){
            function linha(y0,y1,rx){
                let l=w,r=0,u=h,d=0,n=0;
                for(let y=Math.max(0,y0);y<=y1;y++)for(let x=Math.max(0,g.x-rx);x<Math.min(w,g.x+rx);x++)
                    if(claro[y*w+x]){l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);d=Math.max(d,y);n++;}
                return {l,r,u,d,n,width:r-l+1,height:d-u+1};
            }
            if(ferreiro){
                // O convite "clique pra falar" fica acima das duas linhas do NPC.
                const nome=linha(g.y+4,g.y+18,28), oficio=linha(g.y+25,g.y+34,30);
                if(nome.width>=29 && nome.width<=54 && oficio.width>=32 && oficio.width<=60 &&
                    comparar(nome,modelos.osric).nota>=.65 && comparar(oficio,modelos.ferreiro).nota>=.46)
                    return [{c,x:g.x,y:oficio.d+38}];
                continue;
            }
            const raioTitulo=Math.max(79,Math.ceil(g.largura/2)+6);
            const titulo=linha(g.y-12,g.y+2,raioTitulo);
            if(titulo.width<68 || titulo.width>220 || titulo.height<6 || titulo.height>16)continue;
            const nv=linha(titulo.d+2,titulo.d+16,31);
            if(nv.width<14 || nv.width>38 || nv.height<4 || nv.n<18 || Math.abs((nv.l+nv.r)/2-g.x)>7)continue;
            function comparar(b,tipos,fracao=0,folga=14){
                const notas=new Map();
                for(const m of tipos){
                    if(Math.abs(m.width-b.width)>folga)continue;
                    let acertos=0,soma=0;
                    for(let y=0;y<b.height;y++)for(let x=Math.floor(b.width*fracao);x<b.width;x++){
                        const p=claro[(b.u+y)*w+b.l+x];
                        const q=m.bits[Math.floor((y+.5)*m.height/b.height)*m.width+Math.floor((x+.5)*m.width/b.width)];
                        soma+=p+q;acertos+=p*q;
                    }
                    const f=2*acertos/(soma||1);
                    notas.set(m.nome,Math.max(f,notas.get(m.nome)||0));
                }
                const ordem=[...notas].sort((a,b)=>b[1]-a[1]);
                const [nome,nota]=ordem[0]||['',0];
                return {nome,nota,margem:nota-(ordem[1]?.[1]||0)};
            }
            // A parte comum do rótulo domina a comparação inteira. O final
            // contém o dígito do nível e o nome que distingue cada minério.
            const nome=comparar(titulo,modelos.nomes,.52,10);
            const nivel=comparar(nv,modelos.niveis,.54,6);
            if(nome.nota+nivel.nota>melhor){
                melhor=nome.nota+nivel.nota;
                modelos.diag=nome.nome+Math.round(nome.nota*100)+' N'+nivel.nome+' '+Math.round(nivel.nota*100);
            }
            if(!nivelValido(nivel.nome) || nivel.nota<.68 || nivel.margem<.05)continue;
            let req=niveisIniciais[String(nome.nome).toLowerCase()],rotulo='Jazida de '+nome.nome;
            if(nivel.nome>=3 && nivel.nome<=9 && modelos.prefixos){
                const prefixo=modelos.prefixos.some(m=>{
                    const width=Math.round(m.width*titulo.height/m.height);
                    return width<titulo.width && comparar({...titulo,width},[m]).nota>=.62;
                });
                if(!prefixo)continue;
                req=nivel.nome;rotulo='Jazida Nv '+req;
            }else{
                const tituloInteiro=comparar(titulo,modelos.nomes,0,10);
                if(!req || req!==nivel.nome || nome.nota<.75 || nome.margem<.08 ||
                    tituloInteiro.nome!==nome.nome || tituloInteiro.nota<.72)continue;
            }
            const x=(nv.l+nv.r)/2,y=nv.d+Math.round(39*Math.min(1.3,Math.max(1,nv.width/21)));
            resultado.push({c,x,y,s:rotulo,nv:req,ocr:true,t:Date.now(),dist:Math.hypot(x-w/2,y-h/2)});
        }
        return resultado;
    }
    function criarLeitorVisual(doc){
        const tela=doc.createElement('canvas'),ctx=tela.getContext('2d',{willReadFrequently:true});
        const modelos={nomes:[],niveis:[],prefixos:[],osric:[],ferreiro:[]};
        function modelo(destino,nome,texto,fonte){
            ctx.clearRect(0,0,160,28);ctx.font=fonte;ctx.fillStyle='white';ctx.fillText(texto,2,20);
            const a=ctx.getImageData(0,0,160,28).data;
            let l=160,r=0,u=28,d=0;
            for(let i=0;i<4480;i++)if(a[i*4+3]>130){
                const x=i%160,y=Math.floor(i/160);
                l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);d=Math.max(d,y);
            }
            const bits=[];
            for(let y=u;y<=d;y++)for(let x=l;x<=r;x++)bits.push(+(a[(y*160+x)*4+3]>130));
            destino.push({nome,bits,width:r-l+1,height:d-u+1});
        }
        function ler(ferreiro=false){
            const telas=[...(doc.querySelector('#vtCampo')?.contentDocument?.querySelectorAll('canvas')||[])].filter(e=>e.clientWidth>300&&e.clientHeight>200).sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight);
            const c=telas[0];
            if(!c || !c.clientWidth || !c.clientHeight)return [];
            if(!modelos.nomes.length){
                for(const f of ['Georgia','Arial','serif','Verdana'])for(const tam of [10,11,12,13,14,15,16,17]){
                    modelo(modelos.prefixos,'Jazida','Jazida','bold '+tam+'px '+f);
                    modelo(modelos.osric,'Osric','Osric','bold '+tam+'px '+f);
                    modelo(modelos.ferreiro,'Ferreiro','Ferreiro',tam+'px '+f);
                }
                for(const nome of ['Ferro','Granada','Jade','Prata','Obsidiana','Ouro Rúnico'])for(const f of ['Georgia','Arial','serif'])for(const tam of [11,12,13,14,15,16,17])
                    modelo(modelos.nomes,nome,'Jazida de '+nome,'bold '+tam+'px '+f);
                for(const n of [1,2,3,4,5,6,7,8,9])for(const f of ['Arial','Georgia','Verdana'])for(const tam of [8,9,10,11,12])
                    modelo(modelos.niveis,n,'NV '+n,'bold '+tam+'px '+f);
            }
            const w=c.clientWidth,h=c.clientHeight;
            if(tela.width!==w || tela.height!==h){tela.width=w;tela.height=h;}
            ctx.clearRect(0,0,w,h);
            const leituras=[];
            for(const camada of telas){
                if(camada.clientWidth!==w || camada.clientHeight!==h)continue;
                ctx.clearRect(0,0,w,h);
                ctx.drawImage(camada,0,0,w,h);
                const dados=ctx.getImageData(0,0,w,h).data;
                const achados=lerImagem(dados,w,h,c,modelos,ferreiro);
                leituras.push((camada.id||'HUD')+': '+modelos.diag.replace(w+'x'+h+' · ',''));
                if(achados.length)return achados;
                if(ferreiro){
                    const escuro=lerImagem(dados,w,h,c,modelos,true,true);
                    if(escuro.length)return escuro;
                }
            }
            modelos.diag=leituras.join(' / ');
            return [];
        }
        return {ler,diag:()=>modelos.diag||"sem imagem"};
    }
    function criarRadar(doc,visual=false){
        const leitor=visual?criarLeitorVisual(doc):null;
        let ctx,orig,obs,linhas=[],ultimo=0,minerando=0,ultimaImagem=0;
        function limpar(){
            try{if(ctx && ctx.fillText===obs)ctx.fillText=orig;}catch{}
            ctx=null;linhas=[];minerando=0;
        }
        function ler(amostrar=false){
            const now=Date.now();
            if(!ctx || now-ultimo>2000){
                ultimo=now;
                const f=doc.querySelector('#vtCampo') || [...doc.querySelectorAll('iframe')].find(e=>e.offsetWidth&&/valterra/.test(e.src));
                const c=(visual && f?.contentDocument?.querySelector('canvas#game')) || [...(f?.contentDocument?.querySelectorAll('canvas')||[])].filter(e=>e.clientWidth>300&&e.clientHeight>200)
                  .sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
                if(c!==ctx?.canvas){
                    limpar();
                    const novo=c?.getContext('2d');
                    if(!novo)return amostrar && leitor?leitor.ler():[];
                    ctx=novo;orig=ctx.fillText;
                    const desenhar=orig;
                    obs=function(s,x,y){
                        try{
                            if(typeof s==='string' && /^minerando/i.test(s))minerando=Date.now();
                            if(typeof s==='string' && /^(Osric$|Ferreiro$|Jazida |Pepita(?:$|\s)|Nv\.?\s*\d)/i.test(s.trim())){
                                const m=this.getTransform(), tx=(m.a*x+m.c*y+m.e)*c.clientWidth/c.width, ty=(m.b*x+m.d*y+m.f)*c.clientHeight/c.height;
                                linhas.unshift({c,s:norm(s),x:tx,y:ty,t:Date.now()});
                                if(linhas.length>96)linhas.pop();
                            }
                        }catch{}
                        return desenhar.apply(this,arguments);
                    };
                    ctx.fillText=obs;
                }
            }
            const diretos=lerRotulos(linhas,now).map(p=>({...p,dist:Math.hypot(p.x-p.c.clientWidth/2,p.y-p.c.clientHeight/2)}));
            if(diretos.length || !amostrar || !leitor)return diretos;
            if(now-ultimaImagem<400)return [];
            ultimaImagem=now;
            return leitor.ler();
        }
        function osric(){
            ler();
            const nome=linhas.find(n=>n.s==='Osric' && Date.now()-n.t<200 && linhas.some(l=>
                l.s==='Ferreiro' && l.c===n.c && Math.abs(l.t-n.t)<30 && Math.abs(l.x-n.x)<6 && l.y-n.y>=8 && l.y-n.y<=26));
            return nome ? {...nome,y:nome.y+55} : leitor?.ler(true)[0];
        }
        // Rótulo de pepita desenhado no campo nos últimos 400 ms (sem nível).
        function pepita(){
            ler();
            const p=linhas.find(n=>/^Pepita(?:\s|$)/i.test(n.s) && Date.now()-n.t<400);
            return p?{...p,nv:0,pepita:true,y:p.y+55,dist:Math.hypot(p.x-p.c.clientWidth/2,p.y+55-p.c.clientHeight/2)}:null;
        }
        return {ler,limpar,osric,pepita,disponivel:()=>!!ctx?.canvas?.isConnected || !!doc.querySelector('#vtCampo')?.contentDocument?.querySelector('canvas')?.clientWidth,diag:()=>leitor?.diag(),ocupado:()=>Date.now()-minerando<280};
    }
    function criarOportunista(rt,ui,radar,now=Date.now){
        let ate=0,proxima=0,leitura=0,info=null,alvo=null,mapa='',tentativas=0,personagem='';
        let iniciouAlvo=0,paradoEm=0,posAlvo='',premioAntes=null,viuBarra=false;
        function parar(){ate=proxima=leitura=tentativas=0;info=alvo=null;mapa='';radar.limpar();}
        function sair(msg,ms=30000){
            if(msg)rt.log('Mineração · '+msg);
            ate=tentativas=0;alvo=null;proxima=now()+ms;
            return false;
        }
        function tentar(local,hp,desligar){
            const t=now();
            if(!rt.canAct('upar') || !local || /Praça|Minas Profundas|Arena/i.test(local))return false;
            const atual=ui.personagem?.();
            if(atual && atual!==personagem){parar();personagem=atual;}
            if(local!==mapa){parar();mapa=local;}
            if(hp<85)return alvo?sair('Vida baixa. Voltando ao combate.'):false;
            if(t<proxima)return false;
            const lista=radar.ler();
            if(!alvo && !tentativas && !lista.length)return false;
            const s=ui.ler();
            if(s.stop)return sair(s.stop,180000);
            if(alvo && ate){
                const pos=s.pos?.join(',');
                if(pos && pos!==posAlvo){posAlvo=pos;paradoEm=t;}
                const barra=!!radar.ocupado?.();
                const ativo=barra || (s.ocupado && t-iniciouAlvo<20000);
                if(ativo && t-iniciouAlvo<45000){
                    viuBarra=true;rt.status('Minerando · '+alvo.s+' · Nv '+alvo.nv);return true;
                }
                const terminou=viuBarra || (s.premio && s.premio!==premioAntes);
                if(!terminou && t<ate && t-paradoEm<2200)return true;
                ate=0;
            }
            if(alvo || !info || t-leitura>60000 || tentativas){
                if(!s.el){
                    if(++tentativas>4)return sair('Não consegui conferir a profissão. Retomando o up.',120000);
                    ui.abrir();proxima=t+1350;return true;
                }
                if(!tentativas && !alvo)return false;
                if(ui.prepararPainel?.(s.el)===false){proxima=t+600;return true;}
                const antes=info;
                const dados=s.info;
                if(!dados || !nivelValido(dados.nv) || !Number.isSafeInteger(dados.xp) ||
                    dados.xp<0 || !(dados.dur>0) || dados.sem){
                    info=null;
                    if(++tentativas<=6){proxima=t+1000;return true;}
                    ui.fechar(s.el);
                    return sair('Profissão ou picareta indisponível.',120000);
                }
                info=dados;leitura=t;tentativas=0;
                if(!ui.fechar(s.el))return sair('Feche a ficha de profissão.');
                if(alvo)return sair(antes && ganho(antes,info)?'XP confirmado após '+alvo.s+'. Retomando o up.':'Sem XP confirmado. Retomando o up.');
                proxima=t+600;return true;
            }
            if(s.el || s.mina || s.praca || !s.pos || info.xp===null)return false;
            const p=escolherRara(lista,info,rt.config?.nivelMaxMinerio);
            if(!p)return false;
            if(desligar()){proxima=t+400;return true;}
            premioAntes=s.premio;
            if(!ui.campo(s.pos,null,p))return sair('',5000);
            alvo=p;ate=t+15000;iniciouAlvo=paradoEm=t;posAlvo=s.pos.join(',');viuBarra=false;
            rt.log('Mineração · '+p.s+' Nv '+p.nv+' no mapa de up · profissão Nv '+info.nv);
            return true;
        }
        return {tentar,parar};
    }
    function motivoPausa(avisos,bolsa,mina){
        const risco=/picareta (?:está |foi |se )?(?:quebrada|quebrou)|limite (?:de mineração|por hora|horário)|sem durabilidade/i.exec(avisos);
        if(risco)return risco[0];
        const vagas=bolsa.match(/(\d+)\s+de\s+(\d+)\s+vagas/i);
        if(vagas && +vagas[2]>0 && +vagas[1]>=+vagas[2])return 'Mochila cheia';
        if(/100%\s*cheia|mochila cheia/i.test(bolsa))return 'Mochila cheia';
        // Fora das Minas o resultado da Caçada pode trazer um aviso antigo.
        if(!mina && vagas && +vagas[1]<+vagas[2])return;
        if(/mochila cheia|100%\s*cheia/i.test(avisos))return 'Mochila cheia';
    }
    function nasMinas(m,t,src,mapaAtivo=''){
        if(mapaAtivo==='minas_profundas')return true;
        if(/Você está nas Minas Profundas/i.test(t) || /Minas Profund/i.test(m))return true;
        return /Guilda dos Aventureiros/i.test(m) && /[?&]mapa=minas_profundas(?:&|$)/i.test(src);
    }
    // data-ends é o prazo absoluto desenhado pelo cliente, não o texto do contador.
    function lerAgendaChefes(doc,agora=Date.now()){
        const aba=doc.querySelector('.wb-tab-fav');
        const corpo=doc.querySelector('#wbRows .wb-tabbody-fav');
        if(!aba?.classList.contains('on') || !corpo)return {pronta:false,chefes:[]};
        const chefes=[...corpo.querySelectorAll('.wb-row')].map(linha=>{
            const key=linha.getAttribute('data-key') || '';
            const nome=norm(linha.querySelector('.wb-name')?.textContent).replace(/entrada Nv.*$/i,'').replace(/[★☆]/g,'').trim() || key;
            const vivo=linha.classList.contains('alive');
            const bruto=Number(linha.querySelector('.wb-t[data-ends]')?.getAttribute('data-ends'));
            const proximoEm=!vivo && Number.isFinite(bruto) && bruto>0 && bruto>=agora-30000 ? bruto : null;
            return {key,nome,vivo,proximoEm};
        });
        return {pronta:true,chefes};
    }
    function planejarAgenda(agenda,t){
        const chefes=agenda?.pronta && Array.isArray(agenda.chefes)?agenda.chefes:[];
        const conhecidos=chefes.filter(c=>Number.isFinite(c.proximoEm) && c.proximoEm>=t-30000)
            .sort((a,b)=>a.proximoEm-b.proximoEm);
        const proximo=conhecidos[0] || null;
        const espera=!agenda?.pronta || chefes.some(c=>c.vivo)?15000:
            !chefes.length || conhecidos.length!==chefes.length?60000:Infinity;
        return {proximo,janela:!!proximo && proximo.proximoEm-10000<=t,
            consultarEm:Math.min(proximo?proximo.proximoEm-10000:Infinity,t+espera)};
    }
    function interfaceJogo(doc,jogo=doc.defaultView,agora=Date.now,runtime=null) {
        const texto = e => norm(e?.innerText || e?.textContent);
        // ARC 5.6: o XP da profissão fica em .xp-t com display:none (fora do innerText).
        // Insere o XP lido do DOM logo após o último cabeçalho "Mineração Nv N" da ficha.
        function textoPainel(el) {
            let t = texto(el);
            if (!el || /\bXP\b/i.test(t)) return t;
            const noXp = el.querySelector('.fx-meio .xp-t') || el.querySelector('.xp-t');
            const xp = norm(noXp ? ([...noXp.children].length ? [...noXp.children].map(c => c.textContent).join(' ') : noXp.textContent) : '');
            if (!xp) return t;
            const cab = [...t.matchAll(/Mineração\s*[·:-]?\s*Nv\.?\s*\d+/gi)].pop();
            const pos = cab ? cab.index + cab[0].length : 0;
            return norm(t.slice(0, pos) + ' ' + xp + ' ' + t.slice(pos));
        }
        const vis = e => !!e && !e.hidden && e.getClientRects().length && e.ownerDocument.defaultView.getComputedStyle(e).visibility!=='hidden';
        // 3.43.104: o Menu de Funções novo mantém os itens fora da tela no DOM (ex.: Profissões em x>innerWidth
        // ou abaixo da dobra); getClientRects existe, mas o clique físico cairia fora do viewport.
        const naTela = e => {
            if (!vis(e)) return false;
            const r = e.getBoundingClientRect();
            if (!(r.width > 0 && r.height > 0)) return false;
            const lw = (jogo && jogo.innerWidth) || doc.documentElement?.clientWidth || 0;
            const lh = (jogo && jogo.innerHeight) || doc.documentElement?.clientHeight || 0;
            const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
            return cx > 0 && cy > 0 && cx < lw && cy < lh;
        };
        const botoes = (r=doc) => [...r.querySelectorAll('button,[role="button"],.rtp-it')].filter(e=>!e.closest('#arcbot') && vis(e));
        const botao = (re,r) => botoes(r).find(e=>[texto(e),e.title,e.getAttribute('aria-label')].some(t=>re.test(norm(t))));
        // 3.43.168: o Menu de Funções mantém o texto da busca ao fechar. Se ficava "Prof" (ou
        // "Hab"), a opção Servidor ficava escondida e a troca de servidor falhava para sempre.
        function limparBuscaMenu(){
            try{
                const m=doc.getElementById('rtpMenu'), b=m?.querySelector('.rml-busca input');
                if(!b || !b.value)return false;
                const setter=Object.getOwnPropertyDescriptor(doc.defaultView.HTMLInputElement.prototype,'value')?.set;
                if(setter)setter.call(b,'');else b.value='';
                b.dispatchEvent(new Event('input',{bubbles:true}));
                return true;
            }catch(_){return false;}
        }
        let abertura='aguardando Profissões',abriuEm=-Infinity,grumbarEm=-Infinity,vistas=null;
        function painel(){
            const atual=doc.querySelector('#profBox');
            if(vis(atual))return atual;
            let el = botao(/^(Mineração\s*(Nv|$)|Ir para as Minas Profundas|Guia da Mineração na Wiki|Abrir o guia da Mineração)/i);
            while(el && el!==doc.body && el!==doc.documentElement) {
                const t = texto(el);
                if (/Profissões/i.test(t) && /picareta/i.test(t) && !el.querySelector('#arcbot')) return el;
                el=el.parentElement;
            }
            return null;
        }
        let janelaOsric=null;
        function ferreiro(){
            const preco=/^Consertar\s*(?:[·•:–—-]\s*)?([1-9]\d{0,2}(?:\.\d{3})+|[1-9]\d*)\s*(?:de\s+)?ouro$/i;
            const rotulo=b=>norm(b.value || texto(b) || b.getAttribute('aria-label') || b.title);
            const doOsric=el=>{
                const t=texto(el);
                return /Osric/i.test(t) && /Ferreiro/i.test(t) && /Sua\s*picareta/i.test(t) &&
                    /Mineração/i.test(t) && !el.querySelector('#arcbot');
            };
            // A janela do NPC usa o mesmo #profBox da ficha. Detectar a janela
            // independentemente do botão, que pode aparecer depois ou sumir após pagar.
            const prof=doc.querySelector?.('#profBox');
            let el=vis(prof) && doOsric(prof)?prof:null;
            if(!el){
                for(const b of botoes()){
                    if(!/^Consertar\b/i.test(rotulo(b)))continue;
                    for(let pai=b.parentElement;pai && pai!==doc.body && pai!==doc.documentElement;pai=pai.parentElement){
                        if(doOsric(pai)){el=pai;break;}
                    }
                    if(el)break;
                }
            }
            if(!el && vis(janelaOsric) && doOsric(janelaOsric))el=janelaOsric;
            janelaOsric=el;
            if(!el)return;
            const candidatos=el.querySelectorAll
                ? [...el.querySelectorAll('button,[role="button"],input[type="button"],input[type="submit"],a,[onclick],[data-action],.fx')]
                : botoes().filter(b=>b.parentElement===el);
            let opcoes=candidatos.filter(b=>vis(b) && /^Consertar\b/i.test(rotulo(b)) && !/Forjar/i.test(rotulo(b)));
            if(!opcoes.length && el===prof){
                // Há versões com o comando desenhado como texto clicável dentro da ficha.
                opcoes=[...el.querySelectorAll('div,span')].filter(b=>vis(b) && preco.test(rotulo(b)));
            }
            const botoesReais=opcoes.filter(b=>!opcoes.some(outro=>outro!==b && b.contains?.(outro)));
            const b=botoesReais.length===1?botoesReais[0]:null;
            const m=b && rotulo(b).match(preco);
            const t=texto(el);
            const sua=t.match(/Sua\s*picareta\b(.*?)(?=\bPróxima\b|$)/i);
            return {el,b,valor:m?Number(m[1].replace(/\./g,'')):null,...ficha(sua?sua[1]:t)};
        }
        function fechar(el) {
            const x = botao(/^(fechar|[×✕✖x])$/i,el) || [...el.querySelectorAll('[title],span,div')].find(n=>vis(n)&&/^[×✕✖]$/.test(texto(n)));
            if (!x) return false;
            VTAHK.clique(x); return true;
        }
        // Converte um ponto do chão (x, z do mundo) em coordenadas do canvas pela
        // câmera do HD2D. null quando o HD2D está desligado ou o ponto sai da tela.
        function projetarHD2D(w,c,[x,z]){
            const cam=w.VT_HD2D?.ativo ? w.VT_HD2D.cam : null;
            const P=cam?.projectionMatrix?.elements, V=cam?.matrixWorldInverse?.elements;
            if(!P || !V || P.length!==16 || V.length!==16)return null;
            try{cam.updateMatrixWorld?.();}catch{}
            const mul=(m,v)=>[0,1,2,3].map(i=>m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]+m[12+i]*v[3]);
            const b=mul(P,mul(V,[x,0,z,1]));
            if(!b[3])return null;
            const px=(b[0]/b[3]+1)/2*c.clientWidth, py=(1-b[1]/b[3])/2*c.clientHeight;
            if(!Number.isFinite(px) || !Number.isFinite(py) || px<24 || py<24 || px>c.clientWidth-24 || py>c.clientHeight-24)return null;
            return [px,py];
        }
        function campo(pos,p,rotulo,falar=false,soAndar=false) {
            const f = doc.querySelector('#vtCampo') || [...doc.querySelectorAll('iframe')].find(e=>vis(e)&&/valterra/.test(e.src));
            const w=f?.contentWindow;
            if (!w || !vis(f)) return false;
            const c=[...w.document.querySelectorAll('canvas')].filter(vis).sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
            if(!c) return false;
            const r=c.getBoundingClientRect();
            const k=Number(w.VT_MAPA?.ks)||1.3;
            const ponto=p===osric?[389,235]:p?.map(v=>(v+0.5)*19.2);
            if(ponto && !falar && w.VT_MAPA?.nome==='minas_profundas'){
                // 3.44.0: deslocamento por clique fisico no chao via camera (ponte AHK).
                const A=globalThis.VTAHK;
                if(typeof A?.cliqueMundo==='function'){
                    if(A.cliqueMundo(w,ponto[0]*k,ponto[1]*k)!==false)return true;
                }
            }
            // A busca é deslocamento. Se a API não aceitar, não clique às
            // cegas: o destino pode conter uma jazida de nível acima do atual.
            if(soAndar)return false;
            // Na borda superior esquerda a câmera para de seguir o herói.
            if(!rotulo && ponto && w.VT_MAPA?.nome==='minas_profundas'){
                const d=w.VT_MP?._dbg?.();
                if(Number.isFinite(d?.x) && Number.isFinite(d?.y)){
                    const destino=falar?[394,187]:ponto;
                    const x=destino[0]*k-Math.max(0,d.x*k-r.width/2);
                    const y=destino[1]*k-Math.max(0,d.y*k-r.height/2);
                    if(falar || (x>=24 && y>=24 && x<=r.width-24 && y<=r.height-24))rotulo={c,x,y};
                }
            }
            // 3.42.1: no visual HD2D (câmera 3D ortográfica) o ponto gravado do 2D cai
            // fora do Osric em janelas grandes. Projeta a posição do NPC pela câmera do jogo.
            if(falar && w.VT_MAPA?.nome==='minas_profundas'){
                const tela=projetarHD2D(w,c,OSRIC_HD2D);
                if(tela)rotulo={c,x:tela[0],y:tela[1]};
            }
            if(falar && !rotulo)return false;
            if(rotulo && (rotulo.c.ownerDocument!==w.document || rotulo.c.isConnected===false ||
                rotulo.c.clientWidth!==c.clientWidth || rotulo.c.clientHeight!==c.clientHeight))return false;
            const escala=rotulo?1:Math.min(1,(r.width/2-32)/(22.6*Math.abs(p[0]-pos[0])||1),(r.height/2-32)/(22.6*Math.abs(p[1]-pos[1])||1));
            if(escala<=0)return false;
            const z=22.6*escala, x=r.left+(rotulo ? rotulo.x : r.width/2+(p[0]-pos[0])*z), y=r.top+(rotulo ? rotulo.y : r.height/2+(p[1]-pos[1])*z);
            const alvo=w.document.elementFromPoint(x,y);
            if(!alvo || (alvo!==c && alvo.tagName!=='CANVAS') || x<24 || y<24 || x>w.innerWidth-24 || y>w.innerHeight-24) return false;
            const fr=f.getBoundingClientRect();
            // 3.43.106: o painel do bot aberto cobre o canvas; aceita a cobertura porque
            // cliquePonto/liberarPonto desliga o painel por 320ms antes do clique fisico.
            const topo=doc.elementFromPoint(fr.left+x,fr.top+y);
            const painel=topo && topo.closest && topo.closest('#vtbox,#arcbot,#vtLatBox');
            if(topo!==f && !painel) return false;
            const sintetico = () => {
                for (const type of ['pointermove','mousemove','pointerdown','mousedown','pointerup','mouseup','click']) {
                    const E = type.startsWith('pointer') ? w.PointerEvent : w.MouseEvent;
                    alvo.dispatchEvent(new E(type,{view:w,bubbles:true,cancelable:true,clientX:x,clientY:y,button:0,
                        buttons:type.endsWith('down')?1:0,pointerType:'mouse',pointerId:1,isPrimary:true}));
                }
            };
            VTAHK.cliquePonto(w, x, y, sintetico);
            return true;
        }
        // Uma ação por ciclo permite interromper a troca se um chefe aparecer.
        let troca=null;
        function cancelarTroca(){
            if(!troca)return;
            const nao=doc.querySelector('#srvConf .srv-nao');
            if(vis(nao))VTAHK.clique(nao);
            const x=doc.querySelector('.srv-win .srv-x');
            if(vis(x))VTAHK.clique(x);
            troca=null;
        }
        function trocarServidor(permitir=()=>true){
            if(limparBuscaMenu())return 'aguardando';
            const api=jogo?.ARC_SERVIDORES;
            const srv=api?.atual?.();
            const atual=/^\d+$/.test(String(srv))?Number(srv):NaN;
            const fim=resultado=>{cancelarTroca();return resultado;};
            if(troca?.enviada && atual===troca.destino)return fim('confirmada');
            // Depois de enviar a confirmação, só acompanhar a resposta do jogo.
            if(!troca?.enviada && !permitir())return fim('semTempo');
            if(!api || !Number.isInteger(atual) || atual<0 || jogo.ARC_PK?.emLuta?.() ||
                (jogo.ARC_PARTY?.inGroup ? jogo.ARC_PARTY.inGroup() : doc.querySelector('.rgp-box:not(.sem-grupo)')) ||
                vis(doc.querySelector('#cfmBox')))return fim('indisponivel');
            if(!troca){
                if(vis(doc.querySelector('.srv-win')))return 'indisponivel';
                troca={origem:atual,desde:agora()};
            }
            if(!troca.abriu){
                if(vis(doc.querySelector('.srv-win'))){
                    troca.abriu=true;
                }else{
                    // 3.44.2: tenta primeiro abrir Servidor por clique fisico (Menu -> Servidor).
                    const srvBtn=[...doc.querySelectorAll('.rtp-servidor')].find(b=>vis(b));
                    if(srvBtn){
                        if(!troca.clicouSrv){troca.clicouSrv=true;VTAHK.clique(srvBtn);}
                        return 'aguardando';
                    }
                    // 3.43.169: se o menu em grade esconder Servidor (ou o clique fisico falhar),
                    // usa a abertura oficial do jogo como fallback; o resto continua fisico.
                    if(!troca.api && agora()-troca.desde>=2500 && typeof api.abrir==='function'){
                        troca.api=true;
                        try{api.abrir();}catch(_){}
                        return 'aguardando';
                    }
                    if(!troca.menu){
                        const menu=doc.querySelector('button.rtp-menu');
                        if(vis(menu)){troca.menu=true;VTAHK.clique(menu);}
                    }
                    return 'aguardando';
                }
            }
            if(agora()-troca.desde>14000 || atual!==troca.origem)return fim('indisponivel');
            if(troca.enviada)return 'aguardando';
            const itens=[...doc.querySelectorAll('.srv-it[data-srv]')].filter(b=>vis(b) && !b.disabled &&
                !b.classList.contains('atual') && b.getAttribute('aria-disabled')!=='true' &&
                /^\d+$/.test(b.dataset.srv) && +b.dataset.srv!==atual);
            if(!itens.length)return 'aguardando';
            if(troca.destino===undefined){
                itens.sort((a,b)=>+a.dataset.srv-+b.dataset.srv);
                let item=null;
                const alvoDif=servidorAlvoDiferente();
                if(alvoDif!=null && alvoDif!==atual)item=itens.find(b=>+b.dataset.srv===alvoDif)||null;
                if(!item)item=itens.find(b=>+b.dataset.srv>atual)||itens[0];
                troca.destino=+item.dataset.srv;VTAHK.clique(item);return 'aguardando';
            }
            const item=itens.find(b=>+b.dataset.srv===troca.destino);
            if(!item?.classList.contains('sel'))return 'aguardando';
            if(!troca.entrou){
                const entrar=doc.querySelector('.srv-win .srv-entrar');
                if(vis(entrar) && !entrar.disabled){troca.entrou=true;VTAHK.clique(entrar);}
                return 'aguardando';
            }
            const sim=doc.querySelector('#srvConf .srv-sim');
            if(!vis(sim) || sim.disabled)return 'aguardando';
            if(texto(sim)!=='Trocar' || texto(doc.querySelector('#srvConf .srv-h'))!=='Trocar de servidor')
                return fim('indisponivel');
            if(!permitir())return fim('semTempo');
            troca.enviada=true;VTAHK.clique(sim);return 'aguardando';
        }
        function servidorAtual(){
            try{const s=jogo?.ARC_SERVIDORES?.atual?.();return /^\d+$/.test(String(s))?Number(s):null;}catch(_){return null;}
        }
        function servidoresDisponiveis(){
            const a=jogo?.ARC_SERVIDORES;const out=[];if(!a||typeof a.nome!=='function')return out;
            for(let k=0;k<=24;k++){try{if(a.nome(k))out.push(k);}catch(_){}}
            return out;
        }
        function servidorAlvoDiferente(){
            try{
                if(runtime?.config?.servidorMineracaoDiferente===false)return null;
                const ids=servidoresDisponiveis();if(ids.length<2)return null;
                const nick=String(jogo?.ArcChar?.get?.()?.nick||jogo?.ARC_PLAZA?.me?.()?.nick||'').trim().toLowerCase();
                return distribuirServidor(nick,ids);
            }catch(_){return null;}
        }
        return {
            trocarServidor,cancelarTroca,servidorAtual,servidorAlvoDiferente,
            personagem(){
                try{return String(jogo?.ArcChar?.get?.()?.nick || jogo?.ARC_PLAZA?.me?.()?.nick || '').trim().toLowerCase();}
                catch{return '';}
            },
            alcance(){
                const w=doc.querySelector('#vtCampo')?.contentWindow;
                const c=w?.document.querySelector('canvas#game') || w?.document.querySelector('canvas');
                if(!c?.clientWidth || !c.clientHeight)return [18,10];
                const escala=19.2*(Number(w.VT_MAPA?.ks)||1.3);
                return [Math.max(3,(c.clientWidth/2-100)/escala),Math.max(3,(c.clientHeight/2-105)/escala)];
            },
            ler(emRota=false){
                const m=texto(doc.querySelector('.rmp-mini')), xy=m.match(/(\d+)\s*,\s*(\d+)/);
                const el=emRota?null:painel(), t=textoPainel(el);
                const avisosTela=[...doc.querySelectorAll('[role="alert"],.toast,.rmp-toast,.mkt-confirm-txt,#cfmBox,[class*="toast"]')].filter(vis);
                const avisos=avisosTela.map(texto).join(' ');
                const premio=avisosTela.find(e=>/\+\d+\s+Minério .{1,45}\+\d+ de experiência/i.test(texto(e)));
                const bolsa=doc.querySelector('.rtp-mochila')?.title || '';
                const frame=doc.querySelector('#vtCampo');let mapaAtivo='';
                try{if(vis(frame))mapaAtivo=frame.contentWindow?.VT_MAPA?.nome || '';}catch{}
                const mina=nasMinas(m,t,frame?.src||'',mapaAtivo);
                const stop=motivoPausa(avisos,bolsa,mina);
                return {el,t,premio,ocupado:/minerando|extraindo minério/i.test(avisos),mapa:m,info:el?ficha(t):null,pos:xy?[+xy[1],+xy[2]]:null,mina,praca:/Praça/i.test(m),stop};
            },
            // 3.43.104: abre Grumbar pela interface física (Menu → Serviços → Grumbar), usando a
            // busca quando o item está fora da tela no menu novo. É ele quem vende a picareta.
            grumbar(){
                if(limparBuscaMenu()){grumbarEm=agora();return 'abrindo';}
                const pb=doc.getElementById('profBox');
                if(vis(pb)){
                    const comprar=[...pb.querySelectorAll('button')].find(b=>vis(b)&&/^Comprar picareta$/i.test(texto(b)));
                    if(comprar)return 'ok';
                    if(agora()-grumbarEm<900)return 'abrindo';
                    const x=pb.querySelector('.pr-x');
                    if(x&&vis(x)){VTAHK.clique(x);grumbarEm=agora();return 'abrindo';}
                }
                if(agora()-grumbarEm<900)return 'abrindo';
                const painelSvc=doc.getElementById('panelServicos');
                if(painelSvc && vis(painelSvc) && naTela(painelSvc)){
                    const row=painelSvc.querySelector('.svc-row[data-svc="profissoes"]');
                    if(row&&naTela(row)){VTAHK.clique(row);grumbarEm=agora();return 'abrindo';}
                    const busca=painelSvc.querySelector('.svc-busca-in');
                    if(busca&&vis(busca)){
                        VTAHK.clique(busca);
                        setTimeout(()=>{try{VTAHK.digitar('Grumbar');}catch(_){}},180);
                        grumbarEm=agora();return 'abrindo';
                    }
                    return false;
                }
                const menuAberto=vis(doc.querySelector('#rtpMenu'));
                if(!menuAberto){
                    const menu=[...doc.querySelectorAll('button.rtp-menu')].find(vis)||botao(/^Menu(?: \(Esc\))?$/i);
                    if(menu&&!menu.disabled){VTAHK.clique(menu);grumbarEm=agora();return 'abrindo';}
                    return false;
                }
                const item=[...doc.querySelectorAll('button.rtp-servicos')].find(naTela);
                if(item&&!item.disabled){VTAHK.clique(item);grumbarEm=agora();return 'abrindo';}
                const busca=doc.querySelector('#rtpMenu .rml-busca input');
                if(busca&&vis(busca)){
                    VTAHK.clique(busca);
                    setTimeout(()=>{try{VTAHK.digitar('Servi');}catch(_){}},180);
                    grumbarEm=agora();return 'abrindo';
                }
                return false;
            },
            abrir(){
                if(painel()){limparBuscaMenu();abertura='painel Profissões aberto; aguardando dados';return;}
                if(agora()-abriuEm<900)return;
                // 3.43.175: ao terminar a fase Dungeon das Diárias, a janela de Dungeons pode
                // ficar aberta por cima do botão Menu. Sem fechá-la, o clique físico cai nela e
                // o bot repete "aguardando botão Profissões no menu" para sempre.
                const fecharDg=[...doc.querySelectorAll('.amk-x, .amk-cab button[aria-label="Fechar"]')].find(vis);
                if(fecharDg){
                    try{ VTAHK.clique(fecharDg); }catch(_){ try{ fecharDg.click(); }catch(_){} }
                    abriuEm=agora(); abertura='fechando janela de Dungeons'; return;
                }
                const menuAberto=vis(doc.querySelector('#rtpMenu'));
                // 3.43.104: só clica em Profissões se o botão estiver de fato dentro da tela.
                let profissao=[...doc.querySelectorAll('button.rtp-prof')].find(naTela);
                if(!profissao && menuAberto && typeof VTAHK!=='undefined'){
                    const busca=doc.querySelector('#rtpMenu .rml-busca input');
                    if(busca && vis(busca)){
                        // Menu novo: a busca pode ficar fora da tela se o #rtpMenu estiver rolado.
                        if(!naTela(busca)){
                            try{doc.querySelector('#rtpMenu').scrollTop=0;}catch(_){}
                            try{busca.scrollIntoView({block:'center'});}catch(_){}
                            abriuEm=agora();
                            abertura='rolando até a busca do menu';
                            return;
                        }
                        // Filtra pela busca física ("Prof" traz o item para o topo visível).
                        // 3.43.166: em maquina carregada a lista podia demorar >1 s e o loop
                        // clicava/digitava de novo, virando "ProfProf" e escondendo o resultado.
                        const termo=String(busca.value||'').trim().toLowerCase();
                        if(termo && termo!=='prof'){
                            try{
                                const setter=Object.getOwnPropertyDescriptor(doc.defaultView.HTMLInputElement.prototype,'value')?.set;
                                if(setter)setter.call(busca,'');else busca.value='';
                                busca.dispatchEvent(new Event('input',{bubbles:true}));
                            }catch(_){try{busca.value='';}catch(_){}}
                            abriuEm=agora();
                            abertura='limpando a busca do menu';
                            return;
                        }
                        if(termo!=='prof'){
                            VTAHK.clique(busca);
                            setTimeout(()=>{try{VTAHK.digitar('Prof');}catch(_){}},180);
                            abriuEm=agora();
                            abertura='filtrando Profissões na busca do menu';
                            return;
                        }
                        abriuEm=agora();
                        abertura='aguardando a busca mostrar Profissões';
                        return;
                    }
                    const item=[...doc.querySelectorAll('button.rtp-prof')].find(vis);
                    if(item){try{item.scrollIntoView({block:'center'});}catch(_){} abriuEm=agora(); abertura='rolando até Profissões'; return;}
                }
                if(profissao && !profissao.disabled){VTAHK.clique(profissao);abriuEm=agora();abertura='aguardando painel Profissões';return;}
                const menu=[...doc.querySelectorAll('button.rtp-menu')].find(vis) || botao(/^Menu(?: \(Esc\))?$/i);
                if(menuAberto){abertura='menu aberto, mas Profissões não está disponível';return;}
                if(menu && !menu.disabled){VTAHK.clique(menu);abriuEm=agora();abertura='aguardando botão Profissões no menu';return;}
                abertura='não encontrei o botão Menu nem a abertura de Profissões';
            },
            diagnosticoAbertura:()=>abertura,
            minhocas(){try{const n=jogo?.ArcChar?.countItems?.('minhoca');return Number.isFinite(n)?n:null;}catch{return null;}},
            // 3.43.167: nas Minas o HUD .rhb-ouro fica oculto e congela; usa o saldo vivo do
            // ArcChar para detectar as pepitas de ouro na hora. O HUD fica só como fallback.
            ouro(){
                try{
                    const A=jogo?.ArcChar;
                    const g=typeof A?.goldOf==='function'?A.goldOf():A?.get?.()?.gold;
                    if(Number.isSafeInteger(g) && g>=0)return g;
                }catch(_){}
                const v=texto(doc.querySelector('.rhb-ouro b')).replace(/\./g,'');
                return /^\d{1,12}$/.test(v)?+v:null;
            },
            // Mensagens novas do chat do sistema (cada linha é contada uma vez).
            // A primeira leitura só marca o histórico já existente.
            novasMensagens(){
                const linhas=[...doc.querySelectorAll('#hudSysMsgs .fc-msg')];
                const primeira=!vistas;
                if(primeira)vistas=new WeakSet();
                const novas=[];
                for(const l of linhas){if(vistas.has(l))continue;vistas.add(l);if(!primeira)novas.push(texto(l));}
                return novas;
            },
            prepararPainel(el){
                const min=[...el.querySelectorAll('button.fx')].find(b=>/^Mineração(?:\s|Nv|$)/i.test(texto(b.querySelector('.fx-top b')||b)));
                if(vis(min) && !min.classList.contains('on')){VTAHK.clique(min);return false;}
                const inicio=el.querySelector('.pr-aba[data-sub="inicio"]');
                if(vis(inicio) && !inicio.classList.contains('on')){VTAHK.clique(inicio);return false;}
                return true;
            },
            agendaChefes:()=>lerAgendaChefes(doc,agora()),
            favoritosAtuais(){
                try{const v=JSON.parse(jogo?.localStorage?.getItem('arc_wb_fav')||'null');return Array.isArray(v)?v.filter(k=>typeof k==='string').sort():null;}catch{return null;}
            },
            fechar, campo, andar:(pos,p)=>campo(pos,p,null,false,true), ferreiro, falarOsric:pos=>campo(pos,osric,null,true),
            fecharChefes(){
                let el=doc.querySelector('.wb-tab-fav');
                if(!vis(el))return true;
                // O X da lista pode pertencer ao contêiner externo da aba,
                // e não ao .wb-abox usado pela janela de combate.
                for(;el && el!==doc.body && el!==doc.documentElement;el=el.parentElement)
                    if(fechar(el))return true;
                return false;
            },
            cancelar(){
                if(vis(janelaOsric) && /Osric/i.test(texto(janelaOsric)))fechar(janelaOsric);
                const el=painel();if(el)fechar(el);
            },
            viajar(el){const b=botao(/^Ir para as Minas Profundas$/i,el);if(!b||b.disabled)return false;VTAHK.clique(b);return true;},
            comprar(el){const b=botao(/^Comprar picareta$/i,el);if(!b||b.disabled)return false;VTAHK.clique(b);return true;}
        };
    }
    // As médias incluem tentativas sem minério. Só a ficha real libera outro nível.
    function estimador(){
        let taxa=0, media=0, desgaste=1, inicio=null;
        function iniciar(t){if(inicio===null)inicio=t;}
        function medir(a,b,n,t){
            const dt=t-inicio, delta=b.xp-a.xp;
            desgaste=Math.max(1,(a.dur-b.dur)/n);
            if(a.nv===b.nv && delta>0 && dt>0){
                taxa=delta/dt;media=delta/n;
            } else {taxa=media=0;}
            inicio=null;
        }
        function conferir(d,n,t,ocioso,reserva=1){
            if(!n)return false;
            const sobra=d.dur-n*desgaste;
            if(sobra<=reserva || (inicio!==null && t-inicio>=180000))return true;
            if(!media)return n>=8 || ocioso;
            return !!d.meta && d.xp+media*n>=d.meta;
        }
        function resumo(d,n){
            const dur=Math.max(0,Math.floor(d.dur-desgaste*n));
            const xp=Math.round(d.xp+media*n);
            let msg=' · ferramenta '+(n?'≈':'')+dur+'/'+d.max;
            if(!taxa || !d.meta)return msg+' · medindo XP';
            const seg=Math.max(0,Math.ceil((d.meta-xp)/taxa/1000));
            return msg+' · XP ≈'+xp+'/'+d.meta+' · Nv '+(d.nv+1)+' em ≈'+Math.floor(seg/60)+'min '+seg%60+'s';
        }
        return {iniciar,medir,conferir,resumo};
    }
    function setorBusca(pos,ate,t,nv,passos){
        const raio=Math.min(30,20+5*passos);
        const dist=p=>Math.hypot(p[0]-pos[0],p[1]-pos[1]);
        return (nv>=2?[...ferro,...gemas]:ferro)
            .filter(p=>!(ate.get(p)>t) && dist(p)>1.6)
            .sort((a,b)=>Math.abs(dist(a)-raio)-Math.abs(dist(b)-raio))[0];
    }
    function passoBusca(pos,p,passos){
        const dx=p[0]-pos[0],dy=p[1]-pos[1],dist=Math.hypot(dx,dy);
        const raio=Math.min(30,20+5*passos), f=Math.min(Math.max(0,dist-1),raio)/(dist||1);
        return [pos[0]+dx*f,pos[1]+dy*f];
    }
    // 3.41.0: pepitas de ouro. O jogo paga 8, 11, 14 ou 25 mil direto na carteira,
    // até 10 por dia e por conta. A carteira é a prova; o chat só serve sem leitura dela.
    const VALORES_PEPITA=[8000,11000,14000,25000];
    const LIMITE_PEPITAS=10;
    const MINHOCAS_PESCA=100;
    // 3.43.23: um único crédito na carteira pode somar mais de uma pepita (dois prêmios lidos juntos).
    // Devolve os valores que somam o delta, do menor nº de pepitas para o maior; null se não for pepita.
    function valoresPepita(delta){
        if(!Number.isFinite(delta) || delta<VALORES_PEPITA[0])return null;
        for(const a of VALORES_PEPITA)if(delta===a)return [a];
        for(const a of VALORES_PEPITA)for(const b of VALORES_PEPITA)if(delta===a+b)return [a,b];
        for(const a of VALORES_PEPITA)for(const b of VALORES_PEPITA)for(const c of VALORES_PEPITA)if(delta===a+b+c)return [a,b,c];
        return null;
    }
    function criarContadorPepitas({memoria=null,agora=Date.now,dia=d=>d.toISOString().slice(0,10),personagem=()=>''}={}){
        const CHAVE='arc_pepitas_dia';
        const ler=()=>{try{const v=JSON.parse(memoria?.getItem(CHAVE)||'{}');return v&&typeof v==='object'?v:{};}catch{return {};}};
        const quem=()=>String(personagem()||'').trim().toLowerCase()||'?';
        function estado(){
            const d=dia(new Date(agora())),r=ler()[quem()];
            return r && r.dia===d ? {dia:d,n:+r.n||0,ouro:+r.ouro||0,cheio:r.cheio===true} : {dia:d,n:0,ouro:0,cheio:false};
        }
        function gravar(r){
            const v=ler();
            for(const k of Object.keys(v))if(v[k]?.dia!==r.dia)delete v[k];
            v[quem()]=r;
            try{memoria?.setItem(CHAVE,JSON.stringify(v));}catch{}
            return r;
        }
        return {estado,
            somar(valor){const r=estado();r.n++;r.ouro+=valor;return gravar(r);},
            encher(){const r=estado();r.cheio=true;return gravar(r);}};
    }
    function criar(runtime, ui, agora=Date.now, radar=null, {modo='mineracao',permitido=()=>true,aoPausar=null,podeTrocar=()=>true,podeCacar=()=>true,aposTroca=()=>{},contador=null,limitePepitas=0}={}) {
        let nivelRota=null,rota=varredura(1),ultimaFicha=0,personagem='';
        let trocando=false,proximaTroca=0,fimDesde=null,semClique=0,ocupadoDesde=null;
        let bloqueios=[],recuperouCaminho=false,recuperouXP=false,semRadarDesde=null;
        let avisoColetaDesde=null,avisoColetaAntigo=false;
        // 3.42.2: Minerar (pepita) fica só no Ferro Nv 1 do salão inicial. É a jazida mais
        // rápida e abundante perto do Osric, e cada jazida terminada é uma chance de pepita.
        const tetoMinerio=()=>limitePepitas?1:runtime.config.nivelMaxMinerio;
        function ajustarRota(nv){
            const limite=limiteMinerio(nv,tetoMinerio());
            if(!limite || nivelRota===limite)return;
            nivelRota=limite;rota=varredura(limite);fimDesde=null;semAlvoDesde=0;
            runtime.log('Mineração · profissão Nv '+nv+' · buscando minérios até Nv '+limite+
                (limite>=6?' · incluindo os salões avançados':''));
        }
        function bloquearJazida(r,ponto,t,ms){
            bloqueios=bloqueios.filter(b=>b.ate>t);
            bloqueios.push({ponto,nome:r.s,ate:t+ms});
        }
        function jazidaBloqueada(r,pos,t){
            const ponto=pontoJazida(pos,r);
            return bloqueios.some(b=>b.ate>t &&
                (ponto && b.ponto?distancia(ponto,b.ponto)<=2.5:b.nome===r.s));
        }
        function recuperarCaminho(t,motivo){
            if(recuperouCaminho)return pausa(motivo+' Confira o caminho ou janelas sobre o mapa.');
            recuperouCaminho=true;travado=semClique=0;deslocamento=null;posicao='';
            radar?.limpar();inicioRadar=null;rota.reiniciar();fimDesde=null;semAlvoDesde=0;
            dizer('refazendo busca após falha de deslocamento');espera=t+1000;
            runtime.log('Mineração · '+motivo+' Reiniciando a busca.');
        }
        function rodarTroca(t){
            // 3.43.181: com servidor individual por personagem, não sai do servidor dele só
            // porque a jazida acabou — espera renascer. Antes pulava para o próximo ID e
            // podia cair justamente no servidor de outra VM (ex.: Vis foi para Gama com Aetherion).
            if(runtime.config.servidorMineracaoDiferente!==false && ui.servidorAlvoDiferente && ui.servidorAtual){
                const alvoSrv=ui.servidorAlvoDiferente(), atualSrv=ui.servidorAtual();
                if(alvoSrv!=null && atualSrv===alvoSrv){
                    trocando=false;rota.reiniciar();fimDesde=null;proximaTroca=t+20000;
                    dizer('sem Ferro · aguardando renascer no servidor individual');
                    return;
                }
            }
            // Minerar (pepita) troca de servidor quando o Ferro da entrada acaba.
            if(runtime.config.alternarMina===false && !limitePepitas){
                ui.cancelarTroca?.();trocando=false;return;
            }
            const resultado=ui.trocarServidor(podeTrocar);
            if(resultado==='semTempo'){
                trocando=false;fimDesde=null;rota.reiniciar();
                dizer('troca cancelada · continuando neste servidor');return;
            }
            if(resultado==='aguardando'){dizer('trocando servidor após a varredura');espera=t+350;return;}
            // No Minerar (pepita), ao menos 20 s entre trocas: dá tempo de ler a tela nova.
            const esperaFalha=(runtime.config.servidorMineracaoDiferente!==false&&!servidorOk)?5000:60000;
            trocando=false;proximaTroca=resultado==='confirmada'?(limitePepitas?t+20000:0):t+esperaFalha;
            rota.reiniciar();
            // 3.43.23: no Minerar (pepita) a ficha de profissão é do personagem, não do servidor.
            // Mantê-la (e adiar a releitura de 30 s) evita reabrir Profissões a cada troca e deixa o
            // bot voltar a clicar no Ferro ~2 s mais cedo na tela nova; XP e durabilidade continuam
            // medidos a partir da última ficha real.
            parar(!!limitePepitas);
            if(limitePepitas)ultimaFicha=Math.max(ultimaFicha,t);
            espera=t+2500;
            if(resultado==='confirmada'){
                bloqueios=[];servidorOk=true;
                runtime.log('Mineração · servidor alterado. Conferindo mapa, ferramenta e favoritos.');
                aposTroca();
            }else runtime.log('Mineração · troca indisponível. Nova varredura neste servidor.');
        }
        let origemBusca="",travado=0;
        let viuBarra=false,premioAnterior=null,semAlvoDesde=0,podeLog=0,deslocamento=null, inicioRadar=null, ultimoAlvo='', ignorarAte=0, passos=0;
        let ritmo=estimador();
        let espera=0, etapa='', desde=0, ultimoPasso=0, tentativas=0, anterior=null, alvo=null, total=0, falhas=0, estado='aguardando', compra=false, verificada=false;
        let preferenciaOndas;
        let lote=0, partida=0, parado=0, posicao='', coletaPronta=false, estavelDesde=null, servidorOk=false;
        const ate=new Map();
        function dizer(m){if(m!==estado){estado=m;runtime.status('Mineração · '+m);}}
        function pausa(m){esperasSemXP=0;dizer(m);if(aoPausar)aoPausar(m);else runtime.pausar('Mineração · '+m);}
        // 3.40.3: falhas avisadas pelo jogo ("não está cedendo") e pepitas de ouro.
        let esperasSemXP=0,custoConserto=0,pepitas=0,ultimoTentado=null,semCeder=0,saldoAnterior=null;
        const fmt=n=>Number(n).toLocaleString('pt-BR');
        const reValorPepita=new RegExp('\\b(?:'+VALORES_PEPITA.map(v=>fmt(v).replace('.','\\.')).join('|')+')\\b','g');
        // A falha acontece até no Ferro Nv 1 (é sorteio do jogo, e três falhas
        // desmoronam a rocha). Só a rocha que falhou fica de lado por 1 min.
        function naoCedeu(t){
            const r=ultimoTentado;
            if(!r || t-r.t>20000)return;
            semCeder++;ultimoTentado=null;
            if(r.ponto)bloquearJazida(r,r.ponto,t,60000);
        }
        // 3.43.23: cada prêmio conta uma vez; dois prêmios próximos (ou no mesmo crédito) não se perdem.
        // A carteira e o chat são fontes exclusivas no mesmo tick (o chat só entra quando a carteira não é legível),
        // então não há contagem dupla entre elas.
        function registrarPepita(t,valor){
            pepitas++;
            const r=contador?.somar(valor);
            runtime.log('Mineração · pepita de ouro: +'+fmt(valor)+' de ouro'+(r?' · '+r.n+'/'+LIMITE_PEPITAS+' hoje':''));
        }
        function lerChat(t){
            const saldo=ui.ouro?.();
            if(Number.isSafeInteger(saldo)){
                if(saldoAnterior!==null){
                    const valores=valoresPepita(saldo-saldoAnterior);
                    if(valores)for(const v of valores)registrarPepita(t,v);
                }
                saldoAnterior=saldo;
            }
            for(const linha of ui.novasMensagens?.()||[]){
                if(/n[ãa]o est[áa] cedendo/i.test(linha))naoCedeu(t);
                else if(/pepita/i.test(linha)){
                    if(/limite|m[áa]ximo|amanh[ãa]|por hoje|j[áa] pegou/i.test(linha)){
                        contador?.encher();
                        runtime.log('Mineração · o jogo avisou que as pepitas do dia acabaram.');
                    }else if(!Number.isSafeInteger(saldo)){
                        for(const m of linha.matchAll(reValorPepita))registrarPepita(t,+m[0].replace(/\./g,''));
                    }
                }
            }
        }
        // Minerar (pepita): desliga o bot ao completar o limite diário.
        function limiteAtingido(){
            if(!limitePepitas || !contador)return false;
            const r=contador.estado();
            if(r.n<limitePepitas && !r.cheio)return false;
            const base=(r.cheio && r.n<limitePepitas?'O jogo avisou que as pepitas de hoje acabaram':r.n+' pepitas hoje')+
                (r.ouro?' · +'+fmt(r.ouro)+' de ouro':'');
            // 3.43.135: Diárias — conclui a rotina e avisa no ntfy, sem pausar antes da última fase.
            if(runtime.modoBase?.()==='diarias' && runtime.diariasConcluir?.('pepita',base)){dizer(base);return true;}
            const msg=base+'. Limite diário atingido; desliguei o bot.';
            dizer(msg);
            runtime.core?.notificar?.('ARC: pepitas do dia completas',msg,'moneybag',3);
            runtime.pausar('Minerar (pepita) · '+msg);
            return true;
        }
        function semOuro(saldo,valor,loja){
            buscando=false;procuras=dialogos=aguardarOsric=0;marchaOsric=null;
            if(loja?.el)ui.fechar(loja.el);
            const msg='Ouro insuficiente para consertar a picareta: '+fmt(saldo)+' de '+fmt(valor)+'. Nenhum ouro gasto.';
            // Minerar (pepita): com mais de 100 minhocas, pesca até acabar e volta a minerar.
            // Sem minhocas, ou ainda sem ouro depois da pescaria, desliga e avisa no celular.
            if(limitePepitas){
                const n=ui.minhocas?.();
                if(Number.isFinite(n) && n>MINHOCAS_PESCA && runtime.pepitaPescar?.(msg+' '+n+' minhocas na mochila.')){
                    dizer('sem ouro para o conserto · pescando '+n+' minhocas');return;
                }
                runtime.core?.notificar?.('ARC: mineração parada sem ouro',msg+(Number.isFinite(n)?' Minhocas: '+n+'.':''),'warning',4);
            }
            return pausa(msg);
        }
        const automatico=()=>runtime.config.consertarPicareta===true;
        const precisa=d=>d.dur===0;
        let buscando=false,pendente=null,procuras=0,dialogos=0,aguardarOsric=0,marchaOsric=null;
        let avisoAtendido=false,ultimoAvisoQuebra=0,confirmadoEm=-Infinity;
        const avisoQuebra=s=>/picareta (?:está |foi |se )?(?:quebrada|quebrou)|sem durabilidade/i.test(s.stop||'');
        const ferramentaInteira=d=>Number.isSafeInteger(d?.dur) && Number.isSafeInteger(d?.max) && d.dur>0 && d.dur<=d.max;
        function concluirReparo(t,d,loja){
            runtime.log('Mineração · '+(pendente?'conserto confirmado':'picareta já reparada')+', durabilidade '+d.dur+'/'+d.max);
            // O aviso pode continuar visível mesmo após o jogo atualizar a ferramenta.
            avisoAtendido=true;ultimoAvisoQuebra=confirmadoEm=t;
            pendente=null;buscando=false;procuras=dialogos=aguardarOsric=0;marchaOsric=null;
            verificada=false;etapa='';
            if(loja && !ui.fechar(loja.el))return pausa('Feche o Ferreiro.');
            espera=t+500;
        }
        function reparar(s,t,loja){
            if(pendente){
                // Após uma luta, captcha ou pausa, a primeira leitura pode vir da
                // ficha antiga. Reinicia apenas a janela de verificação, sem pagar de novo.
                if(pendente.t===null)pendente.t=t;
                const decorrido=t-pendente.t;
                if(decorrido<3000)return;
                if(loja && ferramentaInteira(loja))return concluirReparo(t,loja,loja);
                if(!loja && s.el && ui.prepararPainel?.(s.el)!==false && ferramentaInteira(s.info))
                    return concluirReparo(t,s.info,null);
                if(decorrido>=18000)return pausa('Conserto sem confirmação. Confira a picareta antes de continuar.');
                dizer('conferindo pagamento e durabilidade do conserto');
                if(!loja && !s.el)ui.abrir();
                espera=t+1000;
                return;
            }
            const saldo=ui.ouro?.();
            if(!loja && custoConserto && Number.isSafeInteger(saldo) && saldo<custoConserto)
                return semOuro(saldo,custoConserto,null);
            if(loja){
                if(ferramentaInteira(loja))return concluirReparo(t,loja,loja);
                const {b,valor,dur,max}=loja;
                if(!b || !Number.isSafeInteger(max) || max<=0 || dur!==0 || b.disabled || b.closest?.('[disabled],[aria-disabled="true"]') || b.getAttribute('aria-disabled')==='true')
                    return passo('aguardando botão Consertar e durabilidade zero no Ferreiro',750,()=>{},20);
                if(!Number.isSafeInteger(valor) || valor<1)
                    return pausa('Preço ilegível no botão Consertar do Osric. Nenhum ouro gasto.');
                custoConserto=valor;
                // O jogo recusa o pagamento sem saldo e o bot ficava esperando a confirmação.
                if(Number.isSafeInteger(saldo) && saldo<valor)return semOuro(saldo,valor,loja);
                if(!permitido() || !runtime.canAct(modo))return;
                pendente={t};espera=t+3000;
                dizer('aguardando confirmação do conserto · '+valor+' de ouro');
                VTAHK.clique(b);
                runtime.log('Mineração · solicitei conserto com Osric por '+valor+' de ouro.');
                return;
            }
            // Deixe o NPC responder antes de repetir o clique, mesmo quando
            // nenhum painel aparece imediatamente.
            if(t<aguardarOsric)return;
            if(s.el){
                if(s.mina && dialogos && /Ferreiro|Consertar/i.test(s.t||''))
                    return passo('aguardando painel do Osric',750,()=>{},20);
                if(!s.mina)return passo('viajando para as Minas Profundas',6000,()=>ui.viajar(s.el),2);
                if(!ui.fechar(s.el))return pausa('Feche Profissões para procurar Osric.');
                espera=t+500;return;
            }
            if(!s.mina)return passo('Menu → Profissões',1000,ui.abrir,12);
            const perto=distancia(s.pos,osric)<=4;
            const pos=s.pos.join(',');
            if(marchaOsric && pos!==marchaOsric.pos){
                marchaOsric.pos=pos;marchaOsric.mudou=t;
            }
            if(!perto){
                if(marchaOsric && t-marchaOsric.desde<25000 && t-marchaOsric.mudou<2500)return;
                if(++procuras>8)return pausa('Não consegui chegar ao Osric. Confira o caminho até 20,12.');
                dizer('voltando ao Osric · 20,12');
                ui.campo(s.pos,osric);
                marchaOsric={pos,desde:t,mudou:t};
                espera=t+750;return;
            }
            // O clique de interação usa a posição da câmera. Espere o herói parar
            // no salão antes de calcular o ponto, para não clicar em outra parte do mapa.
            if(marchaOsric && t-marchaOsric.mudou<500)return;
            marchaOsric=null;
            if(dialogos>=5)return pausa('O painel do Osric não abriu após 5 tentativas. Confira se há uma janela sobre o NPC.');
            // O ponto observado na gravação funciona mesmo sem o rótulo visual.
            // Alterne com o rótulo do NPC caso o clique não abra a janela.
            const npc=radar?.osric?.();
            const gravado=dialogos%2===0 || !npc;
            const clicou=(gravado && ui.falarOsric?.(s.pos)) || (npc && ui.campo(s.pos,null,npc)) ||
                (!gravado && ui.falarOsric?.(s.pos));
            dialogos++;
            dizer((clicou?'falando com Osric':'clique no Osric bloqueado')+' · '+dialogos+'/5');
            aguardarOsric=t+4000;espera=t+500;
        }
        // Preserva uma quebra em andamento e, principalmente, um pagamento já
        // enviado. Cada retomada refaz apenas a aproximação/abertura necessária.
        function parar(manterFicha=false){
            if(trocando)ui.cancelarTroca?.();
            trocando=false;fimDesde=ocupadoDesde=null;semClique=0;posicao='';parado=0;
            recuperouCaminho=recuperouXP=false;semRadarDesde=avisoColetaDesde=null;avisoColetaAntigo=false;
            if(pendente)pendente.t=null;
            // 3.43.25: na troca de servidor do Minerar (pepita) o ouro é o mesmo da conta. Manter a
            // última leitura evita perder uma pepita creditada enquanto o HUD ainda não voltou.
            if(!manterFicha)saldoAnterior=null;
            procuras=dialogos=aguardarOsric=0;marchaOsric=null;
            travado=0;viuBarra=false;premioAnterior=null;semAlvoDesde=0;radar?.limpar();inicioRadar=null;deslocamento=null;passos=0;ignorarAte=0;ritmo=estimador();lote=semCeder=0;coletaPronta=false;estavelDesde=null;ate.clear();espera=0;etapa='';alvo=null;falhas=0;estado='pausado';
            if(!manterFicha){anterior=null;verificada=false;}}
        function passo(nome, ms, acao, max=4){
            const t=agora();
            // 3.38.0: mais de 45 s sem passar pela mesma etapa recomeça a conta (antes pausava na segunda leitura vazia).
            if(etapa!==nome || t-ultimoPasso>45000){etapa=nome;desde=t;tentativas=0;}
            ultimoPasso=t;
            if(++tentativas>max || t-desde>45000) return pausa('Sem resposta em '+nome+
                (nome==='Menu → Profissões' && ui.diagnosticoAbertura?' ('+ui.diagnosticoAbertura()+')':'')+'. Confira o jogo.');
            dizer(nome);espera=t+ms;acao();
        }
        function tick(){
            if(!runtime.canAct(modo) || !permitido()){
                if(pendente)pendente.t=null;
                return;
            }
            // 3.43.135: Diárias esperam a ida à Praça antes de abrir Profissões/Minas.
            if(runtime.modoBase?.()==='diarias' && !runtime.diariasPronta?.('pepita')){
                dizer('Diárias · indo para a Praça');return;
            }
            try {
                const atual=ui.personagem?.();
                if(atual && atual!==personagem){
                    if(personagem || anterior || pendente || buscando){
                        // Uma troca de personagem invalida a ficha e qualquer
                        // operação pendente pertencente à personagem anterior.
                        parar();ui.cancelar?.();
                        nivelRota=null;rota=varredura(1);ultimaFicha=0;bloqueios=[];
                        buscando=false;pendente=null;avisoAtendido=false;ultimoAvisoQuebra=0;confirmadoEm=-Infinity;
                        compra=false;
                    }
                    personagem=atual;
                }
                lerChat(agora());
                if(limiteAtingido())return;
                if(agora()<espera)return;
                if(trocando)return rodarTroca(agora());
                const t=agora();
                // 3.43.177: antes de procurar jazidas, entra no servidor diferente do personagem.
                if(!servidorOk && runtime.config.servidorMineracaoDiferente!==false && ui.servidorAlvoDiferente && podeTrocar() && t>=proximaTroca){
                    const alvoSrv=ui.servidorAlvoDiferente(), atualSrv=ui.servidorAtual?.();
                    if(alvoSrv!=null && atualSrv!=null){
                        if(atualSrv!==alvoSrv){trocando=true;return rodarTroca(t);}
                        servidorOk=true;
                    }
                }
                const s=ui.ler(!!alvo);
                const repararAtivo=automatico();
                const aviso=avisoQuebra(s);
                if(aviso)ultimoAvisoQuebra=t;
                else if(t-ultimoAvisoQuebra>=3000)avisoAtendido=false;
                const quebra=aviso && !avisoAtendido;
                const problema=s.stop && !(aviso && (repararAtivo || avisoAtendido || pendente));
                if(!radar && s.mina && (s.pos?.[0]>65 || s.pos?.[1]>55))return pausa('Volte ao salão inicial das Minas Profundas.');
                if(s.mina && /(?:andar\\s*[2-5]|[2-5]º?\\s*andar)/i.test(s.mapa||''))return pausa('Rota disponível apenas no primeiro andar.');
                if(!s.pos){estavelDesde=null;return passo('aguardando mapa',2000,()=>{},15);}
                // Confirme o pagamento ou trate uma quebra antes de mexer na Caçada.
                if(!problema && (repararAtivo || pendente)){
                    const loja=s.mina && (!verificada || buscando || pendente || quebra) ? ui.ferreiro?.() : null;
                    const zeroFicha=s.info && !s.info.sem && precisa(s.info);
                    const zeroFerreiro=loja && precisa(loja);
                    if(!pendente && !buscando && !loja && zeroFicha && s.el && ui.prepararPainel?.(s.el)===false){
                        dizer('abrindo Mineração → Início para conferir a ferramenta');espera=t+600;return;
                    }
                    // A ficha pode apresentar o valor antigo logo depois que o
                    // Ferreiro confirmou o novo. Reabra para pedir dados atualizados.
                    if(!pendente && !buscando && !quebra && t-confirmadoEm<10000 && (zeroFicha || zeroFerreiro)){
                        const el=loja?.el || s.el;
                        if(el && !ui.fechar(el))return pausa('Feche a ficha para atualizar a durabilidade.');
                        dizer('atualizando ficha após o conserto');espera=t+1200;return;
                    }
                    if(quebra || pendente || buscando || zeroFerreiro || zeroFicha){
                        if(!buscando){
                            buscando=true;dialogos=aguardarOsric=0;alvo=deslocamento=anterior=null;verificada=false;
                            lote=falhas=0;ritmo=estimador();viuBarra=false;
                        }
                        return reparar(s,t,loja);
                    }
                }else if(!repararAtivo && !pendente)buscando=false;
                const manterOndas=runtime.core?.cfg?.cacada;
                if(preferenciaOndas!==manterOndas){
                    preferenciaOndas=manterOndas;coletaPronta=false;estavelDesde=null;
                }
                if(!s.mina || !coletaPronta){
                    if(!runtime.prepararColeta()){
                        coletaPronta=false;estavelDesde=null;
                        return passo('preparando Caçada para a coleta',1250,()=>{},30);
                    }
                    if(estavelDesde===null)estavelDesde=t;
                    if(t-estavelDesde<1500){dizer('confirmando mapa e Caçada');return;}
                    if(!coletaPronta)runtime.log('Mineração · preparando busca com manutenção da Caçada '+(manterOndas?'ligada':'desligada'));
                    coletaPronta=true;
                }
                if(problema)return pausa(s.stop);
                if(!s.mina && (alvo || lote))return pausa('Saiu das Minas durante a coleta.');
                if(nivelValido(anterior?.nv))ajustarRota(anterior.nv);
                bloqueios=bloqueios.filter(b=>b.ate>t);
                const visiveis=radar && s.mina ? radar.ler(!alvo && !s.el).filter(r=>
                    jazidaCompativel(r,limiteMinerio(anterior?.nv,tetoMinerio())) &&
                    naRegiao(s.pos,r,nivelRota||1)) : [];
                const barraAtiva=!!radar?.ocupado();
                if(!s.ocupado || barraAtiva){
                    avisoColetaDesde=s.ocupado?t:null;avisoColetaAntigo=false;
                }else{
                    if(avisoColetaDesde===null)avisoColetaDesde=t;
                    if(radar && t-avisoColetaDesde>=20000 && !avisoColetaAntigo){
                        avisoColetaAntigo=true;
                        runtime.log('Mineração · aviso de coleta antigo, sem barra recente; conferindo o campo.');
                    }
                }
                const emColeta=barraAtiva || (s.ocupado && !avisoColetaAntigo);
                if(visiveis.length && radar && !alvo && !deslocamento && podeLog<t){
                    runtime.log('Mineração · '+(visiveis[0].ocr?'OCR':'Texto')+' · '+visiveis.length+' visíveis · '+visiveis[0].s+' Nv '+visiveis[0].nv);
                    podeLog=t+15000;
                }
                if(radar && inicioRadar===null && s.mina)inicioRadar=t;
                if(deslocamento){
                    if(posicao!==s.pos.join(',')){posicao=s.pos.join(',');parado=t;}
                    const avistou=visiveis.some(r=>t-r.t<180 && !jazidaBloqueada(r,s.pos,t));
                    const chegou=distancia(s.pos,deslocamento)<=2.5;
                    if(!avistou && !chegou && t-partida<18000 && t-parado<1600)return;
                    if(avistou)parado=t-300;
                    if(avistou || chegou){travado=0;recuperouCaminho=false;}
                    else {travado++;rota.bloquear(deslocamento);}
                    if(travado>=5)return recuperarCaminho(t,'Personagem não alcançou cinco destinos.');
                    deslocamento=null;
                }
                if(alvo){
                    if(posicao!==s.pos.join(',')){posicao=s.pos.join(',');parado=t;}
                    // Espera a aproximação e a canalização. Não troca de alvo em movimento.
                    const perto=!!radar || Math.hypot(alvo[0]-s.pos[0],alvo[1]-s.pos[1])<=3;
                    if(emColeta){
                        viuBarra=true;
                        if(t-partida>45000)return pausa('Coleta ainda em curso há 45 s. Confira o mapa.');
                        return;
                    }
                    const terminou=viuBarra || (s.premio && s.premio!==premioAnterior);
                    const limiteParado=radar?2200:(perto?5000:2800);
                    if(!terminou && t-partida<15000 && t-parado<limiteParado)return;
                    if(t-parado<250)return;
                    if(!radar)ate.set(alvo,t+90000);
                    else {
                        ultimoAlvo=alvo.s;ignorarAte=t+450;
                        if(!terminou){
                            bloquearJazida(alvo,alvo.ponto,t,20000);
                            runtime.log('Mineração · sem resposta da jazida '+alvo.s+'; tentando outro alvo.');
                        }
                    }
                    viuBarra=false;
                    // A pepita do chão rende ouro, não XP: não conta como tentativa sem XP.
                    if(alvo.pepita){semCeder++;runtime.log('Mineração · pepita de ouro no chão minerada.');}
                    alvo=null;lote++;contarMinas(runtime,'tentativas');
                }
                if(s.el){
                    if(ui.prepararPainel?.(s.el)===false){dizer('abrindo Mineração → Início');espera=t+600;return;}
                    const d=s.info;
                    if(d?.sem) {
                        if(compra) return pausa('Compra não confirmada. Não vou repetir.');
                        if(!s.praca || !/Picareta de Ferro/i.test(s.t) || !/por\s+5\.?000 de ouro\b/i.test(s.t))
                            return pausa('Confira a Picareta de Ferro com Grumbar na Praça.');
                        if(!runtime.config.comprarFerro) return pausa('Sem ferramenta. Autorize a compra inicial nas opções de Mineração.');
                        if(ui.comprar(s.el)){
                            compra=true;espera=t+4000;runtime.log('Mineração · solicitei uma Picareta de Ferro por 5.000 de ouro.');return;
                        }
                        if(etapa==='indo ao Grumbar')return pausa('Fale com Grumbar em 114,42.');
                        if(!ui.fechar(s.el))return pausa('Abra Profissões diretamente com Grumbar, na Praça (114,42).');
                        espera=t+1000;etapa='grumbar';return;
                    }
                    if(d?.dur===0)return pausa('Picareta quebrada. Conserte com Osric.');
                    if(!Number.isSafeInteger(d?.dur) || d.dur<0 || !nivelValido(d.nv) ||
                        !Number.isSafeInteger(d.xp) || d.xp<0){
                        verificada=false;anterior=null;
                        return passo('conferindo nível da Mineração, ferramenta e XP',1000,()=>{},15);
                    }
                    if(!s.mina) {
                        if(!s.praca && !/Ir para as Minas Profundas/i.test(s.t))return pausa('Volte à Praça.');
                        return passo('viajando para as Minas Profundas',6000,()=>ui.viajar(s.el),2);
                    }
                    if(anterior && lote){
                        ritmo.medir(anterior,d,lote,t);
                        const ok=ganho(anterior,d);
                        if(ok){total++;contarMinas(runtime,'lotes');falhas=0;recuperouXP=false;esperasSemXP=0;}
                        // Tentativas que o jogo recusou ("não está cedendo") não indicam campo esgotado.
                        else falhas+=Math.max(0,lote-semCeder);
                        runtime.log('Mineração · '+lote+' tentativa(s)'+(semCeder?' ('+semCeder+' sem ceder)':'')+' · '+(ok?'ganho de XP confirmado':'sem ganho de XP')+' · XP '+d.xp+ritmo.resumo(d,0));
                        lote=semCeder=0;
                    }
                    ajustarRota(d.nv);
                    anterior={...d};
                    let descanso=0;
                    if(falhas>=4){
                        // Jazidas são disputadas e renascem com o tempo. Antes de desligar,
                        // refaz a leitura e espera o campo renascer até três vezes (≈6 min).
                        if(!radar || (recuperouXP && esperasSemXP>=3))
                            return pausa(falhas+' tentativas sem XP. Confira as jazidas, a mochila e o limite por hora.');
                        if(recuperouXP){esperasSemXP++;descanso=120000;}
                        recuperouXP=true;falhas=0;
                        radar.limpar();inicioRadar=null;rota.reiniciar();fimDesde=null;semAlvoDesde=0;
                        runtime.log(descanso?'Mineração · sem XP de novo. Aguardando 2 min para as jazidas renascerem ('+esperasSemXP+'/3).':
                            'Mineração · sem XP confirmado. Refazendo a leitura do campo antes de tentar novamente.');
                    }
                    if(!ui.fechar(s.el))return pausa('Feche o painel Profissões para continuar.');
                    verificada=true;ultimaFicha=t+descanso;etapa='';espera=t+(descanso||350);
                    if(descanso)dizer('sem XP · aguardando as jazidas renascerem ('+esperasSemXP+'/3)');
                    return;
                }
                if(s.praca && etapa==='grumbar'){
                    const g=ui.grumbar?.();
                    if(g==='abrindo'||g==='ok'){espera=t+900;return;}
                    if(Math.hypot(s.pos[0]-114,s.pos[1]-42)<5)return pausa('Fale com Grumbar para liberar Comprar picareta.');
                    if(!ui.campo(s.pos,[117,41]))return pausa('Aproxime-se de Grumbar na Praça (114,42).');
                    etapa='indo ao Grumbar';espera=t+12000;return;
                }
                if(etapa==='indo ao Grumbar' && !s.el)return pausa('Abra Profissões com o Grumbar na Praça (114,42).');
                const nivelConferido=limiteMinerio(anterior?.nv,tetoMinerio());
                if(radar && emColeta && !s.el){dizer('aguardando fim da coleta');return;}
                const p=s.mina && verificada && nivelConferido && !radar ? escolher(s.pos,ate,t,nivelConferido) : null;
                if(!s.mina || !verificada || !nivelConferido || t-ultimaFicha>=30000 || ritmo.conferir(anterior,lote,t,!radar && !p,0))
                    return passo('Menu → Profissões',1000,ui.abrir,12);
                if(!runtime.prepararModo())return passo('preparando build',800,()=>{},12);
                // Entre duas jazidas o motor pode retomar antes do próximo tick de Chefes.
                if(!emColeta && runtime.core?.checarServicos?.())return;
                // Aqui não há painel de profissão, reparo, servidor ou coleta em andamento.
                if(manterOndas && !emColeta && podeCacar() && runtime.core.manterOndasNaColeta?.())return;
                if(radar){
                    if(t-inicioRadar<900 || emColeta)return;
                    if(radar.disponivel && !radar.disponivel()){
                        fimDesde=null;
                        if(semRadarDesde===null)semRadarDesde=t;
                        if(t-semRadarDesde>=4000){
                            radar.limpar();inicioRadar=null;semRadarDesde=t;
                            dizer('reconectando leitura do campo');
                            runtime.log('Mineração · leitura do campo indisponível. Reconectando radar.');
                        }else dizer('aguardando leitura do campo');
                        return;
                    }
                    semRadarDesde=null;
                    if(!nivelValido(anterior?.nv))return passo('conferindo nível da Mineração',1000,ui.abrir,12);
                    if(deslocamento===null && posicao && posicao!==s.pos.join(',')){posicao=s.pos.join(',');parado=t;return;}
                    if(t-parado<250)return;
                    const candidatas=visiveis.filter(r=>!jazidaBloqueada(r,s.pos,t) &&
                        !(r.s===ultimoAlvo && t<ignorarAte && r.dist<110))
                        .sort((a,b)=>a.dist-b.dist);
                    // Pepita no chão (feixe dourado) vale 8 a 25 mil de ouro: vem antes de qualquer jazida.
                    const pepita=s.mina?radar.pepita?.():null;
                    if(pepita && !jazidaBloqueada(pepita,s.pos,t))candidatas.unshift(pepita);
                    for(const r of candidatas){
                        // 3.43.166: no rótulo capturado por fillText, lerRotulos já soma 55 px
                        // à linha do nome; o centro clicável da pedra fica a ~35 px dela (era 45
                        // e o clique caía abaixo da imagem, causando 'sem resposta da jazida').
                        // O OCR já devolve o centro da rocha, então ali só mantém o ajuste antigo.
                        const ponto=pontoJazida(s.pos,r),premioAntes=s.premio;
                        if(!ui.campo(s.pos,null,{...r,y:r.y-(r.ocr?10:20)})){
                            bloquearJazida(r,ponto,t,10000);continue;
                        }
                        fimDesde=null;semClique=0;ocupadoDesde=null;
                        premioAnterior=premioAntes;viuBarra=false;semAlvoDesde=0;
                        ritmo.iniciar(t);alvo={...r,ponto};ultimoTentado={...alvo,t};passos=0;etapa='';partida=parado=t;posicao=s.pos.join(',');espera=t+210;
                        recuperouCaminho=false;travado=0;
                        dizer(r.pepita?'pepita de ouro no chão · minerando':(r.ocr?'OCR · ':'')+r.s+' Nv '+r.nv+' · alvo visível · tentativa '+(lote+1));return;
                    }
                    if(candidatas.length){
                        fimDesde=null;dizer('jazidas sem acesso momentâneo · buscando outro setor');
                    }
                    if(!semAlvoDesde)semAlvoDesde=t;
                    if(t<ignorarAte || t-semAlvoDesde<300)return;
                    if(fimDesde===null)fimDesde=t;
                    // Não confundir um intervalo entre leituras do canvas com uma região esgotada.
                    if(t-fimDesde<400 && passos>0)return;
                    // 3.42.3: Minerar (pepita) não sai da entrada da mina. Sem Ferro na tela,
                    // troca de servidor e recomeça; não anda atrás de outros minérios.
                    if(limitePepitas){
                        // 3.42.3: Ferro ainda na tela (sendo minerado por outro jogador, recém-minerado
                        // ou com o clique recusado) segura a troca; só troca com a tela vazia por 4 s,
                        // ou depois de 90 s com o Ferro da tela sempre indisponível.
                        if(visiveis.length){
                            if(ocupadoDesde===null)ocupadoDesde=t;
                            if(t-ocupadoDesde<90000){
                                fimDesde=null;espera=t+800;
                                dizer('Ferro na tela ocupado · aguardando antes de trocar de servidor');return;
                            }
                        }else ocupadoDesde=null;
                        if(t-fimDesde<4000)return;
                        if(lote)return passo('conferindo XP antes de trocar de servidor',1000,ui.abrir,12);
                        if(ui.trocarServidor && podeTrocar() && t>=proximaTroca){trocando=true;return rodarTroca(t);}
                        if(distancia(s.pos,ENTRADA_PEPITA)>6 && (ui.andar?ui.andar(s.pos,ENTRADA_PEPITA):ui.campo(s.pos,ENTRADA_PEPITA))){
                            fimDesde=null;semAlvoDesde=0;deslocamento=ENTRADA_PEPITA;passos++;partida=parado=t;posicao=s.pos.join(',');espera=t+360;
                            dizer('voltando à entrada da mina');return;
                        }
                        fimDesde=null;espera=t+3000;
                        dizer('sem Ferro na tela · aguardando a troca de servidor');return;
                    }
                    const destino=rota.proximo(s.pos,ui.alcance?.());
                    if(!destino){
                        if(lote)return passo('conferindo XP após varredura',1000,ui.abrir,12);
                        if(t-fimDesde<2200)return;
                        if(runtime.config.alternarMina!==false && ui.trocarServidor && podeTrocar() && t>=proximaTroca &&
                            !visiveis.some(r=>jazidaBloqueada(r,s.pos,t))){
                            trocando=true;return rodarTroca(t);
                        }
                        rota.reiniciar();fimDesde=null;espera=t+1000;
                        dizer(t<proximaTroca?'troca ainda indisponível · buscando neste servidor':'área examinada · reiniciando busca');return;
                    }
                    origemBusca=s.pos.join(',');
                    if(!(ui.andar?ui.andar(s.pos,destino):ui.campo(s.pos,destino))){
                        rota.bloquear(destino);
                        if(++semClique>=8)return recuperarCaminho(t,'O deslocamento foi recusado repetidamente.');
                        espera=t+500;return;
                    }
                    semClique=0;fimDesde=null;semAlvoDesde=0;
                    deslocamento=destino;passos++;partida=parado=t;posicao=origemBusca;espera=t+360;
                    dizer('área examinada '+rota.progresso()+'% · destino '+destino.join(','));return;
                }
                if(!p){dizer('aguardando reaparecimento das jazidas');espera=t+5000;return;}
                if(!ui.campo(s.pos,p)){
                    ate.set(p,t+15000);
                    return passo('sem acesso à jazida pelo mapa',1600,()=>{},8);
                }
                ritmo.iniciar(t);
                alvo=p;etapa='';partida=parado=t;posicao=s.pos.join(',');espera=t+900;
                dizer('tentando '+(p[2]||'Ferro')+' em '+p.slice(0,2).join(',')+' · tentativa '+(lote+1));
            } catch(e){pausa('Erro de leitura: '+e.message);}
        }
        function cancelarTroca(){
            if(trocando){ui.cancelarTroca?.();trocando=false;fimDesde=null;}
        }
        return {tick,parar,cancelarTroca,emReparo:()=>!!(buscando || pendente),ocupado:()=>!!(trocando || buscando || pendente || alvo),
            contagemHoje:()=>lerContagemMinas(runtime),
            resumo:()=>{const c=lerContagemMinas(runtime);return estado+' · '+total+(total===1?' lote com XP':' lotes com XP')+(limitePepitas&&contador?' · pepitas hoje '+contador.estado().n+'/'+limitePepitas:pepitas?' · '+pepitas+(pepitas===1?' pepita':' pepitas'):'')+(nivelRota?' · minérios até Nv '+nivelRota:'')+' · hoje '+c.lotes+(c.lotes===1?' lote':' lotes')+' · '+c.tentativas+(c.tentativas===1?' tentativa':' tentativas')+(anterior?ritmo.resumo(anterior,lote):'');}};
    }
    function criarEsperaChefes(runtime,ui,agora=Date.now,radar=null){
        const TEMPO_CONTROLE=3000;
        let livre=null,controleAte=0,suspensa='',suspensaEm=0,consultando=false,proximaConsulta=0;
        // 3.40.3: uma suspensão não dura a noite toda. Os chefes seguem e a
        // mineração tenta de novo após 10 min (sem ouro, só com saldo para o conserto).
        const NOVA_TENTATIVA=600000;
        let agenda=null,ultimoControle=null,preferencia=null,favoritos=new Set();
        // O controlador continua ativo sem abrir janelas. Sua autorização e
        // o prazo memorizado do próximo chefe são independentes.
        function limiteConsulta(){
            // Uma consulta periódica pode esperar pelo Ferreiro. Nascimento
            // conhecido, favorito vivo e eventos de spawn mantêm a prioridade.
            if(!livre || suspensa || consultando || !motor.emReparo() || !agenda || agenda.chefes?.some(c=>c.vivo))
                return proximaConsulta;
            const horarios=(agenda.chefes||[]).map(c=>c.proximoEm).filter(Number.isFinite);
            const limiteFavorito=horarios.length?Math.min(...horarios)-10000:Infinity;
            return Math.min(proximaConsulta+30000,limiteFavorito);
        }
        const permitido=()=>!suspensa && !consultando && !!livre && agora()<controleAte && agora()<limiteConsulta() &&
            runtime.canAct('chefesMineracao') && !runtime.emEncontro() && livre();
        const motor=criar(runtime,ui,agora,radar,{modo:'chefesMineracao',permitido,
            podeCacar:()=>permitido() && proximaConsulta-agora()>6000 && !agenda?.chefes?.some(c=>c.vivo),
            // A consulta ocorre 10 s antes do nascimento. Use o horário real do favorito.
            podeTrocar:()=>{
                const limite=agora()+60000;
                return permitido() && agenda?.pronta && agenda.chefes.length>0 &&
                    agenda.chefes.every(c=>!c.vivo && Number.isFinite(c.proximoEm) && c.proximoEm>limite);
            },
            aposTroca:()=>interromper(),
            aoPausar(motivo){
                suspensa=motivo;suspensaEm=agora();interromper();
                runtime.log('Mineração suspensa · '+motivo+' · continuando os chefes globais. Nova tentativa em 10 min.');
            }});
        function retomarSuspensa(){
            if(!suspensa || agora()-suspensaEm<NOVA_TENTATIVA)return;
            const custo=+suspensa.match(/ de ([\d.]+)\. Nenhum ouro/)?.[1]?.replace(/\./g,'');
            const saldo=ui.ouro?.();
            if(custo && Number.isSafeInteger(saldo) && saldo<custo){suspensaEm=agora();return;}
            runtime.log('Mineração · nova tentativa após a suspensão: '+suspensa);
            suspensa='';
        }
        function interromper(){
            const ativo=!!livre || consultando;
            livre=null;controleAte=0;consultando=false;proximaConsulta=0;agenda=null;
            if(!ativo)return;
            motor.parar();
            try{ui.cancelar?.();}catch(e){runtime.log('Mineração · não consegui fechar Profissões: '+e.message);}
        }
        function acompanhar(){
            const t=agora();
            if(ultimoControle!==null && (t<ultimoControle || t-ultimoControle>60000))interromper();
            ultimoControle=t;controleAte=t+TEMPO_CONTROLE;
            const atuais=ui.favoritosAtuais?.();
            if(Array.isArray(atuais)){
                const chave=JSON.stringify([...atuais].sort());
                if(preferencia!==null && chave!==preferencia){interromper();controleAte=t+TEMPO_CONTROLE;}
                preferencia=chave;favoritos=new Set(atuais);
            }
        }
        function tick(){
            if(!livre)return;
            // A manutenção bloqueia cliques temporariamente. Preserve a coleta e a agenda.
            if(runtime.core?.cuidandoOndas?.() && agora()<limiteConsulta() && !runtime.emEncontro()){
                controleAte=agora()+TEMPO_CONTROLE;return;
            }
            if(agora()>=controleAte || agora()>=limiteConsulta() || !runtime.canAct('chefesMineracao') || runtime.emEncontro()){
                interromper();return;
            }
            // Abrir a lista ou mudar para Favoritos suspende os cliques por um
            // instante, preservando a coleta. A entrada no chefe a revoga de vez.
            if(!permitido())return;
            motor.tick();
        }
        return {
            tick,interromper,permitido,navegando:()=>false,ocupado:()=>!!livre && motor.ocupado(),
            acompanhar,
            podeConsultar(listaVisivel=false){return listaVisivel || consultando || agora()>=limiteConsulta();},
            consultar(){acompanhar();motor.cancelarTroca();consultando=true;},
            avisarNascimento(key){
                if(!favoritos.has(key))return;
                if(runtime.canAct('chefesMineracao'))interromper();
                agenda=null;proximaConsulta=0;
            },
            aguardar(valido){
                const t=agora();
                agenda=ui.agendaChefes?.() || {pronta:false,chefes:[]};
                if(agenda.pronta){
                    favoritos=new Set(agenda.chefes.map(c=>c.key).filter(Boolean));
                    if(preferencia===null)preferencia=JSON.stringify([...favoritos].sort());
                }
                const plano=planejarAgenda(agenda,t);
                if(plano.janela){
                    const capturada=agenda;
                    interromper();agenda=capturada;consultando=true;controleAte=t+TEMPO_CONTROLE;
                    runtime.status('Aguardando favorito · '+plano.proximo.nome+' · '+Math.max(0,Math.ceil((plano.proximo.proximoEm-t)/1000))+' s');
                    return;
                }
                consultando=false;proximaConsulta=plano.consultarEm;controleAte=t+TEMPO_CONTROLE;
                retomarSuspensa();
                if(ui.fecharChefes && !ui.fecharChefes()){
                    suspensa='Não consegui fechar a lista de chefes. Feche a janela e pause/ligue para tentar novamente.';
                    interromper();runtime.log('Mineração suspensa · '+suspensa);runtime.status('Mineração suspensa · '+suspensa);return;
                }
                if(suspensa){runtime.status('Mineração suspensa · '+suspensa+' · aguardando chefe favorito');return;}
                if(!livre && plano.proximo){
                    runtime.log('Agenda de chefes · próximo: '+plano.proximo.nome+' às '+new Date(plano.proximo.proximoEm).toLocaleTimeString('pt-BR')+' · mineração até 10 s antes.');
                }
                livre=valido;tick();
            },
            parar(){interromper();motor.parar();suspensa='';ultimoControle=null;},
            resumo(){
                if(suspensa)return 'suspensa: '+suspensa+' · chefes ativos';
                const p=planejarAgenda(agenda,agora()).proximo;
                if(consultando)return p?'aguardando '+p.nome+' · mineração interrompida':'consultando favoritos · mineração aguardando';
                return motor.resumo()+(p?' · próximo: '+p.nome+' às '+new Date(p.proximoEm).toLocaleTimeString('pt-BR'):'');
            },
        };
    }
    function iniciar(doc,runtime){
        if(!runtime?.core || runtime.motores.mineracao)return;
        const jogo=typeof unsafeWindow!=='undefined'?unsafeWindow:doc.defaultView;
        const ui=interfaceJogo(doc,jogo,Date.now,runtime),radar=criarRadar(jogo?.document||doc,true);
        let memoria=null;try{memoria=jogo?.localStorage||doc.defaultView?.localStorage||null;}catch{}
        const contador=criarContadorPepitas({memoria,dia:runtime.diaBrasilia,personagem:ui.personagem});
        const motor=criar(runtime,ui,Date.now,radar,{contador});
        const pepita=criar(runtime,ui,Date.now,radar,{modo:'pepita',contador,limitePepitas:LIMITE_PEPITAS});
        // Compartilha a leitura da lista e um único ouvinte de nascimentos.
        runtime.agendaFavoritos={ler:ui.agendaChefes,fechar:ui.fecharChefes,atuais:ui.favoritosAtuais,planejar:planejarAgenda};
        motor.raras=criarOportunista(runtime,ui,criarRadar(doc));
        const misto=criarEsperaChefes(runtime,ui,Date.now,radar);
        runtime.registrar('mineracao',motor);runtime.registrar('chefesMineracao',misto);runtime.registrar('pepita',pepita);
        if(typeof jogo?.ARC_NET?.on==='function')jogo.ARC_NET.on('boss.event',e=>{if(e?.type==='spawn'){
            misto.avisarNascimento(e.key);
            runtime.motores.chefesPesca?.avisarNascimento(e.key);
        }});
        setInterval(motor.tick,210);setInterval(misto.tick,210);setInterval(pepita.tick,210);
    }
    return {distribuirServidor,lerContagemMinas,contarMinas,criarContadorPepitas,VALORES_PEPITA,valoresPepita,LIMITE_PEPITAS,varredura,naRegiao,setorBusca,passoBusca,nasMinas,lerImagem,motivoPausa,estimador,criarOportunista,criarEsperaChefes,lerAgendaChefes,planejarAgenda,lerRotulos,escolherRara,criar,iniciar,ficha,ganho,escolher,ferro,gemas,interfaceJogo};
});
