{
  const root = document.documentElement;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'baron-lang';
  let lang = null;
  try { lang = localStorage.getItem(KEY); } catch (e) { lang = null; }
  if (lang !== 'es' && lang !== 'en') {
    const nav = (navigator.language || 'es').toLowerCase();
    lang = nav.indexOf('es') === 0 ? 'es' : 'en';
  }

  const ATTRS = ['aria-label', 'alt', 'content', 'href', 'placeholder', 'title'];

  /* Calificación y reseñas de Google: cambia solo estos dos números */
  const RATING = '4.8';
  const REVIEW_COUNT = '141';
  function fill(s) { return s.split('{rating}').join(RATING).split('{count}').join(REVIEW_COUNT); }

  function applyLang(l) {
    lang = l;
    root.lang = l;
    document.querySelectorAll('[data-es]').forEach(function (el) {
      const v = el.getAttribute('data-' + l);
      if (v !== null) el.textContent = fill(v);
    });
    ATTRS.forEach(function (a) {
      document.querySelectorAll('[data-' + a + '-' + l + ']').forEach(function (el) {
        el.setAttribute(a, fill(el.getAttribute('data-' + a + '-' + l)));
      });
    });
    splitHero();
    document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }

  /* Título de portada palabra por palabra */
  function splitHero() {
    const h = document.querySelector('.hero-title');
    if (!h) return;
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = '';
    words.forEach(function (w, i) {
      const outer = document.createElement('span');
      outer.className = 'w';
      outer.setAttribute('aria-hidden', 'true');
      outer.style.setProperty('--i', i);
      const inner = document.createElement('span');
      inner.textContent = w;
      outer.appendChild(inner);
      h.appendChild(outer);
    });
  }

  const langBtn = document.querySelector('.lang');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      const next = lang === 'es' ? 'en' : 'es';
      try { localStorage.setItem(KEY, next); } catch (e) { /* sin almacenamiento */ }
      applyLang(next);
    });
  }

  /* Menú: encoge al bajar + hamburguesa */
  const mast = document.querySelector('.masthead');
  function onScrollHead() { if (mast) mast.classList.toggle('small', window.scrollY > 40); }
  window.addEventListener('scroll', onScrollHead, { passive: true });
  onScrollHead();

  const burger = document.querySelector('.burger');
  const navEl = document.getElementById('nav');
  function closeNav() {
    if (!burger || !navEl) return;
    burger.setAttribute('aria-expanded', 'false');
    navEl.classList.remove('open');
  }
  if (burger && navEl) {
    burger.addEventListener('click', function () {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open));
      navEl.classList.toggle('open', open);
    });
    navEl.addEventListener('click', function (e) { if (e.target.closest('a')) closeNav(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { closeNav(); burger.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) closeNav(); });
  }

  /* Parallax de portada (solo computadora) */
  const heroImg = document.querySelector('.hero-img');
  if (heroImg && !reduce && window.matchMedia('(min-width: 1024px)').matches) {
    let ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        const y = Math.min(window.scrollY, window.innerHeight);
        heroImg.style.transform = 'translate3d(0,' + (y * 0.28).toFixed(1) + 'px,0) scale(1.06)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* Contadores con números reales */
  function runCounter(el) {
    const end = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(end) || reduce) { el.textContent = String(end); return; }
    const t0 = performance.now();
    const dur = 1800;
    function step(t) {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(end * e));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  /* Aparecer al bajar */
  if ('IntersectionObserver' in window && !reduce) {
    root.classList.add('io');
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll('[data-count]').forEach(runCounter);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  }

  /* Abierto ahora / Cerrado (hora de Playa del Carmen) */
  const OPEN = 10 * 60, CLOSE = 21 * 60;
  function cancunNow() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[map.weekday], min: (parseInt(map.hour, 10) % 24) * 60 + parseInt(map.minute, 10) };
  }
  function renderStatus() {
    const now = cancunNow();
    const isOpen = now.min >= OPEN && now.min < CLOSE;
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.classList.toggle('open', isOpen);
      el.classList.toggle('closed', !isOpen);
      el.textContent = isOpen
        ? (lang === 'es' ? 'Abierto ahora' : 'Open now')
        : (lang === 'es' ? 'Cerrado' : 'Closed');
    });
    document.querySelectorAll('[data-day]').forEach(function (row) {
      const today = parseInt(row.getAttribute('data-day'), 10) === now.day;
      row.classList.toggle('today', today);
      if (today) row.setAttribute('aria-current', 'date'); else row.removeAttribute('aria-current');
    });
  }
  if (document.querySelector('[data-status],[data-day]')) {
    renderStatus();
    document.addEventListener('langchange', renderStatus);
    setInterval(renderStatus, 60000);
  }

  /* Pestañas de servicios */
  const tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t, false); });
    t.addEventListener('keydown', function (e) {
      let n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* Galería con visor y deslizamiento */
  const items = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  const lb = document.getElementById('lightbox');
  if (items.length && lb) {
    const stage = lb.querySelector('.lb-stage');
    const slot = lb.querySelector('.lb-slot');
    const count = lb.querySelector('.lb-count');
    let idx = 0, lastFocus = null;
    function show(i) {
      idx = (i + items.length) % items.length;
      const src = items[idx].querySelector('.ph');
      slot.innerHTML = '';
      const clone = src.cloneNode(true);
      clone.classList.add('ph-dark');
      clone.removeAttribute('class');
      clone.className = 'ph ph-dark';
      slot.appendChild(clone);
      count.textContent = (idx + 1) + ' / ' + items.length;
    }
    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    }
    function close() {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    items.forEach(function (it, i) { it.addEventListener('click', function () { open(i); }); });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'Tab') {
        const f = Array.prototype.slice.call(lb.querySelectorAll('button'));
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    let sx = null, sy = null;
    stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(dx < 0 ? idx + 1 : idx - 1);
      sx = sy = null;
    }, { passive: true });
  }

  /* Formulario: agendar cita por WhatsApp */
  const form = document.getElementById('book-form');
  if (form) {
    const WA = 'https://wa.me/5219841847513?text=';
    const fDate = form.querySelector('#f-fecha');
    const fTime = form.querySelector('#f-hora');
    const fServ = form.querySelector('#f-servicio');
    const fName = form.querySelector('#f-nombre');
    const result = document.getElementById('book-result');
    const sendBtn = document.getElementById('book-send');
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function todayLocal() {
      const d = new Date();
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }
    fDate.min = todayLocal();
    const MSG = {
      es: {
        serv: 'Elige un servicio.', date: 'Elige una fecha.', past: 'La fecha no puede ser anterior a hoy.',
        time: 'Elige una hora.', late: 'Esa hora ya pasó; elige una más tarde.', name: 'Escribe tu nombre (mínimo 2 letras).'
      },
      en: {
        serv: 'Choose a service.', date: 'Choose a date.', past: 'The date cannot be before today.',
        time: 'Choose a time.', late: 'That time has passed; choose a later one.', name: 'Enter your name (at least 2 letters).'
      }
    };
    function setErr(input, key) {
      const field = input.closest('.field');
      const box = field.querySelector('.err');
      if (key) {
        field.classList.add('bad');
        input.setAttribute('aria-invalid', 'true');
        box.textContent = MSG[lang][key];
      } else {
        field.classList.remove('bad');
        input.removeAttribute('aria-invalid');
        box.textContent = '';
      }
      return !key;
    }
    function validate() {
      let ok = true, first = null;
      function check(input, key) { if (!setErr(input, key)) { ok = false; if (!first) first = input; } }
      check(fServ, fServ.value ? null : 'serv');
      const today = todayLocal();
      check(fDate, !fDate.value ? 'date' : (fDate.value < today ? 'past' : null));
      let tKey = fTime.value ? null : 'time';
      if (!tKey && fDate.value === today) {
        const d = new Date();
        const parts = fTime.value.split(':');
        if (parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10) <= d.getHours() * 60 + d.getMinutes()) tKey = 'late';
      }
      check(fTime, tKey);
      check(fName, fName.value.trim().length >= 2 ? null : 'name');
      return { ok: ok, first: first };
    }
    function fmtDate(v) { const p = v.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const v = validate();
      if (!v.ok) { result.hidden = true; if (v.first) v.first.focus(); return; }
      const servText = fServ.options[fServ.selectedIndex].textContent.trim();
      const text = lang === 'es'
        ? 'Hola, quiero agendar una cita en Barón Barbería.\nServicio: ' + servText + '\nFecha: ' + fmtDate(fDate.value) + '\nHora: ' + fTime.value + '\nNombre: ' + fName.value.trim()
        : 'Hi, I would like to book an appointment at Barón Barbería.\nService: ' + servText + '\nDate: ' + fmtDate(fDate.value) + '\nTime: ' + fTime.value + '\nName: ' + fName.value.trim();
      sendBtn.href = WA + encodeURIComponent(text);
      result.hidden = false;
      sendBtn.focus();
    });
    form.addEventListener('input', function (e) {
      if (e.target.closest('.field.bad')) setErr(e.target, null);
      result.hidden = true;
    });
    form.addEventListener('change', function () { result.hidden = true; });
    document.addEventListener('langchange', function () {
      result.hidden = true;
      form.querySelectorAll('.field.bad').forEach(function (f) { f.classList.remove('bad'); f.querySelector('.err').textContent = ''; });
    });
  }

  applyLang(lang);
}
