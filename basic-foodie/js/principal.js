{
  const WA = '529841825772';
  const doc = document.documentElement;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || document).querySelectorAll(s));
  const reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Horario (minutos desde medianoche). 0 = domingo. Sábado por confirmar. */
  const HORARIO = {0: [450, 900], 1: [450, 1200], 2: [450, 1200], 3: [450, 1200], 4: [450, 1200], 5: [450, 1200], 6: [450, 900]};

  /* ---------- Idioma ---------- */
  let idioma = 'es';
  try {
    const g = localStorage.getItem('bf-idioma');
    if (g === 'es' || g === 'en') idioma = g;
    else idioma = ((navigator.language || 'es').toLowerCase().indexOf('es') === 0) ? 'es' : 'en';
  } catch (e) {
    idioma = ((navigator.language || 'es').toLowerCase().indexOf('es') === 0) ? 'es' : 'en';
  }

  function aplicarIdioma(l) {
    idioma = l;
    doc.lang = l;
    $$('[data-es]').forEach(function (el) {
      const t = el.getAttribute('data-' + l);
      if (t !== null) el.textContent = t;
    });
    ['aria', 'ph', 'alt', 'href', 'title', 'hoy'].forEach(function (k) {
      const destino = {aria: 'aria-label', ph: 'placeholder', alt: 'alt', href: 'href', title: 'title', hoy: 'data-hoy'}[k];
      $$('[data-' + k + '-es]').forEach(function (el) {
        const v = el.getAttribute('data-' + k + '-' + l);
        if (v !== null) el.setAttribute(destino, v);
      });
    });
    $$('.ws-estrellas').forEach(function (el) {
      const r = (el.style.getPropertyValue('--r') || '').trim();
      if (r) el.setAttribute('aria-label', l === 'es' ? r + ' de 5 estrellas' : r + ' out of 5 stars');
    });
    const b = document.body;
    const t = b.getAttribute('data-titulo-' + l);
    if (t) document.title = t;
    const d = b.getAttribute('data-desc-' + l);
    const m = $('meta[name="description"]');
    if (d && m) m.setAttribute('content', d);
    $$('.idioma button').forEach(function (bt) {
      bt.setAttribute('aria-pressed', bt.getAttribute('data-idioma') === l ? 'true' : 'false');
    });
    actualizarEstado();
    if (typeof refrescarForm === 'function') refrescarForm();
  }
  $$('.idioma button').forEach(function (bt) {
    bt.addEventListener('click', function () {
      const l = bt.getAttribute('data-idioma');
      try { localStorage.setItem('bf-idioma', l); } catch (e) {}
      aplicarIdioma(l);
    });
  });

  /* ---------- Cabecera ---------- */
  const arriba = $('.arriba');
  function medir() {
    if (arriba) doc.style.setProperty('--top', arriba.offsetHeight + 'px');
  }
  function alBajar() {
    if (arriba) arriba.classList.toggle('encogido', window.scrollY > 40);
  }
  medir(); alBajar();
  window.addEventListener('resize', medir);
  window.addEventListener('scroll', alBajar, {passive: true});
  if (arriba) arriba.addEventListener('transitionend', medir);

  const ham = $('.hamburguesa');
  function cerrarMenu() {
    if (!ham) return;
    ham.setAttribute('aria-expanded', 'false');
    arriba.classList.remove('abierto');
  }
  if (ham) {
    ham.addEventListener('click', function () {
      const abrir = ham.getAttribute('aria-expanded') !== 'true';
      ham.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      arriba.classList.toggle('abierto', abrir);
    });
    $$('.nav a').forEach(function (a) { a.addEventListener('click', cerrarMenu); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && ham.getAttribute('aria-expanded') === 'true') { cerrarMenu(); ham.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 980) cerrarMenu(); });
  }

  /* ---------- Portada: fundido y parallax ---------- */
  const imgPortada = $('.portada-media img');
  if (imgPortada) {
    const listo = function () { imgPortada.classList.add('cargada'); };
    if (imgPortada.complete && imgPortada.naturalWidth > 0) listo();
    else imgPortada.addEventListener('load', listo);
    const media = $('.portada-media');
    const escritorio = window.matchMedia('(min-width: 1024px)');
    let pendiente = false;
    const mover = function () {
      pendiente = false;
      if (!escritorio.matches || reducir) { media.style.transform = ''; return; }
      const y = Math.min(window.scrollY, window.innerHeight);
      media.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
    };
    window.addEventListener('scroll', function () {
      if (!pendiente) { pendiente = true; requestAnimationFrame(mover); }
    }, {passive: true});
    mover();
  }

  /* ---------- Aparición al bajar y contadores ---------- */
  function animarContador(el) {
    const final = (el.getAttribute('data-final') || el.textContent).trim();
    el.setAttribute('data-final', final);
    const num = parseFloat(final.replace(/,/g, ''));
    if (isNaN(num) || reducir) { el.textContent = final; return; }
    const dec = (final.split('.')[1] || '').length;
    const ini = performance.now();
    const dur = 2000;
    const paso = function (ahora) {
      const p = Math.min(1, (ahora - ini) / dur);
      const v = num * (1 - Math.pow(1 - p, 3));
      el.textContent = p < 1 ? (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) : final;
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
  if ('IntersectionObserver' in window) {
    doc.classList.add('con-io');
    const io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
      });
    }, {rootMargin: '0px 0px -8% 0px', threshold: 0.08});
    $$('.revela').forEach(function (el) { io.observe(el); });
    const ioc = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { animarContador(en.target); ioc.unobserve(en.target); }
      });
    }, {threshold: 0.5});
    $$('[data-contador]').forEach(function (el) { ioc.observe(el); });
  }

  /* ---------- Abierto ahora / Cerrado (hora de Playa del Carmen) ---------- */
  function ahoraCancun() {
    const partes = new Intl.DateTimeFormat('en-US', {timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false}).formatToParts(new Date());
    const o = {};
    partes.forEach(function (p) { o[p.type] = p.value; });
    const dias = {Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6};
    const h = parseInt(o.hour, 10) % 24;
    return {dia: dias[o.weekday], min: h * 60 + parseInt(o.minute, 10)};
  }
  function hhmm(m) { return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }
  function actualizarEstado() {
    const a = ahoraCancun();
    const h = HORARIO[a.dia];
    const abierto = !!h && a.min >= h[0] && a.min < h[1];
    let txt;
    if (abierto) txt = idioma === 'es' ? 'Abierto ahora · cerramos a las ' + hhmm(h[1]) : 'Open now · closes at ' + hhmm(h[1]);
    else if (h && a.min < h[0]) txt = idioma === 'es' ? 'Cerrado · abrimos hoy a las ' + hhmm(h[0]) : 'Closed · opens today at ' + hhmm(h[0]);
    else txt = idioma === 'es' ? 'Cerrado · abrimos mañana a las 7:30' : 'Closed · opens tomorrow at 7:30';
    $$('[data-estado-texto]').forEach(function (el) { el.textContent = txt; });
    $$('[data-estado-caja]').forEach(function (el) { el.setAttribute('data-estado', abierto ? 'abierto' : 'cerrado'); });
    $$('tr[data-dia]').forEach(function (tr) { tr.classList.toggle('hoy', parseInt(tr.getAttribute('data-dia'), 10) === a.dia); });
  }

  /* ---------- Pestañas del menú ---------- */
  const tabs = $$('[role="tab"]');
  function elegir(tab, foco) {
    tabs.forEach(function (t) {
      const sel = t === tab;
      t.setAttribute('aria-selected', sel ? 'true' : 'false');
      t.tabIndex = sel ? 0 : -1;
      const p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !sel;
    });
    if (foco) tab.focus();
  }
  if (tabs.length) {
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { elegir(t); });
      t.addEventListener('keydown', function (e) {
        let n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); elegir(n, true); }
      });
    });
    elegir(tabs[0]);
  }

  /* ---------- Carrusel de opiniones ---------- */
  const pista = $('.pista');
  if (pista) {
    const tarjetas = $$('.resena', pista);
    const puntos = $$('.puntos-car button');
    const actual = function () {
      let mejor = 0, dist = Infinity;
      const centro = pista.scrollLeft + pista.clientWidth / 2;
      tarjetas.forEach(function (t, i) {
        const c = t.offsetLeft + t.offsetWidth / 2;
        const d = Math.abs(c - centro);
        if (d < dist) { dist = d; mejor = i; }
      });
      return mejor;
    };
    const ir = function (i) {
      i = (i + tarjetas.length) % tarjetas.length;
      const t = tarjetas[i];
      pista.scrollTo({left: t.offsetLeft - (pista.clientWidth - t.offsetWidth) / 2, behavior: reducir ? 'auto' : 'smooth'});
    };
    const marcar = function () {
      const i = actual();
      puntos.forEach(function (p, j) { p.setAttribute('aria-current', i === j ? 'true' : 'false'); });
    };
    pista.addEventListener('scroll', function () { requestAnimationFrame(marcar); }, {passive: true});
    puntos.forEach(function (p, j) { p.addEventListener('click', function () { ir(j); }); });
    const ant = $('[data-car="ant"]'), sig = $('[data-car="sig"]');
    if (ant) ant.addEventListener('click', function () { ir(actual() - 1); });
    if (sig) sig.addEventListener('click', function () { ir(actual() + 1); });
    marcar();
  }

  /* ---------- Galería con visor ---------- */
  const items = $$('.g-item');
  const visor = $('.visor');
  if (items.length && visor) {
    const marco = $('.foto', visor);
    const texto = $('.visor-texto', visor);
    const cuenta = $('.visor-cuenta', visor);
    let pos = 0, ultimoFoco = null;
    const mostrar = function (i) {
      pos = (i + items.length) % items.length;
      const it = items[pos];
      texto.textContent = it.getAttribute(idioma === 'es' ? 'data-foto-es' : 'data-foto-en');
      marco.classList.toggle('vertical', it.classList.contains('g-alto'));
      cuenta.textContent = (pos + 1) + ' / ' + items.length;
    };
    const abrir = function (i) {
      ultimoFoco = document.activeElement;
      mostrar(i);
      visor.hidden = false;
      requestAnimationFrame(function () { visor.classList.add('activo'); });
      document.body.style.overflow = 'hidden';
      $('.visor-cerrar', visor).focus();
    };
    const cerrar = function () {
      visor.classList.remove('activo');
      document.body.style.overflow = '';
      setTimeout(function () { visor.hidden = true; }, reducir ? 0 : 400);
      if (ultimoFoco) ultimoFoco.focus();
    };
    items.forEach(function (it, i) { it.addEventListener('click', function () { abrir(i); }); });
    $('.visor-cerrar', visor).addEventListener('click', cerrar);
    $('.visor-ant', visor).addEventListener('click', function () { mostrar(pos - 1); });
    $('.visor-sig', visor).addEventListener('click', function () { mostrar(pos + 1); });
    visor.addEventListener('click', function (e) { if (e.target === visor) cerrar(); });
    document.addEventListener('keydown', function (e) {
      if (visor.hidden) return;
      if (e.key === 'Escape') cerrar();
      else if (e.key === 'ArrowLeft') mostrar(pos - 1);
      else if (e.key === 'ArrowRight') mostrar(pos + 1);
      else if (e.key === 'Tab') {
        const f = $$('button', visor);
        const idx = f.indexOf(document.activeElement);
        if (e.shiftKey && idx <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && idx === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    let x0 = null, y0 = null;
    visor.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive: true});
    visor.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) mostrar(pos + (dx < 0 ? 1 : -1));
      x0 = null;
    }, {passive: true});
  }

  /* ---------- Formulario de reserva ---------- */
  const form = $('#form-reserva');
  var refrescarForm = null;
  if (form) {
    const f = {
      fecha: $('#fecha'), hora: $('#hora'), personas: $('#personas'), nombre: $('#nombre'), comentarios: $('#comentarios')
    };
    const resultado = $('#resultado');
    const enlace = $('#enlace-wa');
    const hoyLocal = function () {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    };
    f.fecha.min = hoyLocal();
    const M = {
      es: {
        fecha: 'Elige una fecha.', pasada: 'La fecha no puede ser pasada.', hora: 'Elige una hora.',
        fuera: 'Ese día abrimos de ', y: ' a ', horaPasada: 'Elige una hora que aún no haya pasado.',
        personas: 'Indica cuántas personas.', nombre: 'Escribe tu nombre (mínimo 2 letras).',
        saludo: 'Hola, vi su página web y quiero reservar una mesa en Basic Foodie.',
        lFecha: 'Fecha', lHora: 'Hora', lPersonas: 'Personas', lNombre: 'Nombre', lCom: 'Comentarios', loc: 'es-MX'
      },
      en: {
        fecha: 'Choose a date.', pasada: 'The date cannot be in the past.', hora: 'Choose a time.',
        fuera: 'That day we are open from ', y: ' to ', horaPasada: 'Choose a time that has not passed yet.',
        personas: 'Tell us how many people.', nombre: 'Write your name (at least 2 letters).',
        saludo: 'Hello, I saw your website and I would like to book a table at Basic Foodie.',
        lFecha: 'Date', lHora: 'Time', lPersonas: 'People', lNombre: 'Name', lCom: 'Comments', loc: 'en-US'
      }
    };
    const marcarError = function (campo, msg) {
      const e = document.getElementById('error-' + campo.id);
      if (e) e.textContent = msg || '';
      campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    const validar = function () {
      const t = M[idioma];
      const errores = {};
      const fv = f.fecha.value;
      let fechaObj = null;
      if (!fv) errores.fecha = t.fecha;
      else {
        const p = fv.split('-').map(Number);
        fechaObj = new Date(p[0], p[1] - 1, p[2]);
        if (fv < hoyLocal()) errores.fecha = t.pasada;
      }
      const hv = f.hora.value;
      if (!hv) errores.hora = t.hora;
      else if (fechaObj && !errores.fecha) {
        const hp = hv.split(':').map(Number);
        const mins = hp[0] * 60 + hp[1];
        const rango = HORARIO[fechaObj.getDay()];
        if (!rango || mins < rango[0] || mins >= rango[1]) errores.hora = t.fuera + hhmm(rango[0]) + t.y + hhmm(rango[1]) + '.';
        else if (fv === hoyLocal()) {
          const n = new Date();
          if (mins <= n.getHours() * 60 + n.getMinutes()) errores.hora = t.horaPasada;
        }
      }
      if (!f.personas.value) errores.personas = t.personas;
      if (f.nombre.value.trim().length < 2) errores.nombre = t.nombre;
      ['fecha', 'hora', 'personas', 'nombre'].forEach(function (k) { marcarError(f[k], errores[k]); });
      return {ok: Object.keys(errores).length === 0, errores: errores, fechaObj: fechaObj};
    };
    let enviado = false;
    const armar = function (fechaObj) {
      const t = M[idioma];
      const fechaTxt = fechaObj.toLocaleDateString(t.loc, {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
      const lineas = [t.saludo, '', t.lFecha + ': ' + fechaTxt, t.lHora + ': ' + f.hora.value, t.lPersonas + ': ' + f.personas.value, t.lNombre + ': ' + f.nombre.value.trim()];
      const c = f.comentarios.value.trim();
      if (c) lineas.push(t.lCom + ': ' + c);
      return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lineas.join('\n'));
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const v = validar();
      if (!v.ok) {
        resultado.hidden = true;
        const primero = ['fecha', 'hora', 'personas', 'nombre'].filter(function (k) { return v.errores[k]; })[0];
        if (primero) f[primero].focus();
        return;
      }
      enlace.href = armar(v.fechaObj);
      resultado.hidden = false;
      enviado = true;
      enlace.focus();
    });
    Object.keys(f).forEach(function (k) {
      f[k].addEventListener('input', function () {
        if (f[k].getAttribute('aria-invalid') === 'true') validar();
        if (enviado) { resultado.hidden = true; enviado = false; }
      });
    });
    refrescarForm = function () {
      $$('[aria-invalid="true"]', form).length && validar();
      if (enviado) { const v = validar(); if (v.ok) enlace.href = armar(v.fechaObj); }
    };
  }

  /* ---------- Año del pie ---------- */
  $$('[data-anio]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  aplicarIdioma(idioma);
  setInterval(actualizarEstado, 60000);
}
