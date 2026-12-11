{
  const html = document.documentElement;
  const WA = '529843216244';
  const WA_MSG = {es: 'Hola, vi su página web y quiero información', en: "Hello, I saw your website and I'd like information"};
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Idioma */
  const ATTRS = ['placeholder', 'aria-label', 'alt', 'content', 'title'];
  const tEls = Array.from(document.querySelectorAll('[data-en]'));
  tEls.forEach(e => { e.dataset.es = e.textContent; });
  const aEls = [];
  ATTRS.forEach(a => {
    document.querySelectorAll('[data-en-' + a + ']').forEach(e => {
      e.setAttribute('data-es-' + a, e.getAttribute(a) || '');
      aEls.push([e, a]);
    });
  });
  const titleEs = document.title;
  let lang = 'es';
  const listeners = [];
  function setLang(l) {
    lang = l === 'en' ? 'en' : 'es';
    html.lang = lang;
    tEls.forEach(e => { e.textContent = lang === 'en' ? e.dataset.en : e.dataset.es; });
    aEls.forEach(([e, a]) => { e.setAttribute(a, e.getAttribute('data-' + lang + '-' + a)); });
    document.title = lang === 'en' && html.dataset.titleEn ? html.dataset.titleEn : titleEs;
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.querySelectorAll('.wa-link').forEach(a => { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(WA_MSG[lang]); });
    try { localStorage.setItem('ws-lang', lang); } catch (e) {}
    listeners.forEach(f => f());
  }
  let saved = null;
  try { saved = localStorage.getItem('ws-lang'); } catch (e) {}
  const nav0 = (navigator.language || 'es').toLowerCase();
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* Menú */
  const hdr = document.querySelector('.hdr');
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('nav');
  const navTop = () => { if (hdr) html.style.setProperty('--navtop', hdr.getBoundingClientRect().bottom + 'px'); };
  const closeNav = () => { if (!burger) return; burger.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); document.body.style.overflow = ''; };
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      navTop();
      burger.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeNav(); burger.focus(); } });
    window.addEventListener('resize', () => { if (window.innerWidth > 900) closeNav(); });
  }
  const onScroll = () => { if (hdr) hdr.classList.toggle('small', window.scrollY > 30); };
  window.addEventListener('scroll', onScroll, {passive: true});
  onScroll();

  /* Portada */
  const heroImg = document.querySelector('.hero-media img');
  if (heroImg) {
    const show = () => heroImg.classList.add('loaded');
    if (heroImg.complete && heroImg.naturalWidth) show();
    heroImg.addEventListener('load', show);
    const media = document.querySelector('.hero-media');
    const desk = window.matchMedia('(min-width: 769px)');
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      if (!desk.matches || calm.matches) { media.style.transform = ''; return; }
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 1000);
        media.style.transform = 'translate3d(0,' + (y * 0.28) + 'px,0)';
        ticking = false;
      });
    }, {passive: true});
  }
  document.querySelectorAll('.hero h1 .w').forEach((w, i) => { w.style.animationDelay = (0.2 + i * 0.22) + 's'; });

  /* Aparición, estrellas y contadores */
  const countUp = n => {
    const finalTxt = n.textContent.trim();
    const target = parseFloat(finalTxt.replace(/,/g, ''));
    if (isNaN(target) || calm.matches) return;
    const dec = finalTxt.includes('.') ? (finalTxt.split('.')[1] || '').length : 0;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min((now - t0) / 2000, 1);
      const v = target * (1 - Math.pow(1 - p, 3));
      n.textContent = p < 1 ? v.toFixed(dec) : finalTxt;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    html.classList.add('js-io');
    const io = new IntersectionObserver(ents => {
      ents.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, {threshold: 0.12, rootMargin: '0px 0px -30px 0px'});
    document.querySelectorAll('.rv').forEach(e => io.observe(e));
    const io2 = new IntersectionObserver(ents => {
      ents.forEach(en => {
        if (!en.isIntersecting) return;
        io2.unobserve(en.target);
        en.target.querySelectorAll('.ws-estrellas').forEach(s => s.classList.add('stars-anim'));
        en.target.querySelectorAll('.cnt,[data-ws="calificacion"],[data-ws="opiniones"]').forEach(countUp);
      });
    }, {threshold: 0.35});
    document.querySelectorAll('.count').forEach(c => io2.observe(c));
  }

  /* Abierto ahora / Cerrado (hora de Playa del Carmen) */
  const HOURS = {0: [300, 1140], 1: [300, 1140], 2: [300, 1140], 3: [300, 1140], 4: [300, 1140], 5: [300, 1140], 6: [300, 1140]};
  const statusEls = document.querySelectorAll('.status');
  const renderStatus = () => {
    let day = 0, mins = 0;
    try {
      const parts = new Intl.DateTimeFormat('en-US', {timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false}).formatToParts(new Date());
      const get = t => (parts.find(p => p.type === t) || {}).value;
      day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
    } catch (e) { const d = new Date(); day = d.getDay(); mins = d.getHours() * 60 + d.getMinutes(); }
    const h = HOURS[day];
    const open = !!h && mins >= h[0] && mins < h[1];
    statusEls.forEach(s => {
      s.classList.toggle('open', open);
      s.classList.toggle('closed', !open);
      s.textContent = open ? (lang === 'en' ? 'Open now' : 'Abierto ahora') : (lang === 'en' ? 'Closed now' : 'Cerrado ahora');
    });
    document.querySelectorAll('.hours li').forEach(li => li.classList.toggle('today', Number(li.dataset.d) === day));
  };
  if (statusEls.length) { listeners.push(renderStatus); setInterval(renderStatus, 60000); }

  /* Pestañas */
  document.querySelectorAll('[role="tablist"]').forEach(list => {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    const select = (t, focus) => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        const p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        let j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') j = 0;
        if (e.key === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
  });

  /* Galería con visor */
  const lb = document.querySelector('.lb');
  const items = Array.from(document.querySelectorAll('.gal button'));
  if (lb && items.length) {
    const stage = lb.querySelector('.lb-stage .ph span');
    const cap = lb.querySelector('.lb-cap');
    let idx = 0, last = null, x0 = null;
    const paint = () => {
      const it = items[idx].querySelector('.ph span');
      stage.textContent = it.textContent;
      cap.textContent = (idx + 1) + ' / ' + items.length;
    };
    const open = i => { idx = i; last = document.activeElement; paint(); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
    const close = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; if (last) last.focus(); };
    const go = d => { idx = (idx + d + items.length) % items.length; paint(); };
    items.forEach((b, i) => b.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => go(-1));
    lb.querySelector('.lb-next').addEventListener('click', () => go(1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'Tab') {
        const f = Array.from(lb.querySelectorAll('button'));
        const first = f[0], lastB = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastB.focus(); }
        else if (!e.shiftKey && document.activeElement === lastB) { e.preventDefault(); first.focus(); }
      }
    });
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive: true});
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
      x0 = null;
    }, {passive: true});
    listeners.push(() => { if (lb.classList.contains('open')) paint(); });
  }

  /* Formulario a WhatsApp */
  const form = document.getElementById('form-contacto');
  if (form) {
    const pad = n => String(n).padStart(2, '0');
    const now = new Date();
    const today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    const fecha = form.querySelector('#f-fecha');
    if (fecha) fecha.min = today;
    const ok = document.getElementById('form-ok');
    const send = document.getElementById('wa-send');
    const ERR = {
      nombre: {es: 'Escribe tu nombre (mínimo 2 letras).', en: 'Please enter your name (at least 2 letters).'},
      mensaje: {es: 'Escribe tu mensaje (mínimo 5 caracteres).', en: 'Please write your message (at least 5 characters).'},
      fecha: {es: 'Elige una fecha de hoy en adelante.', en: 'Choose a date from today onward.'}
    };
    const setErr = (el, key) => {
      const box = document.getElementById(el.id + '-err');
      el.setAttribute('aria-invalid', key ? 'true' : 'false');
      if (box) box.textContent = key ? ERR[key][lang] : '';
    };
    const fmtDate = v => { const p = v.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const n = form.querySelector('#f-nombre');
      const m = form.querySelector('#f-mensaje');
      let bad = null;
      const nv = n.value.trim(), mv = m.value.trim(), fv = fecha ? fecha.value : '';
      if (nv.length < 2) { setErr(n, 'nombre'); bad = bad || n; } else setErr(n, null);
      if (fecha) { if (fv && fv < today) { setErr(fecha, 'fecha'); bad = bad || fecha; } else setErr(fecha, null); }
      if (mv.length < 5) { setErr(m, 'mensaje'); bad = bad || m; } else setErr(m, null);
      if (bad) { ok.hidden = true; bad.focus(); return; }
      const L = lang === 'en'
        ? ['Hello, I saw your website and I would like information.', 'Name: ', 'Preferred date: ', 'Message: ']
        : ['Hola, vi su página web y quiero información.', 'Nombre: ', 'Fecha deseada: ', 'Mensaje: '];
      let txt = L[0] + '\n' + L[1] + nv;
      if (fv) txt += '\n' + L[2] + fmtDate(fv);
      txt += '\n' + L[3] + mv;
      send.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(txt);
      ok.hidden = false;
      send.focus();
    });
    form.addEventListener('input', () => { ok.hidden = true; });
  }

  setLang(saved || (nav0.startsWith('es') ? 'es' : 'en'));
  const y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
}
