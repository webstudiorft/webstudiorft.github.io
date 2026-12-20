{
  const WA = '56998819578';
  const TZ = 'America/Santiago';
  /* Horario del perfil: dom y mié a sáb 10:00–20:30; cerrado lunes y martes (0 = domingo) */
  const HOURS = { 0: ['10:00', '20:30'], 3: ['10:00', '20:30'], 4: ['10:00', '20:30'], 5: ['10:00', '20:30'], 6: ['10:00', '20:30'] };
  const doc = document.documentElement;
  let lang = 'es';

  /* ---------- Carta del perfil (precios por confirmar) ---------- */
  const P = { es: '$[PRECIO]', en: '$[PRICE]' };
  const CATS = [
    { es: 'Café', en: 'Coffee', phEs: '[FOTO: café espresso]', phEn: '[PHOTO: espresso coffee]',
      items: [
        { es: 'Café espresso', en: 'Espresso coffee', phEs: '[FOTO: espresso]', phEn: '[PHOTO: espresso]' },
        { es: 'Café con alternativas de leche', en: 'Coffee with milk alternatives', phEs: '[FOTO: café con leche vegetal]', phEn: '[PHOTO: coffee with plant milk]' }
      ] },
    { es: 'Batidos', en: 'Smoothies', phEs: '[FOTO: batido]', phEn: '[PHOTO: smoothie]',
      items: [{ es: 'Batidos', en: 'Smoothies', phEs: '[FOTO: batido]', phEn: '[PHOTO: smoothie]' }] },
    { es: 'Tortas', en: 'Cakes', phEs: '[FOTO: tortas]', phEn: '[PHOTO: cakes]',
      items: [
        { es: 'Tortas', en: 'Cakes', phEs: '[FOTO: tortas]', phEn: '[PHOTO: cakes]' },
        { es: 'Cheesecake de frutos rojos', en: 'Mixed berry cheesecake', phEs: '[FOTO: cheesecake de frutos rojos]', phEn: '[PHOTO: mixed berry cheesecake]' }
      ] },
    { es: 'Opciones veganas', en: 'Vegan options', phEs: '[FOTO: hamburguesa A.P.V]', phEn: '[PHOTO: A.P.V burger]',
      items: [{ es: 'Hamburguesa A.P.V (vegana)', en: 'A.P.V burger (vegan)', phEs: '[FOTO: hamburguesa A.P.V]', phEn: '[PHOTO: A.P.V burger]' }] }
  ];

  const T = (es, en) => (lang === 'en' ? en : es);
  const camIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8.5 6l1.5-2.5h4L15.5 6"/></svg>';
  const arrowIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Imagen de portada: aparece al terminar de cargar ---------- */
  document.querySelectorAll('.hero-photo img').forEach(img => {
    const done = () => img.classList.add('loaded');
    if (img.complete && img.naturalWidth) done();
    else img.addEventListener('load', done, { once: true });
  });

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
    try { saved = localStorage.getItem('forestal-lang'); } catch (e) { saved = null; }
    const nav = (navigator.language || 'es').toLowerCase();
    applyLang(saved || (nav.startsWith('es') ? 'es' : 'en'));
    document.querySelectorAll('.lang button').forEach(btn => btn.addEventListener('click', () => {
      try { localStorage.setItem('forestal-lang', btn.dataset.lang); } catch (e) { /* sin almacenamiento */ }
      applyLang(btn.dataset.lang);
    }));
  }

  /* ---------- Título palabra por palabra ---------- */
  function splitWords() {
    document.querySelectorAll('[data-split]').forEach(el => {
      const parts = el.innerHTML.split(/(<em>.*?<\/em>|\s+)/).filter(p => p && !/^\s+$/.test(p));
      el.innerHTML = parts.map((p, i) => '<span class="w" style="animation-delay:' + (0.2 + i * 0.35).toFixed(2) + 's">' + p + '</span>').join(' ');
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
        heroBg.style.transform = 'translate3d(0,' + (y * 0.22) + 'px,0)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Abierto / Cerrado (hora de Santiago) ---------- */
  const toM = s => { const [a, b] = s.split(':'); return +a * 60 + +b; };
  function nowLocal() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return { day: days.indexOf(get('weekday')), h: parseInt(get('hour'), 10), m: parseInt(get('minute'), 10) };
  }
  function updateStatus() {
    const n = nowLocal();
    const h = HOURS[n.day];
    const mins = n.h * 60 + n.m;
    const open = !!h && mins >= toM(h[0]) && mins < toM(h[1]);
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
      '<span class="ph"><span>' + camIcon + esc(T(c.phEs, c.phEn)) + '</span></span>' +
      '<span class="choice-t">' + esc(T(c.es, c.en)) + arrowIcon + '</span></button>').join('');
    ch.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
      selCat = +b.dataset.cat;
      renderSelector();
      const t = box.querySelector('.subs-title');
      if (t && window.innerWidth < 961) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }));
    const c = CATS[selCat];
    box.querySelector('.subs-title').textContent = T('Paso 2 · ¿Qué te provoca de ', 'Step 2 · What are you craving from ') + T(c.es, c.en) + '?';
    box.querySelector('.subs').innerHTML = c.items.map((s, j) =>
      '<div class="sub"><span class="ph"><span>' + camIcon + esc(T(s.phEs, s.phEn)) + '</span></span><div>' +
      '<div class="sub-name">' + esc(T(s.es, s.en)) + '</div><div class="sub-price">' + esc(T(P.es, P.en)) + '</div>' +
      '<a class="btn btn-primary" href="reservar.html?cat=' + selCat + '&amp;item=' + j + '">' + esc(T('Reservar ya', 'Book now')) + '</a></div></div>').join('');
  }

  /* ---------- Carta con pestañas ---------- */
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
    panel.innerHTML = '<ul class="price-list np">' + CATS[tabCat].items.map(s =>
      '<li><span>' + esc(T(s.es, s.en)) + '</span><span class="pr">' + esc(T(P.es, P.en)) + '</span></li>').join('') + '</ul>' +
      '<div class="price-cta"><a class="btn btn-pri btn-sm" href="reservar.html?cat=' + tabCat + '">' + esc(T('Reservar mesa', 'Book a table')) + '</a></div>';
  }

  /* ---------- Opiniones (carrusel) ---------- */
  const revs = document.querySelector('.revs');
  let ri = 0, rTimer = null;
  function showRev(i) {
    if (!revs) return;
    const items = revs.querySelectorAll('.rev');
    ri = (i + items.length) % items.length;
    revs.querySelector('.rev-track').style.transform = 'translateX(' + (-ri * 100) + '%)';
    items.forEach((it, k) => it.setAttribute('aria-hidden', String(k !== ri)));
    revs.querySelectorAll('.rev-dots button').forEach((d, k) => d.setAttribute('aria-current', String(k === ri)));
  }
  if (revs) {
    const n = revs.querySelectorAll('.rev').length;
    const dots = revs.querySelector('.rev-dots');
    for (let k = 0; k < n; k++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-es-aria-label', 'Opinión ' + (k + 1));
      b.setAttribute('data-en-aria-label', 'Review ' + (k + 1));
      b.setAttribute('aria-label', 'Opinión ' + (k + 1));
      b.addEventListener('click', () => { stopAuto(); showRev(k); });
      dots.appendChild(b);
    }
    const stopAuto = () => { if (rTimer) { clearInterval(rTimer); rTimer = null; } };
    revs.querySelector('.rev-prev').addEventListener('click', () => { stopAuto(); showRev(ri - 1); });
    revs.querySelector('.rev-next').addEventListener('click', () => { stopAuto(); showRev(ri + 1); });
    let sx = null;
    revs.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    revs.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) { stopAuto(); showRev(ri + (dx < 0 ? 1 : -1)); }
      sx = null;
    });
    revs.addEventListener('focusin', stopAuto);
    if (!reduce) rTimer = setInterval(() => showRev(ri + 1), 7000);
    showRev(0);
  }

  /* ---------- Formulario Reservar mesa ---------- */
  const form = document.getElementById('book');
  const st = { ppl: null, cat: null, item: null };
  function todayLocal() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  }
  function renderForm() {
    if (!form) return;
    const pp = form.querySelector('#f-ppl');
    pp.innerHTML = ['1', '2', '3', '4', '5', '6+'].map(v => '<button type="button" aria-pressed="' + (st.ppl === v) + '" data-v="' + v + '">' + v + '</button>').join('');
    pp.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { st.ppl = b.dataset.v; renderForm(); clearErr('ppl'); hideSend(); }));
    const cats = form.querySelector('#f-cats');
    cats.innerHTML = CATS.map((c, i) =>
      '<button type="button" class="choice" aria-pressed="' + (i === st.cat) + '" data-cat="' + i + '">' +
      '<span class="ph"><span>' + camIcon + esc(T(c.phEs, c.phEn)) + '</span></span>' +
      '<span class="choice-t">' + esc(T(c.es, c.en)) + '</span></button>').join('');
    cats.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
      const c = +b.dataset.cat;
      if (st.cat === c) { st.cat = null; st.item = null; } else { st.cat = c; st.item = CATS[c].items.length === 1 ? 0 : null; }
      renderForm(); hideSend();
    }));
    const sw = form.querySelector('#f-items');
    if (st.cat === null) {
      sw.innerHTML = '<p class="form-note">' + esc(T('Opcional: elige una categoría si quieres dejarnos tu antojo anotado.', 'Optional: pick a category if you want us to note your craving.')) + '</p>';
    } else {
      sw.innerHTML = CATS[st.cat].items.map((s, j) =>
        '<button type="button" class="choice" aria-pressed="' + (j === st.item) + '" data-item="' + j + '">' +
        '<span class="ph"><span>' + camIcon + esc(T(s.phEs, s.phEn)) + '</span></span>' +
        '<span class="choice-t">' + esc(T(s.es, s.en)) + '</span></button>').join('');
      sw.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => { st.item = +b.dataset.item; renderForm(); hideSend(); }));
    }
  }
  function setErr(k, msg) { const e = form.querySelector('[data-err="' + k + '"]'); if (e) { e.textContent = msg; const f = e.closest('.field'); if (f) f.classList.add('err'); } }
  function clearErr(k) { const e = form.querySelector('[data-err="' + k + '"]'); if (e) { e.textContent = ''; const f = e.closest('.field'); if (f) f.classList.remove('err'); } }
  let hideSend = () => {};
  if (form) {
    const qs = new URLSearchParams(location.search);
    const qc = parseInt(qs.get('cat'), 10), qi = parseInt(qs.get('item'), 10);
    if (qc >= 0 && qc < CATS.length) { st.cat = qc; if (qi >= 0 && qi < CATS[qc].items.length) st.item = qi; else if (CATS[qc].items.length === 1) st.item = 0; }
    const dIn = form.querySelector('#f-date');
    const tIn = form.querySelector('#f-time');
    const send = form.querySelector('.send');
    hideSend = () => send.classList.remove('show');
    dIn.min = todayLocal();
    dIn.addEventListener('change', () => { clearErr('date'); hideSend(); });
    tIn.addEventListener('change', () => { clearErr('time'); hideSend(); });
    form.querySelector('#f-name').addEventListener('input', () => { clearErr('name'); hideSend(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true, first = null;
      const mark = (k, msg, el) => { ok = false; setErr(k, msg); if (!first) first = el; };
      const date = dIn.value, today = todayLocal();
      let dow = null;
      if (!date) mark('date', T('Elige una fecha.', 'Choose a date.'), dIn);
      else if (date < today) mark('date', T('La fecha no puede ser pasada.', 'The date cannot be in the past.'), dIn);
      else {
        const [yy, mm, dd] = date.split('-').map(Number);
        dow = new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay();
        if (!HOURS[dow]) mark('date', T('Ese día estamos cerrados (lunes y martes). Elige otro día.', 'We are closed that day (Monday and Tuesday). Choose another day.'), dIn);
      }
      const time = tIn.value;
      if (!time) mark('time', T('Elige una hora.', 'Choose a time.'), tIn);
      else {
        const [hh, mi] = time.split(':').map(Number), tm = hh * 60 + mi;
        if (tm < toM('10:00') || tm >= toM('20:30')) mark('time', T('Atendemos de 10:00 a 20:30.', 'We are open 10:00 to 20:30.'), tIn);
        else if (date === today) {
          const n = nowLocal();
          if (tm <= n.h * 60 + n.m) mark('time', T('Esa hora ya pasó. Elige una más tarde.', 'That time has passed. Choose a later one.'), tIn);
        }
      }
      if (!st.ppl) mark('ppl', T('Elige cuántas personas.', 'Choose how many people.'), form.querySelector('#f-ppl button'));
      const nameIn = form.querySelector('#f-name');
      const name = nameIn.value.trim();
      if (name.length < 2) mark('name', T('Escribe tu nombre.', 'Enter your name.'), nameIn);
      if (!ok) { hideSend(); if (first) { first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); if (first.focus) first.focus({ preventScroll: true }); } return; }
      const [y, mo, d] = date.split('-');
      const notes = form.querySelector('#f-notes').value.trim();
      const crav = st.cat !== null ? (st.item !== null ? T(CATS[st.cat].items[st.item].es, CATS[st.cat].items[st.item].en) : T(CATS[st.cat].es, CATS[st.cat].en)) : '';
      const msg = T('Hola, quiero reservar una mesa en Café Forestal.', 'Hi, I would like to book a table at Café Forestal.') + '\n' +
        T('Fecha: ', 'Date: ') + d + '/' + mo + '/' + y + '\n' +
        T('Hora: ', 'Time: ') + time + '\n' +
        T('Personas: ', 'People: ') + st.ppl + '\n' +
        T('Nombre: ', 'Name: ') + name +
        (crav ? '\n' + T('Antojo: ', 'Craving: ') + crav : '') +
        (notes ? '\n' + T('Comentarios: ', 'Comments: ') + notes : '');
      form.querySelector('.summary').innerHTML = '<b>' + esc(d + '/' + mo + '/' + y + ' · ' + time) + '</b><br>' + esc(st.ppl + ' ' + T('personas', 'people') + ' · ' + name) + (crav ? '<br>' + esc(crav) : '');
      const a = send.querySelector('a');
      a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
      send.classList.add('show');
      a.focus({ preventScroll: true });
      send.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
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
