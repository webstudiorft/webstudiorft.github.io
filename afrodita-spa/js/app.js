{
  const d = document;
  const html = d.documentElement;
  const WA = '529842076213';
  let lang = 'es';

  /* ---------- idioma ---------- */
  const store = {
    get() { try { return localStorage.getItem('afrodita-lang'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('afrodita-lang', v); } catch (e) { /* sin almacenamiento */ } }
  };

  function splitTitle() {
    const t = d.querySelector('.hero-title');
    if (!t) return;
    const words = (t.getAttribute('data-' + lang) || t.textContent).split(' ');
    t.textContent = '';
    words.forEach((w, i) => {
      const s = d.createElement('span');
      s.className = 'w';
      s.style.animationDelay = (0.25 + i * 0.35) + 's';
      s.textContent = w;
      t.appendChild(s);
      if (i < words.length - 1) t.appendChild(d.createTextNode(' '));
    });
  }

  function applyLang(l) {
    lang = l === 'en' ? 'en' : 'es';
    html.lang = lang;
    d.querySelectorAll('[data-es][data-en]').forEach(el => {
      if (el.classList.contains('hero-title')) return;
      const v = el.getAttribute('data-' + lang);
      if (v !== null) el.innerHTML = v;
    });
    d.querySelectorAll('[data-es-aria]').forEach(el => el.setAttribute('aria-label', el.getAttribute('data-' + lang + '-aria')));
    d.querySelectorAll('[data-es-ph]').forEach(el => el.setAttribute('placeholder', el.getAttribute('data-' + lang + '-ph')));
    d.querySelectorAll('[data-es-alt]').forEach(el => el.setAttribute('alt', el.getAttribute('data-' + lang + '-alt')));
    d.querySelectorAll('[data-es-label]').forEach(el => el.setAttribute('label', el.getAttribute('data-' + lang + '-label')));
    d.querySelectorAll('[data-es-content]').forEach(el => el.setAttribute('content', el.getAttribute('data-' + lang + '-content')));
    d.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    splitTitle();
    updateStatus();
    updateDots();
    updateLbCount();
    d.dispatchEvent(new CustomEvent('langchange'));
  }

  let initial = store.get();
  if (initial !== 'es' && initial !== 'en') {
    initial = ((navigator.language || 'es').toLowerCase().indexOf('es') === 0) ? 'es' : 'en';
  }
  d.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    store.set(b.dataset.lang);
    applyLang(b.dataset.lang);
  }));

  /* ---------- menú ---------- */
  const nav = d.getElementById('nav');
  const burger = d.getElementById('burger');
  const menu = d.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-label', open ? (lang === 'es' ? 'Cerrar menú' : 'Close menu') : (lang === 'es' ? 'Abrir menú' : 'Open menu'));
    });
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('open')) { burger.click(); burger.focus(); }
    });
  }

  /* ---------- scroll: menú y parallax ---------- */
  const heroMedia = d.getElementById('heroMedia');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = window.matchMedia('(min-width: 1024px)');
  let ticking = false;
  function onScroll() {
    const y = window.scrollY || 0;
    if (nav) nav.classList.toggle('small', y > 40);
    if (heroMedia) {
      heroMedia.style.transform = (!reduce && desk.matches && y < 1200) ? 'translate3d(0,' + (y * 0.25).toFixed(1) + 'px,0)' : '';
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- imagen de portada ---------- */
  const heroImg = d.getElementById('heroImg');
  if (heroImg) {
    const done = () => heroImg.classList.add('loaded');
    if (heroImg.complete && heroImg.naturalWidth) done();
    else { heroImg.addEventListener('load', done); heroImg.addEventListener('error', () => heroImg.classList.remove('loaded')); }
  }

  /* ---------- aparecer al bajar y contadores ---------- */
  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || '0', 10);
    if (reduce || isNaN(target)) { el.textContent = target.toFixed(dec); return; }
    const t0 = performance.now();
    const dur = 1800;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const revealEls = d.querySelectorAll('.rv, .ws-estrellas.anim, [data-count]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        if (el.classList.contains('rv')) el.classList.add('in');
        if (el.classList.contains('anim')) el.classList.add('in-view');
        if (el.dataset.count) countUp(el);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in', 'in-view'));
  }

  /* ---------- carrusel de opiniones ---------- */
  const track = d.getElementById('track');
  const dotsBox = d.getElementById('dots');
  let cur = 0;
  function updateDots() {
    if (!dotsBox) return;
    dotsBox.querySelectorAll('button').forEach((b, i) => {
      b.setAttribute('aria-current', String(i === cur));
      b.setAttribute('aria-label', (lang === 'es' ? 'Opinión ' : 'Review ') + (i + 1));
    });
  }
  if (track && dotsBox) {
    const cards = track.querySelectorAll('.rev');
    cards.forEach((c, i) => {
      const b = d.createElement('button');
      b.type = 'button';
      b.addEventListener('click', () => go(i));
      dotsBox.appendChild(b);
    });
    function go(i) {
      cur = (i + cards.length) % cards.length;
      track.scrollTo({ left: cards[cur].offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
      updateDots();
    }
    d.querySelectorAll('.car-btn').forEach(b => b.addEventListener('click', () => go(cur + parseInt(b.dataset.dir, 10))));
    let st;
    track.addEventListener('scroll', () => {
      clearTimeout(st);
      st = setTimeout(() => {
        const i = Math.round(track.scrollLeft / (track.clientWidth + 16));
        if (i !== cur && i >= 0 && i < cards.length) { cur = i; updateDots(); }
      }, 120);
    }, { passive: true });
    updateDots();
  }

  /* ---------- pestañas de servicios ---------- */
  const tabs = Array.from(d.querySelectorAll('[role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const p = d.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { selectTab(t); try { history.replaceState(null, '', '#' + t.dataset.tab); } catch (e) { /* nada */ } });
    t.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  if (tabs.length && location.hash) {
    const t = tabs.find(x => '#' + x.dataset.tab === location.hash);
    if (t) selectTab(t);
  }

  /* ---------- galería ---------- */
  const lb = d.getElementById('lightbox');
  const items = Array.from(d.querySelectorAll('.gitem'));
  let li = 0;
  let lastFocus = null;
  function updateLbCount() {
    const c = d.getElementById('lbCount');
    if (c && lb && !lb.hidden) c.textContent = (li + 1) + ' / ' + items.length;
  }
  function showLb(i) {
    li = (i + items.length) % items.length;
    const stage = d.getElementById('lbStage');
    const ph = items[li].querySelector('.ph').cloneNode(true);
    ph.style.aspectRatio = items[li].querySelector('.ph').style.aspectRatio;
    stage.textContent = '';
    stage.appendChild(ph);
    updateLbCount();
  }
  if (lb && items.length) {
    items.forEach((it, i) => it.addEventListener('click', () => {
      lastFocus = it;
      lb.hidden = false;
      d.body.style.overflow = 'hidden';
      showLb(i);
      d.getElementById('lbClose').focus();
    }));
    const close = () => { lb.hidden = true; d.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
    d.getElementById('lbClose').addEventListener('click', close);
    d.getElementById('lbPrev').addEventListener('click', () => showLb(li - 1));
    d.getElementById('lbNext').addEventListener('click', () => showLb(li + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    d.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') showLb(li + 1);
      if (e.key === 'ArrowLeft') showLb(li - 1);
      if (e.key === 'Tab') {
        const f = Array.from(lb.querySelectorAll('button')).filter(b => b.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) showLb(li + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
  }

  /* ---------- horario: abierto / cerrado ---------- */
  function nowCancun() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const h = parseInt(get('hour'), 10) % 24;
    return { day, min: h * 60 + parseInt(get('minute'), 10) };
  }
  const toMin = s => { const p = s.split(':'); return parseInt(p[0], 10) * 60 + parseInt(p[1], 10); };
  function updateStatus() {
    const list = d.getElementById('hours');
    const st = d.getElementById('status');
    if (!list || !st) return;
    const n = nowCancun();
    let open = false;
    list.querySelectorAll('li').forEach(li2 => {
      const today = parseInt(li2.dataset.day, 10) === n.day;
      li2.classList.toggle('today', today);
      if (today && n.min >= toMin(li2.dataset.open) && n.min < toMin(li2.dataset.close)) open = true;
    });
    st.className = 'status ' + (open ? 'open' : 'closed');
    st.textContent = open ? (lang === 'es' ? 'Abierto ahora' : 'Open now') : (lang === 'es' ? 'Cerrado' : 'Closed');
  }

  /* ---------- formulario de cita ---------- */
  const form = d.getElementById('citaForm');
  if (form) {
    const fServ = d.getElementById('f-serv');
    const fFecha = d.getElementById('f-fecha');
    const fHora = d.getElementById('f-hora');
    const fNombre = d.getElementById('f-nombre');
    const ok = d.getElementById('formOk');
    const waSend = d.getElementById('waSend');
    const pad = n => String(n).padStart(2, '0');
    const t = new Date();
    const today = t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
    fFecha.min = today;
    const HOURS = { 0: ['10:00', '20:00'], 1: ['10:00', '20:00'], 2: ['10:00', '20:00'], 3: ['10:00', '20:00'], 4: ['09:00', '20:00'], 5: ['10:00', '20:00'], 6: ['10:00', '20:00'] };
    const M = {
      es: { serv: 'Elige un servicio.', fecha: 'Elige una fecha.', pasada: 'La fecha no puede ser anterior a hoy.', hora: 'Elige una hora.', fuera: 'Ese día atendemos de {a} a {b}.', yapaso: 'Esa hora ya pasó; elige una más tarde.', nombre: 'Escribe tu nombre.' },
      en: { serv: 'Choose a service.', fecha: 'Choose a date.', pasada: 'The date can’t be before today.', hora: 'Choose a time.', fuera: 'That day we are open from {a} to {b}.', yapaso: 'That time has passed; choose a later one.', nombre: 'Enter your name.' }
    };
    const setErr = (input, id, msg) => {
      d.getElementById(id).textContent = msg || '';
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    };
    form.addEventListener('input', () => { ok.hidden = true; });
    form.addEventListener('change', () => { ok.hidden = true; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const m = M[lang];
      let good = true;
      good = setErr(fServ, 'e-serv', fServ.value ? '' : m.serv) && good;
      let fe = '';
      if (!fFecha.value) fe = m.fecha;
      else if (fFecha.value < today) fe = m.pasada;
      good = setErr(fFecha, 'e-fecha', fe) && good;
      let he = '';
      if (!fHora.value) he = m.hora;
      else if (fFecha.value && !fe) {
        const p = fFecha.value.split('-').map(Number);
        const dow = new Date(p[0], p[1] - 1, p[2]).getDay();
        const h = HOURS[dow];
        const v = toMin(fHora.value);
        if (v < toMin(h[0]) || v >= toMin(h[1])) he = m.fuera.replace('{a}', h[0]).replace('{b}', h[1]);
        else if (fFecha.value === today) {
          const nw = new Date();
          if (v <= nw.getHours() * 60 + nw.getMinutes()) he = m.yapaso;
        }
      }
      good = setErr(fHora, 'e-hora', he) && good;
      const nombre = fNombre.value.trim();
      good = setErr(fNombre, 'e-nombre', nombre.length >= 2 ? '' : m.nombre) && good;
      if (!good) {
        const first = form.querySelector('[aria-invalid="true"]');
        if (first) first.focus();
        return;
      }
      const p = fFecha.value.split('-');
      const msg = 'Hola, vi su página web y quiero agendar una cita.\n' +
        'Servicio: ' + fServ.value + '\n' +
        'Fecha: ' + p[2] + '/' + p[1] + '/' + p[0] + '\n' +
        'Hora: ' + fHora.value + '\n' +
        'Nombre: ' + nombre;
      waSend.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
      ok.hidden = false;
      waSend.focus();
    });
  }

  const y = d.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  applyLang(initial);
}
