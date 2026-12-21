{
  const doc = document.documentElement;
  doc.classList.add('js');
  const WA = '56945929361';
  const BIZ = 'Estetica Providencia';
  const TZ = 'America/Santiago';
  // Horario: sin datos en el perfil. Formato listo para completar: {1:[['10:00','19:00']], ...} (0 = domingo)
  const HORARIO = null;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- Idioma ---------- */
  let lang = 'es';
  try {
    const saved = localStorage.getItem('ep-lang');
    if (saved === 'es' || saved === 'en') lang = saved;
    else lang = ((navigator.language || 'es').toLowerCase().indexOf('en') === 0) ? 'en' : 'es';
  } catch (e) {
    lang = ((navigator.language || 'es').toLowerCase().indexOf('en') === 0) ? 'en' : 'es';
  }
  const listeners = [];
  function applyLang(l) {
    lang = l;
    doc.lang = l === 'en' ? 'en' : 'es-CL';
    $$('[data-es]').forEach(el => { const v = el.getAttribute('data-' + l); if (v !== null) el.innerHTML = v; });
    ['aria', 'alt', 'ph', 'title'].forEach(k => {
      const map = { aria: 'aria-label', alt: 'alt', ph: 'placeholder', title: 'title' };
      $$('[data-' + k + '-es]').forEach(el => { const v = el.getAttribute('data-' + k + '-' + l); if (v !== null) el.setAttribute(map[k], v); });
    });
    const b = document.body;
    const t = b.getAttribute('data-title-' + l); if (t) document.title = t;
    const d = b.getAttribute('data-desc-' + l); const md = $('meta[name="description"]'); if (d && md) md.setAttribute('content', d);
    $$('.lang button').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.lang === l)));
    const msg = l === 'en' ? 'Hi, I saw your website and would like information' : 'Hola, vi su página web y quiero información';
    $$('[data-wa-general]').forEach(a => a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg));
    listeners.forEach(fn => fn(l));
  }
  $$('.lang button').forEach(btn => btn.addEventListener('click', () => {
    try { localStorage.setItem('ep-lang', btn.dataset.lang); } catch (e) {}
    applyLang(btn.dataset.lang);
  }));

  /* ---------- Header ---------- */
  const head = $('.site-head');
  const onScroll = () => { if (head) head.classList.toggle('scrolled', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Menú lateral ---------- */
  const burger = $('.burger'), drawer = $('.drawer'), bg = $('.drawer-bg');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open); bg.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) { const f = $('a,button', drawer); if (f) setTimeout(() => f.focus(), 50); } else burger.focus({ preventScroll: true });
  }
  if (burger && drawer) {
    burger.addEventListener('click', () => setDrawer(!drawer.classList.contains('open')));
    bg.addEventListener('click', () => setDrawer(false));
    $('.drawer-close', drawer).addEventListener('click', () => setDrawer(false));
    $$('nav a', drawer).forEach(a => a.addEventListener('click', () => setDrawer(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false); });
  }

  /* ---------- Portada ---------- */
  const heroImg = $('.hero-media img');
  if (heroImg) {
    const done = () => heroImg.classList.add('loaded');
    if (heroImg.complete && heroImg.naturalWidth) done(); else { heroImg.addEventListener('load', done); heroImg.addEventListener('error', done); }
    const media = $('.hero-media');
    if (!reduce && window.matchMedia('(min-width: 1024px)').matches) {
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking) return; ticking = true;
        requestAnimationFrame(() => { const y = Math.min(window.scrollY, window.innerHeight); media.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0) scale(1.06)'; ticking = false; });
      }, { passive: true });
      media.style.transform = 'scale(1.06)';
    }
  }

  /* ---------- Aparición al bajar ---------- */
  const rv = $$('.rv, .stars-anim');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));

  /* ---------- Contadores (solo datos reales) ---------- */
  const counters = $$('[data-count]');
  function runCounter(el) {
    const end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || '0', 10);
    if (reduce) { el.textContent = end.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1800;
    const step = now => { const p = Math.min(1, (now - t0) / dur); const v = end * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec); if (p < 1) requestAnimationFrame(step); else el.textContent = end.toFixed(dec); };
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { runCounter(e.target); io2.unobserve(e.target); } }), { threshold: 0.5 });
      counters.forEach(c => io2.observe(c));
    } else counters.forEach(runCounter);
  }

  /* ---------- Horario y estado ---------- */
  function santiagoNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const g = t => (parts.find(p => p.type === t) || {}).value;
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[g('weekday')], mins: (parseInt(g('hour'), 10) % 24) * 60 + parseInt(g('minute'), 10) };
  }
  const hoursList = $$('.hours li[data-day]');
  if (hoursList.length || $('[data-status]')) {
    const now = santiagoNow();
    hoursList.forEach(li => { if (parseInt(li.dataset.day, 10) === now.day) { li.classList.add('today'); li.setAttribute('aria-current', 'date'); } });
    $$('[data-status]').forEach(st => {
      if (!HORARIO) return;
      const ranges = HORARIO[now.day] || [];
      const toM = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
      const open = ranges.some(r => now.mins >= toM(r[0]) && now.mins < toM(r[1]));
      st.classList.add(open ? 'open' : 'closed');
      st.setAttribute('data-es', open ? 'Abierto ahora' : 'Cerrado');
      st.setAttribute('data-en', open ? 'Open now' : 'Closed');
    });
  }

  /* ---------- Pestañas de servicios ---------- */
  const tabs = $$('[role="tab"]');
  if (tabs.length) {
    function selectTab(tab, focus) {
      tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; const p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      if (focus) tab.focus();
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => selectTab(t));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; selectTab(n, true); }
      });
    });
  }

  /* ---------- Galería con visor ---------- */
  const gal = $$('.gallery button');
  const lb = $('.lb');
  if (gal.length && lb) {
    let idx = 0, lastFocus = null;
    const lbPh = $('.ph span', lb), lbCount = $('.lb-count', lb);
    function show(i) {
      idx = (i + gal.length) % gal.length;
      const src = $('.ph span', gal[idx]);
      lbPh.setAttribute('data-es', src.getAttribute('data-es')); lbPh.setAttribute('data-en', src.getAttribute('data-en'));
      lbPh.innerHTML = src.getAttribute('data-' + lang);
      lbCount.textContent = (idx + 1) + ' / ' + gal.length;
    }
    function openLb(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-close', lb).focus(); }
    function closeLb() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
    gal.forEach((b, i) => b.addEventListener('click', () => openLb(i)));
    $('.lb-close', lb).addEventListener('click', closeLb);
    $('.lb-prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lb-next', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'Tab') {
        const f = $$('button', lb); const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* ---------- Asistente para agendar ---------- */
  const wz = $('#wz');
  if (wz) {
    const steps = $$('.wz-step', wz);
    const total = steps.length;
    let cur = 0;
    const cats = $$('.choice[data-cat]', wz);
    const servs = $$('[data-serv]', wz);
    const groups = $$('.svc-group', wz);
    const visits = $$('[data-visit]', wz);
    const slots = $$('[data-slot]', wz);
    const date = $('#wz-date'), nameI = $('#wz-name'), com = $('#wz-com');
    const next = $('#wz-next'), back = $('#wz-back'), form = $('#wz-form');
    const ready = $('#wz-ready'), link = $('#wz-link');
    const stepTxt = $('#wz-steptxt'), bar = $('.wz-bar i', wz);

    const pad = n => String(n).padStart(2, '0');
    const t = new Date();
    const today = t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
    date.min = today;

    const sel = list => list.filter(b => b.getAttribute('aria-pressed') === 'true');
    const toggle = b => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    const single = (list, b) => list.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const txt = el => (el.querySelector('.lbl') || el).textContent.trim();

    function syncGroups() {
      const on = sel(cats).map(c => c.dataset.cat);
      groups.forEach(g => { const vis = on.indexOf(g.dataset.group) > -1; g.hidden = !vis; if (!vis) $$('[data-serv]', g).forEach(s => s.setAttribute('aria-pressed', 'false')); });
    }
    function valid(i) {
      if (i === 0) return sel(cats).length > 0;
      if (i === 1) return sel(servs).length > 0;
      if (i === 2) return sel(visits).length > 0 && !!date.value && date.value >= today;
      return true;
    }
    function setErr(id, es, en) { const e = $('#' + id); if (!e) return; e.setAttribute('data-es', es); e.setAttribute('data-en', en); e.textContent = lang === 'en' ? en : es; }
    function render() {
      steps.forEach((s, i) => s.hidden = i !== cur);
      stepTxt.setAttribute('data-es', 'Paso ' + (cur + 1) + ' de ' + total);
      stepTxt.setAttribute('data-en', 'Step ' + (cur + 1) + ' of ' + total);
      stepTxt.textContent = lang === 'en' ? 'Step ' + (cur + 1) + ' of ' + total : 'Paso ' + (cur + 1) + ' de ' + total;
      bar.style.width = ((cur + 1) / total * 100) + '%';
      back.hidden = cur === 0;
      next.hidden = cur === total - 1;
      next.disabled = !valid(cur);
      if (cur === total - 1) buildSummary();
    }
    function go(i, focus) {
      cur = Math.max(0, Math.min(total - 1, i)); render();
      if (focus) { const h = $('h3', steps[cur]); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    }
    function fmtDate(v) { if (!v) return ''; const p = v.split('-'); return p[2] + '-' + p[1] + '-' + p[0]; }
    function data() {
      const en = lang === 'en';
      const slot = sel(slots)[0];
      return [
        [en ? 'Area' : 'Área', sel(cats).map(txt).join(', ')],
        [en ? 'Treatments' : 'Tratamientos', sel(servs).map(txt).join(', ')],
        [en ? 'Visit' : 'Visita', sel(visits).map(txt).join(', ')],
        [en ? 'Preferred date' : 'Fecha preferida', fmtDate(date.value)],
        [en ? 'Preferred time' : 'Horario preferido', slot ? txt(slot) : (en ? 'Any time' : 'Indiferente')]
      ];
    }
    function esc(s) { return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
    function buildSummary() {
      const dl = $('#wz-sum');
      dl.innerHTML = data().map(r => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1] || '-') + '</dd>').join('');
    }
    function clearReady() { ready.hidden = true; link.removeAttribute('href'); }

    cats.forEach(b => b.addEventListener('click', () => { toggle(b); syncGroups(); clearReady(); render(); }));
    servs.forEach(b => b.addEventListener('click', () => { toggle(b); clearReady(); render(); }));
    visits.forEach(b => b.addEventListener('click', () => { single(visits, b); clearReady(); render(); }));
    slots.forEach(b => b.addEventListener('click', () => { single(slots, b); clearReady(); render(); }));
    date.addEventListener('input', () => {
      if (date.value && date.value < today) setErr('wz-date-err', 'Elige una fecha desde hoy en adelante.', 'Please choose today or a later date.');
      else setErr('wz-date-err', '', '');
      clearReady(); render();
    });
    [nameI, com].forEach(i => i.addEventListener('input', clearReady));
    next.addEventListener('click', () => { if (valid(cur)) go(cur + 1, true); });
    back.addEventListener('click', () => go(cur - 1, true));

    form.addEventListener('submit', e => {
      e.preventDefault();
      const n = nameI.value.trim();
      if (n.length < 2) { setErr('wz-name-err', 'Escribe tu nombre para continuar.', 'Please enter your name to continue.'); nameI.focus(); return; }
      setErr('wz-name-err', '', '');
      for (let i = 0; i < total - 1; i++) if (!valid(i)) { go(i, true); return; }
      const en = lang === 'en';
      const lines = [en ? 'Hi, I would like to book an appointment at ' + BIZ + '.' : 'Hola, quiero agendar una cita en ' + BIZ + '.', ''];
      data().forEach(r => lines.push('• ' + r[0] + ': ' + r[1]));
      lines.push('• ' + (en ? 'Name' : 'Nombre') + ': ' + n);
      const c = com.value.trim(); if (c) lines.push('• ' + (en ? 'Comment' : 'Comentario') + ': ' + c);
      lines.push('', en ? '(Sent from the website)' : '(Enviado desde la página web)');
      link.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      ready.hidden = false;
      link.focus();
    });

    function preselect(cat, serv) {
      const cb = cats.find(c => c.dataset.cat === cat);
      if (cb) { cb.setAttribute('aria-pressed', 'true'); syncGroups(); }
      const sb = servs.find(s => s.dataset.serv === serv);
      if (sb) sb.setAttribute('aria-pressed', 'true');
      clearReady();
      go(sb ? 2 : (cb ? 1 : 0));
    }
    const qs = new URLSearchParams(location.search);
    if (qs.get('cat')) preselect(qs.get('cat'), qs.get('serv'));
    $$('[data-open-cat]').forEach(a => a.addEventListener('click', () => preselect(a.dataset.openCat, a.dataset.openServ)));
    listeners.push(() => render());
    syncGroups();
    render();
  }

  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  applyLang(lang);
}
