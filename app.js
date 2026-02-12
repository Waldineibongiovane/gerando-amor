/* ============================================================
   GERANDO AMOR — Cartilha Digital para Gestantes
   JavaScript principal (JS puro, sem frameworks)
   ============================================================ */

(function () {
  'use strict';

  // ========== VARIÁVEIS GLOBAIS ==========
  let dados = null;
  let trilhaAtual = 0; // índice da trilha ativa

  // ========== INICIALIZAÇÃO ==========
  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    try {
      const resp = await fetch('content.json');
      if (!resp.ok) throw new Error('Erro ao carregar content.json');
      dados = await resp.json();
      renderizar();
      configurarEventos();
    } catch (err) {
      console.error('Erro ao inicializar:', err);
      document.getElementById('mainContent').innerHTML =
        '<div class="aviso" style="margin:40px auto;"><strong>Erro</strong> Não foi possível carregar o conteúdo. Verifique se o arquivo content.json está acessível.</div>';
    }
  }

  // ========== RENDERIZAÇÃO PRINCIPAL ==========
  function renderizar() {
    renderInicio();
    renderTrilhas();
    renderPrenatal();
    renderParto();
    renderPuerperio();
    renderAleitamento();
    renderAlertas();
    renderFAQ();
    renderFerramentas();
    renderFontes();
    renderAviso();
    renderFooter();
  }

  // ---------- Aviso ----------
  function renderAviso() {
    document.getElementById('avisoTexto').textContent = dados.site.aviso;
  }

  // ---------- Footer ----------
  function renderFooter() {
    document.getElementById('footerAtualizado').textContent =
      'Atualizado em ' + dados.site.atualizado;
  }

  // ---------- Início ----------
  function renderInicio() {
    const d = dados.inicio;
    document.getElementById('heroTitulo').textContent = d.titulo;
    document.getElementById('heroSubtitulo').textContent = d.subtitulo;

    // Cards de atalho
    const cardsHTML = d.cards.map(function (c) {
      return '<div class="card">' +
        '<div class="card-icon">' + c.icone + '</div>' +
        '<h3>' + esc(c.titulo) + '</h3>' +
        '<p>' + esc(c.descricao) + '</p>' +
        '<a href="' + c.link + '" class="card-link">Abrir</a>' +
        '</div>';
    }).join('');
    document.getElementById('cardsInicio').innerHTML = cardsHTML;

    // Como usar
    const passosHTML = d.como_usar.map(function (p) {
      return '<div class="passo">' +
        '<div class="passo-num">' + p.passo + '</div>' +
        '<h4>' + esc(p.titulo) + '</h4>' +
        '<p>' + esc(p.descricao) + '</p>' +
        '</div>';
    }).join('');
    document.getElementById('comoUsar').innerHTML = passosHTML;
  }

  // ---------- Trilhas ----------
  function renderTrilhas() {
    const d = dados.trilhas;
    document.getElementById('trilhasTitulo').textContent = d.titulo;
    document.getElementById('trilhasDesc').textContent = d.descricao;

    // Montar lista de todas as trilhas
    var todasTrilhas = [];
    d.gestacao.forEach(function (t) { todasTrilhas.push({ tipo: 'Gestação', dados: t }); });
    d.pos_parto.forEach(function (t) { todasTrilhas.push({ tipo: 'Pós-parto', dados: t }); });

    // Tabs
    var tabsHTML = todasTrilhas.map(function (t, i) {
      return '<button class="trilha-tab' + (i === trilhaAtual ? ' active' : '') + '" data-index="' + i + '">' +
        esc(t.dados.titulo) + '</button>';
    }).join('');
    document.getElementById('trilhaTabs').innerHTML = tabsHTML;

    // Conteúdo da trilha ativa
    renderTrilhaConteudo(todasTrilhas[trilhaAtual]);

    // Eventos das tabs
    document.querySelectorAll('.trilha-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        trilhaAtual = parseInt(this.dataset.index);
        document.querySelectorAll('.trilha-tab').forEach(function (b) { b.classList.remove('active'); });
        this.classList.add('active');
        renderTrilhaConteudo(todasTrilhas[trilhaAtual]);
      });
    });
  }

  function renderTrilhaConteudo(trilha) {
    var html = '<div class="trilha-content">';
    html += '<h3>' + esc(trilha.dados.titulo) + '</h3>';
    html += '<p style="font-size:0.85rem;color:var(--primary);font-weight:600;margin-bottom:16px;">' + esc(trilha.tipo) + '</p>';

    // Orientações
    html += '<h4 style="font-size:0.95rem;font-weight:700;margin-bottom:8px;">Orientações</h4>';
    html += '<ul class="lista-orientacoes">';
    trilha.dados.orientacoes.forEach(function (o) {
      html += '<li>' + esc(o) + '</li>';
    });
    html += '</ul>';

    // Checklist
    html += '<h4 style="font-size:0.95rem;font-weight:700;margin:20px 0 8px;">Checklist</h4>';
    html += '<ul class="checklist">';
    trilha.dados.checklist.forEach(function (c) {
      html += '<li>' + esc(c) + '</li>';
    });
    html += '</ul>';

    html += '</div>';
    document.getElementById('trilhaConteudo').innerHTML = html;

    // Ativar checklist
    ativarChecklist(document.querySelectorAll('#trilhaConteudo .checklist li'));
  }

  // ---------- Pré-natal ----------
  function renderPrenatal() {
    var d = dados.prenatal;
    document.getElementById('prenatalTitulo').textContent = d.titulo;
    document.getElementById('prenatalDesc').textContent = d.descricao;

    // Exames
    var examesHTML = '';
    d.exames.forEach(function (e) {
      examesHTML += '<div class="exames-trimestre">';
      examesHTML += '<h3>' + esc(e.trimestre) + '</h3>';
      examesHTML += '<ul class="lista-orientacoes">';
      e.lista.forEach(function (item) {
        examesHTML += '<li>' + esc(item) + '</li>';
      });
      examesHTML += '</ul></div>';
    });
    document.getElementById('prenatalExames').innerHTML = examesHTML;

    // Vacinas
    var vacinasHTML = '';
    d.vacinas.forEach(function (v) {
      vacinasHTML += '<div class="vacina-card">';
      vacinasHTML += '<h4>' + esc(v.nome) + '</h4>';
      vacinasHTML += '<p class="quando">Quando: ' + esc(v.quando) + '</p>';
      vacinasHTML += '<p class="obs">' + esc(v.obs) + '</p>';
      vacinasHTML += '</div>';
    });
    document.getElementById('prenatalVacinas').innerHTML = vacinasHTML;

    // Comparação sinais comuns vs alerta
    var compHTML = '<div class="comparacao">';
    compHTML += '<div class="comparacao-col comuns">';
    compHTML += '<h4>✅ Sinais Comuns (normais)</h4><ul>';
    d.sinais_comuns_vs_alerta.comuns.forEach(function (s) {
      compHTML += '<li>' + esc(s) + '</li>';
    });
    compHTML += '</ul></div>';
    compHTML += '<div class="comparacao-col alerta">';
    compHTML += '<h4>🚨 Sinais de Alerta</h4><ul>';
    d.sinais_comuns_vs_alerta.alerta.forEach(function (s) {
      compHTML += '<li>' + esc(s) + '</li>';
    });
    compHTML += '</ul></div></div>';
    document.getElementById('prenatalComparacao').innerHTML = compHTML;

    // Dicas alimentação
    var dicasHTML = '<div class="dicas-box"><h4>Dicas de Alimentação, Hidratação e Descanso</h4>';
    dicasHTML += '<ul class="lista-orientacoes">';
    d.dicas_alimentacao.forEach(function (dica) {
      dicasHTML += '<li>' + esc(dica) + '</li>';
    });
    dicasHTML += '</ul></div>';
    document.getElementById('prenatalDicas').innerHTML = dicasHTML;

    // Perguntas para consulta
    var pergHTML = '';
    d.perguntas_consulta.forEach(function (p) {
      pergHTML += '<li>' + esc(p) + '</li>';
    });
    document.getElementById('prenatalPerguntas').innerHTML = pergHTML;
  }

  // ---------- Parto ----------
  function renderParto() {
    var d = dados.parto;
    document.getElementById('partoTitulo').textContent = d.titulo;
    document.getElementById('partoDesc').textContent = d.descricao;

    // Tipos de parto
    var tiposHTML = '';
    d.tipos.forEach(function (t) {
      tiposHTML += '<div class="tipo-parto">';
      tiposHTML += '<h3>' + esc(t.nome) + '</h3>';
      tiposHTML += '<p>' + esc(t.descricao) + '</p>';
      tiposHTML += '<ul>';
      t.vantagens.forEach(function (v) {
        tiposHTML += '<li>' + esc(v) + '</li>';
      });
      tiposHTML += '</ul></div>';
    });
    document.getElementById('partoTipos').innerHTML = tiposHTML;

    // Plano de parto
    var pp = d.plano_parto;
    var ppHTML = '<div class="plano-parto">';
    ppHTML += '<h3>' + esc(pp.titulo) + '</h3>';
    ppHTML += '<p>' + esc(pp.descricao) + '</p>';
    ppHTML += '<ul class="checklist">';
    pp.itens.forEach(function (item) {
      ppHTML += '<li>' + esc(item) + '</li>';
    });
    ppHTML += '</ul></div>';
    document.getElementById('planoParto').innerHTML = ppHTML;

    // Quando ir para maternidade
    var quandoHTML = '';
    d.quando_ir_maternidade.forEach(function (q) {
      quandoHTML += '<li>' + esc(q) + '</li>';
    });
    document.getElementById('partoQuandoIr').innerHTML = quandoHTML;

    // Direitos
    var dirHTML = '';
    d.direitos.forEach(function (dir) {
      dirHTML += '<li>' + esc(dir) + '</li>';
    });
    document.getElementById('partoDireitos').innerHTML = dirHTML;

    // Bolsa maternidade
    var bolsa = d.bolsa_maternidade;
    var bolsaHTML = '<h4 class="sub-titulo">' + esc(bolsa.titulo) + '</h4>';
    bolsaHTML += '<div class="bolsa-grid">';
    bolsaHTML += '<div class="bolsa-col"><h4>Para a Mãe</h4>';
    bolsaHTML += '<ul class="checklist">';
    bolsa.mae.forEach(function (item) {
      bolsaHTML += '<li>' + esc(item) + '</li>';
    });
    bolsaHTML += '</ul></div>';
    bolsaHTML += '<div class="bolsa-col"><h4>Para o Bebê</h4>';
    bolsaHTML += '<ul class="checklist">';
    bolsa.bebe.forEach(function (item) {
      bolsaHTML += '<li>' + esc(item) + '</li>';
    });
    bolsaHTML += '</ul></div></div>';
    document.getElementById('partoBolsa').innerHTML = bolsaHTML;

    // Ativar checklists do parto
    ativarChecklist(document.querySelectorAll('#parto .checklist li'));
  }

  // ---------- Puerpério ----------
  function renderPuerperio() {
    var d = dados.puerperio;
    document.getElementById('puerperioTitulo').textContent = d.titulo;
    document.getElementById('puerperioDesc').textContent = d.descricao;
    document.getElementById('puerperioOqueE').textContent = d.o_que_e;

    // Sangramento
    var sangHTML = '';
    d.sangramento_colicas.forEach(function (s) {
      sangHTML += '<li>' + esc(s) + '</li>';
    });
    document.getElementById('puerperioSangramento').innerHTML = sangHTML;

    // Pontos
    var pontosHTML = '';
    d.cuidados_pontos.forEach(function (p) {
      pontosHTML += '<li>' + esc(p) + '</li>';
    });
    document.getElementById('puerperioPontos').innerHTML = pontosHTML;

    // Saúde mental
    var sm = d.saude_mental;
    var smHTML = '<div class="dicas-box" style="margin-top:24px;">';
    smHTML += '<h4>' + esc(sm.titulo) + '</h4>';
    smHTML += '<ul class="lista-orientacoes">';
    sm.conteudo.forEach(function (c) {
      smHTML += '<li>' + esc(c) + '</li>';
    });
    smHTML += '</ul></div>';
    document.getElementById('puerperioSaudeMental').innerHTML = smHTML;

    // Quando procurar atendimento
    var atendHTML = '';
    d.quando_procurar_atendimento.forEach(function (a) {
      atendHTML += '<li>' + esc(a) + '</li>';
    });
    document.getElementById('puerperioAtendimento').innerHTML = atendHTML;
  }

  // ---------- Aleitamento ----------
  function renderAleitamento() {
    var d = dados.aleitamento;
    document.getElementById('aleitamentoTitulo').textContent = d.titulo;
    document.getElementById('aleitamentoDesc').textContent = d.descricao;

    // Pega correta
    var pegaHTML = renderSubsecaoBox(d.pega_correta);
    document.getElementById('aleitamentoPega').innerHTML = pegaHTML;

    // Dor e fissuras
    var dorHTML = renderSubsecaoBox(d.dor_fissuras);
    document.getElementById('aleitamentoDor').innerHTML = dorHTML;

    // Livre demanda
    var demandaHTML = renderSubsecaoBox(d.livre_demanda);
    document.getElementById('aleitamentoDemanda').innerHTML = demandaHTML;

    // Ordenha
    var ordenhaHTML = renderSubsecaoBox(d.ordenha_armazenamento);
    document.getElementById('aleitamentoOrdenha').innerHTML = ordenhaHTML;

    // Quando procurar ajuda
    var ajudaHTML = '';
    d.quando_procurar_ajuda.forEach(function (a) {
      ajudaHTML += '<li>' + esc(a) + '</li>';
    });
    document.getElementById('aleitamentoAjuda').innerHTML = ajudaHTML;
  }

  function renderSubsecaoBox(subsecao) {
    var html = '<div class="dicas-box" style="margin-top:20px;">';
    html += '<h4>' + esc(subsecao.titulo) + '</h4>';
    html += '<ul class="lista-orientacoes">';
    subsecao.orientacoes.forEach(function (o) {
      html += '<li>' + esc(o) + '</li>';
    });
    html += '</ul></div>';
    return html;
  }

  // ---------- Alertas ----------
  function renderAlertas() {
    var d = dados.alertas;
    document.getElementById('alertasTitulo').textContent = d.titulo;
    document.getElementById('alertasDesc').textContent = d.descricao;

    // Gestante
    var gestHTML = '<div class="alerta-box">';
    gestHTML += '<h3>' + esc(d.gestante.titulo) + '</h3>';
    d.gestante.sinais.forEach(function (s) {
      gestHTML += '<div class="alerta-item">';
      gestHTML += '<strong>🔴 ' + esc(s.sinal) + '</strong>';
      gestHTML += '<p>' + esc(s.descricao) + '</p>';
      gestHTML += '</div>';
    });
    gestHTML += '</div>';
    document.getElementById('alertasGestante').innerHTML = gestHTML;

    // Pós-parto
    var ppHTML = '<div class="alerta-box">';
    ppHTML += '<h3>' + esc(d.pos_parto.titulo) + '</h3>';
    d.pos_parto.sinais.forEach(function (s) {
      ppHTML += '<div class="alerta-item">';
      ppHTML += '<strong>🔴 ' + esc(s.sinal) + '</strong>';
      ppHTML += '<p>' + esc(s.descricao) + '</p>';
      ppHTML += '</div>';
    });
    ppHTML += '</div>';
    document.getElementById('alertasPosParto').innerHTML = ppHTML;
  }

  // ---------- FAQ ----------
  function renderFAQ() {
    var d = dados.faq;
    document.getElementById('faqTitulo').textContent = d.titulo;
    document.getElementById('faqDesc').textContent = d.descricao;

    var faqHTML = '';
    d.perguntas.forEach(function (f) {
      faqHTML += '<div class="faq-item">';
      faqHTML += '<div class="faq-question">' + esc(f.pergunta) + '</div>';
      faqHTML += '<div class="faq-answer"><p>' + esc(f.resposta) + '</p></div>';
      faqHTML += '</div>';
    });
    document.getElementById('faqLista').innerHTML = faqHTML;

    // Eventos acordeão
    document.querySelectorAll('.faq-question').forEach(function (q) {
      q.addEventListener('click', function () {
        var item = this.parentElement;
        var isOpen = item.classList.contains('open');
        // Fechar todos
        document.querySelectorAll('.faq-item').forEach(function (fi) { fi.classList.remove('open'); });
        // Abrir o clicado (se não estava aberto)
        if (!isOpen) item.classList.add('open');
      });
    });
  }

  // ---------- Ferramentas ----------
  function renderFerramentas() {
    var d = dados.ferramentas;
    document.getElementById('ferramentasTitulo').textContent = d.titulo;
    document.getElementById('ferramentasDesc').textContent = d.descricao;

    // Calculadora DPP
    document.getElementById('calcDPPTitulo').textContent = d.calculadora_dpp.titulo;
    document.getElementById('calcDPPDesc').textContent = d.calculadora_dpp.descricao;
    document.getElementById('calcDPPInstrucao').textContent = d.calculadora_dpp.instrucao;

    // Calculadora IG
    document.getElementById('calcIGTitulo').textContent = d.calculadora_ig.titulo;
    document.getElementById('calcIGDesc').textContent = d.calculadora_ig.descricao;
    document.getElementById('calcIGInstrucao').textContent = d.calculadora_ig.instrucao;

    // Checklist pré-natal
    document.getElementById('checkPrenatalTitulo').textContent = d.checklist_prenatal.titulo;
    var cpHTML = '';
    d.checklist_prenatal.itens.forEach(function (item) {
      cpHTML += '<li>' + esc(item) + '</li>';
    });
    document.getElementById('checkPrenatalLista').innerHTML = cpHTML;

    // Checklist bolsa
    document.getElementById('checkBolsaTitulo').textContent = d.checklist_bolsa.titulo;
    var cbHTML = '<div class="bolsa-col"><h4>Para a Mãe</h4><ul class="checklist">';
    d.checklist_bolsa.mae.forEach(function (item) {
      cbHTML += '<li>' + esc(item) + '</li>';
    });
    cbHTML += '</ul></div>';
    cbHTML += '<div class="bolsa-col"><h4>Para o Bebê</h4><ul class="checklist">';
    d.checklist_bolsa.bebe.forEach(function (item) {
      cbHTML += '<li>' + esc(item) + '</li>';
    });
    cbHTML += '</ul></div>';
    document.getElementById('checkBolsaGrid').innerHTML = cbHTML;

    // Ativar checklists das ferramentas
    ativarChecklist(document.querySelectorAll('#ferramentas .checklist li'));
  }

  // ---------- Fontes ----------
  function renderFontes() {
    var d = dados.fontes;
    document.getElementById('fontesTitulo').textContent = d.titulo;
    document.getElementById('fontesDesc').textContent = d.descricao;

    var fontesHTML = '';
    d.lista.forEach(function (f) {
      fontesHTML += '<div class="fonte-item">';
      fontesHTML += '<span class="fonte-icon">📚</span>';
      fontesHTML += '<div>';
      fontesHTML += '<a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.nome) + '</a>';
      fontesHTML += '<span>' + esc(f.url) + '</span>';
      fontesHTML += '</div></div>';
    });
    document.getElementById('fontesLista').innerHTML = fontesHTML;
  }

  // ========== EVENTOS ==========
  function configurarEventos() {
    // Menu mobile
    document.getElementById('menuToggle').addEventListener('click', abrirMenuMobile);
    document.getElementById('navMobileClose').addEventListener('click', fecharMenuMobile);
    document.getElementById('navOverlay').addEventListener('click', fecharMenuMobile);

    // Links do menu mobile fecham o menu
    document.querySelectorAll('#navMobile a').forEach(function (a) {
      a.addEventListener('click', fecharMenuMobile);
    });

    // Tema
    document.getElementById('temaSelect').addEventListener('change', function () {
      var tema = this.value;
      document.body.className = '';
      if (tema === 'menino') document.body.classList.add('tema-menino');
      if (tema === 'menina') document.body.classList.add('tema-menina');
      // Salvar preferência
      try { localStorage.setItem('ga_tema', tema); } catch (e) { }
    });

    // Carregar tema salvo
    try {
      var temaSalvo = localStorage.getItem('ga_tema');
      if (temaSalvo) {
        document.getElementById('temaSelect').value = temaSalvo;
        document.body.className = '';
        if (temaSalvo === 'menino') document.body.classList.add('tema-menino');
        if (temaSalvo === 'menina') document.body.classList.add('tema-menina');
      }
    } catch (e) { }

    // Busca
    document.getElementById('searchInput').addEventListener('input', debounce(realizarBusca, 300));

    // Copiar link
    document.getElementById('btnCopiarLink').addEventListener('click', function () {
      copiarTexto(window.location.href);
      mostrarToast('Link copiado!');
    });

    // Imprimir
    document.getElementById('btnImprimir').addEventListener('click', function () {
      window.print();
    });

    // Calculadora DPP
    document.getElementById('btnCalcDPP').addEventListener('click', calcularDPP);

    // Calculadora IG
    document.getElementById('btnCalcIG').addEventListener('click', calcularIG);

    // Scroll to top
    var scrollBtn = document.getElementById('scrollTop');
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        scrollBtn.classList.add('visible');
      } else {
        scrollBtn.classList.remove('visible');
      }
      atualizarNavAtivo();
    });
    scrollBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Nav ativo inicial
    atualizarNavAtivo();
  }

  // ========== MENU MOBILE ==========
  function abrirMenuMobile() {
    document.getElementById('navMobile').classList.add('open');
    document.getElementById('navOverlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function fecharMenuMobile() {
    document.getElementById('navMobile').classList.remove('open');
    document.getElementById('navOverlay').classList.remove('open');
    document.body.style.overflow = '';
  }

  // ========== NAV ATIVO ==========
  function atualizarNavAtivo() {
    var sections = document.querySelectorAll('.section');
    var scrollPos = window.scrollY + 120;
    var ativo = 'inicio';

    sections.forEach(function (sec) {
      if (sec.offsetTop <= scrollPos) {
        ativo = sec.id;
      }
    });

    // Desktop
    document.querySelectorAll('#navDesktop a').forEach(function (a) {
      a.classList.toggle('active', a.dataset.section === ativo);
    });

    // Mobile
    document.querySelectorAll('#navMobile a').forEach(function (a) {
      a.classList.toggle('active', a.dataset.section === ativo);
    });
  }

  // ========== BUSCA ==========
  function realizarBusca() {
    var termo = document.getElementById('searchInput').value.trim().toLowerCase();
    var sections = document.querySelectorAll('.section');

    if (!termo) {
      sections.forEach(function (sec) { sec.classList.remove('hidden-search'); });
      return;
    }

    sections.forEach(function (sec) {
      var texto = sec.textContent.toLowerCase();
      if (texto.includes(termo)) {
        sec.classList.remove('hidden-search');
      } else {
        sec.classList.add('hidden-search');
      }
    });
  }

  // ========== CALCULADORAS ==========
  function calcularDPP() {
    var input = document.getElementById('inputDUM_DPP').value;
    var resultado = document.getElementById('resultadoDPP');

    if (!input) {
      resultado.textContent = 'Por favor, informe a data da última menstruação.';
      resultado.classList.add('visible');
      return;
    }

    var dum = new Date(input + 'T00:00:00');
    var dpp = new Date(dum.getTime());
    dpp.setDate(dpp.getDate() + 280); // 40 semanas

    resultado.innerHTML = '📅 <strong>Data Provável do Parto (DPP):</strong> ' +
      formatarData(dpp) +
      '<br><span style="font-size:0.85rem;font-weight:400;color:var(--text-light);">Lembre-se: o bebê pode nascer entre 37 e 42 semanas. Esta é apenas uma estimativa.</span>';
    resultado.classList.add('visible');
  }

  function calcularIG() {
    var input = document.getElementById('inputDUM_IG').value;
    var resultado = document.getElementById('resultadoIG');

    if (!input) {
      resultado.textContent = 'Por favor, informe a data da última menstruação.';
      resultado.classList.add('visible');
      return;
    }

    var dum = new Date(input + 'T00:00:00');
    var hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    var diffMs = hoje.getTime() - dum.getTime();
    if (diffMs < 0) {
      resultado.textContent = 'A data informada é no futuro. Verifique e tente novamente.';
      resultado.classList.add('visible');
      return;
    }

    var diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    var semanas = Math.floor(diffDias / 7);
    var dias = diffDias % 7;

    var trimestre = '';
    if (semanas <= 13) trimestre = '1º trimestre';
    else if (semanas <= 27) trimestre = '2º trimestre';
    else trimestre = '3º trimestre';

    resultado.innerHTML = '🤰 <strong>Idade Gestacional:</strong> ' +
      semanas + ' semanas e ' + dias + ' dias' +
      '<br><span style="font-size:0.85rem;font-weight:400;color:var(--text-light);">Você está no <strong>' + trimestre + '</strong>.</span>';
    resultado.classList.add('visible');
  }

  // ========== CHECKLIST ==========
  function ativarChecklist(itens) {
    itens.forEach(function (li) {
      li.addEventListener('click', function () {
        this.classList.toggle('checked');
      });
    });
  }

  // ========== UTILITÁRIOS ==========
  function esc(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function formatarData(date) {
    var dia = String(date.getDate()).padStart(2, '0');
    var mes = String(date.getMonth() + 1).padStart(2, '0');
    var ano = date.getFullYear();
    return dia + '/' + mes + '/' + ano;
  }

  function copiarTexto(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto);
    } else {
      var ta = document.createElement('textarea');
      ta.value = texto;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { }
      document.body.removeChild(ta);
    }
  }

  function mostrarToast(msg) {
    var toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () {
      toast.classList.remove('show');
    }, 2500);
  }

  function debounce(fn, delay) {
    var timer;
    return function () {
      clearTimeout(timer);
      timer = setTimeout(fn, delay);
    };
  }

})();
