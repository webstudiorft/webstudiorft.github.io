{
  const d = document;
  const root = d.documentElement;
  const WA = '529982915990';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = {
    es: {
      wa: 'Hola, vi su página web y quiero información',
      open: 'Abierto ahora',
      closed: 'Cerrado',
      untilClose: ' · hasta las 21:00',
      opensMon: ' · abrimos el lunes a las 9:00',
      opensToday: ' · abrimos hoy a las 9:00',
      opensTomorrow: ' · abrimos mañana a las 9:00',
      errName: 'Escribe tu nombre.',
      errMsg: 'Escribe tu mensaje.',
      errDate: 'Elige una fecha de hoy en adelante.',
      hi: 'Hola, soy ',
      tour: 'Tour de interés: ',
      date: 'Fecha deseada: ',
      msg: 'Mensaje: '
    },
    en: {
      wa: 'Hi, I saw your website and would like some information',
      open: 'Open now',
      closed: 'Closed',
      untilClose: ' · until 9:00 pm',
      opensMon: ' · we open Monday at 9:00 am',
      opensToday: ' · we open today at 9:00 am',
      opensTomorrow: ' · we open tomorrow at 9:00 am',
      errName: 'Please enter your name.',
      errMsg: 'Please write your message.',
      errDate: 'Please choose today or a later date.',
      hi: 'Hi, my name is ',
      tour: 'Tour of interest: ',
      date: 'Preferred date: ',
      msg: 'Message: '
    }
  };

  const store = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  };

  let lang = store.get('ws-lang');
  if (lang !== 'es' && lang !== 'en') {
    const nav = (navigator.language || 'es').toLowerCase();
    lang = nav.indexOf('es') === 0 ? 'es' : 'en';
  }

  const ATTRS = ['aria-roledescription', 'aria-label', 'placeholder', 'content', 'alt', 'title'];

  const waHref = () => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(T[lang].wa);

  function applyLang(l) {
    lang = l;
    root.lang = l;
    d.querySelectorAll('[data-en]').forEach((el) => {
      if (!el.hasAttribute('data-es')) el.setAttribute('data-es', el.innerHTML);
      el.innerHTML = l === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-es');
    });
    ATTRS.forEach((a) => {
      d.querySelectorAll('[data-en-' + a + ']').forEach((el) => {
        if (!el.hasAttribute('data-es-' + a)) el.setAttribute('data-es-' + a, el.getAttribute(a) || '');
        el.setAttribute(a, l === 'en' ? el.getAttribute('data-en-' + a) : el.getAttribute('data-es-' + a));
      });
    });
    d.querySelectorAll('.lang button').forEach((b) => {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l ? 'true' : 'false');
    });
    d.querySelectorAll('.js-wa').forEach((a) => { a.href = waHref(); });
    updateOpen();
    d.querySelectorAll('.err').forEach((e) => { e.textContent = ''; });
  }

  d.querySelectorAll('.lang button').forEach((b) => {
    b.addEventListener('click', () => {
      const l = b.getAttribute('data-lang');
      store.set('ws-lang', l);
      applyLang(l);
    });
  });

  /* ---------- Horario: abierto / cerrado (hora de Playa del Carmen) ---------- */
  function nowCancun() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const o = {};
    parts.forEach((p) => { o[p.type] = p.value; });
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[o.weekday], mins: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  function updateOpen() {
    let n;
    try { n = nowCancun(); } catch (e) { return; }
    const isOpen = n.day !== 0 && n.mins >= 540 && n.mins < 1260;
    let extra;
    if (isOpen) extra = T[lang].untilClose;
    else if (n.day === 0 || (n.day === 6 && n.mins >= 1260)) extra = T[lang].opensMon;
    else if (n.mins < 540) extra = T[lang].opensToday;
    else extra = T[lang].opensTomorrow;
    d.querySelectorAll('.js-estado').forEach((el) => {
      el.textContent = (isOpen ? T[lang].open : T[lang].closed) + extra;
      el.classList.toggle('is-open', isOpen);
      el.classList.toggle('is-closed', !isOpen);
    });
    d.querySelectorAll('.horas tr[data-day]').forEach((tr) => {
      tr.classList.toggle('hoy', parseInt(tr.getAttribute('data-day'), 10) === n.day);
    });
  }

  /* ---------- Menu fijo y hamburguesa ---------- */
  const top = d.querySelector('.top');
  const onScroll = () => { if (top) top.classList.toggle('scrolled', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = d.querySelector('.burger');
  const nav = d.getElementById('nav');
  if (burger && nav) {
    const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
    burger.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { close(); burger.focus(); } });
    window.addEventListener('resize', () => { if (window.innerWidth > 960) close(); });
  }

  /* ---------- Portada: fundido al cargar y parallax ---------- */
  d.querySelectorAll('.hero-img').forEach((img) => {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth > 0) done();
    else img.addEventListener('load', done);
  });
  const media = d.querySelector('.hero-media');
  if (media && !reduce && window.matchMedia) {
    const mq = window.matchMedia('(min-width: 900px)');
    let ticking = false;
    const move = () => {
      ticking = false;
      if (!mq.matches) { media.style.transform = ''; return; }
      const y = Math.min(window.scrollY, window.innerHeight);
      media.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)';
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; window.requestAnimationFrame(move); } }, { passive: true });
    window.addEventListener('resize', move);
    move();
  }

  /* ---------- Aparecer al bajar, estrellas y contadores ---------- */
  const countUp = (el) => {
    const to = parseFloat(el.getAttribute('data-to'));
    if (isNaN(to) || reduce) return;
    const t0 = performance.now();
    const dur = 1800;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    root.classList.add('js-io');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        if (el.classList.contains('reveal')) el.classList.add('is-in');
        if (el.classList.contains('ws-estrellas')) el.classList.add('anim');
        if (el.classList.contains('js-count')) countUp(el);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    d.querySelectorAll('.reveal, .ws-estrellas, .js-count').forEach((el) => io.observe(el));
  }

  /* ---------- Carrusel de opiniones ---------- */
  d.querySelectorAll('.carrusel').forEach((c) => {
    const pista = c.querySelector('.pista');
    const prev = c.querySelector('.car-prev');
    const next = c.querySelector('.car-next');
    if (!pista) return;
    const go = (dir) => {
      const card = pista.querySelector('.rv');
      const w = card ? card.getBoundingClientRect().width + 16 : pista.clientWidth;
      const max = pista.scrollWidth - pista.clientWidth - 4;
      if (dir > 0 && pista.scrollLeft >= max) pista.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
      else if (dir < 0 && pista.scrollLeft <= 4) pista.scrollTo({ left: pista.scrollWidth, behavior: reduce ? 'auto' : 'smooth' });
      else pista.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
    };
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
  });

  /* ---------- Pestanas de tours ---------- */
  d.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        const panel = d.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        let j = -1;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') j = 0;
        if (e.key === 'End') j = tabs.length - 1;
        if (j > -1) { e.preventDefault(); select(tabs[j]); tabs[j].focus(); }
      });
    });
  });

  /* ---------- Galeria con vista grande y deslizar ---------- */
  const lb = d.getElementById('lb');
  const items = Array.prototype.slice.call(d.querySelectorAll('.g-item'));
  if (lb && items.length) {
    const box = lb.querySelector('.lb-foto');
    const cap = lb.querySelector('.lb-cap');
    let idx = 0;
    let last = null;
    const show = (i) => {
      idx = (i + items.length) % items.length;
      const src = items[idx].querySelector('.foto');
      box.innerHTML = src.innerHTML;
      cap.textContent = (idx + 1) + ' / ' + items.length;
    };
    const open = (i) => {
      last = d.activeElement;
      show(i);
      lb.hidden = false;
      d.body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    };
    const close = () => {
      lb.hidden = true;
      d.body.style.overflow = '';
      if (last) last.focus();
    };
    items.forEach((it, i) => it.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    d.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'Tab') {
        const f = Array.prototype.slice.call(lb.querySelectorAll('button'));
        const first = f[0];
        const lastB = f[f.length - 1];
        if (e.shiftKey && d.activeElement === first) { e.preventDefault(); lastB.focus(); }
        else if (!e.shiftKey && d.activeElement === lastB) { e.preventDefault(); first.focus(); }
      }
    });
    let sx = null;
    let sy = null;
    lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
  }

  /* ---------- Formulario de contacto -> WhatsApp ---------- */
  const pad = (n) => (n < 10 ? '0' : '') + n;
  const today = () => { const t = new Date(); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); };
  const form = d.getElementById('form-contacto');
  if (form) {
    const fecha = form.querySelector('#f-fecha');
    if (fecha) fecha.min = today();
    const res = d.getElementById('resultado');
    const link = d.getElementById('wa-enviar');
    const setErr = (input, msg) => {
      const e = d.getElementById(input.id + '-err');
      if (e) e.textContent = msg || '';
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      return !msg;
    };
    form.addEventListener('input', () => { if (res) res.hidden = true; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nombre = form.querySelector('#f-nombre');
      const tour = form.querySelector('#f-tour');
      const msg = form.querySelector('#f-msg');
      let ok = true;
      let firstBad = null;
      const check = (input, bad, text) => {
        const good = setErr(input, bad ? text : '');
        if (!good) { ok = false; if (!firstBad) firstBad = input; }
      };
      check(nombre, nombre.value.trim().length < 2, T[lang].errName);
      if (fecha) check(fecha, fecha.value !== '' && fecha.value < today(), T[lang].errDate);
      check(msg, msg.value.trim().length < 3, T[lang].errMsg);
      if (!ok) { if (res) res.hidden = true; firstBad.focus(); return; }
      const lines = [T[lang].hi + nombre.value.trim() + '.'];
      if (tour && tour.value) lines.push(T[lang].tour + tour.options[tour.selectedIndex].text);
      if (fecha && fecha.value) {
        const p = fecha.value.split('-');
        lines.push(T[lang].date + p[2] + '/' + p[1] + '/' + p[0]);
      }
      lines.push(T[lang].msg + msg.value.trim());
      link.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      res.hidden = false;
      link.focus();
    });
  }

  d.querySelectorAll('.js-year').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  applyLang(lang);
  window.setInterval(updateOpen, 60000);
}
