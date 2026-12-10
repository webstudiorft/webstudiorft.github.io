{
  const d = document;
  const root = d.documentElement;
  root.classList.add('js');
  const WA = '529841448827';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Idioma ---------- */
  let lang = null;
  try { lang = localStorage.getItem('ws-lang'); } catch (e) { lang = null; }
  if (lang !== 'es' && lang !== 'en') {
    const nav = (navigator.language || 'es').toLowerCase();
    lang = nav.indexOf('es') === 0 ? 'es' : 'en';
  }

  const T = {
    es: {
      req: 'Este campo es obligatorio.',
      past: 'Elige una fecha de hoy en adelante.',
      pastHour: 'Elige una hora posterior a la actual.',
      name: 'Escribe tu nombre (mínimo 2 letras).',
      msg: (s, f, h, n) => 'Hola, vi su página web y quiero agendar una cita.\n\nServicio: ' + s + '\nFecha: ' + f + '\nHora: ' + h + '\nNombre: ' + n,
      count: (i, t) => 'Foto ' + i + ' de ' + t
    },
    en: {
      req: 'This field is required.',
      past: 'Choose today or a later date.',
      pastHour: 'Choose a time later than now.',
      name: 'Enter your name (at least 2 letters).',
      msg: (s, f, h, n) => 'Hello, I saw your website and would like to book an appointment.\n\nService: ' + s + '\nDate: ' + f + '\nTime: ' + h + '\nName: ' + n,
      count: (i, t) => 'Photo ' + i + ' of ' + t
    }
  };

  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const s = d.createElement('span');
      s.className = 'w';
      s.style.animationDelay = (0.25 + i * 0.16) + 's';
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(d.createTextNode(' '));
    });
  }

  function setLang(l) {
    lang = l;
    root.lang = l;
    d.querySelectorAll('[data-es]').forEach(el => {
      const v = el.getAttribute('data-' + l);
      if (v === null) return;
      if (el.hasAttribute('data-html')) el.innerHTML = v; else el.textContent = v;
    });
    ['aria-label', 'placeholder', 'alt', 'content', 'title'].forEach(a => {
      d.querySelectorAll('[data-' + l + '-' + a + ']').forEach(el => el.setAttribute(a, el.getAttribute('data-' + l + '-' + a)));
    });
    const t = root.getAttribute('data-' + l + '-title');
    if (t) d.title = t;
    d.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    d.querySelectorAll('.split').forEach(splitWords);
    try { localStorage.setItem('ws-lang', l); } catch (e) { /* sin almacenamiento */ }
    const cnt = d.querySelector('.lb-count');
    if (cnt && lb && lb.classList.contains('open')) cnt.textContent = T[lang].count(idx + 1, items.length);
  }
  d.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ---------- Menu ---------- */
  const navEl = d.querySelector('.nav');
  const onScroll = () => { if (navEl) navEl.classList.toggle('small', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const burger = d.querySelector('.burger');
  const links = d.querySelector('.links');
  if (burger && links) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open));
      links.classList.toggle('open', open);
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false');
      links.classList.remove('open');
    }));
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        burger.setAttribute('aria-expanded', 'false');
        links.classList.remove('open');
        burger.focus();
      }
    });
  }

  /* ---------- Portada ---------- */
  const heroImg = d.querySelector('.hero-media img');
  if (heroImg) {
    const show = () => heroImg.classList.add('loaded');
    if (heroImg.complete && heroImg.naturalWidth) show(); else heroImg.addEventListener('load', show);
  }
  const media = d.querySelector('.hero-media');
  if (media && !reduce && window.matchMedia('(min-width: 1024px)').matches) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 900);
        media.style.transform = 'translate3d(0,' + (y * 0.22) + 'px,0)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Aparicion al bajar ---------- */
  const rv = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(el => io.observe(el));
  } else {
    rv.forEach(el => el.classList.add('in'));
  }

  /* ---------- Contadores (solo numeros reales) ---------- */
  const counters = d.querySelectorAll('[data-count]');
  const runCount = el => {
    const end = parseFloat(el.textContent.replace(/,/g, ''));
    if (isNaN(end) || reduce) return;
    const dec = (el.textContent.split('.')[1] || '').length;
    const t0 = performance.now();
    const dur = 1600;
    const step = now => {
      const p = Math.min((now - t0) / dur, 1);
      const v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec);
      if (p < 1) requestAnimationFrame(step); else el.textContent = end.toFixed(dec);
    };
    requestAnimationFrame(step);
  };
  if (counters.length && 'IntersectionObserver' in window) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.5 });
    counters.forEach(c => co.observe(c));
  }

  /* ---------- Carrusel de opiniones ---------- */
  const track = d.querySelector('.track');
  const dots = d.querySelectorAll('.dots button');
  if (track && dots.length) {
    const cards = track.children;
    dots.forEach((b, i) => b.addEventListener('click', () => {
      track.scrollTo({ left: cards[i].offsetLeft - track.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    }));
    track.addEventListener('scroll', () => {
      let best = 0, bd = Infinity;
      Array.prototype.forEach.call(cards, (c, i) => {
        const dist = Math.abs(c.offsetLeft - track.offsetLeft - track.scrollLeft);
        if (dist < bd) { bd = dist; best = i; }
      });
      dots.forEach((b, i) => b.setAttribute('aria-current', String(i === best)));
    }, { passive: true });
  }

  /* ---------- Pestanas de servicios ---------- */
  const tabs = d.querySelectorAll('.tab');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const p = d.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
  }));
  tabs.forEach((tab, i) => tab.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    n.focus(); n.click();
  }));

  /* ---------- Galeria ---------- */
  const lb = d.querySelector('.lb');
  const items = Array.prototype.slice.call(d.querySelectorAll('.gallery button'));
  let idx = 0;
  let lastFocus = null;
  if (lb && items.length) {
    const box = lb.querySelector('.lb-ph');
    const cnt = lb.querySelector('.lb-count');
    const showItem = i => {
      idx = (i + items.length) % items.length;
      const src = items[idx].querySelector('.ph');
      box.innerHTML = src.innerHTML;
      cnt.textContent = T[lang].count(idx + 1, items.length);
    };
    const close = () => { lb.classList.remove('open'); d.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
    items.forEach((b, i) => b.addEventListener('click', () => {
      lastFocus = b; showItem(i); lb.classList.add('open'); d.body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    }));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => showItem(idx - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => showItem(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    d.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') showItem(idx + 1);
      if (e.key === 'ArrowLeft') showItem(idx - 1);
    });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) showItem(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- Formulario de cita ---------- */
  const pad = n => String(n).padStart(2, '0');
  const now = new Date();
  const today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  const form = d.getElementById('cita');
  if (form) {
    const f = form.elements;
    f.fecha.min = today;
    const done = d.querySelector('.done');
    const send = d.getElementById('enviar-wa');
    const setErr = (name, msg) => {
      const wrap = f[name].closest('.field');
      wrap.classList.toggle('bad', !!msg);
      wrap.querySelector('.err').textContent = msg || '';
      f[name].setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const L = T[lang];
      let ok = true;
      const first = [];
      const check = (name, msg) => { setErr(name, msg); if (msg) { ok = false; first.push(name); } };
      check('servicio', f.servicio.value ? '' : L.req);
      let fm = '';
      if (!f.fecha.value) fm = L.req; else if (f.fecha.value < today) fm = L.past;
      check('fecha', fm);
      let hm = '';
      if (!f.hora.value) hm = L.req;
      else if (f.fecha.value === today) {
        const n = new Date();
        if (f.hora.value <= pad(n.getHours()) + ':' + pad(n.getMinutes())) hm = L.pastHour;
      }
      check('hora', hm);
      check('nombre', f.nombre.value.trim().length >= 2 ? '' : L.name);
      if (!ok) { done.classList.remove('show'); f[first[0]].focus(); return; }
      const parts = f.fecha.value.split('-');
      const fecha = parts[2] + '/' + parts[1] + '/' + parts[0];
      const serv = f.servicio.options[f.servicio.selectedIndex].text;
      const txt = L.msg(serv, fecha, f.hora.value, f.nombre.value.trim());
      send.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(txt);
      done.classList.add('show');
      send.focus();
    });
  }

  /* ---------- Anio ---------- */
  d.querySelectorAll('.year').forEach(y => { y.textContent = String(new Date().getFullYear()); });

  setLang(lang);
}
