// ─── State ───────────────────────────────────────────────────────────────────
let metas = JSON.parse(localStorage.getItem('metas_v3') || '[]');
let perfil = JSON.parse(localStorage.getItem('perfil_v3') || '{"nome":"Você","bio":"","foto":"","xp":0,"streak":0,"ultimoAcesso":""}');
let editandoId = null;
let filtroAtual = 'todas';
let calData = new Date();
let calView = 'mensal';

// ─── Constants ───────────────────────────────────────────────────────────────
const cats = {
  tech:     { label: 'Tecnologia', cls: 'cat-tech' },
  saude:    { label: 'Saúde',      cls: 'cat-saude' },
  financas: { label: 'Finanças',   cls: 'cat-financas' },
  educacao: { label: 'Educação',   cls: 'cat-educacao' },
  habitos:  { label: 'Hábitos',    cls: 'cat-habitos' },
  pessoal:  { label: 'Pessoal',    cls: 'cat-pessoal' },
};

const catIcons = {
  tech:     `<svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  saude:    `<svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>`,
  financas: `<svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>`,
  educacao: `<svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>`,
  habitos:  `<svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
  pessoal:  `<svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`,
};

const conquistas = [
  { id: 'primeira',   emoji: '🌱', nome: 'Primeiro Passo',  desc: 'Criou sua primeira meta',           cond: () => metas.length >= 1 },
  { id: 'cinco',      emoji: '🎯', nome: 'Focado',          desc: 'Criou 5 metas',                     cond: () => metas.length >= 5 },
  { id: 'conclusao1', emoji: '✅', nome: 'Realizador',      desc: 'Concluiu 1 meta',                   cond: () => metas.filter(m => m.status === 'concluida').length >= 1 },
  { id: 'conclusao5', emoji: '🏅', nome: 'Campeão',         desc: 'Concluiu 5 metas',                  cond: () => metas.filter(m => m.status === 'concluida').length >= 5 },
  { id: 'streak7',    emoji: '🔥', nome: 'Em Chamas',       desc: '7 dias de streak',                  cond: () => (perfil.streak || 0) >= 7 },
  { id: 'streak30',   emoji: '⚡', nome: 'Imparável',       desc: '30 dias de streak',                 cond: () => (perfil.streak || 0) >= 30 },
  { id: 'diverso',    emoji: '🌈', nome: 'Diversificado',   desc: 'Metas em 3 categorias diferentes',  cond: () => new Set(metas.map(m => m.cat)).size >= 3 },
  { id: 'xp100',      emoji: '⭐', nome: 'XP 100',          desc: 'Alcançou 100 XP',                   cond: () => (perfil.xp || 0) >= 100 },
  { id: 'alta3',      emoji: '🚀', nome: 'Ambicioso',       desc: '3 metas de alta prioridade',        cond: () => metas.filter(m => m.prio === 'alta').length >= 3 },
  { id: 'tech',       emoji: '💻', nome: 'Dev',             desc: 'Meta de tecnologia concluída',      cond: () => metas.some(m => m.cat === 'tech' && m.status === 'concluida') },
  { id: 'financas',   emoji: '💰', nome: 'Investidor',      desc: 'Meta financeira concluída',         cond: () => metas.some(m => m.cat === 'financas' && m.status === 'concluida') },
  { id: 'saude',      emoji: '💪', nome: 'Saudável',        desc: 'Meta de saúde concluída',           cond: () => metas.some(m => m.cat === 'saude' && m.status === 'concluida') },
];

// ─── Persistence ─────────────────────────────────────────────────────────────
function salvarLocal() {
  localStorage.setItem('metas_v3', JSON.stringify(metas));
  localStorage.setItem('perfil_v3', JSON.stringify(perfil));
}

// ─── Sidebar mobile ──────────────────────────────────────────────────────────
function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebar-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

// ─── Navigation ──────────────────────────────────────────────────────────────
const screenTitles = {
  dashboard:  'Dashboard',
  metas:      'Minhas Metas',
  calendario: 'Calendário',
  conquistas: 'Conquistas',
  perfil:     'Perfil',
};

function goTo(screen) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + screen).classList.add('active');

  // Sidebar nav
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.remove('active');
    const txt = n.textContent.toLowerCase();
    const matches = {
      dashboard:   txt.includes('dashboard'),
      metas:       txt.includes('metas'),
      calendario:  txt.includes('calend'),
      conquistas:  txt.includes('conquis'),
      perfil:      txt.includes('perfil'),
    };
    if (matches[screen]) n.classList.add('active');
  });

  // Bottom nav (mobile)
  document.querySelectorAll('.bnav-item').forEach(b => b.classList.remove('active'));
  const bnav = document.getElementById('bnav-' + screen);
  if (bnav) bnav.classList.add('active');

  // Mobile top bar title
  const titleEl = document.getElementById('mobile-title');
  if (titleEl) titleEl.textContent = screenTitles[screen] || '';

  // Scroll to top
  const main = document.querySelector('main');
  if (main) main.scrollTop = 0;

  const renders = { dashboard: renderDashboard, metas: renderMetas, calendario: renderCalendario, conquistas: renderConquistas, perfil: renderPerfil };
  if (renders[screen]) renders[screen]();
}

// ─── Theme ────────────────────────────────────────────────────────────────────
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.classList.contains('dark');
  html.classList.toggle('dark');
  const svg = document.getElementById('theme-svg');
  const label = document.getElementById('theme-label');
  if (isDark) {
    svg.innerHTML = '<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>';
    label.textContent = 'Modo escuro';
  } else {
    svg.innerHTML = '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
    label.textContent = 'Modo claro';
  }
  localStorage.setItem('tema', isDark ? 'light' : 'dark');
}

// ─── Modal ────────────────────────────────────────────────────────────────────
function abrirModal(id = null) {
  editandoId = id;
  const meta = id ? metas.find(m => m.id === id) : null;
  document.getElementById('modal-title').textContent = id ? 'Editar Meta' : 'Nova Meta';
  document.getElementById('meta-titulo').value = meta?.titulo || '';
  document.getElementById('meta-desc').value = meta?.desc || '';
  document.getElementById('meta-cat').value = meta?.cat || 'tech';
  document.getElementById('meta-prio').value = meta?.prio || 'media';
  document.getElementById('meta-prazo').value = meta?.prazo || '';
  document.getElementById('meta-tipo').value = meta?.tipo || 'progresso';
  document.getElementById('meta-prog').value = meta?.prog || 0;
  document.getElementById('meta-check-itens').value = meta?.checklist ? meta.checklist.map(c => c.texto).join('\n') : '';
  toggleTipoMeta();
  document.getElementById('modal-overlay').classList.add('open');
  setTimeout(() => document.getElementById('meta-titulo').focus(), 100);
}

function fecharModal() { document.getElementById('modal-overlay').classList.remove('open'); }
function fecharModalOverlay(e) { if (e.target === document.getElementById('modal-overlay')) fecharModal(); }
function toggleTipoMeta() {
  const tipo = document.getElementById('meta-tipo').value;
  document.getElementById('grupo-progresso').style.display = tipo === 'progresso' ? '' : 'none';
  document.getElementById('grupo-checklist').style.display = tipo === 'checklist' ? '' : 'none';
}

// ─── Meta CRUD ────────────────────────────────────────────────────────────────
function salvarMeta() {
  const titulo = document.getElementById('meta-titulo').value.trim();
  if (!titulo) { toast('warn', 'Informe o título da meta!'); return; }

  const tipo = document.getElementById('meta-tipo').value;
  let checklist = [];
  if (tipo === 'checklist') {
    const linhas = document.getElementById('meta-check-itens').value.split('\n').filter(l => l.trim());
    if (editandoId) {
      const old = metas.find(m => m.id === editandoId);
      checklist = linhas.map(txt => old?.checklist?.find(c => c.texto === txt) || { texto: txt.trim(), feito: false });
    } else {
      checklist = linhas.map(txt => ({ texto: txt.trim(), feito: false }));
    }
  }

  const prog = tipo === 'progresso'
    ? Math.min(100, Math.max(0, parseInt(document.getElementById('meta-prog').value) || 0))
    : checklist.length ? Math.round(checklist.filter(c => c.feito).length / checklist.length * 100) : 0;

  const status = prog >= 100 ? 'concluida' : 'em-andamento';

  if (editandoId) {
    const idx = metas.findIndex(m => m.id === editandoId);
    const antiga = metas[idx];
    if (status === 'concluida' && antiga.status !== 'concluida') {
      perfil.xp = (perfil.xp || 0) + 50;
      toast('success', 'Meta concluída! +50 XP');
    }
    metas[idx] = { ...antiga, titulo, desc: document.getElementById('meta-desc').value, cat: document.getElementById('meta-cat').value, prio: document.getElementById('meta-prio').value, prazo: document.getElementById('meta-prazo').value, tipo, prog, checklist, status };
  } else {
    const nova = { id: Date.now().toString(), titulo, desc: document.getElementById('meta-desc').value, cat: document.getElementById('meta-cat').value, prio: document.getElementById('meta-prio').value, prazo: document.getElementById('meta-prazo').value, tipo, prog, checklist, status, criada: new Date().toISOString() };
    metas.push(nova);
    perfil.xp = (perfil.xp || 0) + 10;
    toast('success', 'Meta criada! +10 XP');
  }

  salvarLocal();
  fecharModal();
  renderDashboard();
  if (document.getElementById('screen-metas').classList.contains('active')) renderMetas();
  verificarConquistas();
  atualizarSidebar();
}

function excluirMeta(id) {
  if (!confirm('Excluir esta meta?')) return;
  metas = metas.filter(m => m.id !== id);
  salvarLocal();
  renderMetas();
  renderDashboard();
  toast('info', 'Meta excluída');
}

function toggleCheck(metaId, idx) {
  const meta = metas.find(m => m.id === metaId);
  if (!meta) return;
  meta.checklist[idx].feito = !meta.checklist[idx].feito;
  meta.prog = Math.round(meta.checklist.filter(c => c.feito).length / meta.checklist.length * 100);
  if (meta.prog >= 100 && meta.status !== 'concluida') {
    meta.status = 'concluida';
    perfil.xp = (perfil.xp || 0) + 50;
    toast('success', 'Meta concluída! +50 XP');
  } else {
    meta.status = meta.prog >= 100 ? 'concluida' : 'em-andamento';
  }
  salvarLocal();
  renderMetas();
  renderDashboard();
  verificarConquistas();
}

function atualizarProgresso(metaId, valor) {
  const meta = metas.find(m => m.id === metaId);
  if (!meta) return;
  meta.prog = parseInt(valor);
  if (meta.prog >= 100 && meta.status !== 'concluida') {
    meta.status = 'concluida';
    perfil.xp = (perfil.xp || 0) + 50;
    toast('success', 'Meta concluída! +50 XP');
    salvarLocal();
    renderMetas();
    verificarConquistas();
  } else {
    meta.status = meta.prog >= 100 ? 'concluida' : 'em-andamento';
    salvarLocal();
  }
}

// ─── Filters ─────────────────────────────────────────────────────────────────
function setFiltro(f, btn) {
  filtroAtual = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderMetas();
}

function metasFiltradas() {
  return metas.filter(m => {
    if (filtroAtual === 'todas') return true;
    if (filtroAtual === 'em-andamento') return m.status === 'em-andamento';
    if (filtroAtual === 'concluida') return m.status === 'concluida';
    if (filtroAtual === 'alta') return m.prio === 'alta';
    return m.cat === filtroAtual;
  });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function corProg(p) {
  if (p >= 80) return '#22C55E';
  if (p >= 50) return '#5B47E0';
  if (p >= 25) return '#F59E0B';
  return '#EF4444';
}

function diasRestantes(prazo) {
  if (!prazo) return null;
  return Math.ceil((new Date(prazo) - new Date()) / 86400000);
}

function prioColor(prio) {
  return { alta: '#EF4444', media: '#F59E0B', baixa: '#3B82F6' }[prio] || '#A1A1AA';
}

// ─── Render: Metas ────────────────────────────────────────────────────────────
function renderMetas() {
  const lista = metasFiltradas();
  const container = document.getElementById('metas-container');
  document.getElementById('empty-metas').style.display = lista.length ? 'none' : '';
  container.querySelectorAll('.meta-card').forEach(c => c.remove());

  lista.forEach(meta => {
    const dias = diasRestantes(meta.prazo);
    let prazoHtml = '—';
    if (meta.prazo) {
      if (dias < 0) prazoHtml = `<span class="text-red-500 font-semibold">Atrasada ${Math.abs(dias)}d</span>`;
      else if (dias === 0) prazoHtml = `<span class="text-amber-500 font-semibold">Hoje!</span>`;
      else prazoHtml = `<span class="text-zinc-500">${dias}d restantes</span>`;
    }

    const catInfo = cats[meta.cat] || cats.pessoal;
    const icon = catIcons[meta.cat] || catIcons.pessoal;

    let progHtml = '';
    if (meta.tipo === 'checklist' && meta.checklist?.length) {
      progHtml = `<div class="mt-3 space-y-0.5">${meta.checklist.map((c, i) =>
        `<label class="check-item ${c.feito ? 'done' : ''}">
          <input type="checkbox" ${c.feito ? 'checked' : ''} onchange="toggleCheck('${meta.id}',${i})" class="mt-0.5 accent-violet-600"/>
          <span>${c.texto}</span>
        </label>`
      ).join('')}</div>`;
    } else {
      progHtml = `<div class="mt-3">
        <div class="flex justify-between text-xs text-zinc-500 mb-1.5">
          <span>Progresso</span><span class="font-semibold" id="prog-val-${meta.id}">${meta.prog}%</span>
        </div>
        <div class="prog-track">
          <div class="prog-fill" id="prog-bar-${meta.id}" style="width:${meta.prog}%;background:${corProg(meta.prog)};"></div>
        </div>
        <input type="range" min="0" max="100" value="${meta.prog}" class="w-full mt-2"
          oninput="atualizarProgresso('${meta.id}',this.value);document.getElementById('prog-val-${meta.id}').textContent=this.value+'%';document.getElementById('prog-bar-${meta.id}').style.width=this.value+'%';document.getElementById('prog-bar-${meta.id}').style.background='${corProg(meta.prog)}';"/>
      </div>`;
    }

    const div = document.createElement('div');
    div.className = 'meta-card';
    div.innerHTML = `
      <div class="flex items-start justify-between gap-2 mb-3">
        <span class="cat-tag ${catInfo.cls}">${icon} ${catInfo.label}</span>
        <div class="flex gap-1 flex-shrink-0">
          <button onclick="abrirModal('${meta.id}')" class="w-7 h-7 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-400 transition-colors" title="Editar">
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button onclick="excluirMeta('${meta.id}')" class="w-7 h-7 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center text-zinc-400 hover:text-red-400 transition-colors" title="Excluir">
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
          </button>
        </div>
      </div>
      <p class="font-semibold text-sm mb-1">${meta.titulo}</p>
      ${meta.desc ? `<p class="text-xs text-zinc-400 mb-1">${meta.desc}</p>` : ''}
      ${progHtml}
      <div class="flex items-center justify-between mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <div class="flex items-center gap-1.5">
          <span class="prio-dot prio-${meta.prio}"></span>
          <span class="text-xs text-zinc-500 capitalize">${{ alta: 'Alta', media: 'Média', baixa: 'Baixa' }[meta.prio]}</span>
        </div>
        <span class="text-xs">${prazoHtml}</span>
        ${meta.status === 'concluida' ? `<span class="text-xs font-semibold text-green-600 flex items-center gap-1"><svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Concluída</span>` : ''}
      </div>`;
    container.appendChild(div);
  });
}

// ─── Render: Dashboard ────────────────────────────────────────────────────────
function renderDashboard() {
  document.getElementById('kpi-total').textContent = metas.length;
  document.getElementById('kpi-concluidas').textContent = metas.filter(m => m.status === 'concluida').length;
  document.getElementById('kpi-streak').textContent = perfil.streak || 0;
  document.getElementById('kpi-xp').textContent = perfil.xp || 0;
  document.getElementById('header-nome').textContent = perfil.nome || 'Você';
  const mob = document.getElementById('header-nome-mob');
  if (mob) mob.textContent = perfil.nome || 'Você';

  // Alta prioridade
  const altas = metas.filter(m => m.prio === 'alta' && m.status !== 'concluida').slice(0, 3);
  const dashAlta = document.getElementById('dash-alta');
  if (altas.length) {
    dashAlta.innerHTML = altas.map(m => `
      <div class="flex items-center gap-3 py-2.5 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium truncate">${m.titulo}</p>
          <p class="text-xs text-zinc-400">${m.prog}% concluído</p>
        </div>
        <svg width="36" height="36" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="14" fill="none" stroke="#F0F0F2" stroke-width="4"/>
          <circle cx="18" cy="18" r="14" fill="none" stroke="${corProg(m.prog)}" stroke-width="4"
            stroke-dasharray="${Math.round(m.prog / 100 * 87.96)} 87.96"
            stroke-linecap="round" transform="rotate(-90 18 18)"/>
          <text x="18" y="22" text-anchor="middle" font-size="8" fill="currentColor" font-weight="600">${m.prog}%</text>
        </svg>
      </div>`).join('');
  } else {
    dashAlta.innerHTML = '<p class="text-xs text-zinc-400">Nenhuma meta de alta prioridade</p>';
  }

  // Vencendo em breve
  const proximas = metas
    .filter(m => m.prazo && m.status !== 'concluida')
    .map(m => ({ ...m, dias: diasRestantes(m.prazo) }))
    .filter(m => m.dias !== null && m.dias >= 0 && m.dias <= 7)
    .sort((a, b) => a.dias - b.dias).slice(0, 3);
  const dashPrazo = document.getElementById('dash-prazo');
  if (proximas.length) {
    dashPrazo.innerHTML = proximas.map(m => `
      <div class="flex items-center justify-between py-2.5 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
        <p class="text-sm font-medium truncate flex-1 mr-2">${m.titulo}</p>
        <span class="text-xs font-bold px-2 py-1 rounded-lg ${m.dias === 0 ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'}">
          ${m.dias === 0 ? 'Hoje' : m.dias + 'd'}
        </span>
      </div>`).join('');
  } else {
    dashPrazo.innerHTML = '<p class="text-xs text-zinc-400">Nenhuma meta com prazo próximo</p>';
  }

  // Categorias
  const catKeys = [...new Set(metas.map(m => m.cat))];
  const dashCat = document.getElementById('dash-categorias');
  if (catKeys.length) {
    dashCat.innerHTML = catKeys.map(cat => {
      const catMetas = metas.filter(m => m.cat === cat);
      const avg = Math.round(catMetas.reduce((s, m) => s + m.prog, 0) / catMetas.length);
      const catInfo = cats[cat] || cats.pessoal;
      return `<div class="mb-3 last:mb-0">
        <div class="flex justify-between text-sm mb-1.5">
          <span class="font-medium">${catInfo.label} <span class="text-zinc-400 font-normal text-xs">(${catMetas.length})</span></span>
          <span class="font-semibold text-xs">${avg}%</span>
        </div>
        <div class="prog-track">
          <div class="prog-fill" style="width:${avg}%;background:${corProg(avg)};"></div>
        </div>
      </div>`;
    }).join('');
  } else {
    dashCat.innerHTML = '<p class="text-xs text-zinc-400">Adicione metas para ver o progresso por categoria.</p>';
  }
}

// ─── Render: Conquistas ───────────────────────────────────────────────────────
function renderConquistas() {
  const container = document.getElementById('badges-container');
  container.innerHTML = conquistas.map(b => {
    const unlocked = b.cond();
    return `<div class="badge-item ${unlocked ? 'unlocked' : ''}">
      <div class="text-3xl mb-2">${b.emoji}</div>
      <p class="text-sm font-semibold mb-1">${b.nome}</p>
      <p class="text-xs text-zinc-400">${b.desc}</p>
      ${unlocked ? '<p class="text-xs font-bold text-violet-500 mt-2">Desbloqueada!</p>' : ''}
    </div>`;
  }).join('');
}

function verificarConquistas() {
  conquistas.forEach(b => {
    const key = 'badge_' + b.id;
    if (!localStorage.getItem(key) && b.cond()) {
      localStorage.setItem(key, '1');
      setTimeout(() => toast('trophy', `Conquista desbloqueada: ${b.nome}!`), 300);
    }
  });
}

// ─── Render: Perfil ───────────────────────────────────────────────────────────
function renderPerfil() {
  document.getElementById('perfil-nome-exib').textContent = perfil.nome || 'Usuário';
  document.getElementById('perfil-bio-exib').textContent = perfil.bio || '—';
  document.getElementById('perf-nome').value = perfil.nome || '';
  document.getElementById('perf-bio').value = perfil.bio || '';

  // Avatar
  atualizarAvatarUI();

  const xp = perfil.xp || 0;
  const nivel = Math.floor(xp / 100) + 1;
  const xpAtual = xp % 100;
  document.getElementById('perfil-nivel').textContent = nivel;
  document.getElementById('perfil-xp-atual').textContent = xpAtual;
  document.getElementById('perfil-xp-bar').style.width = xpAtual + '%';
  document.getElementById('perfil-total').textContent = metas.length;
  document.getElementById('perfil-conc').textContent = metas.filter(m => m.status === 'concluida').length;
  document.getElementById('perfil-streak2').textContent = perfil.streak || 0;

  // Streak dots
  const bar = document.getElementById('streak-bar');
  bar.innerHTML = '';
  for (let i = 29; i >= 0; i--) {
    const dot = document.createElement('div');
    dot.className = `sdot ${i === 0 ? 'active' : ''}`;
    bar.appendChild(dot);
  }
}

function salvarPerfil() {
  perfil.nome = document.getElementById('perf-nome').value || 'Você';
  perfil.bio = document.getElementById('perf-bio').value;
  salvarLocal();
  renderPerfil();
  document.getElementById('header-nome').textContent = perfil.nome;
  atualizarSidebar();
  toast('success', 'Perfil salvo!');
}

// ─── Foto de perfil ───────────────────────────────────────────────────────────
function handleFotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    perfil.foto = e.target.result;
    salvarLocal();
    atualizarAvatarUI();
    atualizarSidebar();
    toast('success', 'Foto atualizada!');
  };
  reader.readAsDataURL(file);
}

function atualizarAvatarUI() {
  const hasFoto = perfil.foto && perfil.foto.length > 0;

  // Perfil page
  const svg = document.getElementById('perfil-avatar-svg');
  const img = document.getElementById('perfil-avatar-img');
  if (hasFoto) {
    img.src = perfil.foto;
    img.style.display = 'block';
    svg.style.display = 'none';
  } else {
    img.style.display = 'none';
    svg.style.display = 'block';
  }

  // Sidebar
  const sidebarSvg = document.getElementById('sidebar-avatar-svg');
  const sidebarImg = document.getElementById('sidebar-avatar-img');
  if (hasFoto) {
    sidebarImg.src = perfil.foto;
    sidebarImg.style.display = 'block';
    sidebarSvg.style.display = 'none';
  } else {
    sidebarImg.style.display = 'none';
    sidebarSvg.style.display = 'block';
  }
}

function atualizarSidebar() {
  document.getElementById('sidebar-nome').textContent = perfil.nome || 'Você';
  const nivel = Math.floor((perfil.xp || 0) / 100) + 1;
  document.getElementById('sidebar-nivel').textContent = `Nível ${nivel}`;
  atualizarAvatarUI();
}

// ─── Render: Calendário ───────────────────────────────────────────────────────
function renderCalendario() {
  const diasSem = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const meses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

  document.getElementById('cal-header').innerHTML = diasSem.map(d =>
    `<div class="text-xs font-semibold text-zinc-400 text-center py-1">${d}</div>`
  ).join('');

  const grid = document.getElementById('cal-grid');
  const titulo = document.getElementById('cal-titulo');
  const hoje = new Date(); hoje.setHours(0,0,0,0);

  if (calView === 'mensal') {
    titulo.textContent = `${meses[calData.getMonth()]} ${calData.getFullYear()}`;
    const primeiro = new Date(calData.getFullYear(), calData.getMonth(), 1);
    const ultimo = new Date(calData.getFullYear(), calData.getMonth() + 1, 0);
    let html = '<div class="cal-grid">';
    for (let i = 0; i < primeiro.getDay(); i++) html += '<div></div>';
    for (let d = 1; d <= ultimo.getDate(); d++) {
      const thisDate = new Date(calData.getFullYear(), calData.getMonth(), d);
      const dateStr = thisDate.toISOString().split('T')[0];
      const hasMeta = metas.some(m => m.prazo === dateStr);
      const isHoje = thisDate.getTime() === hoje.getTime();
      const expired = metas.some(m => m.prazo === dateStr && m.status !== 'concluida') && thisDate < hoje;
      html += `<div class="cal-day ${hasMeta ? 'has-meta' : ''} ${isHoje ? 'today' : ''} ${expired ? 'expired' : ''}">${d}</div>`;
    }
    html += '</div>';
    grid.innerHTML = html;
  } else {
    const inicio = new Date(hoje);
    inicio.setDate(hoje.getDate() - hoje.getDay());
    titulo.textContent = `Semana de ${inicio.toLocaleDateString('pt-BR')}`;
    let html = '<div class="cal-grid">';
    for (let i = 0; i < 7; i++) {
      const d = new Date(inicio); d.setDate(inicio.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      const hasMeta = metas.some(m => m.prazo === dateStr);
      const isHoje = d.getTime() === hoje.getTime();
      html += `<div class="cal-day ${hasMeta ? 'has-meta' : ''} ${isHoje ? 'today' : ''}">${d.getDate()}</div>`;
    }
    html += '</div>';
    grid.innerHTML = html;
  }

  // Lista do mês
  const lista = document.getElementById('cal-lista');
  const metasMes = metas.filter(m => {
    if (!m.prazo) return false;
    const d = new Date(m.prazo);
    return d.getFullYear() === calData.getFullYear() && d.getMonth() === calData.getMonth();
  }).sort((a, b) => new Date(a.prazo) - new Date(b.prazo));

  if (metasMes.length) {
    lista.innerHTML = metasMes.map(m => {
      const dias = diasRestantes(m.prazo);
      const catInfo = cats[m.cat] || cats.pessoal;
      return `<div class="flex items-center gap-3 py-2.5 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
        <span class="cat-tag ${catInfo.cls}">${catInfo.label}</span>
        <span class="flex-1 text-sm font-medium truncate">${m.titulo}</span>
        <span class="text-xs text-zinc-400">${new Date(m.prazo).toLocaleDateString('pt-BR')}</span>
        <span class="text-xs font-semibold ${dias < 0 ? 'text-red-500' : dias <= 3 ? 'text-amber-500' : 'text-zinc-400'}">
          ${dias < 0 ? 'Atrasada' : dias === 0 ? 'Hoje' : dias + 'd'}
        </span>
        ${m.status === 'concluida' ? `<svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#22C55E" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
      </div>`;
    }).join('');
  } else {
    lista.innerHTML = '<p class="text-xs text-zinc-400">Nenhuma meta com prazo neste mês.</p>';
  }
}

function mesAnterior() { calData.setMonth(calData.getMonth() - 1); renderCalendario(); }
function proximoMes() { calData.setMonth(calData.getMonth() + 1); renderCalendario(); }
function setViewCal(view, btn) {
  calView = view;
  document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderCalendario();
}

// ─── Toast ────────────────────────────────────────────────────────────────────
let toastTimer;
function toast(type, msg) {
  const t = document.getElementById('toast');
  const svg = document.getElementById('toast-svg');
  const icons = {
    success: `<polyline points="20 6 9 17 4 12"/>`,
    warn:    `<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>`,
    info:    `<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>`,
    trophy:  `<path d="M8 21h8M12 17v4M7 4H5a2 2 0 00-2 2v3c0 3.3 2.7 6 6 6h6c3.3 0 6-2.7 6-6V6a2 2 0 00-2-2h-2M7 4h10v7a5 5 0 01-10 0V4z"/>`,
  };
  const colors = { success: '#22C55E', warn: '#F59E0B', info: '#3B82F6', trophy: '#F59E0B' };
  svg.innerHTML = `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="${colors[type] || '#22C55E'}" stroke-width="2.5">${icons[type] || icons.success}</svg>`;
  document.getElementById('toast-msg').textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

// ─── Streak ───────────────────────────────────────────────────────────────────
function atualizarStreak() {
  const hoje = new Date().toDateString();
  if (perfil.ultimoAcesso !== hoje) {
    const ontem = new Date(); ontem.setDate(ontem.getDate() - 1);
    if (perfil.ultimoAcesso === ontem.toDateString()) {
      perfil.streak = (perfil.streak || 0) + 1;
    } else {
      perfil.streak = 1;
    }
    perfil.ultimoAcesso = hoje;
    salvarLocal();
  }
}

// ─── Notificações ─────────────────────────────────────────────────────────────
function pedirNotificacao() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().then(p => {
      if (p === 'granted') toast('success', 'Notificações ativadas!');
    });
  }
}

function verificarPrazos() {
  if (Notification.permission !== 'granted') return;
  metas.filter(m => m.prazo && m.status !== 'concluida').forEach(m => {
    const dias = diasRestantes(m.prazo);
    if (dias === 1) new Notification('Meta vencendo amanhã!', { body: m.titulo });
    if (dias === 0) new Notification('Meta vence hoje!', { body: m.titulo });
  });
}

// ─── Init ─────────────────────────────────────────────────────────────────────
// Tema
if (localStorage.getItem('tema') === 'dark') {
  document.documentElement.classList.add('dark');
  const svg = document.getElementById('theme-svg');
  if (svg) svg.innerHTML = '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
  const label = document.getElementById('theme-label');
  if (label) label.textContent = 'Modo claro';
}

atualizarStreak();
atualizarSidebar();
renderDashboard();
pedirNotificacao();
setTimeout(verificarPrazos, 1000);

// Dados de exemplo se vazio
if (metas.length === 0) {
  metas = [
    { id: '1', titulo: 'Aprender React', desc: 'Estudar fundamentos e criar um projeto real', cat: 'tech', prio: 'alta', prazo: new Date(Date.now() + 30*86400000).toISOString().split('T')[0], tipo: 'checklist', prog: 33, checklist: [{texto:'Estudar JSX e componentes',feito:true},{texto:'Aprender hooks (useState, useEffect)',feito:false},{texto:'Criar um projeto completo',feito:false}], status:'em-andamento', criada:new Date().toISOString() },
    { id: '2', titulo: 'Ler 12 livros este ano', desc: 'Um livro por mês, foco em desenvolvimento pessoal', cat: 'educacao', prio: 'media', prazo: new Date(new Date().getFullYear(),11,31).toISOString().split('T')[0], tipo:'progresso', prog:25, checklist:[], status:'em-andamento', criada:new Date().toISOString() },
    { id: '3', titulo: 'Reserva de emergência', desc: 'Economizar 6 meses de gastos', cat: 'financas', prio: 'alta', prazo: new Date(Date.now() + 180*86400000).toISOString().split('T')[0], tipo:'progresso', prog:60, checklist:[], status:'em-andamento', criada:new Date().toISOString() },
  ];
  perfil.xp = 10;
  salvarLocal();
  renderDashboard();
}

// Keyboard shortcut: ESC fecha modal
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') fecharModal();
});