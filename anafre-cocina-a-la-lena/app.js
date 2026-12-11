{
  const d = document, root = d.documentElement;
  root.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Idioma ---------- */
  const T = {
    es: {
      abierto: 'Abierto ahora', cerrado: 'Cerrado', abreHoy: 'Abre hoy a las 14:30', abreLun: 'Abre el lunes a las 14:30', abreMan: 'Abre mañana a las 14:30', cierra: 'cierra a las 23:00',
      req: 'Este campo es obligatorio.', fechaPasada: 'Elige una fecha de hoy en adelante.', domingo: 'Los domingos estamos cerrados. Elige otro día.',
      horaPasada: 'Esa hora ya pasó. Elige una hora más tarde.', personas: 'Indica entre 1 y 30 personas.', nombre: 'Escribe tu nombre (mínimo 2 letras).',
      listo: 'Todo listo. Toca el botón para enviar tu solicitud por WhatsApp.', cerrar: 'Cerrar', ant: 'Anterior', sig: 'Siguiente', menu: 'Abrir menú', menuX: 'Cerrar menú'
    },
    en: {
      abierto: 'Open now', cerrado: 'Closed', abreHoy: 'Opens today at 2:30 pm', abreLun: 'Opens Monday at 2:30 pm', abreMan: 'Opens tomorrow at 2:30 pm', cierra: 'closes at 11:00 pm',
      req: 'This field is required.', fechaPasada: 'Choose today or a later date.', domingo: 'We are closed on Sundays. Please choose another day.',
      horaPasada: 'That time has already passed. Choose a later time.', personas: 'Enter between 1 and 30 guests.', nombre: 'Enter your name (at least 2 letters).',
      listo: 'All set. Tap the button to send your request via WhatsApp.', cerrar: 'Close', ant: 'Previous', sig: 'Next', menu: 'Open menu', menuX: 'Close menu'
    }
  };
  let lang = 'es';
  try { const g = localStorage.getItem('anafre-lang'); if (g === 'es' || g === 'en') lang = g; else lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'; }
  catch (e) { lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'; }
  const t = k => T[lang][k];
  const ATTRS = ['placeholder', 'aria-label', 'alt', 'content', 'title', 'href'];

  function aplicarIdioma(l) {
    lang = l;
    root.lang = l;
    d.querySelectorAll('[data-en]').forEach(el => {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.es;
    });
    ATTRS.forEach(a => {
      const k = 'data-en-' + a, ks = 'data-es-' + a;
      d.querySelectorAll('[' + k + ']').forEach(el => {
        if (!el.hasAttribute(ks)) el.setAttribute(ks, el.getAttribute(a) || '');
        el.setAttribute(a, l === 'en' ? el.getAttribute(k) : el.getAttribute(ks));
      });
    });
    d.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    const bg = d.querySelector('.burger');
    if (bg) bg.setAttribute('aria-label', bg.getAttribute('aria-expanded') === 'true' ? t('menuX') : t('menu'));
    estadoHorario();
    d.querySelectorAll('.field.bad').forEach(f => validarCampo(f.querySelector('input,select,textarea')));
  }
  d.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    try { localStorage.setItem('anafre-lang', b.dataset.lang); } catch (e) {}
    aplicarIdioma(b.dataset.lang);
  }));

  /* ---------- Cabecera y menú móvil ---------- */
  const hdr = d.querySelector('.hdr');
  const nav = d.querySelector('.nav');
  const burger = d.querySelector('.burger');
  const onScroll = () => { if (hdr) hdr.classList.toggle('mini', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function cerrarNav() {
    if (!nav || !burger) return;
    nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', t('menu'));
  }
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const abrir = burger.getAttribute('aria-expanded') !== 'true';
      if (abrir) root.style.setProperty('--navtop', Math.max(0, hdr.getBoundingClientRect().bottom) + 'px');
      nav.classList.toggle('open', abrir);
      burger.setAttribute('aria-expanded', String(abrir));
      burger.setAttribute('aria-label', abrir ? t('menuX') : t('menu'));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', cerrarNav));
    d.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarNav(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 960) cerrarNav(); });
  }

  /* ---------- Portada ---------- */
  const heroImg = d.querySelector('.hero-media img');
  if (heroImg) {
    const listo = () => heroImg.classList.add('cargada');
    if (heroImg.complete && heroImg.naturalWidth > 0) listo();
    else heroImg.addEventListener('load', listo, { once: true });
    const media = d.querySelector('.hero-media');
    const desk = window.matchMedia('(min-width: 1024px)');
    if (!reduce && media) {
      let tick = false;
      window.addEventListener('scroll', () => {
        if (tick || !desk.matches) return;
        tick = true;
        requestAnimationFrame(() => { const y = Math.min(window.scrollY, window.innerHeight); media.style.transform = 'translate3d(0,' + (y * 0.22) + 'px,0)'; tick = false; });
      }, { passive: true });
    }
  }
  const h1 = d.querySelector('.hero h1[data-split]');
  if (h1) {
    let i = 0;
    const partir = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(' ')); return; }
            const s = d.createElement('span'); s.className = 'w'; s.textContent = p; s.style.animationDelay = (0.25 + i++ * 0.22) + 's'; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) partir(n);
      });
    };
    partir(h1);
  }

  /* ---------- Revelado al bajar ---------- */
  const rev = d.querySelectorAll('.reveal');
  const stars = d.querySelectorAll('.op .ws-estrellas');
  const counters = d.querySelectorAll('[data-count]');
  function contar(el) {
    const txt = el.textContent.trim(); const dec = (txt.split('.')[1] || '').length;
    const fin = parseFloat(txt.replace(/,/g, '')); if (isNaN(fin) || reduce) return;
    const ini = performance.now(), dur = 2000;
    const fmt = v => dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US');
    const paso = now => { const p = Math.min(1, (now - ini) / dur); const e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(fin * e); if (p < 1) requestAnimationFrame(paso); else el.textContent = txt; };
    requestAnimationFrame(paso);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents, o) => ents.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.classList.contains('ws-estrellas')) el.classList.add('go');
      else if (el.hasAttribute('data-count')) contar(el);
      else el.classList.add('in');
      o.unobserve(el);
    }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(el => io.observe(el));
    stars.forEach(el => io.observe(el));
    counters.forEach(el => io.observe(el));
  } else rev.forEach(el => el.classList.add('in'));

  /* ---------- Horario (America/Cancun) ---------- */
  const HORARIO = { 1: [870, 1380], 2: [870, 1380], 3: [870, 1380], 4: [870, 1380], 5: [870, 1380], 6: [870, 1380], 0: null };
  function ahoraCancun() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const g = k => (parts.find(p => p.type === k) || {}).value;
    const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
    return { dia, min: (parseInt(g('hour'), 10) % 24) * 60 + parseInt(g('minute'), 10) };
  }
  function estadoHorario() {
    const { dia, min } = ahoraCancun();
    const h = HORARIO[dia];
    const abierto = !!h && min >= h[0] && min < h[1];
    let extra = '';
    if (abierto) extra = ' · ' + t('cierra');
    else if (h && min < h[0]) extra = ' · ' + t('abreHoy');
    else if (dia === 6 || dia === 0) extra = ' · ' + t('abreLun');
    else extra = ' · ' + t('abreMan');
    d.querySelectorAll('[data-estado]').forEach(el => {
      el.textContent = (abierto ? t('abierto') : t('cerrado')) + (el.hasAttribute('data-corto') ? '' : extra);
      el.classList.toggle('abierto', abierto); el.classList.toggle('cerrado', !abierto);
    });
    d.querySelectorAll('[data-dia]').forEach(tr => tr.classList.toggle('hoy', parseInt(tr.dataset.dia, 10) === dia));
  }
  setInterval(estadoHorario, 60000);

  /* ---------- Pestañas del menú ---------- */
  d.querySelectorAll('[role=tablist]').forEach(tl => {
    const tabs = Array.from(tl.querySelectorAll('[role=tab]'));
    const activar = (tab, foco) => {
      tabs.forEach(x => {
        const on = x === tab; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        const p = d.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
      if (foco) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activar(tab));
      tab.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); activar(tabs[(i + 1) % tabs.length], true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); activar(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
  });

  /* ---------- Galería ---------- */
  const lb = d.querySelector('.lb');
  const items = Array.from(d.querySelectorAll('.gal button'));
  if (lb && items.length) {
    const box = lb.querySelector('.foto'), cap = lb.querySelector('.lb-cap');
    let idx = 0, ultimo = null;
    const pintar = () => {
      const src = items[idx];
      box.innerHTML = src.querySelector('.foto').innerHTML;
      cap.textContent = (idx + 1) + ' / ' + items.length;
    };
    const abrir = i => { idx = i; ultimo = d.activeElement; pintar(); lb.classList.add('open'); d.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); };
    const cerrar = () => { lb.classList.remove('open'); d.body.style.overflow = ''; if (ultimo) ultimo.focus(); };
    const mover = s => { idx = (idx + s + items.length) % items.length; pintar(); };
    items.forEach((b, i) => b.addEventListener('click', () => abrir(i)));
    lb.querySelector('.lb-x').addEventListener('click', cerrar);
    lb.querySelector('.lb-prev').addEventListener('click', () => mover(-1));
    lb.querySelector('.lb-next').addEventListener('click', () => mover(1));
    lb.addEventListener('click', e => { if (e.target === lb) cerrar(); });
    d.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') cerrar();
      if (e.key === 'ArrowRight') mover(1);
      if (e.key === 'ArrowLeft') mover(-1);
      if (e.key === 'Tab') {
        const f = Array.from(lb.querySelectorAll('button')); const a = f.indexOf(d.activeElement);
        e.preventDefault(); f[(a + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) mover(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------- Formulario de reservación ---------- */
  const form = d.getElementById('reserva');
  const hoyLocal = () => { const n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); };
  function validarCampo(inp) {
    if (!inp) return true;
    const f = inp.closest('.field'), e = f && f.querySelector('.err');
    let msg = '';
    const v = inp.value.trim();
    if (inp.required && !v) msg = t('req');
    else if (inp.id === 'fecha' && v) {
      if (v < hoyLocal()) msg = t('fechaPasada');
      else { const [y, m, dd] = v.split('-').map(Number); if (new Date(y, m - 1, dd).getDay() === 0) msg = t('domingo'); }
    } else if (inp.id === 'hora' && v) {
      const fe = d.getElementById('fecha').value;
      if (fe === hoyLocal()) { const n = new Date(); const [hh, mm] = v.split(':').map(Number); if (hh * 60 + mm <= n.getHours() * 60 + n.getMinutes()) msg = t('horaPasada'); }
    } else if (inp.id === 'personas' && v) {
      const n = Number(v); if (!Number.isInteger(n) || n < 1 || n > 30) msg = t('personas');
    } else if (inp.id === 'nombre' && v.length < 2) msg = t('nombre');
    if (f) f.classList.toggle('bad', !!msg);
    if (e) e.textContent = msg;
    inp.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  }
  if (form) {
    const fecha = d.getElementById('fecha');
    fecha.min = hoyLocal();
    const okBox = d.getElementById('ok');
    const wa = d.getElementById('wa-enviar');
    form.querySelectorAll('input,select,textarea').forEach(i => {
      i.addEventListener('blur', () => { if (i.value) validarCampo(i); });
      i.addEventListener('input', () => { if (i.closest('.field.bad')) validarCampo(i); okBox.classList.remove('show'); });
    });
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const campos = Array.from(form.querySelectorAll('input,select,textarea'));
      const malos = campos.filter(c => !validarCampo(c));
      if (malos.length) { malos[0].focus(); okBox.classList.remove('show'); return; }
      const [y, m, dd] = fecha.value.split('-');
      const msg = 'Hola, quiero reservar una mesa en Anafre cocina a la leña y vino.\n' +
        'Fecha: ' + dd + '/' + m + '/' + y + '\n' +
        'Hora: ' + d.getElementById('hora').value + '\n' +
        'Personas: ' + d.getElementById('personas').value + '\n' +
        'Nombre: ' + d.getElementById('nombre').value.trim() +
        (d.getElementById('comentarios').value.trim() ? '\nComentarios: ' + d.getElementById('comentarios').value.trim() : '');
      wa.href = 'https://wa.me/529841330233?text=' + encodeURIComponent(msg);
      d.getElementById('ok-txt').textContent = t('listo');
      okBox.classList.add('show');
      wa.focus();
    });
  }

  const y = d.getElementById('anio'); if (y) y.textContent = String(new Date().getFullYear());
  aplicarIdioma(lang);
}
