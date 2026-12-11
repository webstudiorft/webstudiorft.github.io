{
  const doc = document.documentElement;
  const WA = '529841760855';
  const WA_MSG = {
    es: 'Hola, vi su página web y quiero información',
    en: 'Hello, I saw your website and I would like information'
  };
  let lang = 'es';

  /* ---------- idioma ---------- */
  const ATTRS = ['aria-label', 'alt', 'placeholder', 'content', 'title'];
  const store = {
    get() { try { return localStorage.getItem('ws-lang'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('ws-lang', v); } catch (e) { /* sin almacenamiento */ } }
  };
  const textEls = Array.from(document.querySelectorAll('[data-en]'));
  textEls.forEach(el => { el.dataset.es = el.innerHTML; });
  const attrEls = [];
  ATTRS.forEach(a => {
    document.querySelectorAll('[data-en-' + a + ']').forEach(el => {
      el.setAttribute('data-es-' + a, el.getAttribute(a) || '');
      attrEls.push([el, a]);
    });
  });
  const titleEs = document.title;
  const titleEn = doc.getAttribute('data-title-en') || titleEs;

  function waHref() {
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(WA_MSG[lang]);
  }

  function applyLang(l) {
    lang = l === 'en' ? 'en' : 'es';
    doc.lang = lang;
    textEls.forEach(el => { el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.es; });
    attrEls.forEach(([el, a]) => {
      el.setAttribute(a, el.getAttribute('data-' + lang + '-' + a));
    });
    document.title = lang === 'en' ? titleEn : titleEs;
    document.querySelectorAll('.lang button').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
    document.querySelectorAll('.wa-link').forEach(a => { a.href = waHref(); });
    updateStatus();
    resetForm();
  }

  document.querySelectorAll('.lang button').forEach(b => {
    b.addEventListener('click', () => { store.set(b.dataset.lang); applyLang(b.dataset.lang); });
  });

  /* ---------- menú ---------- */
  const hdr = document.querySelector('.hdr');
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('nav');
  function setHdrH() { if (hdr) doc.style.setProperty('--hdr-h', hdr.getBoundingClientRect().bottom + 'px'); }
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      setHdrH();
      burger.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      burger.setAttribute('aria-label', open ? (lang === 'en' ? 'Close menu' : 'Cerrar menú') : (lang === 'en' ? 'Open menu' : 'Abrir menú'));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); document.body.style.overflow = '';
    }));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { burger.click(); burger.focus(); }
    });
  }

  /* ---------- scroll: menú pequeño + parallax ---------- */
  const heroImg = document.querySelector('.hero-media img');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = window.matchMedia('(min-width: 1024px)');
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    if (hdr) hdr.classList.toggle('small', y > 40);
    if (heroImg && !reduce && desk.matches && y < window.innerHeight * 1.2) {
      heroImg.style.transform = 'translate3d(0,' + (y * 0.25 - 40) + 'px,0)';
    } else if (heroImg && !desk.matches) {
      heroImg.style.transform = '';
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- portada: fundido al cargar ---------- */
  if (heroImg) {
    const done = () => heroImg.classList.add('loaded');
    if (heroImg.complete && heroImg.naturalWidth) done();
    else { heroImg.addEventListener('load', done); heroImg.addEventListener('error', done); }
  }

  /* ---------- aparecer al bajar ---------- */
  const rv = document.querySelectorAll('.rv, .stars-anim');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(el => io.observe(el));
  } else {
    rv.forEach(el => el.classList.add('in'));
  }

  /* ---------- contadores ---------- */
  const counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    const target = parseFloat(String(el.textContent).replace(/,/g, '')) || 0;
    const dec = (String(el.textContent).split('.')[1] || '').length;
    if (reduce) return;
    const t0 = performance.now(), dur = 2000;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const v = target * (1 - Math.pow(1 - p, 3));
      el.textContent = p < 1 ? v.toFixed(dec) : target.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (counters.length && 'IntersectionObserver' in window) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.5 });
    counters.forEach(c => co.observe(c));
  }

  /* ---------- abierto / cerrado (hora de Playa del Carmen) ---------- */
  const HOURS = { 0: [9, 17], 1: [9, 17], 2: [9, 17], 3: [9, 17], 4: [9, 17], 5: [9, 17], 6: [9, 17] };
  function nowCancun() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Cancun', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false
    }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    let h = parseInt(get('hour'), 10); if (h === 24) h = 0;
    return { day: days[get('weekday')], min: h * 60 + parseInt(get('minute'), 10) };
  }
  function updateStatus() {
    const n = nowCancun();
    const hrs = HOURS[n.day];
    const open = hrs && n.min >= hrs[0] * 60 && n.min < hrs[1] * 60;
    document.querySelectorAll('[data-status]').forEach(el => {
      const dot = el.querySelector('.dot');
      const txt = el.querySelector('.st-txt');
      if (dot) { dot.classList.toggle('open', !!open); dot.classList.toggle('closed', !open); }
      if (txt) txt.textContent = open ? (lang === 'en' ? 'Open now' : 'Abierto ahora') : (lang === 'en' ? 'Closed now' : 'Cerrado ahora');
    });
    document.querySelectorAll('.hours tr[data-day]').forEach(tr => {
      const today = Number(tr.dataset.day) === n.day;
      tr.classList.toggle('today', today);
      if (today) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });
  }

  /* ---------- pestañas ---------- */
  document.querySelectorAll('[role="tablist"]').forEach(list => {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    function select(t, focus) {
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
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
  });

  /* ---------- carrusel de opiniones ---------- */
  document.querySelectorAll('.carousel').forEach(c => {
    const track = c.querySelector('.track');
    const prev = c.querySelector('[data-prev]');
    const next = c.querySelector('[data-next]');
    const by = dir => {
      const card = track.querySelector('.rcard');
      const w = card ? card.getBoundingClientRect().width + 16 : track.clientWidth;
      const max = track.scrollWidth - track.clientWidth - 2;
      if (dir > 0 && track.scrollLeft >= max) track.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
      else if (dir < 0 && track.scrollLeft <= 2) track.scrollTo({ left: max, behavior: reduce ? 'auto' : 'smooth' });
      else track.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
    };
    if (prev) prev.addEventListener('click', () => by(-1));
    if (next) next.addEventListener('click', () => by(1));
  });

  /* ---------- galería con visor ---------- */
  const lb = document.querySelector('.lb');
  if (lb) {
    const items = Array.from(document.querySelectorAll('.gal button'));
    const stage = lb.querySelector('.ph span');
    const counter = lb.querySelector('.lb-c');
    let idx = 0, lastFocus = null, sx = null;
    const show = i => {
      idx = (i + items.length) % items.length;
      const src = items[idx].querySelector('.cap');
      stage.textContent = src ? src.textContent : '';
      counter.textContent = (idx + 1) + ' / ' + items.length;
    };
    const open = i => { lastFocus = document.activeElement; show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); };
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
    items.forEach((b, i) => b.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-x').addEventListener('click', close);
    lb.querySelector('.lb-p').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb-n').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'Tab') {
        const f = Array.from(lb.querySelectorAll('button'));
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- formulario de contacto ---------- */
  const form = document.getElementById('cform');
  const sendbox = document.getElementById('sendbox');
  function resetForm() { if (sendbox) sendbox.classList.remove('show'); }
  if (form) {
    const fecha = form.querySelector('#f-fecha');
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    const today = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    if (fecha) fecha.min = today;
    const sendLink = document.getElementById('sendlink');
    const fieldErr = (input, on) => {
      const f = input.closest('.field');
      f.classList.toggle('err', on);
      input.setAttribute('aria-invalid', String(on));
    };
    form.addEventListener('input', e => { if (e.target.closest('.field')) fieldErr(e.target, false); resetForm(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = form.querySelector('#f-nombre');
      const msg = form.querySelector('#f-msg');
      let ok = true;
      if (nombre.value.trim().length < 2) { fieldErr(nombre, true); ok = false; }
      if (msg.value.trim().length < 3) { fieldErr(msg, true); ok = false; }
      if (fecha && fecha.value && fecha.value < today) { fieldErr(fecha, true); ok = false; }
      if (!ok) { const bad = form.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
      let fechaTxt = '';
      if (fecha && fecha.value) {
        const [y, m, dd] = fecha.value.split('-');
        fechaTxt = dd + '/' + m + '/' + y;
      }
      const lines = lang === 'en'
        ? ['Hello, I saw your website and I would like information.', 'Name: ' + nombre.value.trim()]
        : ['Hola, vi su página web y quiero información.', 'Nombre: ' + nombre.value.trim()];
      if (fechaTxt) lines.push((lang === 'en' ? 'Preferred date: ' : 'Fecha deseada: ') + fechaTxt);
      lines.push((lang === 'en' ? 'Message: ' : 'Mensaje: ') + msg.value.trim());
      sendLink.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      sendbox.classList.add('show');
      sendLink.focus();
    });
  }

  /* ---------- año ---------- */
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ---------- idioma inicial ---------- */
  const saved = store.get();
  const nav0 = (navigator.language || 'es').toLowerCase();
  applyLang(saved || (nav0.indexOf('es') === 0 ? 'es' : 'en'));
}
