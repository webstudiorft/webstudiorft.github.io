{
  const WA = '529818167557';
  const T = {
    es: {
      abierto: 'Abierto ahora', cerrado: 'Cerrado ahora', cierra: 'Cierra a las 18:00', abre: 'Abre a las 10:00',
      reqNombre: 'Escribe tu nombre.', reqMensaje: 'Escribe tu mensaje.', fechaPasada: 'Elige hoy o un día futuro.',
      saludo: 'Hola, vi su página web y quiero información.', nombre: 'Nombre', mensaje: 'Mensaje', dia: 'Día para recoger',
      foto: 'Foto', de: 'de'
    },
    en: {
      abierto: 'Open now', cerrado: 'Closed now', cierra: 'Closes at 6:00 pm', abre: 'Opens at 10:00 am',
      reqNombre: 'Please enter your name.', reqMensaje: 'Please write your message.', fechaPasada: 'Choose today or a future date.',
      saludo: 'Hello, I saw your website and would like some information.', nombre: 'Name', mensaje: 'Message', dia: 'Pickup day',
      foto: 'Photo', de: 'of'
    }
  };
  let lang = 'es';
  const d = document;
  d.documentElement.classList.add('js');

  const store = {
    get() { try { return localStorage.getItem('idioma'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('idioma', v); } catch (e) { /* sin almacenamiento */ } }
  };

  function applyLang(l) {
    lang = l === 'en' ? 'en' : 'es';
    d.documentElement.lang = lang;
    d.querySelectorAll('[data-en]').forEach(el => {
      if (el.dataset.es === undefined) el.dataset.es = el.tagName === 'TITLE' ? el.textContent : el.innerHTML;
      const v = lang === 'en' ? el.dataset.en : el.dataset.es;
      if (el.tagName === 'TITLE') el.textContent = v; else el.innerHTML = v;
    });
    [['enPh', 'placeholder'], ['enAl', 'aria-label'], ['enAlt', 'alt'], ['enContent', 'content']].forEach(([k, attr]) => {
      d.querySelectorAll('[data-' + k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()) + ']').forEach(el => {
        const keyEs = 'es' + k.slice(2);
        if (el.dataset[keyEs] === undefined) el.dataset[keyEs] = el.getAttribute(attr) || '';
        el.setAttribute(attr, lang === 'en' ? el.dataset[k] : el.dataset[keyEs]);
      });
    });
    d.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    updateStatus();
    if (typeof lbUpdate === 'function') lbUpdate();
  }

  d.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => { store.set(b.dataset.lang); applyLang(b.dataset.lang); }));

  /* Menú fijo y hamburguesa */
  const header = d.querySelector('.header');
  const onScroll = () => { if (header) header.classList.toggle('scrolled', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const burger = d.querySelector('.burger');
  const nav = d.querySelector('.nav');
  if (burger && nav) {
    const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
    burger.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    d.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* Aparición al bajar */
  const reveals = d.querySelectorAll('.reveal, .stars, [data-count]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        if (el.classList.contains('reveal')) el.classList.add('in');
        if (el.classList.contains('stars')) el.classList.add('on');
        if (el.dataset.count) countUp(el);
        io.unobserve(el);
      });
    }, { threshold: 0.15 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => { el.classList.add('in', 'on'); if (el.dataset.count) el.textContent = fmt(el); });
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fmt(el, v) {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || '0', 10);
    const n = v === undefined ? target : v;
    return dec ? n.toFixed(dec) : Math.round(n).toLocaleString('en-US');
  }
  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    if (reduce) { el.textContent = fmt(el); return; }
    const t0 = performance.now(), dur = 2000;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(el, target * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* Parallax portada (solo computadora) */
  const heroMedia = d.querySelector('.hero-media');
  if (heroMedia && !reduce && window.matchMedia('(min-width: 1024px) and (hover: hover)').matches) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        heroMedia.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* Abierto ahora / Cerrado */
  function cancunNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const days = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 0 };
    return { day: days[get('weekday')], mins: parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10) };
  }
  function updateStatus() {
    const now = cancunNow();
    const open = now.mins >= 600 && now.mins < 1080;
    d.querySelectorAll('[data-estado]').forEach(el => {
      el.classList.toggle('abierto', open);
      el.classList.toggle('cerrado', !open);
      el.textContent = T[lang][open ? 'abierto' : 'cerrado'] + ' · ' + T[lang][open ? 'cierra' : 'abre'];
    });
    d.querySelectorAll('.horario tr[data-day]').forEach(tr => tr.classList.toggle('hoy', parseInt(tr.dataset.day, 10) === now.day));
  }
  setInterval(updateStatus, 60000);

  /* Pestañas */
  const tabs = Array.from(d.querySelectorAll('.tab'));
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
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') selectTab(tabs[(i + 1) % tabs.length], true);
      if (e.key === 'ArrowLeft') selectTab(tabs[(i - 1 + tabs.length) % tabs.length], true);
    });
  });

  /* Carrusel de opiniones */
  const track = d.querySelector('.track');
  if (track) {
    const items = Array.from(track.children);
    const dotsBox = d.querySelector('.car-dots');
    const go = i => { const it = items[Math.max(0, Math.min(items.length - 1, i))]; track.scrollTo({ left: it.offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); };
    const current = () => { let best = 0, dist = Infinity; items.forEach((it, i) => { const dd = Math.abs(it.offsetLeft - track.offsetLeft - track.scrollLeft); if (dd < dist) { dist = dd; best = i; } }); return best; };
    if (dotsBox) {
      items.forEach((_, i) => {
        const b = d.createElement('button');
        b.className = 'dot'; b.type = 'button';
        b.setAttribute('aria-label', (i + 1) + ' / ' + items.length);
        b.addEventListener('click', () => go(i));
        dotsBox.appendChild(b);
      });
    }
    const sync = () => { const c = current(); if (dotsBox) Array.from(dotsBox.children).forEach((b, i) => b.setAttribute('aria-current', String(i === c))); };
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    sync();
    const prev = d.querySelector('.car-prev'), next = d.querySelector('.car-next');
    if (prev) prev.addEventListener('click', () => go(current() - 1));
    if (next) next.addEventListener('click', () => go(current() + 1));
  }

  /* Galería con visor */
  const gItems = Array.from(d.querySelectorAll('.galeria button'));
  const lb = d.querySelector('.lightbox');
  let lbIndex = 0, lastFocus = null;
  var lbUpdate = function () {
    if (!lb || !gItems.length) return;
    const src = gItems[lbIndex].querySelector('.foto');
    const box = lb.querySelector('.lb-foto');
    box.innerHTML = src.innerHTML;
    lb.querySelector('.lb-count').textContent = T[lang].foto + ' ' + (lbIndex + 1) + ' ' + T[lang].de + ' ' + gItems.length;
  };
  if (lb && gItems.length) {
    const open = i => { lbIndex = i; lastFocus = d.activeElement; lbUpdate(); lb.classList.add('open'); lb.querySelector('.lb-close').focus(); d.body.style.overflow = 'hidden'; };
    const close = () => { lb.classList.remove('open'); d.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
    const move = s => { lbIndex = (lbIndex + s + gItems.length) % gItems.length; lbUpdate(); };
    gItems.forEach((b, i) => b.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => move(-1));
    lb.querySelector('.lb-next').addEventListener('click', () => move(1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    d.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'Tab') {
        const f = Array.from(lb.querySelectorAll('button'));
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
      if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
      sx = null;
    });
  }

  /* Formulario de contacto */
  const form = d.getElementById('form-contacto');
  if (form) {
    const pad = n => String(n).padStart(2, '0');
    const t = new Date();
    const today = t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
    const fecha = form.querySelector('#f-fecha');
    if (fecha) fecha.min = today;
    const ok = d.getElementById('form-ok');
    const waBtn = d.getElementById('wa-enviar');
    const setErr = (id, msg) => {
      const f = form.querySelector('#' + id).closest('.field');
      f.classList.toggle('bad', !!msg);
      f.querySelector('.err').textContent = msg || '';
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = form.querySelector('#f-nombre').value.trim();
      const mensaje = form.querySelector('#f-mensaje').value.trim();
      const dia = fecha ? fecha.value : '';
      let valid = true;
      setErr('f-nombre', nombre.length < 2 ? T[lang].reqNombre : ''); if (nombre.length < 2) valid = false;
      setErr('f-mensaje', mensaje.length < 3 ? T[lang].reqMensaje : ''); if (mensaje.length < 3) valid = false;
      if (dia && dia < today) { setErr('f-fecha', T[lang].fechaPasada); valid = false; } else if (fecha) setErr('f-fecha', '');
      if (!valid) { const bad = form.querySelector('.bad input, .bad textarea'); if (bad) bad.focus(); return; }
      let txt = T[lang].saludo + '\n' + T[lang].nombre + ': ' + nombre + '\n' + T[lang].mensaje + ': ' + mensaje;
      if (dia) txt += '\n' + T[lang].dia + ': ' + dia;
      waBtn.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(txt);
      ok.classList.add('show');
      waBtn.focus();
    });
  }

  /* Idioma inicial */
  const saved = store.get();
  const nav0 = (navigator.language || 'es').toLowerCase();
  applyLang(saved || (nav0.startsWith('es') ? 'es' : 'en'));

  const y = d.getElementById('anio');
  if (y) y.textContent = new Date().getFullYear();
}
