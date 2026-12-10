{
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Idioma ---------- */
  const KEY = 'elgrantaco-lang';
  let lang = 'es';
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { saved = null; }
  if (saved === 'es' || saved === 'en') { lang = saved; }
  else { lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'; }

  const ATTRS = ['aria-label', 'alt', 'placeholder', 'content', 'title'];
  function applyLang(l) {
    lang = l;
    doc.lang = l;
    document.querySelectorAll('[data-es]').forEach(el => {
      const v = el.getAttribute('data-' + l);
      if (v === null) return;
      if (el.tagName === 'TITLE') { document.title = v; }
      else { el.innerHTML = v; }
    });
    ATTRS.forEach(a => {
      document.querySelectorAll('[data-' + a + '-' + l + ']').forEach(el => {
        el.setAttribute(a, el.getAttribute('data-' + a + '-' + l));
      });
    });
    document.querySelectorAll('.lang button').forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.lang === l ? 'true' : 'false');
    });
    updateStatus();
    document.dispatchEvent(new CustomEvent('langchange'));
  }
  document.querySelectorAll('.lang button').forEach(b => {
    b.addEventListener('click', () => {
      try { localStorage.setItem(KEY, b.dataset.lang); } catch (e) { /* sin almacenamiento */ }
      applyLang(b.dataset.lang);
    });
  });

  /* ---------- Cabecera y menú ---------- */
  const onScroll = () => { doc.classList.toggle('scrolled', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = document.querySelector('.burger');
  const nav = document.getElementById('nav');
  if (burger && nav) {
    const setMenu = open => {
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      const key = open ? 'close' : 'open';
      burger.setAttribute('aria-label', burger.getAttribute('data-' + key + '-' + lang));
    };
    burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('langchange', () => setMenu(nav.classList.contains('open')));
  }

  /* ---------- Horario: abierto / cerrado (hora de Cancún) ---------- */
  // 0 = domingo ... 6 = sábado. Lunes cerrado; martes a domingo 8:30 a 16:30.
  const HOURS = { 0: [510, 990], 1: null, 2: [510, 990], 3: [510, 990], 4: [510, 990], 5: [510, 990], 6: [510, 990] };
  function cancunNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[get('weekday')], min: parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10) };
  }
  function updateStatus() {
    let now;
    try { now = cancunNow(); } catch (e) { return; }
    document.querySelectorAll('.hours li[data-day]').forEach(li => li.classList.toggle('today', Number(li.dataset.day) === now.day));
    const h = HOURS[now.day];
    const open = !!h && now.min >= h[0] && now.min < h[1];
    document.querySelectorAll('.status').forEach(s => {
      s.classList.toggle('open', open);
      s.classList.toggle('closed', !open);
      s.textContent = open ? (lang === 'es' ? 'Abierto ahora' : 'Open now') : (lang === 'es' ? 'Cerrado ahora' : 'Closed now');
    });
  }

  /* ---------- Aparecer al bajar ---------- */
  const reveals = document.querySelectorAll('.reveal');
  const starsEls = document.querySelectorAll('.stars');
  const counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || '0', 10);
    const suffix = el.dataset.suffix || '';
    const fmt = v => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
    if (reduce) { el.textContent = fmt(target); return; }
    const t0 = performance.now();
    const dur = 2000;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        if (el.classList.contains('reveal')) el.classList.add('in');
        if (el.classList.contains('stars')) el.classList.add('on');
        if (el.hasAttribute('data-count')) runCounter(el);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
    starsEls.forEach(el => io.observe(el));
    counters.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
    starsEls.forEach(el => el.classList.add('on'));
    counters.forEach(runCounter);
  }

  /* ---------- Parallax de portada (solo computadora) ---------- */
  const heroImg = document.querySelector('.hero-img');
  if (heroImg && !reduce && window.matchMedia('(min-width: 769px)').matches) {
    let ticking = false;
    const move = () => {
      const y = Math.min(window.scrollY, window.innerHeight);
      heroImg.style.transform = 'translate3d(0,' + (y * 0.25).toFixed(1) + 'px,0) scale(1.08)';
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(move); } }, { passive: true });
  }

  /* ---------- Carrusel de opiniones ---------- */
  document.querySelectorAll('.carousel').forEach(car => {
    const track = car.querySelector('.track');
    const prev = car.querySelector('[data-dir="-1"]');
    const next = car.querySelector('[data-dir="1"]');
    const go = dir => {
      const item = track.querySelector('.quote');
      const w = item ? item.getBoundingClientRect().width + 24 : track.clientWidth;
      track.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
    };
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
  });

  /* ---------- Pestañas del menú ---------- */
  document.querySelectorAll('.tabs').forEach(list => {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    const select = tab => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        let j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') j = 0;
        if (e.key === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j]); tabs[j].focus(); }
      });
    });
  });

  /* ---------- Galería con visor ---------- */
  const items = Array.from(document.querySelectorAll('.gitem'));
  const lb = document.querySelector('.lightbox');
  if (items.length && lb) {
    const stage = lb.querySelector('.lb-stage .ph');
    const count = lb.querySelector('.lb-count');
    let idx = 0;
    let lastFocus = null;
    const show = i => {
      idx = (i + items.length) % items.length;
      const src = items[idx].querySelector('.ph');
      stage.setAttribute('data-es', src.getAttribute('data-es'));
      stage.setAttribute('data-en', src.getAttribute('data-en'));
      stage.innerHTML = src.getAttribute('data-' + lang);
      count.textContent = (idx + 1) + ' / ' + items.length;
    };
    const open = i => { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
    const close = () => { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
    items.forEach((it, i) => it.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'Tab') {
        const f = Array.from(lb.querySelectorAll('button'));
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    let sx = null;
    const st = lb.querySelector('.lb-stage');
    st.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    st.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- Formulario de reserva ---------- */
  const form = document.getElementById('reserva');
  if (form) {
    const WA = '529846880415';
    const pad = n => String(n).padStart(2, '0');
    const d = new Date();
    const today = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const fecha = form.elements.fecha;
    fecha.min = today;
    const msgs = {
      es: { req: 'Este dato es obligatorio.', past: 'Elige hoy o una fecha futura.', monday: 'Los lunes está cerrado. Elige otro día.', people: 'Indica de 1 a 30 personas.', name: 'Escribe tu nombre.', hour: 'Elige una hora.' },
      en: { req: 'This field is required.', past: 'Choose today or a future date.', monday: 'Closed on Mondays. Please choose another day.', people: 'Enter 1 to 30 people.', name: 'Please enter your name.', hour: 'Choose a time.' }
    };
    const setErr = (name, key) => {
      const f = form.querySelector('[data-field="' + name + '"]');
      const e = f.querySelector('.err');
      f.classList.toggle('bad', !!key);
      e.textContent = key ? msgs[lang][key] : '';
      e.dataset.key = key || '';
    };
    document.addEventListener('langchange', () => {
      form.querySelectorAll('.err').forEach(e => { if (e.dataset.key) e.textContent = msgs[lang][e.dataset.key]; });
    });
    const ok = document.getElementById('form-ok');
    const waBtn = document.getElementById('wa-send');
    form.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;
      const v = fecha.value;
      if (!v) { setErr('fecha', 'req'); valid = false; }
      else if (v < today) { setErr('fecha', 'past'); valid = false; }
      else {
        const p = v.split('-').map(Number);
        const wd = new Date(p[0], p[1] - 1, p[2]).getDay();
        if (wd === 1) { setErr('fecha', 'monday'); valid = false; } else setErr('fecha', null);
      }
      const hora = form.elements.hora.value;
      if (!hora) { setErr('hora', 'hour'); valid = false; } else setErr('hora', null);
      const per = parseInt(form.elements.personas.value, 10);
      if (!(per >= 1 && per <= 30)) { setErr('personas', 'people'); valid = false; } else setErr('personas', null);
      const nombre = form.elements.nombre.value.trim();
      if (nombre.length < 2) { setErr('nombre', 'name'); valid = false; } else setErr('nombre', null);
      if (!valid) {
        ok.hidden = true;
        const bad = form.querySelector('.bad input, .bad select');
        if (bad) bad.focus();
        return;
      }
      const com = form.elements.comentarios.value.trim();
      const p = v.split('-');
      let text = 'Hola, quiero reservar una mesa en El Gran Taco.\n' +
        'Fecha: ' + p[2] + '/' + p[1] + '/' + p[0] + '\n' +
        'Hora: ' + hora + '\n' +
        'Personas: ' + per + '\n' +
        'Nombre: ' + nombre;
      if (com) text += '\nComentarios: ' + com;
      waBtn.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
      ok.hidden = false;
      waBtn.focus();
    });
  }

  /* ---------- Año del pie ---------- */
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  applyLang(lang);
}
