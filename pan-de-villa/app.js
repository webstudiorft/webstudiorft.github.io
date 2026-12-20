{
  const WA = '56968758876';
  const TZ = 'America/Santiago';
  const OPEN = ['09:00', '19:30'];
  const HOURS = { 1: OPEN, 2: OPEN, 3: OPEN, 4: OPEN, 5: OPEN }; // 0 = domingo; sábado y domingo cerrado
  const doc = document.documentElement;
  let lang = 'es';

  /* ---------- Productos mencionados en el perfil (precios por confirmar) ---------- */
  const P = { es: '$[PRECIO]', en: '$[PRICE]' };
  const CATS = [
    { es: 'Panes de masa madre', en: 'Sourdough breads', phEs: '[FOTO: panes de masa madre]', phEn: '[PHOTO: sourdough breads]',
      items: [
        { es: 'Pan de masa madre', en: 'Sourdough bread', phEs: '[FOTO: pan de masa madre]', phEn: '[PHOTO: sourdough bread]' },
        { es: 'Focaccia', en: 'Focaccia', phEs: '[FOTO: focaccia]', phEn: '[PHOTO: focaccia]' },
        { es: 'Pan de aceitunas', en: 'Olive bread', phEs: '[FOTO: pan de aceitunas]', phEn: '[PHOTO: olive bread]' }
      ] },
    { es: 'Dulces', en: 'Sweets', phEs: '[FOTO: palmeritas y alfajores]', phEn: '[PHOTO: palmiers and alfajores]',
      items: [
        { es: 'Palmeritas', en: 'Palmiers', phEs: '[FOTO: palmeritas]', phEn: '[PHOTO: palmiers]' },
        { es: 'Alfajor de naranja y chocolate', en: 'Orange and chocolate alfajor', phEs: '[FOTO: alfajor de naranja y chocolate]', phEn: '[PHOTO: orange and chocolate alfajor]' }
      ] },
    { es: 'Opciones veganas', en: 'Vegan options', phEs: '[FOTO: dulces veganos]', phEn: '[PHOTO: vegan sweets]',
      items: [{ es: 'Dulces veganos', en: 'Vegan sweets', phEs: '[FOTO: dulces veganos]', phEn: '[PHOTO: vegan sweets]' }] },
    { es: 'Café', en: 'Coffee', phEs: '[FOTO: café]', phEn: '[PHOTO: coffee]',
      items: [{ es: 'Café', en: 'Coffee', phEs: '[FOTO: taza de café]', phEn: '[PHOTO: cup of coffee]' }] }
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
    renderDots();
  }
  function initLang() {
    let saved = null;
    try { saved = localStorage.getItem('pdv-lang'); } catch (e) { saved = null; }
    const nav = (navigator.language || 'es').toLowerCase();
    applyLang(saved || (nav.startsWith('es') ? 'es' : 'en'));
    document.querySelectorAll('.lang button').forEach(btn => btn.addEventListener('click', () => {
      try { localStorage.setItem('pdv-lang', btn.dataset.lang); } catch (e) { /* sin almacenamiento */ }
      applyLang(btn.dataset.lang);
    }));
  }

  /* ---------- Título palabra por palabra ---------- */
  function splitWords() {
    document.querySelectorAll('[data-split]').forEach(el => {
      const parts = el.innerHTML.split(/(<em>.*?<\/em>|\s+)/).filter(p => p && !/^\s+$/.test(p));
      el.innerHTML = parts.map((p, i) => '<span class="w" style="animation-delay:' + (0.2 + i * 0.3).toFixed(2) + 's">' + p + '</span>').join(' ');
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
  function nowLocal() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return { day: days.indexOf(get('weekday')), h: parseInt(get('hour'), 10), m: parseInt(get('minute'), 10) };
  }
  function updateStatus() {
    const n = nowLocal();
    document.querySelectorAll('[data-status]').forEach(el => {
      if (!HOURS) {
        el.classList.remove('open', 'closed');
        el.textContent = T('[Horario por confirmar]', '[Hours to be confirmed]');
        return;
      }
      const h = HOURS[n.day];
      const toM = s => { const [a, b] = s.split(':'); return +a * 60 + +b; };
      const mins = n.h * 60 + n.m;
      const open = !!h && mins >= toM(h[0]) && mins < toM(h[1]);
      el.classList.toggle('open', open);
      el.classList.toggle('closed', !open);
      el.textContent = open ? T('Abierto ahora', 'Open now') : T('Cerrado ahora', 'Closed now');
    });
  }
  function markToday() {
    const n = nowLocal();
    document.querySelectorAll('.hours li').forEach(li => li.classList.toggle('today', +li.dataset.day === n.day));
  }
  markToday();
  setInterval(() => { updateStatus(); markToday(); }, 60000);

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
    box.querySelector('.subs-title').textContent = T('Paso 2 · Elige en ', 'Step 2 · Pick from ') + T(c.es, c.en);
    box.querySelector('.subs').innerHTML = c.items.map((s, j) =>
      '<div class="sub"><span class="ph"><span>' + camIcon + esc(T(s.phEs, s.phEn)) + '</span></span><div>' +
      '<div class="sub-name">' + esc(T(s.es, s.en)) + '</div><div class="sub-price">' + esc(T(P.es, P.en)) + '</div>' +
      '<a class="btn btn-main" href="pedidos.html?item=' + selCat + '-' + j + '">' + esc(T('Pedir ya', 'Order now')) + '</a></div></div>').join('');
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
      '<li><span>' + esc(T(s.es, s.en)) + '</span><span class="pr">' + esc(T(P.es, P.en)) + '</span>' +
      '<a class="btn btn-main" href="pedidos.html?item=' + tabCat + '-' + j + '">' + esc(T('Pedir', 'Order')) + '</a></li>').join('') + '</ul>';
  }

  /* ---------- Formulario de pedido ---------- */
  const form = document.getElementById('order');
  const st = { cat: null, items: [] };
  const nameOf = k => { const [c, i] = k.split('-').map(Number); return T(CATS[c].items[i].es, CATS[c].items[i].en); };
  function todayLocal() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  }
  function renderForm() {
    if (!form) return;
    const cats = form.querySelector('#f-cats');
    cats.innerHTML = CATS.map((c, i) =>
      '<button type="button" class="choice" aria-pressed="' + (i === st.cat) + '" data-cat="' + i + '">' +
      '<span class="ph"><span>' + camIcon + esc(T(c.phEs, c.phEn)) + '</span></span>' +
      '<span class="choice-t">' + esc(T(c.es, c.en)) + '</span></button>').join('');
    cats.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
      st.cat = +b.dataset.cat; renderForm(); clearErr('cat');
      const n = form.querySelector('#f-srv-wrap'); if (n) n.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    }));
    const sw = form.querySelector('#f-items');
    if (st.cat === null) {
      sw.innerHTML = '<p class="form-note">' + esc(T('Primero elige una categoría.', 'Pick a category first.')) + '</p>';
    } else {
      sw.innerHTML = CATS[st.cat].items.map((s, j) => {
        const k = st.cat + '-' + j;
        return '<button type="button" class="choice" aria-pressed="' + st.items.includes(k) + '" data-k="' + k + '">' +
          '<span class="ph"><span>' + camIcon + esc(T(s.phEs, s.phEn)) + '</span></span>' +
          '<span class="choice-t"><span>' + esc(T(s.es, s.en)) + '<br><small>' + esc(T(P.es, P.en)) + '</small></span></span></button>';
      }).join('');
      sw.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.k;
        st.items = st.items.includes(k) ? st.items.filter(x => x !== k) : st.items.concat(k);
        renderForm(); clearErr('items');
      }));
    }
    const cart = form.querySelector('.cart');
    cart.innerHTML = st.items.length ? '<span class="form-note" style="margin:0;align-self:center">' + esc(T('Tu pedido:', 'Your order:')) + '</span>' + st.items.map(k =>
      '<span class="chip">' + esc(nameOf(k)) + '<button type="button" data-rm="' + k + '" aria-label="' + esc(T('Quitar ', 'Remove ') + nameOf(k)) + '">×</button></span>').join('') : '';
    cart.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { st.items = st.items.filter(x => x !== b.dataset.rm); renderForm(); }));
  }
  function setErr(k, msg) { const e = form.querySelector('[data-err="' + k + '"]'); if (e) { e.textContent = msg; const f = e.closest('.field'); if (f) f.classList.add('err'); } }
  function clearErr(k) { const e = form.querySelector('[data-err="' + k + '"]'); if (e) { e.textContent = ''; const f = e.closest('.field'); if (f) f.classList.remove('err'); } }
  if (form) {
    const qs = new URLSearchParams(location.search);
    const q = (qs.get('item') || '').match(/^(\d+)-(\d+)$/);
    if (q && CATS[+q[1]] && CATS[+q[1]].items[+q[2]]) { st.cat = +q[1]; st.items = [q[1] + '-' + q[2]]; }
    const dIn = form.querySelector('#f-date');
    const tIn = form.querySelector('#f-time');
    const send = form.querySelector('.send');
    const hideSend = () => send.classList.remove('show');
    dIn.min = todayLocal();
    dIn.addEventListener('change', () => { clearErr('date'); hideSend(); });
    tIn.addEventListener('change', () => { clearErr('time'); hideSend(); });
    form.querySelector('#f-name').addEventListener('input', () => { clearErr('name'); hideSend(); });
    form.addEventListener('click', e => { if (e.target.closest('.choice') || e.target.closest('[data-rm]')) hideSend(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      ['cat', 'items', 'date', 'time', 'name'].forEach(clearErr);
      let ok = true, first = null;
      const mark = (k, msg, el) => { ok = false; setErr(k, msg); if (!first) first = el; };
      if (!st.items.length) {
        if (st.cat === null) mark('cat', T('Elige una categoría.', 'Choose a category.'), form.querySelector('#f-cats'));
        mark('items', T('Elige al menos un producto.', 'Choose at least one product.'), form.querySelector('#f-items'));
      }
      const date = dIn.value, today = todayLocal();
      if (!date) mark('date', T('Elige un día.', 'Choose a day.'), dIn);
      else if (date < today) mark('date', T('La fecha no puede ser pasada.', 'The date cannot be in the past.'), dIn);
      else {
        const wd = new Date(date + 'T12:00:00Z').getUTCDay();
        if (!HOURS[wd]) mark('date', T('Sábado y domingo estamos cerrados. Elige de lunes a viernes.', 'We are closed on Saturday and Sunday. Choose Monday to Friday.'), dIn);
      }
      const time = tIn.value;
      const toM = s => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
      if (!time) mark('time', T('Elige una hora.', 'Choose a time.'), tIn);
      else if (toM(time) < toM(OPEN[0]) || toM(time) > toM(OPEN[1])) mark('time', T('Elige una hora entre 9:00 y 19:30.', 'Choose a time between 9:00 and 19:30.'), tIn);
      else if (date === today) {
        const n = nowLocal();
        if (toM(time) <= n.h * 60 + n.m) mark('time', T('Esa hora ya pasó. Elige una más tarde.', 'That time has passed. Choose a later one.'), tIn);
      }
      const nameIn = form.querySelector('#f-name');
      const name = nameIn.value.trim();
      if (name.length < 2) mark('name', T('Escribe tu nombre.', 'Enter your name.'), nameIn);
      if (!ok) { hideSend(); if (first) { first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); if (first.focus) first.focus({ preventScroll: true }); } return; }
      const [y, mo, d] = date.split('-');
      const list = st.items.map(nameOf);
      const notes = form.querySelector('#f-notes').value.trim();
      const msg = T('Hola, quiero hacer un pedido para retirar en Pan de Villa.', 'Hi, I would like to place a pickup order at Pan de Villa.') + '\n' +
        T('Productos: ', 'Products: ') + list.join(', ') + '\n' +
        T('Día de retiro: ', 'Pickup day: ') + d + '/' + mo + '/' + y + '\n' +
        T('Hora: ', 'Time: ') + time + '\n' +
        T('Nombre: ', 'Name: ') + name +
        (notes ? '\n' + T('Comentarios: ', 'Comments: ') + notes : '');
      form.querySelector('.summary').innerHTML = '<b>' + esc(list.join(', ')) + '</b><br>' + esc(d + '/' + mo + '/' + y + ' · ' + time + ' · ' + name);
      const a = send.querySelector('a');
      a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
      send.classList.add('show');
      a.focus({ preventScroll: true });
      send.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  }

  /* ---------- Carrusel de opiniones ---------- */
  const track = document.querySelector('.rev-track');
  function renderDots() {
    if (!track) return;
    const dots = document.querySelector('.rev-dots');
    const cards = track.querySelectorAll('.rev');
    const w = cards[0] ? cards[0].getBoundingClientRect().width + 14 : 1;
    const cur = Math.min(cards.length - 1, Math.round(track.scrollLeft / w));
    dots.innerHTML = Array.from(cards).map((c, i) => '<i class="' + (i === cur ? 'on' : '') + '"></i>').join('');
  }
  if (track) {
    const step = dir => {
      const c = track.querySelector('.rev');
      track.scrollBy({ left: dir * (c.getBoundingClientRect().width + 14), behavior: reduce ? 'auto' : 'smooth' });
    };
    document.querySelector('.rev-prev').addEventListener('click', () => step(-1));
    document.querySelector('.rev-next').addEventListener('click', () => step(1));
    track.addEventListener('scroll', () => requestAnimationFrame(renderDots), { passive: true });
    window.addEventListener('resize', renderDots);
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
