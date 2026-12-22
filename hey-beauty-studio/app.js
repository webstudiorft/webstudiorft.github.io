{
  const WA = '56993193770';
  const TZ = 'America/Santiago';
  /* Horario de atención en minutos; índice 0 = domingo */
  const HORARIO = [null, [660, 1140], [660, 1140], [660, 1140], [660, 1140], [660, 1140], [660, 960]];
  const CATS = [
    { id: 'unas', es: 'Uñas', en: 'Nails', fes: '[FOTO: uñas]', fen: '[PHOTO: nails]', c: '#EDBFBC' },
    { id: 'cabello', es: 'Cabello', en: 'Hair', fes: '[FOTO: cabello]', fen: '[PHOTO: hair]', c: '#E9CBA0' }
  ];
  const SERV = [
    { id: 'manicure', cat: 'unas', es: 'Manicure', en: 'Manicure', c: '#EDBFBC' },
    { id: 'pedicure', cat: 'unas', es: 'Pedicure', en: 'Pedicure', c: '#E3A3A2' },
    { id: 'softgel', cat: 'unas', es: 'Uñas softgel', en: 'Soft gel nails', c: '#DB949A' },
    { id: 'trat-unas', cat: 'unas', es: 'Tratamientos de uñas', en: 'Nail treatments', c: '#F0D2BC' },
    { id: 'trat-capilar', cat: 'cabello', es: 'Tratamientos capilares', en: 'Hair treatments', c: '#E9CBA0' }
  ];
  const raiz = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reducir = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let idioma = 'es';
  const T = (es, en) => (idioma === 'en' ? en : es);
  const N = o => T(o.es, o.en);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dos = n => String(n).padStart(2, '0');
  const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.500"/><path d="M8.500 6l1.500-2.500h4L15.500 6"/></svg>';
  const CHK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

  /* Hora del negocio */
  function ahora() {
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(x => { p[x.type] = x.value; });
    return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: +p.hour * 60 + +p.minute, fecha: p.year + '-' + p.month + '-' + p.day };
  }
  function estado() {
    const n = ahora(), h = HORARIO[n.dia], si = !!h && n.min >= h[0] && n.min < h[1];
    $$('[data-estado]').forEach(e => { e.classList.toggle('si', si); e.textContent = si ? T('Abierto ahora', 'Open now') : T('Cerrado', 'Closed'); });
    $$('.hor li[data-dia]').forEach(li => li.classList.toggle('hoy', +li.dataset.dia === n.dia));
  }

  /* Idioma */
  function traducir(l) {
    idioma = l === 'en' ? 'en' : 'es';
    raiz.lang = idioma;
    $$('[data-es]').forEach(e => { e.innerHTML = e.getAttribute('data-' + idioma); });
    ['aria-label', 'alt', 'content'].forEach(a => $$('[data-' + idioma + '-' + a + ']').forEach(e => e.setAttribute(a, e.getAttribute('data-' + idioma + '-' + a))));
    document.title = document.body.getAttribute('data-titulo-' + idioma) || document.title;
    $$('.ws-estrellas').forEach(e => { const r = e.style.getPropertyValue('--r').trim(); e.setAttribute('aria-label', r + T(' de 5 estrellas', ' out of 5 stars')); });
    $$('.idioma button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === idioma)));
    estado();
    if (asis.open) pintar(false);
  }
  $$('.idioma button').forEach(b => b.addEventListener('click', () => {
    try { localStorage.setItem('hey-idioma', b.dataset.l); } catch (e) { /* sin almacenamiento */ }
    traducir(b.dataset.l);
  }));

  /* Menú */
  const hdr = $('.hdr'), hamb = $('.hamb'), panel = $('.panel'), velo = $('.velo');
  const alBajar = () => hdr.classList.toggle('chico', scrollY > 40);
  addEventListener('scroll', alBajar, { passive: true });
  alBajar();
  function menu(si) {
    panel.classList.toggle('abierto', si);
    velo.classList.toggle('ver', si);
    hamb.setAttribute('aria-expanded', String(si));
    if (si) $('.cerrar', panel).focus({ preventScroll: true });
  }
  hamb.addEventListener('click', () => menu(true));
  velo.addEventListener('click', () => menu(false));
  $('.cerrar', panel).addEventListener('click', () => { menu(false); hamb.focus(); });
  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape') { menu(false); hamb.focus(); }
    if (e.key !== 'Tab') return;
    const f = $$('a,button', panel), i = f.indexOf(document.activeElement);
    if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); }
    if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });

  /* Portada: fundido al cargar y movimiento suave en computadora */
  const foto = $('.portada img');
  if (foto) {
    const lista = () => foto.classList.add('lista');
    if (foto.complete && foto.naturalWidth) lista(); else foto.addEventListener('load', lista);
    const pic = foto.parentElement;
    if (!reducir && matchMedia('(min-width:1041px) and (pointer:fine)').matches) {
      let t = false;
      addEventListener('scroll', () => {
        if (t) return;
        t = true;
        requestAnimationFrame(() => { pic.style.transform = 'translate3d(0,' + Math.min(scrollY * 0.06, 45) + 'px,0)'; t = false; });
      }, { passive: true });
    }
  }

  /* Aparición al llegar a cada sección */
  function contar(e) {
    const fin = e.textContent.trim(), meta = parseInt(fin.replace(/\D/g, ''), 10);
    if (!meta) return;
    const t0 = performance.now();
    const paso = t => {
      const p = Math.min(1, (t - t0) / 1800);
      e.textContent = p < 1 ? Math.round(meta * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US') : fin;
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
  if (!('IntersectionObserver' in window) || reducir) {
    $$('.rv').forEach(e => e.classList.add('in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(x => {
      if (!x.isIntersecting) return;
      io.unobserve(x.target);
      x.target.classList.add('in');
      $$('[data-contar]', x.target).forEach(contar);
    }), { threshold: 0.12 });
    $$('.rv').forEach(e => io.observe(e));
  }

  /* Pestañas de servicios */
  const tabs = $$('.tab');
  function pestana(i, foco) {
    tabs.forEach((t, j) => {
      t.setAttribute('aria-selected', String(i === j));
      t.tabIndex = i === j ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = i !== j;
    });
    if (foco) tabs[i].focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pestana(i));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') pestana((i + 1) % tabs.length, true);
      if (e.key === 'ArrowLeft') pestana((i + tabs.length - 1) % tabs.length, true);
    });
  });

  /* Galería */
  const visor = $('.visor'), fotos = $$('.gal button');
  if (visor) {
    let i = 0, x0 = null;
    const ver = n => {
      i = (n + fotos.length) % fotos.length;
      $('.lienzo', visor).innerHTML = $('.foto', fotos[i]).outerHTML;
      $('nav span', visor).textContent = (i + 1) + ' / ' + fotos.length;
    };
    fotos.forEach((b, n) => b.addEventListener('click', () => { ver(n); visor.showModal(); }));
    $('.ant', visor).addEventListener('click', () => ver(i - 1));
    $('.sig', visor).addEventListener('click', () => ver(i + 1));
    $('.fin', visor).addEventListener('click', () => visor.close());
    visor.addEventListener('click', e => { if (e.target === visor) visor.close(); });
    visor.addEventListener('keydown', e => { if (e.key === 'ArrowRight') ver(i + 1); if (e.key === 'ArrowLeft') ver(i - 1); });
    visor.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    visor.addEventListener('touchend', e => {
      if (x0 === null) return;
      const d = e.changedTouches[0].clientX - x0;
      if (Math.abs(d) > 40) ver(i + (d < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* Asistente para agendar */
  const asis = $('.asis'), cuerpo = $('.as-cpo', asis), sig = $('.as-sig', asis), atras = $('.as-atras', asis);
  const nuevo = () => ({ paso: 1, cats: [], serv: [], fecha: '', hora: '', nombre: '', nota: '', enviado: '' });
  let st = nuevo();
  const elegidos = () => SERV.filter(s => st.serv.includes(s.id));
  const opcion = (o, marcado, sub, f) => '<button type="button" class="op" data-id="' + o.id + '" aria-pressed="' + marcado + '">' +
    '<span class="foto" style="--c:' + o.c + '" aria-hidden="true">' + CAM + '<span>' + esc(f) + '</span></span>' +
    '<span><b>' + esc(N(o)) + '</b><small>' + esc(sub) + '</small></span><span class="ck">' + CHK + '</span></button>';
  function diaDe(f) { const [y, m, d] = f.split('-').map(Number); return new Date(y, m - 1, d, 12); }
  function horasDe(f) {
    const h = HORARIO[diaDe(f).getDay()], n = ahora(), r = [];
    if (h) for (let m = h[0]; m < h[1]; m += 30) if (f !== n.fecha || m > n.min) r.push(dos(Math.floor(m / 60)) + ':' + dos(m % 60));
    return r;
  }
  const fechaTexto = () => new Intl.DateTimeFormat(T('es-CL', 'en-US'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(diaDe(st.fecha));
  function errorFecha() {
    if (!st.fecha) return T('Elige un día.', 'Choose a day.');
    if (st.fecha < ahora().fecha) return T('Ese día ya pasó. Elige otro.', 'That day has passed. Choose another.');
    if (!HORARIO[diaDe(st.fecha).getDay()]) return T('Los domingos cerramos. Elige otro día.', 'We are closed on Sundays. Choose another day.');
    if (!horasDe(st.fecha).length) return T('Hoy ya no quedan horas. Elige otro día.', 'No times left today. Choose another day.');
    return '';
  }
  function pintarHoras() {
    const caja = $('.horas', cuerpo), mal = errorFecha();
    if (st.hora && (mal || !horasDe(st.fecha).includes(st.hora))) st.hora = '';
    $('#e-fecha').textContent = st.fecha ? mal : '';
    caja.innerHTML = mal ? '<p>' + T('Elige primero el día para ver las horas.', 'Choose a day first to see the times.') + '</p>'
      : horasDe(st.fecha).map(h => '<button type="button" data-h="' + h + '" aria-pressed="' + (h === st.hora) + '">' + h + '</button>').join('');
  }
  function resumen() {
    const f = [[T('Servicios', 'Services'), elegidos().map(N).join(', ')], [T('Día', 'Day'), fechaTexto()], [T('Hora', 'Time'), st.hora]];
    return '<dl class="res">' + f.map(x => '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>';
  }
  function pintar(foco = true) {
    const cab = (t, a) => '<h2 tabindex="-1" id="as-t">' + t + '</h2><p class="ay">' + a + '</p>';
    let h = '';
    if (st.enviado) {
      h = cab(T('Abrimos WhatsApp', 'WhatsApp is open'), T('Envía el mensaje para que confirmemos tu cita. Si no se abrió, toca el botón.', 'Send the message so we can confirm your appointment. If it did not open, tap the button.')) +
        '<a class="btn btn-r" target="_blank" rel="noopener" href="' + esc(st.enviado) + '">' + T('Abrir WhatsApp', 'Open WhatsApp') + '</a>';
    } else if (st.paso === 1) {
      h = cab(T('¿Qué te quieres hacer?', 'What would you like done?'), T('Puedes elegir más de una.', 'You can choose more than one.')) + '<div class="ops-g">' +
        CATS.map(c => opcion(c, st.cats.includes(c.id), SERV.filter(s => s.cat === c.id).map(N).join(', '), T(c.fes, c.fen))).join('') + '</div>';
    } else if (st.paso === 2) {
      h = cab(T('Elige tus servicios', 'Choose your services'), T('Marca todos los que quieras.', 'Select as many as you like.')) +
        CATS.filter(c => st.cats.includes(c.id)).map(c => '<h3>' + N(c) + '</h3><div class="ops-g">' +
          SERV.filter(s => s.cat === c.id).map(s => opcion(s, st.serv.includes(s.id), T('$[PRECIO]', '$[PRICE]'), T('[FOTO]', '[PHOTO]'))).join('') + '</div>').join('');
    } else if (st.paso === 3) {
      h = cab(T('¿Cuándo te acomoda?', 'When suits you?'), T('Es tu preferencia; te confirmamos por WhatsApp.', 'This is your preference; we will confirm on WhatsApp.')) +
        '<div class="cpo"><label for="a-fecha">' + T('Día', 'Day') + '</label><input type="date" id="a-fecha" min="' + ahora().fecha + '" value="' + st.fecha + '" aria-describedby="e-fecha"><p class="er" id="e-fecha" role="alert"></p></div>' +
        '<div class="cpo"><span class="lb" id="l-hora">' + T('Hora', 'Time') + '</span><div class="horas" role="group" aria-labelledby="l-hora"></div><p class="er" id="e-hora" role="alert"></p></div>';
    } else {
      h = cab(T('Tus datos', 'Your details'), T('Revisa y envía. No guardamos nada en esta página.', 'Review and send. We store nothing on this page.')) +
        '<div class="cpo"><label for="a-nombre">' + T('Nombre', 'Name') + '</label><input id="a-nombre" autocomplete="name" maxlength="80" value="' + esc(st.nombre) + '" aria-describedby="e-nombre"><p class="er" id="e-nombre" role="alert"></p></div>' +
        '<div class="cpo"><label for="a-nota">' + T('Comentario (opcional)', 'Comment (optional)') + '</label><textarea id="a-nota" maxlength="400">' + esc(st.nota) + '</textarea></div>' + resumen();
    }
    cuerpo.innerHTML = h;
    if (st.paso === 3 && !st.enviado) pintarHoras();
    $('.paso', asis).textContent = st.enviado ? T('Listo', 'Done') : T('Paso ', 'Step ') + st.paso + T(' de 4', ' of 4');
    $('.barra i', asis).style.transform = 'scaleX(' + st.paso / 4 + ')';
    $('.as-pie', asis).hidden = !!st.enviado;
    $('.as-pie', asis).style.display = st.enviado ? 'none' : '';
    atras.style.visibility = st.paso > 1 ? '' : 'hidden';
    sig.textContent = st.paso === 4 ? T('Enviar por WhatsApp', 'Send on WhatsApp') : T('Siguiente', 'Next');
    activar();
    if (foco) { cuerpo.scrollTop = 0; $('#as-t').focus({ preventScroll: true }); }
  }
  function activar() { sig.disabled = (st.paso === 1 && !st.cats.length) || (st.paso === 2 && !st.serv.length); }
  function abrir(cat, serv) {
    if (st.enviado || cat || serv) st = nuevo();
    const s = SERV.find(x => x.id === serv);
    if (s) { st.cats = [s.cat]; st.serv = [s.id]; st.paso = 2; }
    else if (cat) st.cats = [cat];
    menu(false);
    if (!asis.open) asis.showModal();
    raiz.style.overflow = 'hidden';
    pintar();
  }
  cuerpo.addEventListener('click', e => {
    const o = e.target.closest('.op'), h = e.target.closest('[data-h]');
    if (o) {
      const l = st.paso === 1 ? st.cats : st.serv, i = l.indexOf(o.dataset.id);
      if (i < 0) l.push(o.dataset.id); else l.splice(i, 1);
      st.serv = st.serv.filter(id => st.cats.includes(SERV.find(s => s.id === id).cat));
      o.setAttribute('aria-pressed', String(i < 0));
      activar();
    }
    if (h) {
      st.hora = h.dataset.h;
      $$('[data-h]', cuerpo).forEach(b => b.setAttribute('aria-pressed', String(b === h)));
      $('#e-hora').textContent = '';
    }
  });
  cuerpo.addEventListener('input', e => {
    if (e.target.id === 'a-fecha') { st.fecha = e.target.value; $('#e-hora').textContent = ''; pintarHoras(); }
    if (e.target.id === 'a-nombre') { st.nombre = e.target.value; $('#e-nombre').textContent = ''; }
    if (e.target.id === 'a-nota') st.nota = e.target.value;
  });
  function enviar() {
    const l = [T('Hola, quiero agendar una cita en Hey Beauty Studio.', 'Hi, I would like to book an appointment at Hey Beauty Studio.'), ''];
    CATS.forEach(c => { const s = elegidos().filter(x => x.cat === c.id); if (s.length) l.push(N(c) + ': ' + s.map(N).join(', ')); });
    l.push(T('Día: ', 'Day: ') + fechaTexto(), T('Hora: ', 'Time: ') + st.hora, T('Nombre: ', 'Name: ') + st.nombre.trim());
    if (st.nota.trim()) l.push(T('Comentario: ', 'Comment: ') + st.nota.trim());
    st.enviado = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n'));
    pintar();
    $('.as-cpo a', asis).click();
  }
  $('form', asis).addEventListener('submit', e => {
    e.preventDefault();
    if (sig.disabled || st.enviado) return;
    if (st.paso >= 3) {
      const mal = errorFecha();
      if (mal || !st.hora) {
        if (st.paso === 4) { st.paso = 3; pintar(); }
        $('#e-fecha').textContent = mal;
        if (!mal) $('#e-hora').textContent = T('Elige una hora.', 'Choose a time.');
        (mal ? $('#a-fecha') : $('[data-h]', cuerpo)).focus();
        return;
      }
    }
    if (st.paso === 4) {
      if (st.nombre.trim().length < 2) { $('#e-nombre').textContent = T('Escribe tu nombre.', 'Enter your name.'); $('#a-nombre').focus(); return; }
      enviar();
      return;
    }
    st.paso++;
    pintar();
  });
  atras.addEventListener('click', () => { st.paso--; pintar(); });
  $('.as-x', asis).addEventListener('click', () => asis.close());
  asis.addEventListener('close', () => { raiz.style.overflow = ''; });
  $$('[data-agendar]').forEach(b => b.addEventListener('click', () => abrir(b.dataset.cat, b.dataset.serv)));

  $$('[data-anio]').forEach(e => { e.textContent = ahora().fecha.slice(0, 4); });
  let guardado = null;
  try { guardado = localStorage.getItem('hey-idioma'); } catch (e) { guardado = null; }
  traducir(guardado || ((navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'));
  setInterval(estado, 60000);
}
