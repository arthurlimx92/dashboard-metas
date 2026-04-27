let metas = JSON.parse(localStorage.getItem('metas_v2') || '[]');
let perfil = JSON.parse(localStorage.getItem('perfil_v2') || '{"nome":"Você","bio":"","avatar":"👤","xp":0,"streak":0,"ultimoAcesso":""}');
let editandoId = null;
let filtroAtual = 'todas';
let calData = new Date();
let calView = 'mensal';

const cats = {
  tech: { label: '💻 Tecnologia', cls: 'cat-tech' },
  saude: { label: '❤️ Saúde', cls: 'cat-saude' },
  financas: { label: '💰 Finanças', cls: 'cat-financas' },
  educacao: { label: '📚 Educação', cls: 'cat-educacao' },
  habitos: { label: '🌟 Hábitos', cls: 'cat-habitos' },
  pessoal: { label: '🌱 Pessoal', cls: 'cat-pessoal' }
};

const conquistas = [
  { id: 'primeira', emoji: '🌱', nome: 'Primeiro Passo', desc: 'Criou sua primeira meta', cond: () => metas.length >= 1 },
  { id: 'cinco', emoji: '🎯', nome: 'Focado', desc: 'Criou 5 metas', cond: () => metas.length >= 5 },
  { id: 'conclusao1', emoji: '✅', nome: 'Realizador', desc: 'Concluiu 1 meta', cond: () => metas.filter(m => m.status === 'concluida').length >= 1 },
  { id: 'conclusao5', emoji: '🏅', nome: 'Campeão', desc: 'Concluiu 5 metas', cond: () => metas.filter(m => m.status === 'concluida').length >= 5 },
  { id: 'streak7', emoji: '🔥', nome: 'Em Chamas', desc: '7 dias de streak', cond: () => (perfil.streak || 0) >= 7 },
  { id: 'streak30', emoji: '⚡', nome: 'Imparável', desc: '30 dias de streak', cond: () => (perfil.streak || 0) >= 30 },
  { id: 'diverso', emoji: '🌈', nome: 'Diversificado', desc: 'Metas em 3 categorias', cond: () => new Set(metas.map(m => m.cat)).size >= 3 },
  { id: 'xp100', emoji: '⭐', nome: 'XP 100', desc: 'Alcançou 100 XP', cond: () => (perfil.xp || 0) >= 100 },
  { id: 'alta3', emoji: '🚀', nome: 'Ambicioso', desc: '3 metas de alta prioridade', cond: () => metas.filter(m => m.prio === 'alta').length >= 3 },
  { id: 'tech', emoji: '💻', nome: 'Dev', desc: 'Meta de tecnologia concluída', cond: () => metas.some(m => m.cat === 'tech' && m.status === 'concluida') },
  { id: 'financas', emoji: '💰', nome: 'Investidor', desc: 'Meta financeira concluída', cond: () => metas.some(m => m.cat === 'financas' && m.status === 'concluida') },
  { id: 'saude', emoji: '💪', nome: 'Saudável', desc: 'Meta de saúde concluída', cond: () => metas.some(m => m.cat === 'saude' && m.status === 'concluida') },
];

async function salvar(meta) {
  try {
    console.log("ENVIANDO PRO BACKEND:", meta);

    const res = await fetch("https://dashboard-metas-skhe.onrender.com/metas", {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(meta)
    });

    const data = await res.json();
    console.log('Salvo:', data);

  } catch (erro) {
    console.error('Erro ao salvar:', erro);
  }
}

function goTo(screen) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + screen).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.textContent.toLowerCase().includes(screen === 'dashboard' ? 'dashboard' : screen === 'metas' ? 'metas' : screen === 'calendario' ? 'calend' : screen === 'conquistas' ? 'conquis' : 'perfil'))
      n.classList.add('active');
  });
  if (screen === 'dashboard') renderDashboard();
  if (screen === 'metas') renderMetas();
  if (screen === 'calendario') renderCalendario();
  if (screen === 'conquistas') renderConquistas();
  if (screen === 'perfil') renderPerfil();
}

function toggleTheme() {
  const d = document.documentElement;
  const dark = d.getAttribute('data-theme') === 'dark';
  d.setAttribute('data-theme', dark ? '' : 'dark');
  document.getElementById('theme-icon').textContent = dark ? '🌙' : '☀️';
  document.getElementById('theme-label').textContent = dark ? 'Modo escuro' : 'Modo claro';
  localStorage.setItem('tema', dark ? 'light' : 'dark');
}

function abrirModal(id = null) {
  editandoId = id;
  document.getElementById('modal-title').textContent = id ? 'Editar Meta' : 'Nova Meta';
  const meta = id ? metas.find(m => m.id === id) : null;
  document.getElementById('meta-titulo').value = meta ? meta.titulo : '';
  document.getElementById('meta-desc').value = meta ? meta.desc : '';
  document.getElementById('meta-cat').value = meta ? meta.cat : 'tech';
  document.getElementById('meta-prio').value = meta ? meta.prio : 'media';
  document.getElementById('meta-prazo').value = meta ? meta.prazo : '';
  document.getElementById('meta-tipo').value = meta ? meta.tipo : 'progresso';
  document.getElementById('meta-prog').value = meta ? meta.prog : 0;
  document.getElementById('meta-check-itens').value = meta && meta.checklist ? meta.checklist.map(c => c.texto).join('\n') : '';
  toggleTipoMeta();
  document.getElementById('modal-overlay').classList.add('open');
}

function fecharModal() { document.getElementById('modal-overlay').classList.remove('open'); }
function fecharModalOverlay(e) { if (e.target === document.getElementById('modal-overlay')) fecharModal(); }
function toggleTipoMeta() {
  const tipo = document.getElementById('meta-tipo').value;
  document.getElementById('grupo-progresso').style.display = tipo === 'progresso' ? '' : 'none';
  document.getElementById('grupo-checklist').style.display = tipo === 'checklist' ? '' : 'none';
}

function salvarMeta() {
  const titulo = document.getElementById('meta-titulo').value.trim();
  if (!titulo) { toast('⚠️', 'Informe o título da meta!'); return; }

  const tipo = document.getElementById('meta-tipo').value;
  let checklist = [];
  if (tipo === 'checklist') {
    const linhas = document.getElementById('meta-check-itens').value.split('\n').filter(l => l.trim());
    if (editandoId) {
      const old = metas.find(m => m.id === editandoId);
      checklist = linhas.map((txt, i) => {
        const existing = old && old.checklist ? old.checklist.find(c => c.texto === txt) : null;
        return existing || { texto: txt.trim(), feito: false };
      });
    } else {
      checklist = linhas.map(txt => ({ texto: txt.trim(), feito: false }));
    }
  }

  const prog = tipo === 'progresso' ? Math.min(100, Math.max(0, parseInt(document.getElementById('meta-prog').value) || 0))
    : checklist.length ? Math.round(checklist.filter(c => c.feito).length / checklist.length * 100) : 0;

  const status = prog >= 100 ? 'concluida' : 'em-andamento';

  if (editandoId) {
    const idx = metas.findIndex(m => m.id === editandoId);
    const antiga = metas[idx];
    if (status === 'concluida' && antiga.status !== 'concluida') {
      perfil.xp = (perfil.xp || 0) + 50;
      toast('🎉', 'Meta concluída! +50 XP');
    }
    metas[idx] = { ...antiga, titulo, desc: document.getElementById('meta-desc').value, cat: document.getElementById('meta-cat').value, prio: document.getElementById('meta-prio').value, prazo: document.getElementById('meta-prazo').value, tipo, prog, checklist, status };
  } else {
    const nova = { id: Date.now().toString(), titulo, desc: document.getElementById('meta-desc').value, cat: document.getElementById('meta-cat').value, prio: document.getElementById('meta-prio').value, prazo: document.getElementById('meta-prazo').value, tipo, prog, checklist, status, criada: new Date().toISOString() };
    metas.push(nova);
    perfil.xp = (perfil.xp || 0) + 10;
    toast('✅', 'Meta criada! +10 XP');
  }

  salvar();
  fecharModal();
  renderDashboard();
  if (document.getElementById('screen-metas').classList.contains('active')) renderMetas();
  verificarConquistas();
}

function excluirMeta(id) {
  if (!confirm('Excluir esta meta?')) return;
  metas = metas.filter(m => m.id !== id);
  salvar();
  renderMetas();
  renderDashboard();
  toast('🗑️', 'Meta excluída');
}

function toggleCheck(metaId, idx) {
  const meta = metas.find(m => m.id === metaId);
  if (!meta) return;
  meta.checklist[idx].feito = !meta.checklist[idx].feito;
  const feitos = meta.checklist.filter(c => c.feito).length;
  meta.prog = Math.round(feitos / meta.checklist.length * 100);
  if (meta.prog >= 100 && meta.status !== 'concluida') {
    meta.status = 'concluida';
    perfil.xp = (perfil.xp || 0) + 50;
    toast('🎉', 'Meta concluída! +50 XP');
  } else {
    meta.status = meta.prog >= 100 ? 'concluida' : 'em-andamento';
  }
  salvar();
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
    toast('🎉', 'Meta concluída! +50 XP');
    salvar();
    renderMetas();
    verificarConquistas();
  } else {
    meta.status = meta.prog >= 100 ? 'concluida' : 'em-andamento';
    salvar();
  }
}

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

function corProg(p) {
  if (p >= 80) return '#2d6a4f';
  if (p >= 50) return '#52b788';
  if (p >= 25) return '#f4a261';
  return '#e63946';
}

function diasRestantes(prazo) {
  if (!prazo) return null;
  const diff = Math.ceil((new Date(prazo) - new Date()) / 86400000);
  return diff;
}

function renderMetas() {
  const lista = metasFiltradas();
  const container = document.getElementById('metas-container');
  document.getElementById('empty-metas').style.display = lista.length ? 'none' : '';

  const cards = container.querySelectorAll('.meta-card');
  cards.forEach(c => c.remove());

  lista.forEach(meta => {
    const dias = diasRestantes(meta.prazo);
    const prazoStr = meta.prazo ? (dias === null ? '' : dias < 0 ? `<span style="color:var(--danger);">Atrasada ${Math.abs(dias)}d</span>` : dias === 0 ? `<span style="color:var(--warning);">Hoje!</span>` : `${dias}d restantes`) : '—';
    const catInfo = cats[meta.cat] || cats.pessoal;
    const prioEmoji = { alta: '🔴', media: '🟡', baixa: '🔵' }[meta.prio];
    const prioLabel = { alta: 'Alta', media: 'Média', baixa: 'Baixa' }[meta.prio];

    let progHtml = '';
    if (meta.tipo === 'checklist' && meta.checklist && meta.checklist.length) {
      progHtml = `<div class="checklist">${meta.checklist.map((c, i) =>
        `<label class="check-item ${c.feito ? 'done' : ''}"><input type="checkbox" ${c.feito ? 'checked' : ''} onchange="toggleCheck('${meta.id}',${i})"/><span>${c.texto}</span></label>`
      ).join('')}</div>`;
    } else {
      progHtml = `
        <div class="progress-wrap">
          <div class="progress-label"><span>Progresso</span><span>${meta.prog}%</span></div>
          <div class="progress-bar"><div class="progress-fill" style="width:${meta.prog}%;background:${corProg(meta.prog)};"></div></div>
          <input type="range" min="0" max="100" value="${meta.prog}" style="width:100%;margin-top:8px;accent-color:var(--accent);" oninput="atualizarProgresso('${meta.id}',this.value);this.previousElementSibling.previousElementSibling.lastElementChild.textContent=this.value+'%';this.previousElementSibling.firstElementChild.style.width=this.value+'%';"/>
        </div>`;
    }

    const div = document.createElement('div');
    div.className = 'meta-card';
    div.innerHTML = `
      <div class="meta-card-header">
        <span class="meta-cat ${catInfo.cls}">${catInfo.label}</span>
        <div class="meta-actions">
          <button class="btn-icon" onclick="abrirModal('${meta.id}')" title="Editar">✏️</button>
          <button class="btn-icon" onclick="excluirMeta('${meta.id}')" title="Excluir">🗑️</button>
        </div>
      </div>
      <div class="meta-title">${meta.titulo}</div>
      ${meta.desc ? `<div class="meta-desc">${meta.desc}</div>` : ''}
      ${progHtml}
      <div class="meta-footer">
        <span class="meta-priority">${prioEmoji} ${prioLabel}</span>
        <span>${prazoStr || (meta.prazo ? new Date(meta.prazo).toLocaleDateString('pt-BR') : '—')}</span>
        ${meta.status === 'concluida' ? '<span style="color:var(--accent);font-weight:600;">✅ Concluída</span>' : ''}
      </div>`;
    container.appendChild(div);
  });
}

function renderDashboard() {
  const total = metas.length;
  const concluidas = metas.filter(m => m.status === 'concluida').length;
  document.getElementById('kpi-total').textContent = total;
  document.getElementById('kpi-concluidas').textContent = concluidas;
  document.getElementById('kpi-streak').textContent = perfil.streak || 0;
  document.getElementById('kpi-xp').textContent = perfil.xp || 0;
  document.getElementById('header-nome').textContent = perfil.nome || 'Você';

  // Alta prioridade
  const altas = metas.filter(m => m.prio === 'alta' && m.status !== 'concluida').slice(0, 3);
  const dashAlta = document.getElementById('dash-alta');
  if (altas.length) {
    dashAlta.innerHTML = altas.map(m => `
      <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);">
        <div style="flex:1;">
          <div style="font-size:14px;font-weight:500;">${m.titulo}</div>
          <div style="font-size:12px;color:var(--text2);">${m.prog}% concluído</div>
        </div>
        <div style="width:40px;height:40px;">
          <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--surface2)" stroke-width="4"/><circle cx="20" cy="20" r="16" fill="none" stroke="${corProg(m.prog)}" stroke-width="4" stroke-dasharray="${Math.round(m.prog / 100 * 100.53)} 100.53" stroke-linecap="round" transform="rotate(-90 20 20)"/><text x="20" y="24" text-anchor="middle" font-size="9" fill="var(--text)" font-weight="600">${m.prog}%</text></svg>
        </div>
      </div>`).join('');
  } else {
    dashAlta.innerHTML = '<p style="font-size:13px;color:var(--text3);">Nenhuma meta de alta prioridade</p>';
  }

  // Vencendo em breve
  const proximas = metas.filter(m => m.prazo && m.status !== 'concluida').map(m => ({ ...m, dias: diasRestantes(m.prazo) })).filter(m => m.dias !== null && m.dias >= 0 && m.dias <= 7).sort((a, b) => a.dias - b.dias).slice(0, 3);
  const dashPrazo = document.getElementById('dash-prazo');
  if (proximas.length) {
    dashPrazo.innerHTML = proximas.map(m => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);">
        <div style="font-size:14px;font-weight:500;">${m.titulo}</div>
        <span style="font-size:12px;font-weight:600;color:${m.dias === 0 ? 'var(--danger)' : 'var(--warning)'};">${m.dias === 0 ? 'Hoje' : m.dias + 'd'}</span>
      </div>`).join('');
  } else {
    dashPrazo.innerHTML = '<p style="font-size:13px;color:var(--text3);">Nenhuma meta com prazo próximo</p>';
  }

  // Progresso por categoria
  const catKeys = [...new Set(metas.map(m => m.cat))];
  const dashCat = document.getElementById('dash-categorias');
  if (catKeys.length) {
    dashCat.innerHTML = catKeys.map(cat => {
      const catMetas = metas.filter(m => m.cat === cat);
      const avg = Math.round(catMetas.reduce((s, m) => s + m.prog, 0) / catMetas.length);
      const catInfo = cats[cat] || cats.pessoal;
      return `<div style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
          <span>${catInfo.label} <span style="color:var(--text3);">(${catMetas.length})</span></span>
          <span style="font-weight:500;">${avg}%</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${avg}%;background:${corProg(avg)};"></div></div>
      </div>`;
    }).join('');
  } else {
    dashCat.innerHTML = '<p style="font-size:13px;color:var(--text3);">Adicione metas para ver o progresso por categoria.</p>';
  }
}

function renderConquistas() {
  const container = document.getElementById('badges-container');
  container.innerHTML = conquistas.map(b => {
    const unlocked = b.cond();
    return `<div class="badge-item ${unlocked ? 'unlocked' : ''}">
      <span class="badge-emoji">${b.emoji}</span>
      <div class="badge-name">${b.nome}</div>
      <div class="badge-desc">${b.desc}</div>
      ${unlocked ? '<div style="font-size:11px;color:var(--gold);font-weight:600;margin-top:4px;">Desbloqueada!</div>' : ''}
    </div>`;
  }).join('');
}

function verificarConquistas() {
  conquistas.forEach(b => {
    const key = 'badge_' + b.id;
    const já = localStorage.getItem(key);
    if (!já && b.cond()) {
      localStorage.setItem(key, '1');
      setTimeout(() => toast(b.emoji, `Conquista desbloqueada: ${b.nome}!`), 300);
    }
  });
}

function renderPerfil() {
  document.getElementById('perfil-nome-exib').textContent = perfil.nome || 'Usuário';
  document.getElementById('perfil-bio-exib').textContent = perfil.bio || '—';
  document.getElementById('perfil-avatar').textContent = perfil.avatar || '👤';
  document.getElementById('perf-nome').value = perfil.nome || '';
  document.getElementById('perf-bio').value = perfil.bio || '';
  document.getElementById('perf-avatar').value = perfil.avatar || '';

  const xp = perfil.xp || 0;
  const nivel = Math.floor(xp / 100) + 1;
  const xpAtual = xp % 100;
  document.getElementById('perfil-nivel').textContent = nivel;
  document.getElementById('perfil-xp-atual').textContent = xpAtual;
  document.getElementById('perfil-xp-next').textContent = 100;
  document.getElementById('perfil-xp-bar').style.width = xpAtual + '%';
  document.getElementById('perfil-total').textContent = metas.length;
  document.getElementById('perfil-conc').textContent = metas.filter(m => m.status === 'concluida').length;
  document.getElementById('perfil-streak2').textContent = perfil.streak || 0;

  // Streak dots
  const bar = document.getElementById('streak-bar');
  bar.innerHTML = '';
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  for (let i = 29; i >= 0; i--) {
    const d = new Date(hoje); d.setDate(hoje.getDate() - i);
    const dot = document.createElement('div');
    dot.className = 'streak-dot' + (i === 0 ? ' today' : '');
    bar.appendChild(dot);
  }
}

function salvarPerfil() {
  perfil.nome = document.getElementById('perf-nome').value || 'Você';
  perfil.bio = document.getElementById('perf-bio').value;
  perfil.avatar = document.getElementById('perf-avatar').value || '👤';
  salvar();
  renderPerfil();
  document.getElementById('header-nome').textContent = perfil.nome;
  toast('✅', 'Perfil salvo!');
}

function renderCalendario() {
  const diasSem = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

  const header = document.getElementById('cal-header');
  header.innerHTML = diasSem.map(d => `<div class="cal-day-label">${d}</div>`).join('');

  const grid = document.getElementById('cal-grid');
  const titulo = document.getElementById('cal-titulo');
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);

  if (calView === 'mensal') {
    titulo.textContent = `${meses[calData.getMonth()]} ${calData.getFullYear()}`;
    const primeiroDia = new Date(calData.getFullYear(), calData.getMonth(), 1);
    const ultimoDia = new Date(calData.getFullYear(), calData.getMonth() + 1, 0);
    const startDow = primeiroDia.getDay();

    let html = '<div class="calendar-grid">';
    for (let i = 0; i < startDow; i++) html += '<div></div>';
    for (let d = 1; d <= ultimoDia.getDate(); d++) {
      const thisDate = new Date(calData.getFullYear(), calData.getMonth(), d);
      const dateStr = thisDate.toISOString().split('T')[0];
      const hasMeta = metas.some(m => m.prazo === dateStr);
      const isHoje = thisDate.getTime() === hoje.getTime();
      const expired = metas.some(m => m.prazo === dateStr && m.status !== 'concluida') && thisDate < hoje;
      html += `<div class="cal-day ${hasMeta ? 'has-meta' : ''} ${isHoje ? 'today' : ''} ${expired ? 'expired' : ''}" title="${hasMeta ? 'Tem meta neste dia' : ''}">${d}</div>`;
    }
    html += '</div>';
    grid.innerHTML = html;
  } else {
    const inicio = new Date(hoje);
    inicio.setDate(hoje.getDate() - hoje.getDay());
    titulo.textContent = `Semana de ${inicio.toLocaleDateString('pt-BR')}`;
    let html = '<div class="calendar-grid">';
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
      return `<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border);">
        <span class="meta-cat ${(cats[m.cat] || cats.pessoal).cls}" style="min-width:fit-content;">${(cats[m.cat] || cats.pessoal).label}</span>
        <span style="flex:1;font-size:14px;font-weight:500;">${m.titulo}</span>
        <span style="font-size:12px;color:var(--text2);">${new Date(m.prazo).toLocaleDateString('pt-BR')}</span>
        <span style="font-size:12px;font-weight:600;color:${dias < 0 ? 'var(--danger)' : dias <= 3 ? 'var(--warning)' : 'var(--text2)'};">${dias < 0 ? 'Atrasada' : dias === 0 ? 'Hoje' : dias + 'd'}</span>
        ${m.status === 'concluida' ? '<span style="color:var(--accent);">✅</span>' : ''}
      </div>`;
    }).join('');
  } else {
    lista.innerHTML = '<p style="font-size:13px;color:var(--text3);">Nenhuma meta com prazo neste mês.</p>';
  }
}

function mesAnterior() { calData.setMonth(calData.getMonth() - 1); renderCalendario(); }
function proximoMes() { calData.setMonth(calData.getMonth() + 1); renderCalendario(); }
function setViewCal(view, btn) {
  calView = view;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  renderCalendario();
}

function toast(icon, msg) {
  const t = document.getElementById('toast');
  document.getElementById('toast-icon').textContent = icon;
  document.getElementById('toast-msg').textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// Notificações do navegador
function pedirNotificacao() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().then(p => {
      if (p === 'granted') toast('🔔', 'Notificações ativadas!');
    });
  }
}

function verificarPrazos() {
  if (Notification.permission !== 'granted') return;
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  metas.filter(m => m.prazo && m.status !== 'concluida').forEach(m => {
    const dias = diasRestantes(m.prazo);
    if (dias === 1) new Notification('⏰ Meta vencendo amanhã!', { body: m.titulo, icon: '/favicon.ico' });
    if (dias === 0) new Notification('🔥 Meta vence hoje!', { body: m.titulo });
  });
}

// Streak
function atualizarStreak() {
  const hoje = new Date().toDateString();
  if (perfil.ultimoAcesso !== hoje) {
    const ontem = new Date(); ontem.setDate(ontem.getDate() - 1);
    if (perfil.ultimoAcesso === ontem.toDateString()) {
      perfil.streak = (perfil.streak || 0) + 1;
    } else if (perfil.ultimoAcesso !== hoje) {
      perfil.streak = 1;
    }
    perfil.ultimoAcesso = hoje;
    salvar();
  }
}

// Init
if (localStorage.getItem('tema') === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  document.getElementById('theme-icon').textContent = '☀️';
  document.getElementById('theme-label').textContent = 'Modo claro';
}

atualizarStreak();
renderDashboard();
pedirNotificacao();
setTimeout(verificarPrazos, 1000);

// Adicionar metas de exemplo se vazio
if (metas.length === 0) {
  metas = [
    { id: '1', titulo: 'Aprender React', desc: 'Estudar os fundamentos e criar um projeto real', cat: 'tech', prio: 'alta', prazo: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0], tipo: 'checklist', prog: 33, checklist: [{ texto: 'Estudar JSX e componentes', feito: true }, { texto: 'Aprender hooks (useState, useEffect)', feito: false }, { texto: 'Criar um projeto completo', feito: false }], status: 'em-andamento', criada: new Date().toISOString() },
    { id: '2', titulo: 'Ler 12 livros este ano', desc: 'Um livro por mês, foco em desenvolvimento pessoal', cat: 'educacao', prio: 'media', prazo: new Date(new Date().getFullYear(), 11, 31).toISOString().split('T')[0], tipo: 'progresso', prog: 25, checklist: [], status: 'em-andamento', criada: new Date().toISOString() },
    { id: '3', titulo: 'Reserva de emergência', desc: 'Economizar 6 meses de gastos', cat: 'financas', prio: 'alta', prazo: new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0], tipo: 'progresso', prog: 60, checklist: [], status: 'em-andamento', criada: new Date().toISOString() },
  ];
  perfil.xp = 10;
  salvar();
  renderDashboard();
}

async function addMeta() {
  console.log("FUNÇÃO addMeta FOI CHAMADA");
  const titulo = document.getElementById('tituloMeta').value;
  const categoria = document.getElementById('categoriaMeta').value;

  if (!titulo) return;

  const novaMeta = {
    id: Date.now(),
    titulo: titulo,
    categoria: categoria,
    progresso: 0
  };

  await salvar(novaMeta); // 🔥 ESSA LINHA É A IMPORTANTE

  metas.push(novaMeta);

  document.getElementById('tituloMeta').value = '';

  render();
}
