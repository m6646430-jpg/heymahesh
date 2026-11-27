/* Build replay: a scripted animation that assembles the page with a small swarm of "agent" cursors.
   It is a replay for show, not live AI. Skips itself for reduced motion or ?static. */
(() => {
  const AGENTS = 8, ACTIVE = 3;
  const COLORS = ['#f4b740', '#5fa8ff', '#4ade80', '#f472b6', '#a78bfa', '#fb923c', '#22d3ee', '#facc15'];
  const ROLES = ['layout', 'typeset', 'images', 'copy', 'palette', 'data', 'motion', 'check'];
  const bar = document.getElementById('bar'), barText = document.getElementById('bar-text'),
        fill = document.getElementById('bar-fill'), overlay = document.getElementById('overlay'),
        btnPause = document.getElementById('bar-pause'), btnSkip = document.getElementById('bar-skip'),
        dots = bar.querySelector('.dots');
  const items = [...document.querySelectorAll('[data-b]')];
  const total = items.length;
  const q = new URLSearchParams(location.search);
  const reduce = !q.has('play') && (matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('static'));
  let run = 0, paused = false, done = 0, started = 0, agents = [], drift = 0;

  dots.innerHTML = COLORS.slice(0, 5).map(c => `<i style="background:${c}"></i>`).join('');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const gate = async id => { while (paused && id === run) await sleep(80); return id === run; };

  function finish(elapsed) {
    document.body.classList.remove('building');
    items.forEach(el => { el.classList.remove('on', 'caret'); if (el.dataset.full) { el.textContent = el.dataset.full; delete el.dataset.full; } });
    overlay.innerHTML = ''; overlay.style.height = '0'; agents = []; clearInterval(drift);
    fill.style.width = '100%'; bar.classList.add('done');
    barText.textContent = elapsed ? `Built by ${AGENTS} agents in ${elapsed.toFixed(1)}s` : `${total} layers`;
    btnPause.hidden = true; btnSkip.textContent = 'Replay build';
  }

  function makeAgent(i) {
    const a = document.createElement('div'); a.className = 'agent';
    a.innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18"><path d="M2 1.5l13 6.2-5.6 1.7-1.9 5.6z" fill="${COLORS[i]}" stroke="#0b0d10" stroke-width="1"/></svg><span style="background:${COLORS[i]}">${ROLES[i]}</span>`;
    a.style.transform = `translate(${innerWidth * (0.15 + 0.7 * Math.random())}px,${scrollY + innerHeight * (0.2 + 0.5 * Math.random())}px)`;
    overlay.appendChild(a); return a;
  }

  async function type(el, id) {
    const full = el.textContent; el.dataset.full = full; el.textContent = ''; el.classList.add('on', 'caret');
    const step = Math.max(1, Math.round(full.length / 22));
    for (let i = step; i < full.length + step; i += step) {
      if (!(await gate(id))) return;
      el.textContent = full.slice(0, i); await sleep(16);
    }
    el.textContent = full; delete el.dataset.full; el.classList.remove('caret');
  }

  async function buildOne(el, agent, id) {
    if (!(await gate(id))) return;
    const r = el.getBoundingClientRect();
    const top = r.top + scrollY, left = r.left + scrollX;
    if (r.top > innerHeight * 0.72 || r.bottom < 60) scrollTo({ top: Math.max(0, top - innerHeight * 0.38), behavior: 'smooth' });
    agent.busy = true;
    agent.style.transform = `translate(${left + Math.min(r.width, 260) * 0.6}px,${top + Math.min(r.height, 120) * 0.5}px)`;
    await sleep(300); if (id !== run) return;
    const w = document.createElement('div'); w.className = 'wire';
    w.dataset.size = `${Math.round(r.width)} × ${Math.round(r.height)}`;
    w.style.cssText = `left:${left}px;top:${top}px;width:${r.width}px;height:${r.height}px`;
    w.innerHTML = '<i></i><i></i><i></i><i></i>'; overlay.appendChild(w);
    requestAnimationFrame(() => w.classList.add('show'));
    await sleep(190); if (id !== run) return;
    if (el.dataset.b === 'type') await type(el, id); else { el.classList.add('on'); await sleep(110); }
    if (id !== run) return;
    w.classList.remove('show'); setTimeout(() => w.remove(), 200); agent.busy = false;
    done++; fill.style.width = (100 * done / total) + '%';
    barText.textContent = `${AGENTS} agents live · ${done} / ${total} layers`;
  }

  async function start() {
    const id = ++run; paused = false; done = 0; started = performance.now();
    overlay.innerHTML = ''; scrollTo(0, 0);
    document.body.classList.add('building'); bar.classList.remove('done');
    items.forEach(el => el.classList.remove('on'));
    btnPause.hidden = false; btnPause.textContent = 'Pause'; btnSkip.textContent = 'Skip';
    fill.style.width = '0'; barText.textContent = `${AGENTS} agents live · 0 / ${total} layers`;
    await sleep(350); if (id !== run) return;
    overlay.style.height = document.documentElement.scrollHeight + 'px';
    agents = Array.from({ length: AGENTS }, (_, i) => makeAgent(i));
    clearInterval(drift);
    drift = setInterval(() => {
      if (paused) return;
      for (const a of agents) if (!a.busy && Math.random() < 0.5)
        a.style.transform = `translate(${innerWidth * (0.08 + 0.78 * Math.random())}px,${scrollY + innerHeight * (0.12 + 0.7 * Math.random())}px)`;
    }, 520);
    let next = 0, turn = 0;
    const worker = async () => {
      while (next < total && id === run) {
        const el = items[next++]; const agent = agents[turn++ % AGENTS];
        await buildOne(el, agent, id);
      }
    };
    await Promise.all(Array.from({ length: ACTIVE }, worker));
    if (id !== run) return;
    await sleep(400);
    finish((performance.now() - started) / 1000);
  }

  btnPause.addEventListener('click', () => { paused = !paused; btnPause.textContent = paused ? 'Resume' : 'Pause'; });
  btnSkip.addEventListener('click', () => { if (bar.classList.contains('done')) start(); else { run++; finish(0); } });

  if (reduce) finish(0); else start();
})();
