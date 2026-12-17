{
  const WA_NUM = '529842397096';
  const KEY = 'pare-lang';
  const ATTRS = ['aria-label', 'placeholder', 'alt', 'content'];
  const docEl = document.documentElement;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 'es';

  /* ---------- idioma ---------- */
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* sin almacenamiento */ } }
  };
  document.querySelectorAll('[data-en]').forEach(el => {
    if (!el.hasAttribute('data-es-html')) el.setAttribute('data-es-html', el.tagName === 'TITLE' || el.tagName === 'OPTION' ? el.textContent : el.innerHTML);
  });
  ATTRS.forEach(a => {
    document.querySelectorAll('[data-en-' + a + ']').forEach(el => {
      if (!el.hasAttribute('data-es-' + a)) el.setAttribute('data-es-' + a, el.getAttribute(a) || '');
    });
  });

  function applyLang(l) {
    lang = l === 'en' ? 'en' : 'es';
    docEl.lang = lang;
    document.querySelectorAll('[data-en]').forEach(el => {
      const v = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-es-html');
      if (el.tagName === 'TITLE' || el.tagName === 'OPTION') el.textContent = v; else el.innerHTML = v;
    });
    ATTRS.forEach(a => {
      document.querySelectorAll('[data-en-' + a + ']').forEach(el => {
        el.setAttribute(a, el.getAttribute(lang === 'en' ? 'data-en-' + a : 'data-es-' + a));
      });
    });
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    const ogl = document.querySelector('meta[property="og:locale"]');
    if (ogl) ogl.setAttribute('content', lang === 'en' ? 'en_US' : 'es_MX');
    const wa = document.querySelector('[data-wa-float]');
    if (wa) {
      const msg = lang === 'en' ? "Hi, I saw your website and I'd like information" : 'Hola, vi su página web y quiero información';
      wa.href = 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(msg);
    }
    document.querySelectorAll('.err').forEach(p => { if (p.textContent) p.textContent = errText(p); });
    updateStatus();
    if (typeof refreshLightbox === 'function') refreshLightbox();
  }
  const errText = p => lang === 'en' ? p.getAttribute('data-en-t') : p.getAttribute('data-es');

  let initial = store.get();
  if (initial !== 'es' && initial !== 'en') {
    initial = ((navigator.language || 'es') + '').toLowerCase().startsWith('es') ? 'es' : 'en';
  }
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    store.set(b.dataset.lang);
    applyLang(b.dataset.lang);
  }));

  /* ---------- menú ---------- */
  const header = document.querySelector('.site-header');
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('main-nav');
  if (burger && nav) {
    const setOpen = o => {
      nav.classList.toggle('open', o);
      burger.setAttribute('aria-expanded', String(o));
      burger.setAttribute('aria-label', o ? (lang === 'en' ? 'Close menu' : 'Cerrar menú') : (lang === 'en' ? 'Open menu' : 'Abrir menú'));
    };
    burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); burger.focus(); } });
  }

  /* ---------- portada ---------- */
  const heroImg = document.querySelector('.hero-img');
  if (heroImg) {
    const show = () => heroImg.classList.add('loaded');
    if (heroImg.complete && heroImg.naturalWidth) show();
    else { heroImg.addEventListener('load', show); heroImg.addEventListener('error', show); }
  }
  const desktop = window.matchMedia && window.matchMedia('(min-width: 1024px)');
  let ticking = false;
  function onScroll() {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', y > 20);
    if (heroImg && desktop && desktop.matches && !reduce && y < window.innerHeight * 1.2) {
      heroImg.style.transform = 'translate3d(0,' + (y * 0.25).toFixed(1) + 'px,0)';
    } else if (heroImg && heroImg.style.transform && (!desktop || !desktop.matches)) {
      heroImg.style.transform = '';
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- aparecer al bajar + contadores ---------- */
  const reveals = document.querySelectorAll('.reveal, .ws-estrellas.anim');
  function countUp(el) {
    const end = parseInt(el.getAttribute('data-count'), 10);
    if (!end || reduce) return;
    const t0 = performance.now(), dur = 1600;
    const step = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    el.textContent = '0';
    requestAnimationFrame(step);
  }
  const reveal = el => {
    el.classList.add('in');
    el.querySelectorAll && el.querySelectorAll('[data-count]').forEach(countUp);
  };
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* ---------- abierto / cerrado (hora de Playa del Carmen) ---------- */
  function updateStatus() {
    let day = null, mins = null;
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const get = t => (parts.find(p => p.type === t) || {}).value;
      day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      mins = (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10);
    } catch (e) { return; }
    const open = mins >= 8 * 60 && mins < 19 * 60;
    document.querySelectorAll('[data-status]').forEach(s => {
      s.classList.toggle('open', open);
      s.classList.toggle('closed', !open);
      const t = s.querySelector('[data-status-text]');
      if (t) t.textContent = open ? (lang === 'en' ? 'Open now · until 7:00 pm' : 'Abierto ahora · hasta las 19:00')
                                  : (lang === 'en' ? 'Closed · opens at 8:00 am' : 'Cerrado · abre a las 8:00');
    });
    document.querySelectorAll('.hours li').forEach(li => li.classList.toggle('today', String(day) === li.dataset.day));
  }
  setInterval(updateStatus, 60000);

  /* ---------- pestañas ---------- */
  const tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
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
      t.addEventListener('keydown', ev => {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
          ev.preventDefault();
          const n = (i + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
          select(tabs[n], true);
        }
      });
    });
  }

  /* ---------- galería ---------- */
  const lb = document.getElementById('lightbox');
  const items = Array.from(document.querySelectorAll('.g-item'));
  let cur = 0, lastFocus = null;
  var refreshLightbox = function () {
    if (!lb || lb.hidden) return;
    const it = items[cur];
    lb.querySelector('.lb-txt').textContent = '[' + (lang === 'en' ? 'PHOTO' : 'FOTO') + ': ' + it.getAttribute(lang === 'en' ? 'data-en-d' : 'data-es-d') + ']';
    lb.querySelector('.lb-count').textContent = (cur + 1) + ' / ' + items.length;
  };
  if (lb && items.length) {
    const openLb = i => { cur = i; lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; refreshLightbox(); lb.querySelector('.lb-close').focus(); };
    const closeLb = () => { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
    const go = d => { cur = (cur + d + items.length) % items.length; refreshLightbox(); };
    items.forEach((it, i) => it.addEventListener('click', () => openLb(i)));
    lb.querySelector('.lb-close').addEventListener('click', closeLb);
    lb.querySelector('.lb-prev').addEventListener('click', () => go(-1));
    lb.querySelector('.lb-next').addEventListener('click', () => go(1));
    lb.addEventListener('click', ev => { if (ev.target === lb) closeLb(); });
    document.addEventListener('keydown', ev => {
      if (lb.hidden) return;
      if (ev.key === 'Escape') closeLb();
      else if (ev.key === 'ArrowRight') go(1);
      else if (ev.key === 'ArrowLeft') go(-1);
      else if (ev.key === 'Tab') {
        const f = Array.from(lb.querySelectorAll('button'));
        const first = f[0], last = f[f.length - 1];
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    });
    let sx = null, sy = null;
    lb.addEventListener('touchstart', ev => { sx = ev.touches[0].clientX; sy = ev.touches[0].clientY; }, { passive: true });
    lb.addEventListener('touchend', ev => {
      if (sx === null) return;
      const dx = ev.changedTouches[0].clientX - sx, dy = ev.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      sx = sy = null;
    }, { passive: true });
  }

  /* ---------- formulario -> WhatsApp ---------- */
  const form = document.getElementById('formulario');
  if (form) {
    const pad = n => String(n).padStart(2, '0');
    const now = new Date();
    const today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    const fDate = form.querySelector('#f-date');
    if (fDate) fDate.min = today;
    const box = document.getElementById('send-box');
    const send = document.getElementById('wa-send');
    const setErr = (input, errId, bad) => {
      const p = document.getElementById(errId);
      input.closest('.field').classList.toggle('invalid', bad);
      input.setAttribute('aria-invalid', String(bad));
      if (bad) input.setAttribute('aria-describedby', errId); else input.removeAttribute('aria-describedby');
      p.textContent = bad ? errText(p) : '';
      return bad;
    };
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const name = form.querySelector('#f-name');
      const msg = form.querySelector('#f-msg');
      const interes = form.querySelector('#f-int');
      const n = name.value.trim(), m = msg.value.trim(), d = fDate ? fDate.value : '';
      const b1 = setErr(name, 'e-name', n.length < 2);
      const b2 = setErr(fDate, 'e-date', !!d && d < today);
      const b3 = setErr(msg, 'e-msg', m.length < 5);
      if (b1 || b2 || b3) { box.hidden = true; (b1 ? name : b2 ? fDate : msg).focus(); return; }
      const opt = interes && interes.value ? interes.options[interes.selectedIndex].textContent.trim() : '';
      const en = lang === 'en';
      let text = (en ? 'Hello, my name is ' : 'Hola, soy ') + n + '.';
      if (opt) text += '\n' + (en ? "I'm interested in: " : 'Me interesa: ') + opt;
      if (d) {
        const [y, mo, da] = d.split('-');
        text += '\n' + (en ? 'Preferred date: ' + mo + '/' + da + '/' + y : 'Fecha preferida: ' + da + '/' + mo + '/' + y);
      }
      text += '\n' + m;
      send.href = 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(text);
      box.hidden = false;
      send.focus();
    });
  }

  /* ---------- encuesta -> WhatsApp ---------- */
  const survey = document.getElementById('encuesta');
  if (survey) {
    const pad2 = n => String(n).padStart(2, '0');
    const nw = new Date();
    const todayS = nw.getFullYear() + '-' + pad2(nw.getMonth() + 1) + '-' + pad2(nw.getDate());
    const sDate = survey.querySelector('#s-date');
    if (sDate) sDate.min = todayS;
    const sBox = document.getElementById('s-send-box');
    const sSend = document.getElementById('s-wa-send');
    const chosen = nm => {
      const r = survey.querySelector('input[name="' + nm + '"]:checked');
      return r ? r.parentNode.querySelector('span:last-child').textContent.trim() : '';
    };
    const flag = (el, errId, bad) => {
      const p = document.getElementById(errId);
      const holder = el.closest('.field');
      if (holder) holder.classList.toggle('invalid', bad);
      if (p) p.textContent = bad ? errText(p) : '';
      return bad;
    };
    const hideBox = () => { sBox.hidden = true; };
    survey.addEventListener('change', hideBox);
    survey.addEventListener('input', hideBox);
    survey.addEventListener('submit', ev => {
      ev.preventDefault();
      const nameEl = survey.querySelector('#s-name');
      const n = nameEl.value.trim();
      const d = sDate ? sDate.value : '';
      const opEl = survey.querySelector('input[name="op"]');
      const tipoEl = survey.querySelector('input[name="tipo"]');
      const e1 = flag(opEl, 'e-op', !survey.querySelector('input[name="op"]:checked'));
      const e2 = flag(tipoEl, 'e-tipo', !survey.querySelector('input[name="tipo"]:checked'));
      const e3 = flag(nameEl, 'e-sname', n.length < 2);
      const e4 = flag(sDate, 'e-sdate', !!d && d < todayS);
      if (e1 || e2 || e3 || e4) { sBox.hidden = true; (e1 ? opEl : e2 ? tipoEl : e3 ? nameEl : sDate).focus(); return; }
      const en = lang === 'en';
      let t = (en ? 'Hello, my name is ' : 'Hola, soy ') + n + '.';
      t += '\n' + (en ? 'I want to: ' : 'Quiero: ') + chosen('op');
      t += '\n' + (en ? 'Property type: ' : 'Tipo de inmueble: ') + chosen('tipo');
      const ubi = survey.querySelector('#s-ubi').value.trim();
      if (ubi) t += '\n' + (en ? 'Location: ' : 'Ubicación: ') + ubi;
      const rec = chosen('rec');
      if (rec) t += '\n' + (en ? 'Bedrooms: ' : 'Recámaras: ') + rec;
      const pres = survey.querySelector('#s-pres').value.trim();
      if (pres) t += '\n' + (en ? 'Budget: ' : 'Presupuesto: ') + pres;
      if (d) {
        const [y, mo, da] = d.split('-');
        t += '\n' + (en ? 'Preferred date: ' + mo + '/' + da + '/' + y : 'Fecha preferida: ' + da + '/' + mo + '/' + y);
      }
      const extra = survey.querySelector('#s-msg').value.trim();
      if (extra) t += '\n' + extra;
      sSend.href = 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(t);
      sBox.hidden = false;
      sSend.focus();
    });
  }

  /* ---------- buscador rápido (inicio) -> WhatsApp ---------- */
  const quick = document.getElementById('quick');
  if (quick) {
    const st2 = document.getElementById('q-step2');
    const st3 = document.getElementById('q-step3');
    const qBox = document.getElementById('q-send-box');
    const qSend = document.getElementById('q-wa-send');
    const qSum = document.getElementById('q-sum');
    const pick = nm => {
      const r = quick.querySelector('input[name="' + nm + '"]:checked');
      if (!r) return '';
      const l = r.parentNode.querySelector('.lbl');
      return (l || r.parentNode).textContent.trim();
    };
    const stR = document.getElementById('q-rent');
    const update = () => {
      const isRent = !!quick.querySelector('input[name="qop"][value="2"]:checked');
      stR.hidden = !isRent;
      const rt = isRent ? pick('qrenta') : '';
      const a0 = pick('qop');
      const a = isRent ? (rt ? a0 + ' (' + rt + ')' : '') : a0;
      const b = pick('qtipo'), c = pick('qubi');
      st2.hidden = !a;
      st3.hidden = !(a && b);
      const done = a && b && c;
      qBox.hidden = !done;
      if (done) {
        const en = lang === 'en';
        const t = en
          ? 'Hello, I saw your website. I want to: ' + a + '\nProperty type: ' + b + '\nLocation: ' + c
          : 'Hola, vi su página web. Quiero: ' + a + '\nTipo de inmueble: ' + b + '\nUbicación: ' + c;
        qSum.textContent = a + ' · ' + b + ' · ' + c;
        qSend.href = 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(t);
      }
    };
    quick.addEventListener('change', update);
    quick.addEventListener('submit', ev => ev.preventDefault());
  }

  /* ---------- año ---------- */
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  applyLang(initial);
}
