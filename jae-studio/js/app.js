{
  const WA = '529841770221';
  const root = document.documentElement;
  let lang = 'es';

  /* ---------- Idioma ---------- */
  const leer = () => { try { return localStorage.getItem('jae-idioma'); } catch (e) { return null; } };
  const guardar = (v) => { try { localStorage.setItem('jae-idioma', v); } catch (e) {} };
  const aplicarIdioma = (v) => {
    lang = v === 'en' ? 'en' : 'es';
    root.lang = lang;
    document.querySelectorAll('[data-es]').forEach((el) => {
      const t = el.getAttribute('data-' + lang);
      if (t !== null) el.innerHTML = t;
    });
    ['ph:placeholder', 'aria:aria-label', 'alt:alt', 'lb:label', 'ct:content'].forEach((par) => {
      const [k, attr] = par.split(':');
      document.querySelectorAll('[data-es-' + k + ']').forEach((el) => {
        const t = el.getAttribute('data-' + lang + '-' + k);
        if (t !== null) el.setAttribute(attr, t);
      });
    });
    const b = document.body;
    const tit = b.getAttribute('data-titulo-' + lang);
    if (tit) document.title = tit;
    document.querySelectorAll('.idioma button').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.lang === lang ? 'true' : 'false');
    });
    actualizarEstado();
  };
  document.querySelectorAll('.idioma button').forEach((btn) => {
    btn.addEventListener('click', () => { guardar(btn.dataset.lang); aplicarIdioma(btn.dataset.lang); });
  });

  /* ---------- Horario y "Abierto ahora" (hora de Playa del Carmen) ---------- */
  const HORARIO = { 0: null, 1: [600, 1200], 2: [600, 1200], 3: [600, 1200], 4: [600, 1200], 5: [600, 1200], 6: [600, 1200] };
  const DIAS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const ahoraCancun = () => {
    const partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const o = {};
    partes.forEach((p) => { o[p.type] = p.value; });
    return { dia: DIAS[o.weekday], min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  };
  function actualizarEstado() {
    const { dia, min } = ahoraCancun();
    const h = HORARIO[dia];
    const abierto = !!h && min >= h[0] && min < h[1];
    document.querySelectorAll('[data-estado]').forEach((el) => {
      el.classList.toggle('abierto', abierto);
      el.classList.toggle('cerrado', !abierto);
      el.textContent = abierto ? (lang === 'en' ? 'Open now' : 'Abierto ahora') : (lang === 'en' ? 'Closed' : 'Cerrado');
    });
    document.querySelectorAll('.horario li[data-dia]').forEach((li) => {
      li.classList.toggle('hoy', Number(li.dataset.dia) === dia);
    });
  }

  /* ---------- Menú ---------- */
  const nav = document.querySelector('.nav');
  const hamb = document.querySelector('.hamb');
  const links = document.getElementById('links');
  const onScroll = () => { if (nav) nav.classList.toggle('chico', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (hamb && links) {
    hamb.addEventListener('click', () => {
      const ab = hamb.getAttribute('aria-expanded') === 'true';
      hamb.setAttribute('aria-expanded', ab ? 'false' : 'true');
      links.classList.toggle('abierto', !ab);
    });
    links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      hamb.setAttribute('aria-expanded', 'false');
      links.classList.remove('abierto');
    }));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && links.classList.contains('abierto')) {
        hamb.setAttribute('aria-expanded', 'false');
        links.classList.remove('abierto');
        hamb.focus();
      }
    });
  }

  /* ---------- Portada: fundido y parallax ---------- */
  const fotoPortada = document.querySelector('.portada-foto img');
  if (fotoPortada) {
    const listo = () => { if (fotoPortada.naturalWidth > 0) fotoPortada.classList.add('cargada'); };
    if (fotoPortada.complete) listo();
    fotoPortada.addEventListener('load', listo);
    fotoPortada.addEventListener('error', () => { fotoPortada.style.visibility = 'hidden'; });
    const capa = document.querySelector('.portada-foto');
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
    const grande = window.matchMedia('(min-width: 900px)');
    let pend = false;
    const mover = () => {
      pend = false;
      if (quieto.matches || !grande.matches) { capa.style.transform = ''; return; }
      const y = Math.min(window.scrollY, window.innerHeight);
      capa.style.transform = 'translate3d(0,' + (y * 0.18).toFixed(1) + 'px,0)';
    };
    window.addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(mover); } }, { passive: true });
  }

  /* ---------- Aparecer al bajar, contadores, estrellas ---------- */
  const contar = (el) => {
    const fin = parseFloat(el.dataset.cuenta);
    const dec = parseInt(el.dataset.dec || '0', 10);
    const pre = el.dataset.pre || '';
    const t0 = performance.now();
    const dur = 1800;
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const v = fin * (1 - Math.pow(1 - k, 3));
      el.textContent = pre + v.toFixed(dec);
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reducir) {
    root.classList.add('js-io');
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        if (el.classList.contains('rv')) el.classList.add('in');
        if (el.dataset.cuenta) contar(el);
        if (el.classList.contains('zona-estrellas')) el.classList.add('anim-estrellas');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.rv, [data-cuenta], .zona-estrellas').forEach((el) => io.observe(el));
  }

  /* ---------- Pestañas de servicios ---------- */
  const tabs = Array.from(document.querySelectorAll('.tabs [role="tab"]'));
  const activar = (tab, foco) => {
    tabs.forEach((t) => {
      const sel = t === tab;
      t.setAttribute('aria-selected', sel ? 'true' : 'false');
      t.tabIndex = sel ? 0 : -1;
      const p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !sel;
    });
    if (foco) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activar(t, false));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); activar(tabs[(i + 1) % tabs.length], true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); activar(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
  });

  /* ---------- Galería con visor ---------- */
  const piezas = Array.from(document.querySelectorAll('.galeria button'));
  const visor = document.getElementById('visor');
  if (piezas.length && visor) {
    const marco = visor.querySelector('.visor-marco');
    const cont = visor.querySelector('.visor-cont');
    let i = 0;
    let origen = null;
    const pintar = () => {
      const b = piezas[i];
      const sp = b.querySelector('.foto-hueco span');
      const t = sp.getAttribute('data-' + lang) || sp.textContent;
      const ic = b.querySelector('svg');
      marco.innerHTML = '<div class="foto-hueco"><div>' + (ic ? ic.outerHTML : '') + '<span>' + t + '</span></div></div>';
      cont.textContent = (i + 1) + ' / ' + piezas.length;
    };
    const abrir = (n) => { i = n; origen = piezas[n]; pintar(); visor.hidden = false; document.body.style.overflow = 'hidden'; visor.querySelector('.visor-cerrar').focus(); };
    const cerrar = () => { visor.hidden = true; document.body.style.overflow = ''; if (origen) origen.focus(); };
    const mover = (d) => { i = (i + d + piezas.length) % piezas.length; pintar(); };
    piezas.forEach((b, n) => b.addEventListener('click', () => abrir(n)));
    visor.querySelector('.visor-cerrar').addEventListener('click', cerrar);
    visor.querySelector('.visor-ant').addEventListener('click', () => mover(-1));
    visor.querySelector('.visor-sig').addEventListener('click', () => mover(1));
    visor.addEventListener('click', (e) => { if (e.target === visor) cerrar(); });
    document.addEventListener('keydown', (e) => {
      if (visor.hidden) return;
      if (e.key === 'Escape') cerrar();
      if (e.key === 'ArrowRight') mover(1);
      if (e.key === 'ArrowLeft') mover(-1);
    });
    let x0 = null;
    visor.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    visor.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) mover(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ---------- Formulario de cita ---------- */
  const form = document.getElementById('form-cita');
  if (form) {
    const pad = (n) => String(n).padStart(2, '0');
    const hoyLocal = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    const fecha = form.querySelector('#f-fecha');
    fecha.min = hoyLocal();
    const T = {
      es: { req: 'Este dato es obligatorio.', pasada: 'Elige una fecha de hoy en adelante.', domingo: 'Los domingos está cerrado. Elige de lunes a sábado.', hora: 'Elige una hora entre 10:00 y 19:30.', horaPasada: 'Esa hora ya pasó. Elige una más tarde.', nombre: 'Escribe tu nombre (mínimo 2 letras).',
        msg: (s, f, h, n) => 'Hola, quiero agendar una cita en Jae Studio.\nServicio: ' + s + '\nFecha: ' + f + '\nHora: ' + h + '\nNombre: ' + n },
      en: { req: 'This field is required.', pasada: 'Choose today or a later date.', domingo: 'Closed on Sundays. Choose Monday to Saturday.', hora: 'Choose a time between 10:00 and 19:30.', horaPasada: 'That time has passed. Choose a later one.', nombre: 'Enter your name (at least 2 letters).',
        msg: (s, f, h, n) => 'Hello, I would like to book an appointment at Jae Studio.\nService: ' + s + '\nDate: ' + f + '\nTime: ' + h + '\nName: ' + n }
    };
    const error = (id, txt) => {
      const c = form.querySelector('#' + id).closest('.campo');
      c.classList.toggle('mal', !!txt);
      c.querySelector('.err').textContent = txt || '';
      form.querySelector('#' + id).setAttribute('aria-invalid', txt ? 'true' : 'false');
      return !txt;
    };
    const listo = document.getElementById('listo');
    const enlace = document.getElementById('enlace-wa');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const t = T[lang];
      const sel = form.querySelector('#f-servicio');
      const vf = fecha.value;
      const vh = form.querySelector('#f-hora').value;
      const vn = form.querySelector('#f-nombre').value.trim();
      let ok = true;
      ok = error('f-servicio', sel.value ? '' : t.req) && ok;
      let ef = '';
      if (!vf) ef = t.req;
      else if (vf < hoyLocal()) ef = t.pasada;
      else { const [y, m, d] = vf.split('-').map(Number); if (new Date(y, m - 1, d).getDay() === 0) ef = t.domingo; }
      ok = error('f-fecha', ef) && ok;
      let eh = '';
      if (!vh) eh = t.req;
      else {
        const [hh, mm] = vh.split(':').map(Number);
        const mins = hh * 60 + mm;
        if (mins < 600 || mins > 1170) eh = t.hora;
        else if (vf === hoyLocal()) { const n = new Date(); if (mins <= n.getHours() * 60 + n.getMinutes()) eh = t.horaPasada; }
      }
      ok = error('f-hora', eh) && ok;
      ok = error('f-nombre', vn.length >= 2 ? '' : t.nombre) && ok;
      if (!ok) { listo.hidden = true; const m = form.querySelector('[aria-invalid="true"]'); if (m) m.focus(); return; }
      const [y, m, d] = vf.split('-');
      const servicio = sel.options[sel.selectedIndex].text;
      enlace.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t.msg(servicio, d + '/' + m + '/' + y, vh, vn));
      listo.hidden = false;
      enlace.focus();
    });
  }

  /* ---------- Año ---------- */
  document.querySelectorAll('[data-anio]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Inicio ---------- */
  let inicial = leer();
  if (inicial !== 'es' && inicial !== 'en') inicial = /^es\b/i.test(navigator.language || 'es') ? 'es' : 'en';
  aplicarIdioma(inicial);
  setInterval(actualizarEstado, 60000);
}
