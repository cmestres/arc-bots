        ['captchaAuto', 'Resolver captcha por OCR', 'só os de número; 3 tentativas e depois chama você'],
    ];
    function desenharFuncoes() {
        $('arcbot-func').innerHTML = FUNCOES.map(([k, t, s]) =>
            `<div class="tg" data-k="${k}"><div>${t}<small>${s}</small></div><div class="sw ${cfg[k] ? 'on' : ''}"></div></div>`).join('');
    }
    $('arcbot-func').addEventListener('click', (e) => {
        const tg = e.target.closest('.tg'); if (!tg) return;
        const k = tg.dataset.k; cfg[k] = !cfg[k]; salvar(); desenharFuncoes();
        evento(`${FUNCOES.find((f) => f[0] === k)[1]}: ${cfg[k] ? 'ligado' : 'desligado'}`);
    });

    // ----- campos de ajuste -----
    painel.querySelectorAll('[data-cfg]').forEach((inp) => {
        const k = inp.dataset.cfg;
        inp.value = cfg[k] == null ? '' : cfg[k];
        inp.addEventListener('change', () => {
            if (inp.type === 'number') { const v = parseFloat(inp.value); if (!isNaN(v)) cfg[k] = v; inp.value = cfg[k]; }
            else cfg[k] = /buffs|skills|avisarRaridades/.test(k) ? inp.value.toUpperCase().replace(/\s/g, '') : inp.value.trim().replace(/^https?:\/\/ntfy\.sh\//i, '');
            salvar();
        });
        inp.addEventListener('keydown', (e) => e.stopPropagation(), true);    // não deixa a digitação virar tecla do jogo
    });
    $('arcbot-dif').value = String(cfg.cacadaDif || 0);
    $('arcbot-dif').addEventListener('change', (e) => {
        cfg.cacadaDif = +e.target.value; salvar();
        cac.naoLiberada = {}; cac.tetoAte = 0; ultimo['cacada'] = 0;
        evento('Caçada: ' + (cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : 'mais alta (auto)'));
    });
    $('arcbot-dif').addEventListener('keydown', (e) => e.stopPropagation(), true);
    $('arcbot-teste').addEventListener('click', () => {
        if (!cfg.ntfy) { evento('defina o tópico do ntfy primeiro'); return; }
        avisar('ARC: teste do bot', 'Se chegou no celular, os avisos estão funcionando.', 'white_check_mark', 3, true);
        evento('aviso de teste enviado');
    });

    // ----- exceções -----
    $('ex-cl').innerHTML = '<option value="">Qualquer classe</option>' + Object.entries(CLASSES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    const descExc = (r) => `${r.classe ? CLASSES[r.classe] : 'Qualquer classe'} · ${r.cat ? 'Categoria ' + r.cat : 'Cat. A ou B'} · ${r.rar ? RAR_NOME[r.rar] : 'qualquer raridade'}`;
    function desenharExc() {
        $('arcbot-exc').innerHTML = (cfg.excecoes || []).map((r, i) => `<div class="exc"><span>${esc(descExc(r))}</span><button class="x" data-i="${i}" title="remover">✕</button></div>`).join('') ||
            '<div style="opacity:.5;padding:4px 2px">nenhuma — tudo que se encaixa é vendido</div>';
    }
    $('arcbot-exc').addEventListener('click', (e) => {
        const b = e.target.closest('.x'); if (!b) return;
        cfg.excecoes.splice(+b.dataset.i, 1); salvar(); desenharExc(); pulados.clear();
    });
    $('ex-add').addEventListener('click', () => {
        const r = { classe: $('ex-cl').value, cat: $('ex-cat').value, rar: $('ex-rar').value };
        if (!r.classe && !r.cat && !r.rar && !confirm('Essa exceção bloqueia TODAS as vendas no Valtor. Continuar?')) return;
        cfg.excecoes = cfg.excecoes || []; cfg.excecoes.push(r); salvar(); desenharExc();
    });
    $('arcbot-vender').addEventListener('click', () => {
        if (comprando) { evento('já estou ocupado; tento já já'); return; }
        if (chefeChamando()) { evento('tem chefe agora; vendo depois'); return; }
        pulados.clear(); ultimo['vendas'] = Date.now(); rodarVendas();
    });

    // ----- abas, minimizar, arrastar -----
    painel.querySelector('.abas').addEventListener('click', (e) => {
        const a = e.target.closest('.aba'); if (!a) return;
        painel.querySelectorAll('.aba').forEach((x) => x.classList.toggle('on', x === a));
        painel.querySelectorAll('.pag').forEach((x) => x.classList.toggle('on', x.dataset.p === a.dataset.p));
        if (a.dataset.p === 'rel') desenharRelatorio();
    });
    $('arcbot-min').addEventListener('click', () => { painel.classList.toggle('min'); localStorage.setItem('arcBotMin', painel.classList.contains('min') ? '1' : ''); });
    if (localStorage.getItem('arcBotMin')) painel.classList.add('min');
    (() => {
        const cab = painel.querySelector('.cab'); let dx = 0, dy = 0, arr = false;
        try { const pos = JSON.parse(localStorage.getItem('arcBotPos') || 'null'); if (pos) Object.assign(painel.style, { left: pos.l + 'px', top: pos.t + 'px', bottom: 'auto' }); } catch (e) {}
        cab.addEventListener('mousedown', (e) => { if (e.target.closest('button')) return; arr = true; const r = painel.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top; e.preventDefault(); });
        document.addEventListener('mousemove', (e) => { if (!arr) return; painel.style.left = Math.max(0, e.clientX - dx) + 'px'; painel.style.top = Math.max(0, e.clientY - dy) + 'px'; painel.style.bottom = 'auto'; });
        document.addEventListener('mouseup', () => { if (!arr) return; arr = false; const r = painel.getBoundingClientRect(); localStorage.setItem('arcBotPos', JSON.stringify({ l: r.left, t: r.top })); });
    })();

    // ----- relatório -----
    function desenharRelatorio() {
        const dur = Math.max(1, Math.round((Date.now() - rel.inicio) / 60000));
        const ch = rel.chefes;
        const comDano = ch.filter((c) => c.pct > 0);
        const media = comDano.length ? (comDano.reduce((a, c) => a + c.pct, 0) / comDano.length).toFixed(1) : '–';
        const primeiro = ch.filter((c) => c.pos === 1).length;
        const porRar = {};
        rel.premios.forEach((p) => { porRar[p.rar || '?'] = (porRar[p.rar || '?'] || 0) + 1; });
        const rars = RARIDADES.filter((r) => porRar[r]).map((r) => `${porRar[r]} ${r.toLowerCase()}`).join(' · ') || 'nenhum ainda';
        const linhas = ch.slice(-10).reverse().map((c) =>
            `<tr><td>${hora(c.hora)}</td><td>${esc(c.nome)}</td><td style="text-align:right">${c.pct ? c.pct.toFixed(1) + '%' : '–'}</td>` +
            `<td style="text-align:center">${c.pos ? c.pos + 'º' : '–'}</td><td>${c.premio ? esc(c.premio) : '<span style="opacity:.5">–</span>'}</td></tr>`).join('');
        const vendas = (rel.vendas.lista || []).slice(-8).reverse().map((v) =>
            `<tr><td>${hora(v.hora)}</td><td>${esc(v.nome)}</td><td>${esc((RAR_NOME[v.rar] || v.rar) + ' ' + v.cat)}</td><td style="text-align:right">${num(v.preco)}</td></tr>`).join('');
        elRel.innerHTML =
            `<div class="lin"><span>Sessão</span><span>desde ${hora(rel.inicio)} (${dur} min)</span></div>` +
            `<div class="lin"><span>Chefes</span><span>${ch.length} · dano médio ${media}% · ${primeiro}x em 1º</span></div>` +
            `<div class="lin"><span>Prêmios</span><span>${rel.premios.length} (${rars})</span></div>` +
            `<div class="lin"><span>Poções usadas</span><span>${num(rel.pocoes.vida)} / ${num(rel.pocoes.mana)} / ${num(rel.pocoes.resistencia)}</span></div>` +
            `<div class="lin"><span>Compras no Magnus</span><span>${rel.lotes} lote(s) · ${num(rel.ouro)} ouro</span></div>` +
            `<div class="lin"><span>Vendas</span><span>${rel.vendas.leilao} no Valtor · ${rel.vendas.ferreiro} no Ferreiro</span></div>` +
            (linhas ? `<div class="sec">Últimos chefes</div><table>${linhas}</table>` : '') +
            (vendas ? `<div class="sec">Últimos anúncios</div><table>${vendas}</table>` : '') +
            `<div style="margin-top:8px"><button class="bt sec" id="arcbot-zerar">Zerar relatório</button></div>`;
        elRel.querySelector('#arcbot-zerar').onclick = () => { if (confirm('Zerar o relatório da sessão?')) { rel = relNovo(); salvarRel(); desenharRelatorio(); } };
    }
    setInterval(() => { if (elRel.parentElement && elRel.classList.contains('on')) desenharRelatorio(); salvarRel(); }, 5000);

    function lerBanca() {
        const m = txtV(document.querySelector('.up-panel.rmk-on') || null).match(/Minha Banca \((\d+)\/(\d+)\)/);
        if (m) bancaVista = `${m[1]}/${m[2]}`;
        return bancaVista;
    }
    let bancaVista = '–';
    function atualizarPainel() {
        elLiga.textContent = cfg.ligado ? 'LIGADO' : 'DESLIGADO';
        elLiga.className = 'mestre ' + (cfg.ligado ? 'on' : 'off');
        $('c-ent').textContent = num(rel.chefes.length);
        $('c-pre').textContent = num(rel.premios.length);
        $('c-anu').textContent = num(rel.vendas.leilao);
        $('c-fer').textContent = num(rel.vendas.ferreiro);
        $('l-cac').textContent = !cfg.cacada ? 'desligada' : (cac.ativa ? `${cac.dif || 'ligada'} · onda ${cac.onda}` : 'conferindo') + ` · alvo: ${cfg.cacadaDif ? DIFS_CAC[cfg.cacadaDif - 1] : 'mais alta'}`;
        $('l-pot').textContent = POCOES.map((p) => { const q = qtdNaBarra(p.botao); return isNaN(q) ? '–' : q; }).join(' / ');
        const mb = document.querySelector('.rtp-mochila');
        $('l-moc').textContent = mb ? ((mb.title || '').match(/\d+% cheia[^—]*—\s*\d+ de \d+/) || [txtV(mb)])[0] : '–';
        $('l-banca').textContent = lerBanca();
        if (captchaDesde) status(`CAPTCHA na tela: tentativa ${captchaTent}/${CAP_MAX_TENT}`);
        else if (!cfg.ligado) status('parado (F8 ou o botão liga)');
    }
    function alternar() {
        cfg.ligado = !cfg.ligado;
        salvar();
        atualizarPainel();
        if (cfg.ligado) status('ligado');
        evento(cfg.ligado ? 'bot ligado' : 'bot desligado');
    }
    elLiga.addEventListener('click', alternar);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F8' && e.isTrusted) { e.preventDefault(); alternar(); }
    });
    desenharFuncoes(); desenharExc(); desenharLog();
    setInterval(atualizarPainel, 2000);
    atualizarPainel();
})();
