{
  const doc = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 'es';

  /* ---------- Idioma ---------- */
  const ATTRS = ['content', 'placeholder', 'aria-label', 'alt'];
  const txtEls = Array.from(document.querySelectorAll('[data-en]'));
  txtEls.forEach(el => { el.dataset.es = el.tagName === 'TITLE' ? el.textContent : el.innerHTML; });
  const attrEls = [];
  ATTRS.forEach(at => {
    document.querySelectorAll('[data-en-' + at + ']').forEach(el => {
      el.setAttribute('data-es-' + at, el.getAttribute(at) || '');
      attrEls.push([el, at]);
    });
  });
  const langHooks = [];

  function setLang(l, save) {
    lang = l === 'en' ? 'en' : 'es';
    doc.lang = lang;
    txtEls.forEach(el => {
      const v = lang === 'en' ? el.dataset.en : el.dataset.es;
      if (el.tagName === 'TITLE') el.textContent = v; else el.innerHTML = v;
    });
    attrEls.forEach(([el, at]) => el.setAttribute(at, el.getAttribute('data-' + lang + '-' + at)));
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    if (save) { try { localStorage.setItem('arcos-lang', lang); } catch (e) {} }
    langHooks.forEach(fn => fn());
  }

  let initial = null;
  try { initial = localStorage.getItem('arcos-lang'); } catch (e) {}
  if (initial !== 'es' && initial !== 'en') {
    const nl = (navigator.language || 'es').toLowerCase();
    initial = nl.indexOf('es') === 0 ? 'es' : 'en';
  }
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang, true)));

  /* ---------- Título palabra por palabra ---------- */
  const ht = document.getElementById('heroTitle');
  if (ht) {
    const words = ht.textContent.trim().split(/\s+/);
    ht.setAttribute('aria-label', ht.textContent.trim());
    ht.innerHTML = words.map((w, i) => '<span class="w" aria-hidden="true" style="animation-delay:' + (0.15 + i * 0.28).toFixed(2) + 's">' + w + '</span>').join(' ');
  }

  /* ---------- Menú ---------- */
  const hdr = document.getElementById('hdr');
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  function setHdrH() { if (hdr) doc.style.setProperty('--hdr-h', Math.round(hdr.getBoundingClientRect().bottom) + 'px'); }
  function closeNav() {
    if (!nav) return;
    nav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', lang === 'en' ? 'Open menu' : 'Abrir menú');
    document.body.style.overflow = '';
  }
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      setHdrH();
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? (lang === 'en' ? 'Close menu' : 'Cerrar menú') : (lang === 'en' ? 'Open menu' : 'Abrir menú'));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeNav(); burger.focus(); } });
    window.addEventListener('resize', () => { if (window.innerWidth > 1060) closeNav(); });
  }

  /* ---------- Cabecera al bajar + parallax ---------- */
  const media = document.getElementById('heroMedia');
  const desk = window.matchMedia('(min-width: 900px)');
  let ticking = false;
  function onScroll() {
    const y = window.scrollY || 0;
    if (hdr) hdr.classList.toggle('small', y > 40);
    if (media) media.style.transform = (!reduce && desk.matches && y < window.innerHeight * 1.2) ? 'translate3d(0,' + (y * 0.28).toFixed(1) + 'px,0)' : '';
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Aparición al bajar ---------- */
  const rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    doc.classList.add('io');
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(el => io.observe(el));
  }

  /* ---------- Contadores ---------- */
  const counts = document.querySelectorAll('.count');
  if (counts.length && 'IntersectionObserver' in window && !reduce) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        co.unobserve(en.target);
        const el = en.target, to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10);
        const t0 = performance.now(), dur = 2000;
        const step = now => {
          const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
          el.textContent = (to * e).toFixed(dec);
          if (p < 1) requestAnimationFrame(step); else el.textContent = to.toFixed(dec);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    counts.forEach(c => co.observe(c));
  }

  /* ---------- Horario / Abierto ahora ---------- */
  // 0 = domingo; minutos desde medianoche
  const HOURS = { 0: [540, 1260], 1: [540, 1290], 2: [540, 1290], 3: [540, 1290], 4: [540, 1290], 5: [540, 1290], 6: [540, 1290] };
  function nowCancun() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day: day, min: parseInt(get('hour'), 10) % 24 * 60 + parseInt(get('minute'), 10) };
  }
  function fmt(m) { return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
  function renderStatus() {
    const n = nowCancun();
    const h = HOURS[n.day];
    const open = n.min >= h[0] && n.min < h[1];
    let msg;
    if (open) msg = lang === 'en' ? 'Open now · closes at ' + fmt(h[1]) : 'Abierto ahora · cierra a las ' + fmt(h[1]);
    else if (n.min < h[0]) msg = lang === 'en' ? 'Closed · opens today at ' + fmt(h[0]) : 'Cerrado · abre hoy a las ' + fmt(h[0]);
    else msg = lang === 'en' ? 'Closed · opens tomorrow at ' + fmt(HOURS[(n.day + 1) % 7][0]) : 'Cerrado · abre mañana a las ' + fmt(HOURS[(n.day + 1) % 7][0]);
    document.querySelectorAll('[data-status]').forEach(s => {
      s.classList.toggle('is-open', open);
      s.classList.toggle('is-closed', !open);
      s.querySelector('.status-t').textContent = msg;
    });
    document.querySelectorAll('.hours tr[data-day]').forEach(tr => tr.classList.toggle('today', parseInt(tr.dataset.day, 10) === n.day));
  }
  if (document.querySelector('[data-status], .hours')) { langHooks.push(renderStatus); setInterval(renderStatus, 60000); }

  /* ---------- Pestañas ---------- */
  const tabs = Array.from(document.querySelectorAll('[role=tab]'));
  function selectTab(t, focus) {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); selectTab(tabs[(i + 1) % tabs.length], true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); selectTab(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
  });

  /* ---------- Galería ---------- */
  const lb = document.getElementById('lb');
  if (lb) {
    const items = Array.from(document.querySelectorAll('.g-btn'));
    const txt = document.getElementById('lbTxt'), cap = document.getElementById('lbCap'), fig = document.getElementById('lbFig');
    let cur = 0, last = null;
    const show = i => {
      cur = (i + items.length) % items.length;
      const b = items[cur];
      const d = lang === 'en' ? b.dataset.enD : b.dataset.esD;
      txt.textContent = (lang === 'en' ? '[PHOTO: ' : '[FOTO: ') + d + ']';
      cap.textContent = (cur + 1) + ' / ' + items.length;
    };
    const open = i => { last = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; document.getElementById('lbClose').focus(); };
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); };
    items.forEach((b, i) => b.addEventListener('click', () => open(i)));
    document.getElementById('lbClose').addEventListener('click', close);
    document.getElementById('lbPrev').addEventListener('click', () => show(cur - 1));
    document.getElementById('lbNext').addEventListener('click', () => show(cur + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'Tab') {
        const f = Array.from(lb.querySelectorAll('button'));
        const first = f[0], lastB = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastB.focus(); }
        else if (!e.shiftKey && document.activeElement === lastB) { e.preventDefault(); first.focus(); }
      }
    });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchmove', e => { if (sx !== null && !reduce) fig.style.transform = 'translateX(' + (e.touches[0].clientX - sx) * 0.5 + 'px)'; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      fig.style.transform = '';
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
      sx = null;
    });
    langHooks.push(() => { if (!lb.hidden) show(cur); });
  }

  /* ---------- Formulario para agendar ---------- */
  const form = document.getElementById('bookForm');
  if (form) {
    const fServ = document.getElementById('f-serv'), fDate = document.getElementById('f-date'), fTime = document.getElementById('f-time'), fName = document.getElementById('f-name');
    const ready = document.getElementById('ready'), waSend = document.getElementById('waSend');
    const pad = n => String(n).padStart(2, '0');
    const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    fDate.min = todayStr();

    function fillTimes() {
      const prev = fTime.value;
      const v = fDate.value;
      fTime.innerHTML = '';
      const first = document.createElement('option');
      first.value = '';
      if (!v || v < todayStr()) {
        first.textContent = lang === 'en' ? 'Choose a date first' : 'Primero elige la fecha';
        fTime.appendChild(first);
        return;
      }
      first.textContent = lang === 'en' ? 'Choose a time' : 'Elige una hora';
      fTime.appendChild(first);
      const p = v.split('-');
      const day = new Date(+p[0], +p[1] - 1, +p[2]).getDay();
      const h = HOURS[day];
      let start = h[0];
      if (v === todayStr()) { const n = nowCancun(); start = Math.max(start, Math.ceil((n.min + 30) / 30) * 30); }
      let count = 0;
      for (let m = start; m <= h[1] - 30; m += 30) {
        const o = document.createElement('option');
        o.value = o.textContent = pad(Math.floor(m / 60)) + ':' + pad(m % 60);
        fTime.appendChild(o);
        count++;
      }
      if (!count) first.textContent = lang === 'en' ? 'No times left today' : 'Ya no hay horarios hoy';
      if (prev && Array.from(fTime.options).some(o => o.value === prev)) fTime.value = prev;
    }
    fDate.addEventListener('change', () => { fillTimes(); ready.hidden = true; });
    [fServ, fTime, fName].forEach(el => el.addEventListener('input', () => { el.closest('.field').classList.remove('bad'); ready.hidden = true; }));
    fDate.addEventListener('input', () => fDate.closest('.field').classList.remove('bad'));
    langHooks.push(fillTimes);

    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = [];
      if (!fServ.value) bad.push(fServ);
      if (!fDate.value || fDate.value < todayStr()) bad.push(fDate);
      if (!fTime.value) bad.push(fTime);
      if (fName.value.trim().length < 2) bad.push(fName);
      [fServ, fDate, fTime, fName].forEach(el => el.closest('.field').classList.toggle('bad', bad.indexOf(el) > -1));
      if (bad.length) { ready.hidden = true; bad[0].focus(); return; }
      const p = fDate.value.split('-');
      const date = p[2] + '/' + p[1] + '/' + p[0];
      const serv = fServ.options[fServ.selectedIndex].textContent;
      const msg = lang === 'en'
        ? 'Hello, I’d like to book an appointment at Arcos Jr. Barbershop.\nService: ' + serv + '\nDate: ' + date + '\nTime: ' + fTime.value + '\nName: ' + fName.value.trim()
        : 'Hola, quiero agendar una cita en Arcos Jr. Barbershop.\nServicio: ' + serv + '\nFecha: ' + date + '\nHora: ' + fTime.value + '\nNombre: ' + fName.value.trim();
      waSend.href = 'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(msg);
      ready.hidden = false;
      waSend.focus();
    });
  }

  const yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  setLang(initial, false);
  setHdrH();
  window.addEventListener('resize', setHdrH);
}
