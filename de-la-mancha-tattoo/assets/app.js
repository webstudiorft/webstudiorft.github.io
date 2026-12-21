{
  const WA = '56948683355';
  const TZ = 'America/Santiago';
  // Horario real del negocio: completar cuando se confirme. Ej.: {1:['11:00','20:00'], ...} (0 = domingo)
  const HORARIO = null;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- Idioma ---------- */
  let lang = 'es';
  try { lang = localStorage.getItem('dlm-lang') || ''; } catch (e) { lang = ''; }
  if (lang !== 'es' && lang !== 'en') {
    const nav = (navigator.language || 'es').toLowerCase();
    lang = nav.indexOf('es') === 0 ? 'es' : 'en';
  }
  const ATTRS = ['aria-label', 'placeholder', 'alt', 'content', 'title'];
  function applyLang() {
    document.documentElement.lang = lang === 'es' ? 'es-CL' : 'en';
    $$('[data-es]').forEach(el => {
      const v = el.getAttribute('data-' + lang);
      if (v !== null) el.textContent = v;
    });
    ATTRS.forEach(a => {
      $$('[data-es-' + a + ']').forEach(el => {
        const v = el.getAttribute('data-' + lang + '-' + a);
        if (v !== null) el.setAttribute(a, v);
      });
    });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.dispatchEvent(new CustomEvent('langchange'));
  }
  $$('.lang button').forEach(b => b.addEventListener('click', () => {
    lang = b.dataset.lang;
    try { localStorage.setItem('dlm-lang', lang); } catch (e) {}
    applyLang();
  }));
  const T = (es, en) => (lang === 'es' ? es : en);

  /* ---------- Menú ---------- */
  const hdr = $('.hdr');
  const onScroll = () => { if (hdr) hdr.classList.toggle('small', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('.burger'), panel = $('.panel'), scrim = $('.scrim');
  function setMenu(open) {
    if (!panel) return;
    panel.classList.toggle('open', open);
    scrim.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    panel.setAttribute('aria-hidden', String(!open));
    if (open) { const f = $('a,button', panel); if (f) f.focus(); } else burger.focus();
  }
  if (burger) {
    burger.addEventListener('click', () => setMenu(!panel.classList.contains('open')));
    scrim.addEventListener('click', () => setMenu(false));
    $('.panel-close').addEventListener('click', () => setMenu(false));
    $$('.panel nav a, .panel .btn').forEach(a => a.addEventListener('click', () => {
      panel.classList.remove('open'); scrim.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false'); panel.setAttribute('aria-hidden', 'true');
    }));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) setMenu(false); });
  }

  /* ---------- Portada ---------- */
  const heroImg = $('.hero-img');
  if (heroImg) {
    const done = () => heroImg.classList.add('loaded');
    if (heroImg.complete) done(); else { heroImg.addEventListener('load', done); heroImg.addEventListener('error', done); }
    const media = $('.hero-media');
    const mq = window.matchMedia('(min-width: 1024px)');
    if (media && !reduced) {
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking) return; ticking = true;
        requestAnimationFrame(() => {
          media.style.transform = mq.matches ? 'translate3d(0,' + (window.scrollY * 0.25).toFixed(1) + 'px,0)' : '';
          ticking = false;
        });
      }, { passive: true });
    }
    $$('.hero .ws-estrellas').forEach(s => setTimeout(() => s.classList.add('in'), 700));
  }

  /* ---------- Contadores ---------- */
  function count(el) {
    const orig = el.textContent.trim();
    const comma = orig.indexOf(',') > -1;
    const raw = orig.replace(/,/g, '');
    const target = parseFloat(raw);
    if (isNaN(target)) return;
    const dec = (raw.split('.')[1] || '').length;
    const fmt = n => { const s = n.toFixed(dec); return comma ? Number(s).toLocaleString('en-US') : s; };
    if (reduced) return;
    const from = el.hasAttribute('data-from') ? parseFloat(el.dataset.from) : 0;
    const t0 = performance.now(), dur = 1800;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (target - from) * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(target);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Aparición al bajar ---------- */
  const targets = $$('.rv, .ws-estrellas, [data-count]').filter(el => !el.closest('.hero'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        if (en.target.hasAttribute('data-count')) count(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(el => io.observe(el));
  } else {
    targets.forEach(el => el.classList.add('in'));
  }

  /* ---------- Horario ---------- */
  function santiagoNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[get('weekday')], min: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
  }
  function renderHours() {
    const now = santiagoNow();
    $$('.hours li').forEach(li => li.classList.toggle('today', Number(li.dataset.d) === now.day));
    $$('[data-status]').forEach(st => {
      const txt = $('span', st);
      st.classList.remove('open', 'closed');
      if (!HORARIO) { txt.textContent = T('Horario por confirmar', 'Hours to be confirmed'); return; }
      const h = HORARIO[now.day];
      const toMin = s => parseInt(s.split(':')[0], 10) * 60 + parseInt(s.split(':')[1], 10);
      const open = !!h && now.min >= toMin(h[0]) && now.min < toMin(h[1]);
      st.classList.add(open ? 'open' : 'closed');
      txt.textContent = open ? T('Abierto ahora', 'Open now') : T('Cerrado', 'Closed');
    });
  }
  renderHours();
  document.addEventListener('langchange', renderHours);

  /* ---------- Pestañas ---------- */
  $$('[role="tablist"]').forEach(list => {
    const tabs = $$('[role="tab"]', list);
    const select = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
      });
    });
  });

  /* ---------- Galería ---------- */
  const gItems = $$('.gal button');
  const lb = $('.lbox');
  if (gItems.length && lb) {
    let idx = 0, lastFocus = null, x0 = null;
    const fig = $('.lb-fig', lb);
    const show = i => {
      idx = (i + gItems.length) % gItems.length;
      const src = $('.ph', gItems[idx]);
      fig.innerHTML = '';
      const ph = src.cloneNode(true);
      ph.classList.add('dark');
      fig.appendChild(ph);
      const cap = document.createElement('figcaption');
      cap.textContent = (idx + 1) + ' / ' + gItems.length;
      fig.appendChild(cap);
    };
    const open = i => { lastFocus = document.activeElement; show(i); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); $('.lb-close', lb).focus(); };
    const close = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); if (lastFocus) lastFocus.focus(); };
    gItems.forEach((b, i) => b.addEventListener('click', () => open(i)));
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lb-next', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'Tab') {
        const f = $$('button', lb); const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('langchange', () => { if (lb.classList.contains('open')) show(idx); });
  }

  /* ---------- Asistente para agendar ---------- */
  const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const CATS = [
    { id: 'tatuaje', es: 'Tatuaje', en: 'Tattoo', fes: '[FOTO: tatuaje]', fen: '[PHOTO: tattoo]' },
    { id: 'piercing', es: 'Piercing', en: 'Piercing', fes: '[FOTO: piercing]', fen: '[PHOTO: piercing]' }
  ];
  const SVC = {
    tatuaje: [
      { id: 'primer', es: 'Primer tatuaje', en: 'First tattoo', fes: '[FOTO: primer tatuaje]', fen: '[PHOTO: first tattoo]' },
      { id: 'nuevo', es: 'Nuevo tatuaje', en: 'New tattoo', fes: '[FOTO: trabajo de tatuaje]', fen: '[PHOTO: tattoo work]' },
      { id: 'consulta-t', es: 'Consulta de diseño', en: 'Design consultation', fes: '[FOTO: boceto o diseño]', fen: '[PHOTO: sketch or design]' }
    ],
    piercing: [
      { id: 'piercing', es: 'Piercing', en: 'Piercing', fes: '[FOTO: piercing]', fen: '[PHOTO: piercing]' },
      { id: 'consulta-p', es: 'Consulta de piercing', en: 'Piercing consultation', fes: '[FOTO: joyería de piercing]', fen: '[PHOTO: piercing jewelry]' }
    ]
  };
  const Q = {
    zona: { es: '¿En qué zona del cuerpo?', en: 'Where on the body?', cat: 'tatuaje', opts: [['brazo', 'Brazo', 'Arm'], ['antebrazo', 'Antebrazo', 'Forearm'], ['mano', 'Mano', 'Hand'], ['pierna', 'Pierna', 'Leg'], ['espalda', 'Espalda', 'Back'], ['pecho', 'Pecho', 'Chest'], ['otra', 'Otra', 'Other']] },
    tamano: { es: 'Tamaño aproximado', en: 'Approximate size', cat: 'tatuaje', opts: [['peq', 'Pequeño', 'Small'], ['med', 'Mediano', 'Medium'], ['gra', 'Grande', 'Large'], ['nose', 'No lo sé', 'Not sure']] },
    diseno: { es: '¿Tienes diseño?', en: 'Do you have a design?', cat: 'tatuaje', opts: [['si', 'Ya tengo diseño', 'I have a design'], ['idea', 'Tengo una idea', 'I have an idea'], ['ayuda', 'Necesito ayuda', 'I need help']] },
    zonap: { es: 'Zona del piercing', en: 'Piercing area', cat: 'piercing', opts: [['oreja', 'Oreja', 'Ear'], ['nariz', 'Nariz', 'Nose'], ['otra', 'Otra', 'Other']] },
    artista: { es: '¿Con quién?', en: 'With whom?', opts: [['walter', 'Walter', 'Walter'], ['karen', 'Karen', 'Karen'], ['igual', 'Sin preferencia', 'No preference']] },
    franja: { es: 'Momento del día', en: 'Time of day', opts: [['manana', 'Mañana', 'Morning'], ['tarde', 'Tarde', 'Afternoon'], ['igual', 'Me da igual', 'Any time']] }
  };
  const pad = n => String(n).padStart(2, '0');
  const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let wzCount = 0;

  function Wizard(root) {
    const uid = 'wz' + (++wzCount);
    const S = { step: 1, cats: [], svcs: [], d: {}, fecha: '', nombre: '', nota: '', ready: false };
    const svcById = id => { for (const c in SVC) { const s = SVC[c].find(x => x.id === id); if (s) return { s, c }; } return null; };
    const L = o => o[lang];
    const optHTML = (o, on, kind) =>
      '<button type="button" class="opt" data-kind="' + kind + '" data-id="' + o.id + '" aria-pressed="' + on + '">' +
      '<span class="chk">' + CHECK + '</span><span class="ph">' + CAM + esc(lang === 'es' ? o.fes : o.fen) + '</span><b>' + esc(L(o)) + '</b></button>';
    const chips = key => {
      const q = Q[key];
      return '<fieldset class="fld"><legend>' + esc(L(q)) + '</legend><div class="chips">' +
        q.opts.map(o => '<label class="chip"><input type="radio" name="' + uid + key + '" value="' + o[0] + '"' + (S.d[key] === o[0] ? ' checked' : '') + '><span>' + esc(lang === 'es' ? o[1] : o[2]) + '</span></label>').join('') +
        '</div></fieldset>';
    };
    const labelOf = (key, val) => { const o = Q[key].opts.find(x => x[0] === val); return o ? (lang === 'es' ? o[1] : o[2]) : ''; };
    const fmtDate = v => { if (!v) return ''; const p = v.split('-'); return p[2] + '-' + p[1] + '-' + p[0]; };
    const activeQs = () => Object.keys(Q).filter(k => !Q[k].cat || S.cats.indexOf(Q[k].cat) > -1);
    const valid = () => {
      if (S.step === 1) return S.cats.length > 0;
      if (S.step === 2) return S.svcs.length > 0;
      if (S.step === 3) return !!S.fecha && S.fecha >= todayStr();
      return true;
    };
    function summaryRows() {
      const rows = [];
      rows.push([T('Categoría', 'Category'), S.cats.map(c => L(CATS.find(x => x.id === c))).join(', ')]);
      rows.push([T('Servicios', 'Services'), S.svcs.map(id => L(svcById(id).s)).join(', ')]);
      const SH = { zona: ['Zona', 'Area'], tamano: ['Tamaño', 'Size'], diseno: ['Diseño', 'Design'], zonap: ['Zona del piercing', 'Piercing area'], artista: ['Artista', 'Artist'] };
      activeQs().filter(k => k !== 'franja').forEach(k => { if (S.d[k]) rows.push([T(SH[k][0], SH[k][1]), labelOf(k, S.d[k])]); });
      rows.push([T('Fecha preferida', 'Preferred date'), fmtDate(S.fecha) + (S.d.franja ? ' (' + labelOf('franja', S.d.franja) + ')' : '')]);
      return rows;
    }
    function waHref() {
      const rows = summaryRows();
      rows.push([T('Nombre', 'Name'), S.nombre.trim()]);
      if (S.nota.trim()) rows.push([T('Comentario', 'Comment'), S.nota.trim()]);
      const msg = T('Hola, vi su página web y quiero agendar una cita.', 'Hi, I saw your website and would like to book an appointment.') + '\n\n' +
        rows.map(r => '• ' + r[0] + ': ' + r[1]).join('\n');
      return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    }
    function render(focus) {
      let body = '';
      const titles = [
        [T('¿Qué te quieres hacer?', 'What would you like?'), T('Puedes elegir más de una opción.', 'You can choose more than one.')],
        [T('Elige el servicio', 'Choose the service'), T('Solo de lo que elegiste. Puedes marcar varios.', 'Only from what you chose. Pick as many as you like.')],
        [T('Cuéntanos los detalles', 'Tell us the details'), T('Así preparamos mejor tu cita.', 'This helps us prepare your appointment.')],
        [T('Tus datos', 'Your details'), T('Revisa y envía tu solicitud por WhatsApp.', 'Review and send your request on WhatsApp.')]
      ];
      if (S.step === 1) {
        body = '<div class="wz-grid">' + CATS.map(c => optHTML(c, S.cats.indexOf(c.id) > -1, 'cat')).join('') + '</div>';
      } else if (S.step === 2) {
        body = S.cats.map(c => '<div class="grp"><div class="grp-t">' + esc(L(CATS.find(x => x.id === c))) + '</div><div class="wz-grid">' +
          SVC[c].map(s => optHTML(s, S.svcs.indexOf(s.id) > -1, 'svc')).join('') + '</div></div>').join('');
      } else if (S.step === 3) {
        body = activeQs().filter(k => k !== 'franja').map(chips).join('') +
          '<div class="row2"><div class="fld"><label class="lb" for="' + uid + 'f">' + T('Fecha preferida', 'Preferred date') + ' *</label>' +
          '<input class="inp" type="date" id="' + uid + 'f" min="' + todayStr() + '" value="' + esc(S.fecha) + '" required></div>' +
          '<div>' + chips('franja') + '</div></div>';
      } else {
        body = '<form novalidate class="wz-form"><div class="row2"><div class="fld"><label class="lb" for="' + uid + 'n">' + T('Nombre', 'Name') + ' *</label>' +
          '<input class="inp" id="' + uid + 'n" autocomplete="name" required value="' + esc(S.nombre) + '"></div>' +
          '<div class="fld"><label class="lb" for="' + uid + 'c">' + T('Comentario (opcional)', 'Comment (optional)') + '</label>' +
          '<textarea class="inp" id="' + uid + 'c" rows="2">' + esc(S.nota) + '</textarea></div></div>' +
          '<div class="sum"><dl>' + summaryRows().map(r => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>').join('') + '</dl></div>' +
          '<div class="err" aria-live="polite"></div>' +
          (S.ready ? '<div class="wa-ready"><a class="btn btn-wa" target="_blank" rel="noopener" href="' + esc(waHref()) + '">' + WAICON + T('Enviar por WhatsApp', 'Send via WhatsApp') + '</a><p>' + T('Se abrirá WhatsApp con tu mensaje listo. No guardamos tus datos.', 'WhatsApp will open with your message ready. We do not store your data.') + '</p></div>' :
            '<div class="wa-ready"><button type="submit" class="btn btn-primary">' + T('Listo', 'Done') + '</button></div>') +
          '</form>';
      }
      root.innerHTML =
        '<div class="wz-top"><span>' + T('Paso', 'Step') + ' ' + S.step + ' ' + T('de', 'of') + ' 4</span><span>' + Math.round(S.step / 4 * 100) + '%</span></div>' +
        '<div class="wz-bar" role="progressbar" aria-valuemin="1" aria-valuemax="4" aria-valuenow="' + S.step + '" aria-label="' + T('Avance', 'Progress') + '"><i style="width:' + (S.step / 4 * 100) + '%"></i></div>' +
        '<h3 tabindex="-1">' + titles[S.step - 1][0] + '</h3><p class="hint">' + titles[S.step - 1][1] + '</p>' + body +
        (S.step < 4 ? '<div class="err" aria-live="polite"></div>' : '') +
        '<div class="wz-nav">' + (S.step > 1 ? '<button type="button" class="wz-back">← ' + T('Atrás', 'Back') + '</button>' : '<span></span>') +
        (S.step < 4 ? '<button type="button" class="btn btn-primary wz-next"' + (valid() ? '' : ' disabled') + '>' + T('Siguiente', 'Next') + '</button>' : '') + '</div>';
      if (focus) $('h3', root).focus({ preventScroll: false });
    }
    const refreshNext = () => { const n = $('.wz-next', root); if (n) n.disabled = !valid(); };
    root.addEventListener('click', e => {
      const o = e.target.closest('.opt');
      if (o) {
        const list = o.dataset.kind === 'cat' ? S.cats : S.svcs;
        const i = list.indexOf(o.dataset.id);
        if (i > -1) list.splice(i, 1); else list.push(o.dataset.id);
        if (o.dataset.kind === 'cat') S.svcs = S.svcs.filter(id => S.cats.indexOf(svcById(id).c) > -1);
        o.setAttribute('aria-pressed', String(i === -1));
        refreshNext();
        return;
      }
      if (e.target.closest('.wz-next')) {
        if (!valid()) {
          const er = $('.err', root);
          if (er) er.textContent = S.step === 3 ? T('Elige una fecha desde hoy en adelante.', 'Choose a date from today onwards.') : T('Elige al menos una opción.', 'Choose at least one option.');
          return;
        }
        S.step++; S.ready = false; render(true); return;
      }
      if (e.target.closest('.wz-back')) { S.step--; S.ready = false; render(true); }
    });
    root.addEventListener('change', e => {
      const t = e.target;
      if (t.type === 'radio') { S.d[t.name.replace(uid, '')] = t.value; }
      if (t.type === 'date') {
        S.fecha = t.value;
        const er = $('.err', root);
        if (S.fecha && S.fecha < todayStr()) { er.textContent = T('Esa fecha ya pasó. Elige otra.', 'That date has passed. Choose another.'); }
        else if (er) er.textContent = '';
      }
      refreshNext();
    });
    root.addEventListener('input', e => {
      const t = e.target;
      if (t.type === 'date') { S.fecha = t.value; refreshNext(); }
      if (t.id === uid + 'n') { S.nombre = t.value; if (S.ready) { S.ready = false; render(false); $('#' + uid + 'n', root).focus(); } }
      if (t.id === uid + 'c') { S.nota = t.value; const a = $('.wa-ready a', root); if (a) a.href = waHref(); }
    });
    root.addEventListener('submit', e => {
      e.preventDefault();
      const er = $('.err', root);
      if (S.nombre.trim().length < 2) { er.textContent = T('Escribe tu nombre.', 'Please enter your name.'); $('#' + uid + 'n', root).focus(); return; }
      if (!S.cats.length || !S.svcs.length || !S.fecha || S.fecha < todayStr()) { er.textContent = T('Revisa los pasos anteriores.', 'Please review the previous steps.'); return; }
      S.ready = true; render(false);
      const a = $('.wa-ready a', root); if (a) a.focus();
    });
    document.addEventListener('langchange', () => render(false));
    render(false);
    return {
      preset(cat, svc) {
        if (!SVC[cat]) cat = '';
        if (!cat || !SVC[cat].some(x => x.id === svc)) svc = '';
        S.cats = cat ? [cat] : []; S.svcs = svc ? [svc] : []; S.ready = false;
        S.step = cat ? 2 : 1;
        render(false);
      },
      focus() { $('h3', root).focus(); }
    };
  }
  const WAICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.3 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z"/></svg>';

  let inline = null, dialog = null, modal = null;
  const holder = $('[data-wizard]');
  if (holder) inline = Wizard(holder);
  function openWizard(cat, svc) {
    if (inline) {
      inline.preset(cat, svc);
      const sec = holder.closest('section') || holder;
      sec.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      setTimeout(() => inline.focus(), reduced ? 0 : 600);
      return;
    }
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'wz-dialog';
      dialog.setAttribute('aria-label', T('Agendar cita', 'Book an appointment'));
      dialog.innerHTML = '<div class="wz"><button type="button" class="wz-x" aria-label="Cerrar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="wz-in"></div></div>';
      document.body.appendChild(dialog);
      modal = Wizard($('.wz-in', dialog));
      $('.wz-x', dialog).addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    }
    modal.preset(cat, svc);
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    modal.focus();
  }
  $$('[data-agendar]').forEach(b => b.addEventListener('click', e => {
    const v = (b.getAttribute('data-agendar') || '').split(':');
    if (!inline && !('HTMLDialogElement' in window)) return; // enlace normal a reservar.html
    e.preventDefault();
    openWizard(v[0] || '', v[1] || '');
  }));
  if (inline) {
    const p = new URLSearchParams(location.search);
    if (p.get('c')) inline.preset(p.get('c'), p.get('s') || '');
  }

  /* ---------- Año ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  applyLang();
}
