{
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Idioma ---------- */
  const ATTRS = ['aria-label', 'alt', 'placeholder', 'content'];
  const MSG = {
    es: {
      open: 'Abierto ahora · cierra a las 21:00', closed: 'Cerrado ahora', opensAt: 'Cerrado · abre hoy a las 10:00',
      opensMon: 'Cerrado · abre el lunes a las 10:00', opensTom: 'Cerrado · abre mañana a las 10:00',
      menuOpen: 'Abrir menú', menuClose: 'Cerrar menú',
      reqSvc: 'Elige un servicio.', reqDate: 'Elige una fecha.', past: 'Elige una fecha de hoy en adelante.',
      sunday: 'Los domingos está cerrado. Elige de lunes a sábado.', reqTime: 'Elige una hora.', pastTime: 'Esa hora ya pasó. Elige otra.',
      reqName: 'Escribe tu nombre.',
      wa: (s, d, h, n) => `Hola, quiero agendar una cita en Titanes Barbershop.\nServicio: ${s}\nFecha: ${d}\nHora: ${h}\nNombre: ${n}`,
      locale: 'es-MX'
    },
    en: {
      open: 'Open now · closes at 21:00', closed: 'Closed now', opensAt: 'Closed · opens today at 10:00',
      opensMon: 'Closed · opens Monday at 10:00', opensTom: 'Closed · opens tomorrow at 10:00',
      menuOpen: 'Open menu', menuClose: 'Close menu',
      reqSvc: 'Choose a service.', reqDate: 'Choose a date.', past: 'Choose today or a later date.',
      sunday: 'Closed on Sundays. Choose Monday to Saturday.', reqTime: 'Choose a time.', pastTime: 'That time has passed. Choose another.',
      reqName: 'Enter your name.',
      wa: (s, d, h, n) => `Hello, I'd like to book an appointment at Titanes Barbershop.\nService: ${s}\nDate: ${d}\nTime: ${h}\nName: ${n}`,
      locale: 'en-US'
    }
  };
  let lang = 'es';
  try {
    const saved = localStorage.getItem('tb-lang');
    if (saved === 'es' || saved === 'en') lang = saved;
    else lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  } catch (e) {
    lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  }

  const hooks = [];
  function applyLang(l) {
    lang = l;
    doc.lang = l;
    document.querySelectorAll('[data-es][data-en]').forEach(el => {
      const v = el.getAttribute('data-' + l);
      if (el.tagName === 'TITLE') { document.title = v; return; }
      if (el.hasAttribute('data-words')) return;
      el.textContent = v;
    });
    ATTRS.forEach(at => {
      document.querySelectorAll('[data-' + at + '-' + l + ']').forEach(el => {
        el.setAttribute(at, el.getAttribute('data-' + at + '-' + l));
      });
    });
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    hooks.forEach(fn => fn());
  }
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    try { localStorage.setItem('tb-lang', b.dataset.lang); } catch (e) {}
    applyLang(b.dataset.lang);
  }));

  /* ---------- Título palabra por palabra ---------- */
  document.querySelectorAll('[data-words]').forEach(h => {
    const words = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      s.style.animationDelay = (0.25 + i * 0.45) + 's';
      h.appendChild(s);
      if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- Menú ---------- */
  const mast = document.querySelector('.masthead');
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('nav');
  function setNavTop() { if (mast) doc.style.setProperty('--nav-top', mast.getBoundingClientRect().bottom + 'px'); }
  function setBurgerLabel() {
    if (!burger) return;
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-label', open ? MSG[lang].menuClose : MSG[lang].menuOpen);
  }
  hooks.push(setBurgerLabel);
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      setNavTop();
      burger.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      setBurgerLabel();
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); document.body.style.overflow = '';
    }));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { burger.click(); burger.focus(); }
    });
  }
  const hero = document.querySelector('[data-parallax]');
  const wide = window.matchMedia('(min-width: 961px)');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (mast) mast.classList.toggle('scrolled', y > 40);
      if (hero && !reduce && wide.matches && y < window.innerHeight * 1.2) hero.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)';
      else if (hero && !wide.matches) hero.style.transform = '';
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', setNavTop);
  onScroll();

  /* ---------- Aparecer al bajar ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* ---------- Contadores ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        co.unobserve(en.target);
        const el = en.target, end = +el.dataset.count, t0 = performance.now(), dur = 1800;
        const step = now => {
          const p = Math.min(1, (now - t0) / dur);
          el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach(c => co.observe(c));
  }

  /* ---------- Horario (America/Cancun) ---------- */
  function cancunNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, min: (+get('hour')) * 60 + (+get('minute')) };
  }
  function updateStatus() {
    const n = cancunNow();
    const isOpenDay = n.day >= 1 && n.day <= 6;
    const open = isOpenDay && n.min >= 600 && n.min < 1260;
    let txt;
    if (open) txt = MSG[lang].open;
    else if (isOpenDay && n.min < 600) txt = MSG[lang].opensAt;
    else if (n.day === 6 || n.day === 0) txt = n.day === 0 ? MSG[lang].opensTom : MSG[lang].opensMon;
    else txt = MSG[lang].opensTom;
    document.querySelectorAll('[data-status]').forEach(s => {
      s.classList.toggle('open', open); s.classList.toggle('closed', !open);
      const t = s.querySelector('[data-status-text]'); if (t) t.textContent = txt;
    });
    document.querySelectorAll('[data-hours] li').forEach(li => li.classList.toggle('today', +li.dataset.day === n.day));
  }
  if (document.querySelector('[data-status], [data-hours]')) {
    hooks.push(updateStatus);
    setInterval(updateStatus, 60000);
  }

  /* ---------- Pestañas ---------- */
  const tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const select = tab => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        const p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        let j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        if (j !== null) { e.preventDefault(); tabs[j].focus(); select(tabs[j]); }
      });
    });
  }

  /* ---------- Galería ---------- */
  const lb = document.getElementById('lightbox');
  if (lb) {
    const items = Array.from(document.querySelectorAll('.g-btn'));
    const ph = document.getElementById('lb-ph'), count = document.getElementById('lb-count');
    let idx = 0, last = null;
    const show = i => {
      idx = (i + items.length) % items.length;
      const span = items[idx].querySelector('span');
      ph.textContent = span ? span.textContent : '';
      count.textContent = (idx + 1) + ' / ' + items.length;
    };
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); };
    items.forEach((b, i) => b.addEventListener('click', () => {
      last = b; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus();
    }));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
    let sx = null;
    const stage = lb.querySelector('.lb-stage');
    stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
    hooks.push(() => { if (!lb.hidden) show(idx); });
  }

  /* ---------- Formulario de cita ---------- */
  const form = document.getElementById('book-form');
  if (form) {
    const pad = n => String(n).padStart(2, '0');
    const now = new Date();
    const today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    const date = document.getElementById('f-date');
    const time = document.getElementById('f-time');
    const svc = document.getElementById('f-svc');
    const name = document.getElementById('f-name');
    const result = document.getElementById('book-result');
    date.min = today;
    const setErr = (el, msg) => {
      const p = form.querySelector('[data-err-for="' + el.id + '"]');
      if (p) p.textContent = msg || '';
      el.classList.toggle('invalid', !!msg);
      if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    };
    const parseDate = v => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
    const checkDate = () => {
      if (!date.value) return MSG[lang].reqDate;
      if (date.value < today) return MSG[lang].past;
      if (parseDate(date.value).getDay() === 0) return MSG[lang].sunday;
      return '';
    };
    const checkTime = () => {
      if (!time.value) return MSG[lang].reqTime;
      if (date.value === today) {
        const [h, m] = time.value.split(':').map(Number);
        const d = new Date();
        if (h * 60 + m <= d.getHours() * 60 + d.getMinutes()) return MSG[lang].pastTime;
      }
      return '';
    };
    date.addEventListener('change', () => { setErr(date, checkDate()); if (time.value) setErr(time, checkTime()); });
    time.addEventListener('change', () => setErr(time, checkTime()));
    svc.addEventListener('change', () => setErr(svc, svc.value ? '' : MSG[lang].reqSvc));
    name.addEventListener('input', () => { if (name.value.trim()) setErr(name, ''); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const errs = [
        [svc, svc.value ? '' : MSG[lang].reqSvc],
        [date, checkDate()],
        [time, checkTime()],
        [name, name.value.trim() ? '' : MSG[lang].reqName]
      ];
      let first = null;
      errs.forEach(([el, m]) => { setErr(el, m); if (m && !first) first = el; });
      if (first) { first.focus(); result.hidden = true; return; }
      const svcText = svc.options[svc.selectedIndex].textContent;
      const dText = parseDate(date.value).toLocaleDateString(MSG[lang].locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const msg = MSG[lang].wa(svcText, dText, time.value, name.value.trim());
      document.getElementById('book-msg').textContent = msg;
      document.getElementById('book-wa').href = 'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(msg);
      result.hidden = false;
      result.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    });
    hooks.push(() => {
      [svc, date, time, name].forEach(el => { if (el.classList.contains('invalid')) setErr(el, ''); });
      result.hidden = true;
    });
  }

  document.querySelectorAll('[data-year]').forEach(y => { y.textContent = String(new Date().getFullYear()); });
  applyLang(lang);
  setNavTop();
}
