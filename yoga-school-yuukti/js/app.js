{
const WA = '56994383515';
/* Horario por día (0 = domingo). Ejemplo: { 1: [['08:00','21:00']] }. null = por confirmar */
const HORARIO = null;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const guardar = v => { try { localStorage.setItem('yuukti-idioma', v); } catch (e) {} };
const leer = () => { try { return localStorage.getItem('yuukti-idioma'); } catch (e) { return null; } };
const guardado = leer();
let lang = guardado === 'es' || guardado === 'en' ? guardado : ((navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en');
const L = p => p[lang === 'es' ? 0 : 1];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ico = n => `<svg class="i" aria-hidden="true"><use href="#${n}"/></svg>`;
const alCambiar = [];

/* Idioma */
const ATRS = ['aria-label', 'content', 'alt', 'href'];
const textos = $$('[data-en]').map(el => ({ el, es: el.textContent, en: el.dataset.en }));
const atributos = ATRS.flatMap(a => $$(`[data-en-${a}]`).map(el => ({ el, a, es: el.getAttribute(a), en: el.getAttribute('data-en-' + a) })));
const pintarIdioma = () => {
  document.documentElement.lang = lang === 'es' ? 'es-CL' : 'en';
  textos.forEach(t => { t.el.textContent = t[lang]; });
  atributos.forEach(t => t.el.setAttribute(t.a, t[lang]));
  $$('[data-ws="estrellas"]').forEach(e => {
    const r = e.style.getPropertyValue('--r').trim();
    e.setAttribute('aria-label', L([`${r} de 5 estrellas`, `${r} out of 5 stars`]));
  });
  $$('.idioma button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  alCambiar.forEach(f => f());
};
$$('.idioma button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; guardar(lang); pintarIdioma(); }));

/* Encabezado y menú */
const cab = $('.cab'), hero = $('.hero picture');
const alBajar = () => {
  const y = scrollY;
  if (y > 90) cab.classList.add('chica'); else if (y < 20) cab.classList.remove('chica');
  if (hero && !quieto && innerWidth >= 960 && y < innerHeight) hero.style.transform = `translateY(${Math.min(y * .06, innerHeight * .055)}px)`;
};
addEventListener('scroll', alBajar, { passive: true }); alBajar();
const burger = $('.burger'), panel = $('.panel'), velo = $('.velo');
const menu = ab => {
  panel.classList.toggle('abierto', ab); velo.hidden = !ab;
  burger.setAttribute('aria-expanded', String(ab));
  $$('main,.pie,.cab,.wa').forEach(e => { e.inert = ab; });
  document.body.style.overflowY = ab ? 'hidden' : '';
  (ab ? $('button', panel) : burger).focus({ preventScroll: true });
};
burger.addEventListener('click', () => menu(true));
velo.addEventListener('click', () => menu(false));
$('button', panel).addEventListener('click', () => menu(false));
$$('a', panel).forEach(a => a.addEventListener('click', () => menu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('abierto')) menu(false); });
matchMedia('(min-width:960px)').addEventListener('change', e => { if (e.matches && panel.classList.contains('abierto')) menu(false); });

/* Portada */
const foto = $('.hero img');
if (foto) {
  const lista = () => foto.classList.add('lista');
  if (foto.complete && foto.naturalWidth) lista(); else foto.addEventListener('load', lista);
}

/* Abierto ahora / Cerrado */
const pintarHorario = () => {
  if (!HORARIO) return;
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Santiago', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h = `${p.hour}:${p.minute}`;
  const abierto = (HORARIO[dia] || []).some(([a, b]) => h >= a && h < b);
  $$('[data-estado]').forEach(e => { e.textContent = abierto ? L(['Abierto ahora', 'Open now']) : L(['Cerrado', 'Closed']); });
};
alCambiar.push(pintarHorario);

/* Aparición al bajar y contadores */
if ('IntersectionObserver' in window && !quieto) {
  const ver = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('pre'); ver.unobserve(e.target); } }), { threshold: .08 });
  $$('.sube').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('pre'); ver.observe(e); } });
  const contar = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    contar.unobserve(e.target);
    $$('.ws-estrellas', e.target).forEach(x => x.classList.add('anima'));
    $$('[data-ws="calificacion"],[data-ws="opiniones"]', e.target).forEach(n => {
      const fin = n.textContent, v = parseFloat(fin.replace(/,/g, '')), dec = fin.includes('.') ? 1 : 0, t0 = performance.now();
      const paso = t => {
        const k = Math.min(1, Math.max(0, (t - t0) / 1800));
        n.textContent = k < 1 ? (v * (1 - (1 - k) ** 3)).toFixed(dec) : fin;
        if (k < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    });
  }), { threshold: .6 });
  $$('.barra-g').forEach(e => contar.observe(e));
}

/* Pestañas de servicios */
const tabs = $$('[role=tab]');
if (tabs.length) {
  const ir = (n, foco) => tabs.forEach((t, k) => {
    t.setAttribute('aria-selected', String(k === n)); t.tabIndex = k === n ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = k !== n;
    if (k === n && foco) t.focus();
  });
  $('.tabs').hidden = false;
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => ir(k));
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); ir((k + d + tabs.length) % tabs.length, true); }
    });
  });
  ir(0);
}

/* Galería */
const lb = $('dialog.lb');
if (lb) {
  const fotos = $$('.gal button'), marco = $('.marco', lb);
  let n = 0, x0 = null;
  const pinta = k => {
    n = (k + fotos.length) % fotos.length;
    marco.innerHTML = $('.foto', fotos[n]).outerHTML;
    $('.cta-n', lb).textContent = `${n + 1} / ${fotos.length}`;
  };
  fotos.forEach((f, k) => f.addEventListener('click', () => { pinta(k); lb.showModal(); }));
  $('.ant', lb).addEventListener('click', () => pinta(n - 1));
  $('.sig', lb).addEventListener('click', () => pinta(n + 1));
  $('.x', lb).addEventListener('click', () => lb.close());
  lb.addEventListener('close', () => fotos[n].focus());
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') pinta(n - 1); if (e.key === 'ArrowRight') pinta(n + 1); });
  marco.addEventListener('pointerdown', e => { x0 = e.clientX; });
  addEventListener('pointerup', e => { if (x0 !== null && lb.open) { const d = e.clientX - x0; if (Math.abs(d) > 45) pinta(n + (d < 0 ? 1 : -1)); } x0 = null; });
}

/* Asistente por pasos */
const caja = $('#asistente');
if (caja) {
  const PC = ['[por confirmar]', '[to be confirmed]'];
  const CATS = JSON.parse($('#datos-asistente').textContent);
  const NIVEL = [['Es mi primera vez', "It's my first time"], ['Principiante', 'Beginner'], ['Intermedio', 'Intermediate'], ['Avanzado', 'Advanced']];
  const HORA = [['Mañana', 'Morning'], ['Tarde', 'Afternoon'], ['Noche', 'Evening'], ['Me adapto', "I'm flexible"]];
  const st = { paso: 1, cats: [], servs: [], nivel: -1, fecha: '', hora: -1, nombre: '', nota: '', url: '' };
  const TOTAL = 4;
  const hoy = () => { const d = new Date(), z = v => String(v).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
  const fechaTxt = () => { const [a, m, d] = st.fecha.split('-').map(Number); return new Intl.DateTimeFormat(lang === 'es' ? 'es-CL' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(a, m - 1, d, 12)); };
  const elegidas = () => CATS.filter(c => st.cats.includes(c.id));
  const servicios = () => elegidas().flatMap(c => c.s.filter(s => st.servs.includes(s.id)));
  const tarjeta = (tipo, o, c, on) => `<label class="op"><input type="checkbox" name="${tipo}" value="${o.id}" ${on ? 'checked' : ''}><span class="foto ${c.v}">${ico(c.i)}<span>${L(['[FOTO: ', '[PHOTO: '])}${o.id === 'guia' ? L(['nuestra escuela', 'our school']) : esc(L(o.n).toLowerCase())}]</span></span><span class="ok">${ico('i-ok')}</span><b>${esc(L(o.n))}</b><small>${c.id === 'guia' ? '&nbsp;' : L(PC)}</small></label>`;
  const chips = (name, arr, sel) => `<div class="chips">${arr.map((o, k) => `<label class="chip"><input type="radio" name="${name}" value="${k}" ${sel === k ? 'checked' : ''}>${esc(L(o))}</label>`).join('')}</div><p class="err" data-err="${name}" role="alert"></p>`;
  const filas = () => [
    [['Práctica', 'Practice'], elegidas().map(c => L(c.n)).join(', ')],
    [['Interés', 'Interest'], servicios().map(s => L(s.n)).join(', ')],
    [['Nivel', 'Level'], L(NIVEL[st.nivel])],
    [['Fecha preferida', 'Preferred date'], fechaTxt()],
    [['Horario preferido', 'Preferred time'], L(HORA[st.hora])]
  ];
  const VISTAS = {
    1: () => [['¿Qué práctica buscas?', 'What practice are you after?'], ['Elige una o varias.', 'Choose one or more.'],
      `<div class="ops c5">${CATS.map(c => tarjeta('cat', c, c, st.cats.includes(c.id))).join('')}</div>`],
    2: () => [['¿Qué te interesa?', 'What interests you?'], ['Elige una o varias opciones.', 'Choose one or more options.'],
      elegidas().map(c => `<fieldset class="grupo"><legend>${esc(L(c.n))}</legend><div class="ops">${c.s.map(s => tarjeta('serv', s, c, st.servs.includes(s.id))).join('')}</div></fieldset>`).join('')],
    3: () => [['¿Cuándo te acomoda?', 'When suits you?'], ['Te confirmamos el horario por WhatsApp.', 'We confirm the time on WhatsApp.'],
      `<fieldset class="grupo"><legend>${L(['Tu nivel', 'Your level'])}</legend>${chips('nivel', NIVEL, st.nivel)}</fieldset>
       <div class="grupo campo"><label for="a-fecha">${L(['Fecha preferida', 'Preferred date'])}</label><input type="date" id="a-fecha" min="${hoy()}" value="${st.fecha}" aria-describedby="e-fecha"><p class="err" id="e-fecha" data-err="fecha" role="alert"></p></div>
       <fieldset class="grupo"><legend>${L(['Horario preferido', 'Preferred time'])}</legend>${chips('hora', HORA, st.hora)}</fieldset>`],
    4: () => [['Tus datos', 'Your details'], ['Revisa y envía. No guardamos tus datos.', "Review and send. We don't store your details."],
      `<div class="dos"><div><div class="campo"><label for="a-nombre">${L(['Nombre', 'Name'])}</label><input id="a-nombre" autocomplete="name" maxlength="80" value="${esc(st.nombre)}" aria-describedby="e-nombre"><p class="err" id="e-nombre" data-err="nombre" role="alert"></p></div>
       <div class="grupo campo" style="margin-top:1.2rem"><label for="a-nota">${L(['Comentario (opcional)', 'Comment (optional)'])}</label><textarea id="a-nota" rows="3" maxlength="400">${esc(st.nota)}</textarea></div></div>
       <div class="resumen"><b>${L(['Tu solicitud', 'Your request'])}</b><dl>${filas().map(([k, v]) => `<div><dt>${L(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div>`],
    5: () => [['Tu mensaje está listo', 'Your message is ready'], ['Presiona enviar en WhatsApp. Si no se abrió, usa este botón.', 'Press send in WhatsApp. If it did not open, use this button.'],
      `<a class="btn" href="${esc(st.url)}" target="_blank" rel="noopener">${L(['Abrir WhatsApp', 'Open WhatsApp'])}</a>`]
  };
  const listo = () => st.paso === 1 ? st.cats.length > 0 : st.paso === 2 ? servicios().length > 0 : true;
  const render = foco => {
    const [t, a, html] = VISTAS[st.paso](), p = Math.min(st.paso, TOTAL);
    caja.innerHTML = `<form novalidate><div class="prog"><span>${st.paso > TOTAL ? L(['Listo', 'Done']) : L([`Paso ${p} de ${TOTAL}`, `Step ${p} of ${TOTAL}`])}</span><div class="barra"><i style="width:${p / TOTAL * 100}%"></i></div></div>
      <h3 tabindex="-1">${L(t)}</h3><p class="ayuda">${L(a)}</p>${html}
      <div class="nav-a">${st.paso > 1 ? `<button type="button" class="btn l" data-atras>${ico('i-izq')}${L(['Atrás', 'Back'])}</button>` : ''}${st.paso > TOTAL ? '' : `<button type="submit" class="btn" ${listo() ? '' : 'disabled'}>${st.paso === TOTAL ? L(['Enviar por WhatsApp', 'Send on WhatsApp']) : L(['Siguiente', 'Next'])}</button>`}</div></form>`;
    if (foco) {
      $('h3', caja).focus({ preventScroll: true });
      if (caja.getBoundingClientRect().top < 60) caja.scrollIntoView({ block: 'start' });
    }
  };
  const err = (k, m) => {
    const p = $(`[data-err="${k}"]`, caja); if (p) p.textContent = m ? L(m) : '';
    const c = $('#a-' + k, caja); if (c) c.setAttribute('aria-invalid', String(!!m));
    return !m;
  };
  const validar = () => {
    if (st.paso === 3) {
      const r = [
        err('nivel', st.nivel < 0 && ['Elige tu nivel.', 'Choose your level.']),
        err('fecha', !st.fecha ? ['Elige una fecha.', 'Choose a date.'] : st.fecha < hoy() && ['Elige una fecha desde hoy en adelante.', 'Choose today or a later date.']),
        err('hora', st.hora < 0 && ['Elige un horario.', 'Choose a time.'])];
      const k = r.indexOf(false);
      if (k >= 0) $(['[name=nivel]', '#a-fecha', '[name=hora]'][k], caja).focus();
      return k < 0;
    }
    if (st.paso === 4) {
      const ok = err('nombre', st.nombre.trim().length < 2 && ['Escribe tu nombre.', 'Enter your name.']);
      if (!ok) $('#a-nombre', caja).focus();
      return ok;
    }
    return listo();
  };
  const enviar = () => {
    const m = [L(['Hola, vi su página web y quiero reservar una clase.', 'Hello, I saw your website and I want to book a class.']), '',
      `${L(['Nombre', 'Name'])}: ${st.nombre.trim()}`, ...filas().map(([k, v]) => `${L(k)}: ${v}`)];
    if (st.nota.trim()) m.push(`${L(['Comentario', 'Comment'])}: ${st.nota.trim()}`);
    st.url = `https://wa.me/${WA}?text=${encodeURIComponent(m.join('\n'))}`;
    const a = document.createElement('a');
    a.href = st.url; a.target = '_blank'; a.rel = 'noopener';
    document.body.append(a); a.click(); a.remove();
  };
  caja.addEventListener('input', e => {
    const t = e.target;
    if (t.name === 'cat' || t.name === 'serv') {
      const k = t.name === 'cat' ? 'cats' : 'servs';
      st[k] = t.checked ? [...st[k], t.value] : st[k].filter(v => v !== t.value);
      if (k === 'cats') st.servs = servicios().map(s => s.id);
      $('[type=submit]', caja).disabled = !listo();
    } else if (t.type === 'radio') { st[t.name] = Number(t.value); err(t.name); }
    else { const k = t.id.slice(2); st[k] = t.value; if (k !== 'nota') err(k); }
  });
  caja.addEventListener('submit', e => {
    e.preventDefault();
    if (!validar()) return;
    if (st.paso === TOTAL) enviar();
    st.paso++; render(true);
  });
  caja.addEventListener('click', e => { if (e.target.closest('[data-atras]')) { st.paso--; render(true); } });
  const marcar = (c, s) => {
    const cat = CATS.find(x => x.id === c || x.s.some(y => y.id === s));
    if (!cat) return false;
    if (!st.cats.includes(cat.id)) st.cats.push(cat.id);
    if (s && !st.servs.includes(s)) st.servs.push(s);
    st.paso = 2; return true;
  };
  const q = new URLSearchParams(location.search);
  marcar(q.get('c'), q.get('s'));
  $$('[data-cat]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); marcar(a.dataset.cat, null); render();
    $('#reservar').scrollIntoView(); $('h3', caja).focus({ preventScroll: true });
  }));
  alCambiar.push(() => render());
}
pintarIdioma();
}
