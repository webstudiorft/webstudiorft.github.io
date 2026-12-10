{
  const d = document, root = d.documentElement;
  root.classList.add('js');
  const WA = '529841087278';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- idioma ---------- */
  const LKEY = 'animalia-idioma';
  let lang = 'es';
  try {
    const g = localStorage.getItem(LKEY);
    if (g === 'es' || g === 'en') lang = g;
    else lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  } catch (e) {
    lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  }
  const ATTRS = ['placeholder', 'aria-label', 'alt', 'title', 'content'];
  d.querySelectorAll('[data-en]').forEach(el => { if (!el.hasAttribute('data-es')) el.setAttribute('data-es', el.innerHTML); });
  ATTRS.forEach(a => {
    d.querySelectorAll('[data-en-' + a + ']').forEach(el => {
      if (!el.hasAttribute('data-es-' + a)) el.setAttribute('data-es-' + a, el.getAttribute(a) || '');
    });
  });
  const T = {
    es: { abierto: 'Abierto ahora', cerrado: 'Cerrado', porConf: 'Horario por confirmar hoy' },
    en: { abierto: 'Open now', cerrado: 'Closed', porConf: 'Hours to be confirmed today' }
  };
  function aplicar(l) {
    lang = l;
    root.lang = l;
    d.querySelectorAll('[data-en]').forEach(el => { el.innerHTML = el.getAttribute('data-' + l); });
    ATTRS.forEach(a => {
      d.querySelectorAll('[data-en-' + a + ']').forEach(el => el.setAttribute(a, el.getAttribute('data-' + l + '-' + a)));
    });
    const tt = root.getAttribute('data-title-' + l);
    if (tt) d.title = tt;
    d.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l ? 'true' : 'false'));
    estadoHorario();
    armarTitulo();
    actualizarMin();
    if (typeof refrescarCaja === 'function') refrescarCaja();
  }
  d.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    try { localStorage.setItem(LKEY, b.dataset.l); } catch (e) {}
    aplicar(b.dataset.l);
  }));

  /* ---------- menú ---------- */
  const nav = d.querySelector('.nav');
  const ham = d.querySelector('.ham');
  const menu = d.getElementById('menu');
  if (ham && menu) {
    ham.addEventListener('click', () => {
      const ab = ham.getAttribute('aria-expanded') === 'true';
      ham.setAttribute('aria-expanded', ab ? 'false' : 'true');
      menu.classList.toggle('abierto', !ab);
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      ham.setAttribute('aria-expanded', 'false'); menu.classList.remove('abierto');
    }));
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('abierto')) { ham.setAttribute('aria-expanded', 'false'); menu.classList.remove('abierto'); ham.focus(); }
    });
  }
  const media = d.querySelector('.hero-media');
  const parallax = media && !reduce && window.matchMedia('(min-width: 1024px)').matches;
  let tick = false;
  function onScroll() {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (nav) nav.classList.toggle('chico', y > 30);
      if (parallax && y < window.innerHeight * 1.2) media.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)';
      tick = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- portada ---------- */
  const himg = d.querySelector('.hero-media img');
  if (himg) {
    const ok = () => himg.classList.add('cargada');
    if (himg.complete && himg.naturalWidth) ok(); else himg.addEventListener('load', ok);
  }
  function armarTitulo() {
    const h = d.querySelector('[data-palabras]');
    if (!h) return;
    const txt = h.textContent.trim().split(/\s+/);
    h.innerHTML = '';
    txt.forEach((w, i) => {
      const s = d.createElement('span');
      s.className = 'w';
      s.style.animationDelay = (0.15 + i * 0.35) + 's';
      s.textContent = w;
      h.appendChild(s);
      if (i < txt.length - 1) h.appendChild(d.createTextNode(' '));
    });
  }

  /* ---------- aparición al bajar ---------- */
  const subir = d.querySelectorAll('.sube');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    subir.forEach(el => io.observe(el));
  } else {
    subir.forEach(el => el.classList.add('visto'));
  }

  /* ---------- contador de calificación ---------- */
  d.querySelectorAll('[data-contar]').forEach(el => {
    const fin = parseFloat(el.getAttribute('data-contar'));
    const dec = (el.getAttribute('data-contar').split('.')[1] || '').length;
    if (reduce || !('IntersectionObserver' in window)) { el.textContent = fin.toFixed(dec); return; }
    const io2 = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      io2.disconnect();
      const t0 = performance.now(), dur = 1800;
      const paso = t => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = (fin * (1 - Math.pow(1 - p, 3))).toFixed(dec);
        if (p < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });
    io2.observe(el);
  });

  /* ---------- horario ---------- */
  // minutos desde medianoche, por día (0 = domingo); null = por confirmar
  const H = {
    0: null,
    1: [[600, 840], [960, 1200]], 2: [[600, 840], [960, 1200]], 3: [[600, 840], [960, 1200]],
    4: [[600, 840], [960, 1200]], 5: [[600, 840], [960, 1200]], 6: [[600, 840]]
  };
  function ahoraCancun() {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const o = {}; p.forEach(x => { o[x.type] = x.value; });
    const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { dia: dias[o.weekday], min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  function estadoHorario() {
    let a;
    try { a = ahoraCancun(); } catch (e) { return; }
    d.querySelectorAll('.horario li').forEach(li => li.classList.toggle('hoy', parseInt(li.dataset.d, 10) === a.dia));
    d.querySelectorAll('[data-estado]').forEach(el => {
      const r = H[a.dia];
      el.hidden = false;
      if (r === null) { el.hidden = true; return; }
      const ab = r.some(x => a.min >= x[0] && a.min < x[1]);
      el.className = 'estado ' + (ab ? 'si' : 'no');
      el.textContent = ab ? T[lang].abierto : T[lang].cerrado;
    });
  }

  /* ---------- pestañas ---------- */
  d.querySelectorAll('[role="tablist"]').forEach(tl => {
    const tabs = [...tl.querySelectorAll('[role="tab"]')];
    const sel = t => tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      const p = d.getElementById(x.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', e => {
        let j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        if (j !== null) { e.preventDefault(); sel(tabs[j]); tabs[j].focus(); }
      });
    });
  });

  /* ---------- galería ---------- */
  const caja = d.querySelector('.caja');
  const items = [...d.querySelectorAll('.galeria button')];
  let idx = 0, ultimo = null;
  var refrescarCaja = function () {
    if (!caja || !items.length) return;
    const f = items[idx].querySelector('.foto span');
    caja.querySelector('.foto span').textContent = f ? f.textContent : '';
    caja.querySelector('.cont').textContent = (idx + 1) + ' / ' + items.length;
  };
  if (caja && items.length) {
    const abrir = i => { idx = i; ultimo = d.activeElement; refrescarCaja(); caja.classList.add('abierta'); caja.setAttribute('aria-hidden', 'false'); caja.querySelector('.cerrar').focus(); };
    const cerrar = () => { caja.classList.remove('abierta'); caja.setAttribute('aria-hidden', 'true'); if (ultimo) ultimo.focus(); };
    const mover = s => { idx = (idx + s + items.length) % items.length; refrescarCaja(); };
    items.forEach((b, i) => b.addEventListener('click', () => abrir(i)));
    caja.querySelector('.cerrar').addEventListener('click', cerrar);
    caja.querySelector('.ant').addEventListener('click', () => mover(-1));
    caja.querySelector('.sig').addEventListener('click', () => mover(1));
    caja.addEventListener('click', e => { if (e.target === caja) cerrar(); });
    d.addEventListener('keydown', e => {
      if (!caja.classList.contains('abierta')) return;
      if (e.key === 'Escape') cerrar();
      if (e.key === 'ArrowRight') mover(1);
      if (e.key === 'ArrowLeft') mover(-1);
    });
    let x0 = null;
    caja.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    caja.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) mover(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ---------- formulario de cita ---------- */
  const form = d.getElementById('form-cita');
  function hoyLocal() {
    const n = new Date();
    const p = v => String(v).padStart(2, '0');
    return n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate());
  }
  function actualizarMin() {
    const f = d.getElementById('fecha');
    if (f) f.min = hoyLocal();
  }
  if (form) {
    const fecha = d.getElementById('fecha');
    const hora = d.getElementById('hora');
    const listo = d.getElementById('listo');
    const enlace = d.getElementById('enlace-wa');
    const M = {
      es: { req: 'Este campo es obligatorio.', pas: 'Elige una fecha de hoy en adelante.', dom: 'El domingo no tiene horario publicado; elige otro día.', hor: 'Elige una hora dentro del horario: lun–vie 10:00–14:00 y 16:00–20:00, sáb 10:00–14:00.' },
      en: { req: 'This field is required.', pas: 'Choose today or a later date.', dom: 'Sunday has no published hours; please choose another day.', hor: 'Choose a time within opening hours: Mon–Fri 10:00–14:00 and 16:00–20:00, Sat 10:00–14:00.' }
    };
    actualizarMin();
    const err = (el, m) => {
      const e = d.getElementById('e-' + el.id);
      el.setAttribute('aria-invalid', m ? 'true' : 'false');
      if (e) e.textContent = m || '';
      return !m;
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      listo.classList.remove('ver');
      let ok = true, primero = null;
      const marcar = (el, m) => { if (!err(el, m)) { ok = false; if (!primero) primero = el; } };
      ['servicio', 'nombre'].forEach(id => { const el = d.getElementById(id); marcar(el, el.value.trim() ? '' : M[lang].req); });
      if (!fecha.value) marcar(fecha, M[lang].req);
      else if (fecha.value < hoyLocal()) marcar(fecha, M[lang].pas);
      else {
        const pr = fecha.value.split('-').map(Number);
        const dia = new Date(pr[0], pr[1] - 1, pr[2]).getDay();
        if (dia === 0) marcar(fecha, M[lang].dom); else marcar(fecha, '');
      }
      if (!hora.value) marcar(hora, M[lang].req);
      else if (fecha.value) {
        const pr = fecha.value.split('-').map(Number);
        const dia = new Date(pr[0], pr[1] - 1, pr[2]).getDay();
        const hm = hora.value.split(':').map(Number);
        const m = hm[0] * 60 + hm[1];
        const r = H[dia];
        marcar(hora, (r && r.some(x => m >= x[0] && m < x[1])) || dia === 0 ? '' : M[lang].hor);
      } else marcar(hora, '');
      if (!ok) { primero.focus(); return; }
      const val = id => d.getElementById(id).value.trim();
      const servTxt = d.getElementById('servicio').selectedOptions[0].textContent.trim();
      const lineas = lang === 'es' ? [
        'Hola, quiero agendar una cita en Animalia Veterinaria.',
        'Servicio: ' + servTxt,
        'Fecha: ' + val('fecha'),
        'Hora: ' + val('hora'),
        'Nombre del dueño: ' + val('nombre')
      ] : [
        'Hello, I would like to book an appointment at Animalia Veterinaria.',
        'Service: ' + servTxt,
        'Date: ' + val('fecha'),
        'Time: ' + val('hora'),
        'Owner name: ' + val('nombre')
      ];
      if (val('mascota')) lineas.push((lang === 'es' ? 'Mascota: ' : 'Pet: ') + val('mascota'));
      if (val('comentarios')) lineas.push((lang === 'es' ? 'Comentarios: ' : 'Comments: ') + val('comentarios'));
      enlace.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lineas.join('\n'));
      listo.classList.add('ver');
      enlace.focus();
    });
  }

  /* ---------- año ---------- */
  d.querySelectorAll('[data-anio]').forEach(el => { el.textContent = new Date().getFullYear(); });

  aplicar(lang);
}
