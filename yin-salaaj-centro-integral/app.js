{
  const WA = '56981405523';
  const TZ = 'America/Santiago';
  // Horario (minutos desde medianoche): domingo=0 ... sábado=6
  const HOURS = { 0: [540, 900], 1: [540, 1200], 2: [540, 1200], 3: [540, 1200], 4: [540, 1200], 5: [540, 1200], 6: [540, 930] };
  const doc = document.documentElement;
  let lang = 'es';

  /* ---------- Datos de servicios (pendientes de confirmar con el negocio) ---------- */
  const P = (es, en) => ({ es, en, price: '$[PRECIO]', priceEn: '$[PRICE]' });
  const CATS = [
    { es: 'Masajes y corporal', en: 'Massage & body', phEs: '[FOTO: sala de masajes]', phEn: '[PHOTO: massage room]',
      items: [P('Masaje yin', 'Yin massage'), P('Masaje reductivo', 'Body-contouring massage'), P('Ultracavitación', 'Ultracavitation')] },
    { es: 'Faciales', en: 'Facials', phEs: '[FOTO: tratamiento facial]', phEn: '[PHOTO: facial treatment]',
      items: [P('Tratamiento facial', 'Facial treatment'), P('Dermapen', 'Dermapen'), P('Limpieza facial', 'Facial cleansing'), P('Asesoría personalizada de skincare', 'Personalized skincare advice')] },
    { es: 'Bienestar', en: 'Wellness', phEs: '[FOTO: espacio de bienestar]', phEn: '[PHOTO: wellness space]',
      items: [P('Terapia de sueros', 'Serum therapy'), P('Ionic detox', 'Ionic detox'), P('Reiki', 'Reiki')] }
  ];

  const T = (es, en) => (lang === 'en' ? en : es);
  const camIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8.5 6l1.5-2.5h4L15.5 6"/></svg>';
  const arrowIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Idioma ---------- */
  function applyLang(l) {
    lang = l === 'en' ? 'en' : 'es';
    doc.lang = lang;
    document.querySelectorAll('[data-es]').forEach(el => {
      const v = el.getAttribute('data-' + lang);
      if (v !== null) el.innerHTML = v;
    });
    ['aria-label', 'placeholder', 'alt', 'title'].forEach(a => {
      document.querySelectorAll('[data-' + lang + '-' + a + ']').forEach(el => el.setAttribute(a, el.getAttribute('data-' + lang + '-' + a)));
    });
    const b = document.body;
    const t = b.getAttribute('data-title-' + lang);
    if (t) document.title = t;
    const d = b.getAttribute('data-desc-' + lang);
    const md = document.querySelector('meta[name="description"]');
    if (d && md) md.setAttribute('content', d);
    document.querySelectorAll('.lang button').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang)));
    splitWords();
    renderAll();
    updateStatus();
  }
  function initLang() {
    let saved = null;
    try { saved = localStorage.getItem('ysci-lang'); } catch (e) { saved = null; }
    const nav = (navigator.language || 'es').toLowerCase();
    applyLang(saved || (nav.startsWith('es') ? 'es' : 'en'));
    document.querySelectorAll('.lang button').forEach(btn => btn.addEventListener('click', () => {
      try { localStorage.setItem('ysci-lang', btn.dataset.lang); } catch (e) { /* sin almacenamiento */ }
      applyLang(btn.dataset.lang);
    }));
  }

  /* ---------- Título palabra por palabra ---------- */
  function splitWords() {
    document.querySelectorAll('[data-split]').forEach(el => {
      const parts = el.innerHTML.split(/(<em>.*?<\/em>|\s+)/).filter(p => p && !/^\s+$/.test(p));
      el.innerHTML = parts.map((p, i) => '<span class="w" style="animation-delay:' + (0.15 + i * 0.22).toFixed(2) + 's">' + p + '</span>').join(' ');
    });
  }

  /* ---------- Menú ---------- */
  const hdr = document.querySelector('.hdr');
  const onScroll = () => { if (hdr) hdr.classList.toggle('small', window.scrollY > 30); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = document.querySelector('.burger');
  const drawer = document.querySelector('.drawer');
  const scrim = document.querySelector('.scrim');
  function setDrawer(open) {
    if (!drawer || !burger) return;
    drawer.classList.toggle('open', open);
    scrim.classList.toggle('show', open);
    burger.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.querySelectorAll('a,button').forEach(x => { x.tabIndex = open ? 0 : -1; });
    if (open) { const f = drawer.querySelector('a'); if (f) f.focus(); }
  }
  if (burger) {
    setDrawer(false);
    burger.addEventListener('click', () => setDrawer(!drawer.classList.contains('open')));
    scrim.addEventListener('click', () => setDrawer(false));
    const dc = drawer.querySelector('.drawer-close');
    if (dc) dc.addEventListener('click', () => { setDrawer(false); burger.focus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open')) { setDrawer(false); burger.focus(); } });
  }

  /* ---------- Aparición al bajar ---------- */
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function observe() {
    const els = document.querySelectorAll('.rv:not(.in), .stars-anim:not(.in), [data-count]:not(.done)');
    if (!('IntersectionObserver' in window) || reduce) {
      doc.classList.add('no-io');
      els.forEach(el => { el.classList.add('in'); });
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.classList.add('in');
        if (el.hasAttribute('data-count')) countUp(el);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
  }
  function countUp(el) {
    el.classList.add('done');
    const raw = el.textContent.trim();
    const dec = (raw.split('.')[1] || '').length;
    const target = parseFloat(raw.replace(/,/g, ''));
    if (isNaN(target)) return;
    const start = performance.now(), dur = 1800;
    const fmt = v => dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
    const step = now => {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step); else el.textContent = raw;
    };
    requestAnimationFrame(step);
  }

  /* ---------- Parallax portada (solo computadora) ---------- */
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg && !reduce && window.matchMedia('(min-width: 961px) and (pointer: fine)').matches) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 900);
        heroBg.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Abierto / Cerrado ---------- */
  function nowLocal() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return { day: days.indexOf(get('weekday')), h: parseInt(get('hour'), 10), m: parseInt(get('minute'), 10) };
  }
  function updateStatus() {
    const n = nowLocal();
    const mins = n.h * 60 + n.m;
    const hh = HOURS[n.day];
    const open = !!hh && mins >= hh[0] && mins < hh[1];
    document.querySelectorAll('[data-status]').forEach(el => {
      el.classList.toggle('open', open);
      el.classList.toggle('closed', !open);
      el.textContent = open ? T('Abierto ahora', 'Open now') : T('Cerrado ahora', 'Closed now');
    });
    document.querySelectorAll('.hours li[data-day]').forEach(li => li.classList.toggle('today', +li.dataset.day === n.day));
  }
  setInterval(updateStatus, 60000);

  /* ---------- Selector por pasos (inicio) ---------- */
  let selCat = 0;
  function renderSelector() {
    const box = document.getElementById('selector');
    if (!box) return;
    const ch = box.querySelector('.choices');
    ch.innerHTML = CATS.map((c, i) =>
      '<button type="button" class="choice" aria-pressed="' + (i === selCat) + '" data-cat="' + i + '">' +
      '<span class="ph">' + '<span>' + camIcon + esc(T(c.phEs, c.phEn)) + '</span></span>' +
      '<span class="choice-t">' + esc(T(c.es, c.en)) + arrowIcon + '</span></button>').join('');
    ch.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
      selCat = +b.dataset.cat;
      renderSelector();
      const t = box.querySelector('.subs-title');
      if (t && window.innerWidth < 961) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }));
    const c = CATS[selCat];
    box.querySelector('.subs-title').textContent = T('Paso 2 · Elige tu servicio de ', 'Step 2 · Pick your service from ') + T(c.es, c.en);
    box.querySelector('.subs').innerHTML = c.items.map((s, j) =>
      '<div class="sub"><span class="ph">' + '<span>' + camIcon + esc(T('[FOTO]', '[PHOTO]')) + '</span></span><div>' +
      '<div class="sub-name">' + esc(T(s.es, s.en)) + '</div><div class="sub-price">' + esc(T(s.price, s.priceEn)) + '</div>' +
      '<a class="btn btn-primary" href="agendar.html?cat=' + selCat + '&amp;srv=' + j + '">' + esc(T('Agendar ya', 'Book now')) + '</a></div></div>').join('');
    box.querySelectorAll('.step-pill').forEach((p, i) => p.classList.toggle('on', i <= 1));
  }

  /* ---------- Servicios con pestañas ---------- */
  let tabCat = 0;
  function renderTabs() {
    const box = document.getElementById('svc-tabs');
    if (!box) return;
    const tabs = box.querySelector('.tabs');
    tabs.innerHTML = CATS.map((c, i) => '<button type="button" role="tab" class="tab" id="tab-' + i + '" aria-controls="svc-panel" aria-selected="' + (i === tabCat) + '" tabindex="' + (i === tabCat ? 0 : -1) + '">' + esc(T(c.es, c.en)) + '</button>').join('');
    tabs.querySelectorAll('.tab').forEach((b, i) => {
      b.addEventListener('click', () => { tabCat = i; renderTabs(); box.querySelector('#tab-' + i).focus(); });
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          tabCat = (tabCat + (e.key === 'ArrowRight' ? 1 : CATS.length - 1)) % CATS.length;
          renderTabs(); box.querySelector('#tab-' + tabCat).focus();
        }
      });
    });
    const panel = box.querySelector('#svc-panel');
    panel.setAttribute('aria-labelledby', 'tab-' + tabCat);
    panel.innerHTML = '<ul class="price-list">' + CATS[tabCat].items.map((s, j) =>
      '<li><span>' + esc(T(s.es, s.en)) + '</span><span class="pr">' + esc(T(s.price, s.priceEn)) + '</span>' +
      '<a class="btn btn-primary" href="agendar.html?cat=' + tabCat + '&amp;srv=' + j + '">' + esc(T('Agendar', 'Book')) + '</a></li>').join('') + '</ul>';
  }

  /* ---------- Formulario Agendar cita ---------- */
  const form = document.getElementById('book');
  const st = { cat: null, srv: null, time: null };
  function pad(n) { return String(n).padStart(2, '0'); }
  function todayLocal() { return todaySantiago(); }
  function todaySantiago() {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    return p;
  }
  function renderForm() {
    if (!form) return;
    const cats = form.querySelector('#f-cats');
    cats.innerHTML = CATS.map((c, i) =>
      '<button type="button" class="choice" aria-pressed="' + (i === st.cat) + '" data-cat="' + i + '">' +
      '<span class="ph"><span>' + camIcon + esc(T(c.phEs, c.phEn)) + '</span></span>' +
      '<span class="choice-t">' + esc(T(c.es, c.en)) + '</span></button>').join('');
    cats.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
      st.cat = +b.dataset.cat; st.srv = null; renderForm(); clearErr('cat');
      const n = form.querySelector('#f-srv-wrap'); if (n) n.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    }));
    const sw = form.querySelector('#f-srvs');
    if (st.cat === null) {
      sw.innerHTML = '<p class="form-note">' + esc(T('Primero elige una categoría.', 'Pick a category first.')) + '</p>';
    } else {
      sw.innerHTML = CATS[st.cat].items.map((s, j) =>
        '<button type="button" class="choice" aria-pressed="' + (j === st.srv) + '" data-srv="' + j + '">' +
        '<span class="ph"><span>' + camIcon + esc(T('[FOTO: servicio]', '[PHOTO: service]')) + '</span></span>' +
        '<span class="choice-t"><span>' + esc(T(s.es, s.en)) + '<br><small>' + esc(T(s.price, s.priceEn)) + '</small></span></span></button>').join('');
      sw.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => { st.srv = +b.dataset.srv; renderForm(); clearErr('srv'); }));
    }
    renderTimes();
  }
  function renderTimes() {
    if (!form) return;
    const box = form.querySelector('#f-times');
    const date = form.querySelector('#f-date').value;
    if (!date) { box.innerHTML = '<p class="form-note" style="margin:0">' + esc(T('Primero elige una fecha.', 'Pick a date first.')) + '</p>'; return; }
    const isToday = date === todaySantiago();
    const n = nowLocal();
    const nowM = n.h * 60 + n.m;
    const wd = new Date(date + 'T12:00:00').getDay();
    const hh = HOURS[wd];
    let html = '';
    for (let m = hh[0]; m <= hh[1] - 60; m += 30) {
      const lbl = pad(Math.floor(m / 60)) + ':' + pad(m % 60);
      const dis = isToday && m <= nowM + 30;
      if (dis && st.time === lbl) st.time = null;
      html += '<button type="button" class="time" data-t="' + lbl + '" aria-pressed="' + (st.time === lbl) + '"' + (dis ? ' disabled' : '') + '>' + lbl + '</button>';
    }
    box.innerHTML = html;
    box.querySelectorAll('.time').forEach(b => b.addEventListener('click', () => { st.time = b.dataset.t; renderTimes(); clearErr('time'); }));
  }
  function setErr(k, msg) { const e = form.querySelector('[data-err="' + k + '"]'); if (e) { e.textContent = msg; const f = e.closest('.field'); if (f) f.classList.add('err'); } }
  function clearErr(k) { const e = form.querySelector('[data-err="' + k + '"]'); if (e) { e.textContent = ''; const f = e.closest('.field'); if (f) f.classList.remove('err'); } }
  if (form) {
    const qs = new URLSearchParams(location.search);
    const qc = parseInt(qs.get('cat'), 10), qsrv = parseInt(qs.get('srv'), 10);
    if (qc >= 0 && qc < CATS.length) { st.cat = qc; if (qsrv >= 0 && qsrv < CATS[qc].items.length) st.srv = qsrv; }
    const dIn = form.querySelector('#f-date');
    dIn.min = todayLocal();
    dIn.addEventListener('change', () => { clearErr('date'); renderTimes(); hideSend(); });
    form.querySelector('#f-name').addEventListener('input', () => { clearErr('name'); hideSend(); });
    const send = form.querySelector('.send');
    function hideSend() { send.classList.remove('show'); }
    form.addEventListener('click', e => { if (e.target.closest('.choice,.time')) hideSend(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true, first = null;
      const mark = (k, msg, el) => { ok = false; setErr(k, msg); if (!first) first = el; };
      if (st.cat === null) mark('cat', T('Elige una categoría.', 'Choose a category.'), form.querySelector('#f-cats'));
      if (st.srv === null) mark('srv', T('Elige un servicio.', 'Choose a service.'), form.querySelector('#f-srvs'));
      const date = dIn.value;
      if (!date) mark('date', T('Elige una fecha.', 'Choose a date.'), dIn);
      else if (date < todayLocal()) mark('date', T('La fecha no puede ser pasada.', 'The date cannot be in the past.'), dIn);
      if (!st.time && date) mark('time', T('Elige una hora.', 'Choose a time.'), form.querySelector('#f-times'));
      const nameIn = form.querySelector('#f-name');
      const name = nameIn.value.trim();
      if (name.length < 2) mark('name', T('Escribe tu nombre.', 'Enter your name.'), nameIn);
      if (!ok) { hideSend(); if (first) { first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); if (first.focus) first.focus({ preventScroll: true }); } return; }
      const c = CATS[st.cat], s = c.items[st.srv];
      const [y, mo, d] = date.split('-');
      const notes = form.querySelector('#f-notes').value.trim();
      const msg = T('Hola, quiero agendar una cita en Yin Salaaj Centro Integral.', 'Hi, I would like to book an appointment at Yin Salaaj Centro Integral.') + '\n' +
        T('Servicio: ', 'Service: ') + T(c.es, c.en) + ' · ' + T(s.es, s.en) + '\n' +
        T('Fecha: ', 'Date: ') + d + '/' + mo + '/' + y + '\n' +
        T('Hora: ', 'Time: ') + st.time + '\n' +
        T('Nombre: ', 'Name: ') + name +
        (notes ? '\n' + T('Comentarios: ', 'Comments: ') + notes : '');
      const sumEl = form.querySelector('.summary');
      sumEl.innerHTML = '<b>' + esc(T(c.es, c.en) + ' · ' + T(s.es, s.en)) + '</b><br>' + esc(d + '/' + mo + '/' + y + ' · ' + st.time + ' · ' + name);
      const a = send.querySelector('a');
      a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
      send.classList.add('show');
      a.focus({ preventScroll: true });
      send.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  }

  /* ---------- Portada: fundido al cargar ---------- */
  const heroImg = document.querySelector('.hero-photo img');
  if (heroImg) {
    const done = () => heroImg.classList.add('loaded');
    if (heroImg.complete && heroImg.naturalWidth) done(); else { heroImg.addEventListener('load', done); heroImg.addEventListener('error', () => heroImg.remove()); }
  }

  /* ---------- Galería ---------- */
  const lb = document.querySelector('.lb');
  const galItems = Array.from(document.querySelectorAll('.gal button'));
  let gi = 0, lastFocus = null;
  function showLb(i) {
    gi = (i + galItems.length) % galItems.length;
    const src = galItems[gi].querySelector('.ph');
    lb.querySelector('.lb-stage').innerHTML = '<div class="ph">' + src.innerHTML + '</div>';
    lb.querySelector('.lb-count').textContent = (gi + 1) + ' / ' + galItems.length;
  }
  if (lb && galItems.length) {
    galItems.forEach((b, i) => b.addEventListener('click', () => { lastFocus = b; showLb(i); lb.classList.add('open'); lb.querySelector('.lb-close').focus(); }));
    const close = () => { lb.classList.remove('open'); if (lastFocus) lastFocus.focus(); };
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => showLb(gi - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => showLb(gi + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') showLb(gi + 1);
      if (e.key === 'ArrowLeft') showLb(gi - 1);
    });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) showLb(gi + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  function renderAll() {
    renderSelector();
    renderTabs();
    renderForm();
    if (lb && lb.classList.contains('open')) showLb(gi);
  }

  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  initLang();
  observe();
}
