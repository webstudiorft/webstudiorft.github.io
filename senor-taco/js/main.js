{
  const doc = document.documentElement;
  doc.classList.add('js');
  const T = window.TXT || {};
  const TJ = window.TXTJS || {};
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 'es';

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  };
  const tj = (k) => (TJ[k] ? TJ[k][lang === 'en' ? 1 : 0] : k);

  /* ---------- idioma ---------- */
  function applyLang(l) {
    lang = l === 'en' ? 'en' : 'es';
    const i = lang === 'en' ? 1 : 0;
    doc.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = T[el.getAttribute('data-i18n')];
      if (v) el.innerHTML = v[i];
    });
    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.getAttribute('data-i18n-attr').split(';').forEach((spec) => {
        const p = spec.split(':');
        const v = T[p[1]];
        if (v) el.setAttribute(p[0], v[i]);
      });
    });
    document.querySelectorAll('.lang-b').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    const burger = document.getElementById('burger');
    if (burger) burger.setAttribute('aria-label', tj(burger.getAttribute('aria-expanded') === 'true' ? 'menuClose' : 'menuOpen'));
    updateStatus();
    if (typeof galleryRefresh === 'function') galleryRefresh();
    buildDots();
  }
  let galleryRefresh = null;
  let buildDots = () => {};

  /* ---------- menú fijo y hamburguesa ---------- */
  const hdr = document.getElementById('hdr');
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const setHdrVar = () => {
    if (!hdr) return;
    const r = hdr.getBoundingClientRect();
    doc.style.setProperty('--hdr-b', Math.max(0, r.bottom) + 'px');
  };
  const onScroll = () => {
    if (hdr) hdr.classList.toggle('small', window.scrollY > 40);
    setHdrVar();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', setHdrVar);
  onScroll();
  const closeNav = () => {
    if (!nav || !burger) return;
    nav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', tj('menuOpen'));
  };
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      setHdrVar();
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', tj(open ? 'menuClose' : 'menuOpen'));
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeNav));
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeNav(); });
  }
  document.querySelectorAll('.lang-b').forEach((b) => b.addEventListener('click', () => {
    store.set('st-lang', b.dataset.lang);
    applyLang(b.dataset.lang);
  }));

  /* ---------- parallax portada (solo computadora) ---------- */
  const par = document.getElementById('parallax');
  if (par && !reduce && window.matchMedia('(min-width: 1024px)').matches) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        par.style.transform = 'translate3d(0,' + (y * 0.25).toFixed(1) + 'px,0)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- contadores y aparición ---------- */
  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || '0', 10);
    if (reduce || isNaN(target)) { el.textContent = isNaN(target) ? el.textContent : target.toFixed(dec); return; }
    const t0 = performance.now();
    const dur = 1800;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const v = target * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const fillBars = (root) => root.querySelectorAll('.bar i').forEach((b) => { b.style.width = b.dataset.w + '%'; });
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        if (el.classList.contains('rise')) el.classList.add('in');
        if (el.hasAttribute('data-count')) countUp(el);
        fillBars(el);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.rise').forEach((el) => io.observe(el));
    counters.forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.rise').forEach((el) => el.classList.add('in'));
    fillBars(document);
  }

  /* ---------- horario: abierto / cerrado (America/Cancun) ---------- */
  function cancunNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const get = (t) => (parts.find((p) => p.type === t) || {}).value;
    const map = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
    return { day: map[get('weekday')], min: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
  }
  function updateStatus() {
    const list = document.getElementById('hours');
    if (!list) return;
    const now = cancunNow();
    list.querySelectorAll('li').forEach((li) => li.classList.toggle('today', Number(li.dataset.day) === now.day));
    let hours = {};
    try { hours = JSON.parse(list.dataset.hours || '{}'); } catch (e) { hours = {}; }
    const keys = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
    const today = (hours[keys[now.day]] || '').trim();
    const st = document.getElementById('status');
    const stT = document.getElementById('status-t');
    const m = today.match(/^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})$/);
    if (!st || !stT) return;
    st.classList.remove('open', 'closed');
    if (!m) { stT.textContent = tj('tbc'); return; }
    const a = +m[1] * 60 + +m[2];
    let b = +m[3] * 60 + +m[4];
    if (b <= a) b += 1440;
    const n = now.min < a ? now.min + 1440 : now.min;
    const open = n >= a && n < b;
    st.classList.add(open ? 'open' : 'closed');
    stT.textContent = tj(open ? 'openNow' : 'closedNow');
  }

  /* ---------- pestañas del menú ---------- */
  const tablist = document.querySelector('.tabs[role="tablist"]');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const select = (t, focus) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        const pn = document.getElementById(x.getAttribute('aria-controls'));
        if (pn) pn.hidden = !on;
      });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t, false));
      t.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowRight') { ev.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
        if (ev.key === 'ArrowLeft') { ev.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
  }

  /* ---------- carrusel de opiniones ---------- */
  const car = document.getElementById('car');
  if (car) {
    const track = car.querySelector('.car-track');
    const slides = Array.from(track.children);
    const dots = car.querySelector('.car-dots');
    const current = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    const go = (i) => {
      const n = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[n].offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    };
    const mark = () => {
      const c = current();
      dots.querySelectorAll('button').forEach((d, i) => d.setAttribute('aria-selected', String(i === c)));
    };
    buildDots = () => {
      dots.innerHTML = '';
      slides.forEach((s, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', tj('dotLabel') + ' ' + (i + 1));
        b.addEventListener('click', () => go(i));
        dots.appendChild(b);
      });
      mark();
    };
    car.querySelectorAll('.car-b').forEach((b) => b.addEventListener('click', () => go(current() + Number(b.dataset.dir))));
    let to = null;
    track.addEventListener('scroll', () => { clearTimeout(to); to = setTimeout(mark, 80); }, { passive: true });
    buildDots();
    if (!reduce) {
      let paused = false;
      car.addEventListener('mouseenter', () => { paused = true; });
      car.addEventListener('mouseleave', () => { paused = false; });
      car.addEventListener('focusin', () => { paused = true; });
      car.addEventListener('focusout', () => { paused = false; });
      track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
      setInterval(() => { if (!paused && !document.hidden) go(current() + 1); }, 7000);
    }
  }

  /* ---------- galería con visor ---------- */
  const gallery = document.getElementById('gallery');
  const lb = document.getElementById('lb');
  if (gallery && lb) {
    const btns = Array.from(gallery.querySelectorAll('.g-btn'));
    const stage = document.getElementById('lb-stage');
    const count = document.getElementById('lb-count');
    let idx = 0;
    let lastFocus = null;
    const render = () => {
      const box = btns[idx].querySelector('.ph-box').cloneNode(true);
      box.style.aspectRatio = btns[idx].querySelector('.ph-box').style.aspectRatio;
      stage.innerHTML = '';
      stage.appendChild(box);
      count.textContent = (idx + 1) + ' ' + tj('galOf') + ' ' + btns.length;
    };
    galleryRefresh = () => { if (!lb.hidden) render(); };
    const open = (i) => {
      idx = i; lastFocus = document.activeElement; render();
      lb.hidden = false; document.body.style.overflow = 'hidden';
      document.getElementById('lb-x').focus();
    };
    const close = () => {
      lb.hidden = true; document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    const move = (d) => { idx = (idx + d + btns.length) % btns.length; render(); };
    btns.forEach((b, i) => b.addEventListener('click', () => open(i)));
    document.getElementById('lb-x').addEventListener('click', close);
    document.getElementById('lb-prev').addEventListener('click', () => move(-1));
    document.getElementById('lb-next').addEventListener('click', () => move(1));
    lb.addEventListener('click', (ev) => { if (ev.target === lb) close(); });
    document.addEventListener('keydown', (ev) => {
      if (lb.hidden) return;
      if (ev.key === 'Escape') close();
      if (ev.key === 'ArrowRight') move(1);
      if (ev.key === 'ArrowLeft') move(-1);
      if (ev.key === 'Tab') {
        const f = Array.from(lb.querySelectorAll('button'));
        const first = f[0], last = f[f.length - 1];
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    });
    let sx = null;
    lb.addEventListener('touchstart', (ev) => { sx = ev.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (ev) => {
      if (sx === null) return;
      const dx = ev.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
      sx = null;
    });
  }

  /* ---------- formulario de reservación ---------- */
  const form = document.getElementById('resForm');
  if (form) {
    const pad = (n) => String(n).padStart(2, '0');
    const d = new Date();
    const today = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const fFecha = document.getElementById('f-fecha');
    fFecha.min = today;
    const err = document.getElementById('f-err');
    const ok = document.getElementById('f-ok');
    const wa = document.getElementById('f-wa');
    form.addEventListener('input', () => { ok.hidden = true; err.textContent = ''; });
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const f = {
        fecha: fFecha, hora: document.getElementById('f-hora'), personas: document.getElementById('f-personas'),
        nombre: document.getElementById('f-nombre'), com: document.getElementById('f-com')
      };
      Object.values(f).forEach((x) => x.removeAttribute('aria-invalid'));
      const fail = (el, k) => { el.setAttribute('aria-invalid', 'true'); err.textContent = tj(k); el.focus(); ok.hidden = true; };
      const missing = ['fecha', 'hora', 'personas', 'nombre'].find((k) => !f[k].value.trim());
      if (missing) return fail(f[missing], 'errReq');
      if (f.fecha.value < today) return fail(f.fecha, 'errPast');
      if (f.fecha.value === today) {
        const now = new Date();
        const hm = f.hora.value.split(':');
        if (+hm[0] * 60 + +hm[1] <= now.getHours() * 60 + now.getMinutes()) return fail(f.hora, 'errTime');
      }
      const p = parseInt(f.personas.value, 10);
      if (!(p >= 1 && p <= 30)) return fail(f.personas, 'errPpl');
      err.textContent = '';
      let msg = tj('msgHead') + '\n' +
        tj('mDate') + ': ' + f.fecha.value + '\n' +
        tj('mTime') + ': ' + f.hora.value + '\n' +
        tj('mPpl') + ': ' + p + '\n' +
        tj('mName') + ': ' + f.nombre.value.trim();
      if (f.com.value.trim()) msg += '\n' + tj('mCom') + ': ' + f.com.value.trim();
      wa.href = 'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(msg);
      ok.hidden = false;
      wa.focus();
    });
  }

  const yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ---------- idioma inicial ---------- */
  const saved = store.get('st-lang');
  const nav0 = (navigator.language || 'es').toLowerCase();
  applyLang(saved || (nav0.indexOf('es') === 0 ? 'es' : 'en'));
}
