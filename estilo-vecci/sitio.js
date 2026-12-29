{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WA = 'https://wa.me/56229066978?text=';
  const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let en = false;
  const tr = (a, b) => en ? b : a;

  /* idioma */
  const ATR = ['aria-label', 'content', 'alt'];
  const partir = el => {
    let i = +el.dataset.palabras || 0;
    const t = el.textContent.trim();
    el.textContent = '';
    t.split(/\s+/).forEach((p, n) => {
      if (n) el.append(' ');
      const s = document.createElement('span');
      s.className = 'pal'; s.style.setProperty('--i', i++); s.textContent = p; el.append(s);
    });
  };
  const idioma = v => {
    en = v;
    document.documentElement.lang = en ? 'en' : 'es-CL';
    $$('[data-en]').forEach(e => {
      if (e.dataset.es === undefined) e.dataset.es = e.innerHTML;
      e.innerHTML = en ? e.dataset.en : e.dataset.es;
    });
    ATR.forEach(a => $$(`[data-en-${a}]`).forEach(e => {
      if (!e.hasAttribute('data-es-' + a)) e.setAttribute('data-es-' + a, e.getAttribute(a));
      e.setAttribute(a, e.getAttribute(`data-${en ? 'en' : 'es'}-${a}`));
    }));
    $$('.idi button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.l === 'en') === en)));
    $$('[data-palabras]').forEach(partir);
    $$('a.js-wa').forEach(a => a.href = WA + encodeURIComponent(tr('Hola, vi su página web y quiero información', 'Hi, I saw your website and would like some information')));
    estado(); contar(); error('');
    if (asis && asis.open) pintar(false);
  };

  /* horario */
  const HOR = [null, [600, 1200], [600, 1200], [600, 1200], [600, 1200], [600, 1200], [600, 1020]];
  const estado = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Santiago', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m = +p.hour * 60 + +p.minute;
    const si = !!HOR[d] && m >= HOR[d][0] && m < HOR[d][1];
    $$('.est').forEach(e => { e.classList.toggle('si', si); e.textContent = si ? tr('Abierto ahora', 'Open now') : tr('Cerrado', 'Closed'); e.hidden = false; });
    $$('[data-dia]').forEach(r => r.classList.toggle('hoy', +r.dataset.dia === d));
  };
  setInterval(estado, 60000);

  /* cabecera y menu */
  const cab = $('.cab'), hamb = $('.hamb'), riel = $('.riel'), port = $('.port picture');
  const hebras = $('.hebras');
  const ondas = p => {
    [...hebras.children].forEach((h, k) => {
      let d = '';
      for (let x = 0; x <= 1200; x += 20) d += (x ? 'L' : 'M') + x + ' ' + (18 + k * 26 + Math.sin(x / 95 + k * .33) * 30 * (1 - p) + Math.sin(x / 41 + k * .6) * 9 * (1 - p)).toFixed(1);
      h.setAttribute('d', d);
    });
  };
  let pend = false;
  const alBajar = () => {
    pend = false;
    cab.classList.toggle('baja', scrollY > 40);
    if (calma) return;
    if (port && innerWidth > 1000 && scrollY < innerHeight) port.style.transform = `translateY(${scrollY * .05}px)`;
    if (hebras) {
      const r = hebras.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) ondas(Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .95))));
    }
  };
  if (hebras) ondas(calma ? .7 : 0);
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(alBajar); } }, { passive: true });
  alBajar();
  const menu = (v, foco = true) => {
    document.body.classList.toggle('abierto', v);
    hamb.setAttribute('aria-expanded', String(v));
    if (v) setTimeout(() => $('a', riel).focus({ preventScroll: true }), 60); else if (foco) hamb.focus({ preventScroll: true });
  };
  hamb.addEventListener('click', () => menu(hamb.getAttribute('aria-expanded') !== 'true'));
  $('.velo').addEventListener('click', () => menu(false));
  addEventListener('keydown', e => {
    if (!document.body.classList.contains('abierto')) return;
    if (e.key === 'Escape') menu(false);
    if (e.key === 'Tab') {
      const f = [hamb, ...$$('a,button', riel)], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  matchMedia('(min-width:1000px)').addEventListener('change', e => { if (e.matches && document.body.classList.contains('abierto')) menu(false, false); });

  /* portada */
  const foto = $('.port img');
  if (foto) { const l = () => foto.classList.add('lista'); foto.complete && foto.naturalWidth ? l() : foto.addEventListener('load', l); }

  /* aparicion y contadores */
  const sube = n => {
    const fin = +n.textContent; if (calma || !fin) return;
    const t0 = performance.now(), f = t => { const p = Math.max(0, Math.min(1, (t - t0) / 1800)); n.textContent = Math.round(fin * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target); e.target.classList.add('ve');
    if (e.target.hasAttribute('data-cuenta')) sube(e.target);
  }), { threshold: .12 });
  $$('.rv,[data-cuenta]').forEach(e => io.observe(e));

  /* seleccion en inicio */
  const elegidos = () => $$('[data-elige]:checked').map(i => i.dataset.elige);
  const contar = () => {
    const n = elegidos().length, c = $('#cuenta-e'); if (!c) return;
    c.textContent = n ? tr(n === 1 ? '1 servicio elegido' : n + ' servicios elegidos', n === 1 ? '1 service selected' : n + ' services selected') : tr('Toca uno o varios servicios para elegirlos', 'Tap one or more services to select them');
  };
  $$('[data-elige]').forEach(i => i.addEventListener('change', contar));

  /* asistente */
  const asis = $('.asis');
  const NOM = { corte: ['Cortes de pelo', 'Haircuts'], alisado: ['Alisado de cabello', 'Hair straightening'], manicure: ['Manicure', 'Manicure'] };
  const CAT = { corte: 'cabello', alisado: 'cabello', manicure: 'manos' };
  let paso = 1, origen = null;
  const error = t => { $('.err').textContent = t; };
  const cats = () => $$('[name=cat]:checked', asis).map(i => i.value);
  const servs = () => $$('[name=serv]:checked', asis).map(i => i.value);
  const local = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const val = id => $('#' + id).value.trim();
  const radio = n => { const r = $(`[name=${n}]:checked`, asis); return r ? r.parentElement.textContent.trim() : ''; };
  const fechaD = () => { const [a, m, d] = val('fecha').split('-').map(Number); return a ? new Date(a, m - 1, d) : null; };
  const fechaT = () => fechaD().toLocaleDateString(en ? 'en-US' : 'es-CL', { weekday: 'long', day: 'numeric', month: 'long' });
  const horas = () => {
    const s = $('#hora'), prev = s.value, d = fechaD(), ho = d && HOR[d.getDay()], ahora = new Date(), hoy = d && local(d) === local(ahora);
    s.innerHTML = ''; s.add(new Option(!d ? tr('Elige primero la fecha', 'Choose a date first') : tr('Elige una hora', 'Choose a time'), ''));
    if (ho) for (let m = ho[0]; m < ho[1]; m += 30) {
      if (hoy && m <= ahora.getHours() * 60 + ahora.getMinutes()) continue;
      const t = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); s.add(new Option(t, t));
    }
    s.value = prev; if (s.selectedIndex < 0) s.value = '';
    s.disabled = s.options.length < 2;
  };
  const errFecha = () => {
    const d = fechaD();
    if (!d) return tr('Elige una fecha para tu cita.', 'Choose a date for your appointment.');
    if (val('fecha') < local(new Date())) return tr('Esa fecha ya pasó. Elige desde hoy en adelante.', 'That date has passed. Choose today or later.');
    if (!HOR[d.getDay()]) return tr('Los domingos cerramos. Elige de lunes a sábado.', 'We are closed on Sundays. Choose Monday to Saturday.');
    if ($('#hora').options.length < 2) return tr('Hoy ya no quedan horarios. Elige otro día.', 'No times left today. Choose another day.');
    return '';
  };
  const datos = () => {
    const c = cats(), l = servs().map(s => NOM[s][en ? 1 : 0]);
    if (c.includes('otro')) l.push(tr('Otro: ', 'Other: ') + val('otro'));
    const r = [[tr('Servicios', 'Services'), l.join(', ')], [tr('Fecha', 'Date'), fechaT()], [tr('Hora', 'Time'), val('hora')]];
    if (c.includes('cabello')) {
      if (radio('largo')) r.push([tr('Largo del cabello', 'Hair length'), radio('largo')]);
      if (radio('est')) r.push([tr('Estilista', 'Stylist'), radio('est')]);
    }
    return r;
  };
  const mensaje = () => {
    let m = tr('Hola, Estilo Vecci. Quiero agendar una cita:', 'Hi, Estilo Vecci. I would like to book an appointment:');
    datos().concat([[tr('Nombre', 'Name'), val('nombre')]], val('coment') ? [[tr('Comentario', 'Comment'), val('coment')]] : []).forEach(([a, b]) => m += `\n• ${a}: ${b}`);
    return m;
  };
  const enviar = () => { $('[data-env]').href = WA + encodeURIComponent(mensaje()); };
  const pintar = (foco = true) => {
    $$('.paso', asis).forEach(p => p.hidden = +p.dataset.p !== paso);
    $('#avance').textContent = tr(`Paso ${paso} de 4`, `Step ${paso} of 4`);
    $('progress', asis).value = paso;
    $('[data-atr]').hidden = paso === 1; $('[data-sig]').hidden = paso === 4; $('[data-env]').hidden = paso !== 4;
    if (paso === 2) $$('[data-g]', asis).forEach(g => g.hidden = !cats().includes(g.dataset.g));
    if (paso === 3) { $('#fecha').min = local(new Date()); horas(); $('#solo-cab').hidden = !cats().includes('cabello'); }
    if (paso === 4) {
      const dl = $('.res'); dl.innerHTML = '';
      datos().forEach(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); dl.append(d); });
      enviar();
    }
    if (foco) { error(''); $('.cuerpo').scrollTop = 0; $(`.paso[data-p="${paso}"] h2`).focus({ preventScroll: true }); }
  };
  const validar = () => {
    if (paso === 1) return cats().length ? '' : tr('Elige al menos una categoría.', 'Choose at least one category.');
    if (paso === 2) {
      const c = cats();
      if (c.includes('otro') && !val('otro')) { $('#otro').focus(); return tr('Escribe qué otro servicio buscas.', 'Tell us which other service you need.'); }
      return servs().length || c.includes('otro') ? '' : tr('Elige al menos un servicio.', 'Choose at least one service.');
    }
    if (paso === 3) {
      const e = errFecha(); if (e) { $('#fecha').focus(); return e; }
      if (!val('hora')) { $('#hora').focus(); return tr('Elige una hora.', 'Choose a time.'); }
    }
    if (paso === 4 && !val('nombre')) { $('#nombre').focus(); return tr('Escribe tu nombre para enviar.', 'Enter your name to send.'); }
    return '';
  };
  const abrir = ids => {
    origen = document.activeElement;
    if (document.body.classList.contains('abierto')) { menu(false, false); origen = hamb; }
    paso = 1;
    if (ids.length) {
      $$('[name=serv]', asis).forEach(i => i.checked = ids.includes(i.value));
      $$('[name=cat]', asis).forEach(i => i.checked = ids.some(s => CAT[s] === i.value));
      paso = 2;
    }
    document.documentElement.style.overflow = 'hidden';
    asis.showModal(); pintar();
  };
  $$('[data-agendar]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    const v = b.dataset.agendar; abrir(v === '*' ? elegidos() : v ? [v] : []);
  }));
  const sig = () => {
    const e = validar(); error(e); if (e) return;
    if (paso === 1) $$('[name=serv]', asis).forEach(i => { if (!cats().includes(CAT[i.value])) i.checked = false; });
    if (paso === 2) $$('[name=cat]', asis).forEach(i => { if (i.value !== 'otro' && !servs().some(s => CAT[s] === i.value)) i.checked = false; });
    paso++; pintar();
  };
  $('[data-sig]').addEventListener('click', sig);
  $('[data-atr]').addEventListener('click', () => { paso--; pintar(); });
  $('form', asis).addEventListener('submit', e => { e.preventDefault(); if (paso < 4) sig(); else $('[data-env]').click(); });
  $('[data-env]').addEventListener('click', e => { const m = validar(); error(m); if (m) e.preventDefault(); else enviar(); });
  asis.addEventListener('input', () => { error(''); if (paso === 4) enviar(); });
  $('#fecha').addEventListener('change', () => { horas(); error(val('fecha') ? errFecha() : ''); });
  $('.x', asis).addEventListener('click', () => asis.close());
  asis.addEventListener('click', e => { if (e.target === asis) asis.close(); });
  asis.addEventListener('close', () => { document.documentElement.style.overflow = ''; if (origen && origen.isConnected) origen.focus({ preventScroll: true }); });

  /* galeria */
  const visor = $('.visor');
  if (visor) {
    const pista = $('.pista'), bs = $$('.gal button');
    bs.forEach(b => { const d = document.createElement('div'), f = document.createElement('div'); f.className = b.className.replace(/alta|ancha/g, ''); f.innerHTML = b.innerHTML; d.append(f); pista.append(d); });
    const act = () => Math.round(pista.scrollLeft / pista.clientWidth);
    const ir = (i, s) => pista.scrollTo({ left: (i + bs.length) % bs.length * pista.clientWidth, behavior: s && !calma ? 'smooth' : 'instant' });
    const num = () => $('.cta', visor).textContent = act() + 1 + ' / ' + bs.length;
    bs.forEach((b, i) => b.addEventListener('click', () => { document.documentElement.style.overflow = 'hidden'; visor.showModal(); ir(i); num(); }));
    pista.addEventListener('scroll', num, { passive: true });
    $('.ant').addEventListener('click', () => ir(act() - 1, 1));
    $('.sig').addEventListener('click', () => ir(act() + 1, 1));
    $('.x', visor).addEventListener('click', () => visor.close());
    visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); ir(act() - 1, 1); } if (e.key === 'ArrowRight') { e.preventDefault(); ir(act() + 1, 1); } });
    visor.addEventListener('close', () => document.documentElement.style.overflow = '');
  }

  /* arranque */
  let g = null; try { g = localStorage.getItem('ev-idioma'); } catch (e) {}
  $$('.idi button').forEach(b => b.addEventListener('click', () => { idioma(b.dataset.l === 'en'); try { localStorage.setItem('ev-idioma', b.dataset.l); } catch (e) {} }));
  idioma(g ? g === 'en' : !(navigator.language || 'es').toLowerCase().startsWith('es'));
}
