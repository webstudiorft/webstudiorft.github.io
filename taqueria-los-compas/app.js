{
  const d = document, root = d.documentElement;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '529842169793';

  /* ---------- idioma ---------- */
  let lang = 'es';
  try { const s = localStorage.getItem('lc-lang'); if (s === 'es' || s === 'en') lang = s; else lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'; }
  catch (e) { lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'; }

  const attrs = ['placeholder', 'aria-label', 'alt', 'content', 'title'];
  d.querySelectorAll('[data-en]').forEach(el => { el.dataset.es = el.innerHTML; });
  attrs.forEach(a => d.querySelectorAll('[data-en-' + a + ']').forEach(el => { el.setAttribute('data-es-' + a, el.getAttribute(a) || ''); }));

  function splitWords() {
    const h = d.querySelector('[data-split]');
    if (!h) return;
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map((w, i) => '<span class="w" aria-hidden="true" style="animation-delay:' + (0.2 + i * 0.28) + 's">' + w + '</span>').join(' ');
  }

  function applyLang(l) {
    lang = l;
    root.lang = l === 'en' ? 'en' : 'es-MX';
    d.querySelectorAll('[data-en]').forEach(el => { el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.es; });
    attrs.forEach(a => d.querySelectorAll('[data-en-' + a + ']').forEach(el => { el.setAttribute(a, l === 'en' ? el.getAttribute('data-en-' + a) : el.getAttribute('data-es-' + a)); }));
    const t = root.getAttribute('data-title-' + l); if (t) d.title = t;
    const md = d.querySelector('meta[name="description"]'); const dd = root.getAttribute('data-desc-' + l); if (md && dd) md.setAttribute('content', dd);
    d.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    splitWords();
    updateHours();
    updateWaLink();
  }
  d.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    try { localStorage.setItem('lc-lang', b.dataset.lang); } catch (e) {}
    applyLang(b.dataset.lang);
  }));

  /* ---------- menú superior ---------- */
  const hdr = d.querySelector('.hdr');
  const onScroll = () => { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 30); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = d.querySelector('.burger'), nav = d.getElementById('nav');
  if (burger && nav) {
    const setOpen = o => { burger.setAttribute('aria-expanded', String(o)); nav.classList.toggle('open', o); };
    burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    d.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  }

  /* ---------- portada ---------- */
  const himg = d.querySelector('.hero-media img');
  if (himg) {
    const done = () => himg.classList.add('loaded');
    if (himg.complete && himg.naturalWidth) done(); else { himg.addEventListener('load', done); himg.addEventListener('error', done); }
    const media = d.querySelector('.hero-media');
    if (!reduce && window.matchMedia('(min-width: 1024px)').matches && media) {
      let tick = false;
      window.addEventListener('scroll', () => {
        if (tick) return; tick = true;
        requestAnimationFrame(() => { const y = Math.min(window.scrollY, 900); media.style.transform = 'translate3d(0,' + (y * 0.22) + 'px,0)'; tick = false; });
      }, { passive: true });
    }
  }

  /* ---------- aparecer al bajar + contadores ---------- */
  function count(el) {
    const end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
    if (reduce || isNaN(end)) return;
    const t0 = performance.now(), dur = 1800;
    const step = t => { const p = Math.min((t - t0) / dur, 1), v = end * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec); if (p < 1) requestAnimationFrame(step); else el.textContent = el.dataset.count; };
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    root.classList.add('io');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.hasAttribute('data-count')) count(e.target);
      if (e.target.classList.contains('stars-zone')) e.target.classList.add('anim-stars');
      io.unobserve(e.target);
    }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    d.querySelectorAll('.reveal,[data-count],.stars-zone').forEach(el => io.observe(el));
  }

  /* ---------- carrusel de opiniones ---------- */
  const rv = d.querySelector('.reviews');
  d.querySelectorAll('.rev-nav button').forEach(b => b.addEventListener('click', () => {
    if (!rv) return; const c = rv.querySelector('.rev'); const w = c ? c.getBoundingClientRect().width + 12 : 300;
    rv.scrollBy({ left: b.dataset.dir === 'next' ? w : -w, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- pestañas del menú ---------- */
  const tabs = Array.from(d.querySelectorAll('[role="tab"]'));
  function sel(t) {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = d.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => sel(t));
    t.addEventListener('keydown', e => {
      let j = null; if (e.key === 'ArrowRight') j = (i + 1) % tabs.length; if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (j !== null) { e.preventDefault(); tabs[j].focus(); sel(tabs[j]); }
    });
  });

  /* ---------- galería ---------- */
  const items = Array.from(d.querySelectorAll('.gal button'));
  const lb = d.getElementById('lb');
  if (lb && items.length) {
    const stage = lb.querySelector('.lb-stage .ph'), cnt = lb.querySelector('.lb-count');
    let cur = 0, last = null, sx = null;
    const show = i => { cur = (i + items.length) % items.length; stage.innerHTML = items[cur].querySelector('.ph').innerHTML; cnt.textContent = (cur + 1) + ' / ' + items.length; };
    const open = i => { last = d.activeElement; show(i); lb.classList.add('open'); lb.querySelector('.x').focus(); d.body.style.overflow = 'hidden'; };
    const close = () => { lb.classList.remove('open'); d.body.style.overflow = ''; if (last) last.focus(); };
    items.forEach((b, i) => b.addEventListener('click', () => open(i)));
    lb.querySelector('.x').addEventListener('click', close);
    lb.querySelector('.pv').addEventListener('click', () => show(cur - 1));
    lb.querySelector('.nx').addEventListener('click', () => show(cur + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    d.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'Tab') { const f = Array.from(lb.querySelectorAll('button')); const k = f.indexOf(d.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) show(cur + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* ---------- horario: abierto / cerrado (hora de Playa del Carmen) ---------- */
  const H = { 0: [16, 23], 1: [15, 22], 2: null, 3: [15, 22], 4: [15, 22], 5: [16, 23], 6: [16, 23] };
  function updateHours() {
    let wd, mins;
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const g = k => (parts.find(p => p.type === k) || {}).value;
      wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
      mins = parseInt(g('hour'), 10) % 24 * 60 + parseInt(g('minute'), 10);
    } catch (e) { return; }
    const h = H[wd], open = !!h && mins >= h[0] * 60 && mins < h[1] * 60;
    d.querySelectorAll('[data-status]').forEach(s => {
      s.classList.toggle('open', open); s.classList.toggle('closed', !open);
      s.textContent = open ? (lang === 'en' ? 'Open now' : 'Abierto ahora') : (lang === 'en' ? 'Closed now' : 'Cerrado ahora');
    });
    d.querySelectorAll('.hours tr[data-day]').forEach(r => r.classList.toggle('today', Number(r.dataset.day) === wd));
  }
  setInterval(updateHours, 60000);

  /* ---------- botón flotante de WhatsApp ---------- */
  function updateWaLink() {
    const msg = 'Hola, vi su página web y quiero información';
    d.querySelectorAll('[data-wa]').forEach(a => { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); });
  }

  /* ---------- formulario de contacto ---------- */
  const form = d.getElementById('cform');
  if (form) {
    const send = d.getElementById('wa-send'), ok = d.querySelector('.form-ok');
    const msgs = {
      nombre: { es: 'Escribe tu nombre (mínimo 2 letras).', en: 'Please enter your name (at least 2 letters).' },
      mensaje: { es: 'Escribe tu mensaje (mínimo 5 caracteres).', en: 'Please write your message (at least 5 characters).' }
    };
    const check = (f, min) => {
      const v = f.value.trim(), bad = v.length < min, e = d.getElementById(f.id + '-err');
      f.setAttribute('aria-invalid', String(bad)); if (e) e.textContent = bad ? msgs[f.id][lang] : ''; return !bad;
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const n = form.querySelector('#nombre'), m = form.querySelector('#mensaje');
      const a = check(n, 2), b = check(m, 5);
      if (!a) { n.focus(); } else if (!b) { m.focus(); }
      if (!(a && b)) { send.classList.remove('show'); ok.classList.remove('show'); return; }
      const text = 'Hola, soy ' + n.value.trim() + '.\n' + m.value.trim() + '\n\n(Mensaje enviado desde su página web)';
      send.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
      send.classList.add('show'); ok.classList.add('show'); send.focus();
    });
    form.querySelectorAll('input,textarea').forEach(f => f.addEventListener('input', () => { send.classList.remove('show'); ok.classList.remove('show'); }));
  }

  const y = d.getElementById('yr'); if (y) y.textContent = String(new Date().getFullYear());
  applyLang(lang);
}
