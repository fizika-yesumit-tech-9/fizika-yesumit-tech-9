/* מנוע "מצגת חיה" — מצגת אינטראקטיבית: חשיפה הדרגתית, פעילויות, חידונים, הקראה ושמירת מקום.
   הנתונים מגיעים מ-window.MATZEGET = { id, title, slides:[...] } */
(function () {
  'use strict';
  const D = window.MATZEGET;
  if (!D) return;
  const embed = /[?&]embed=1/.test(location.search);
  if (embed) document.body.classList.add('embed');
  const KEY = 'matzeget_' + D.id;
  const SKEY = KEY + '_stars';
  if (D.theme) { const r = document.documentElement.style; ['a', 'b', 'c', 'd'].forEach((k) => { if (D.theme[k]) r.setProperty('--' + k, D.theme[k]); }); document.body.classList.add('vivid'); }
  let STARS = {}; try { STARS = JSON.parse(localStorage.getItem(SKEY) || '{}'); } catch (e) {}
  function starCount() { return Object.keys(STARS).length; }
  function paintStars() { const e = document.getElementById('mzStars'); if (e) e.innerHTML = '<span>⭐</span><b>' + starCount() + '</b>'; }
  function confetti(x, y) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cols = ['var(--a)', 'var(--b)', 'var(--c)', 'var(--d)', '#ffd23f'];
    for (let i = 0; i < 22; i++) {
      const p = document.createElement('i'); p.className = 'cf';
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = cols[i % cols.length];
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 120;
      p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', (Math.sin(a) * d - 60) + 'px');
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      document.body.appendChild(p); setTimeout(() => p.remove(), 1100);
    }
  }
  function award(sl, el) {
    const i = sl.dataset.i; const r = (el || sl).getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + Math.min(r.height / 2, 120));
    if (STARS[i]) return; STARS[i] = 1; try { localStorage.setItem(SKEY, JSON.stringify(STARS)); } catch (e) {}
    paintStars(); const st = document.getElementById('mzStars'); if (st) { st.classList.remove('pop'); void st.offsetWidth; st.classList.add('pop'); }
  }

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ICON = {
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 6l-6 6 6 6"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 6l6 6-6 6"/></svg>',
    tts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/></svg>',
    full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8"/><path d="M3 3v5h5"/></svg>'
  };

  // ---------- הקראה ----------
  const TTS = (function () {
    const ok = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    let on = false, voice = null;
    try { on = localStorage.getItem('madrich_tts') === '1'; } catch (e) {}
    function pick() { if (!ok) return; const v = speechSynthesis.getVoices().filter((x) => /^(he|iw)/i.test(x.lang)); voice = v.find((x) => /google|natural|online/i.test(x.name)) || v[0] || null; }
    if (ok) { pick(); speechSynthesis.onvoiceschanged = pick; }
    function text(node) {
      const c = node.cloneNode(true);
      c.querySelectorAll('button:not(.card), .rv:not(.in), .no-read, .chip, svg, .spot').forEach((x) => x.remove());
      c.querySelectorAll('td, th, li, p, h4, div, b').forEach((x) => x.append('. '));
      return c.textContent.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{FE0F}]/gu, ' ')
        .replace(/—|–/g, ', ').replace(/([.!?:,])\s*\./g, '$1').replace(/\s*\.\s*(\.\s*)+/g, '. ').replace(/\s+/g, ' ').trim();
    }
    function speak(t) {
      if (!ok || !t) return;
      const parts = t.match(/[^.!?:]+[.!?:]*/g) || [t]; let cur = ''; const out = [];
      parts.forEach((p) => { if ((cur + p).length > 180 && cur) { out.push(cur); cur = p; } else cur += p; });
      if (cur.trim()) out.push(cur);
      out.forEach((s) => { const u = new SpeechSynthesisUtterance(s.trim()); u.lang = 'he-IL'; if (voice) u.voice = voice; speechSynthesis.speak(u); });
    }
    return {
      ok, get on() { return on; },
      toggle() { on = !on; try { localStorage.setItem('madrich_tts', on ? '1' : '0'); } catch (e) {} if (!on) this.stop(); return on; },
      stop() { if (ok) speechSynthesis.cancel(); },
      read(node) { this.stop(); speak(text(node)); }
    };
  })();

  // ---------- עזרי בנייה ----------
  function head(s, wrap) {
    const h = el('div', 'mz-headwrap');
    if (s.kick) h.appendChild(el('div', 'mz-head', '<span class="k">' + s.kick + '</span>'));
    if (s.title) h.appendChild(el('h2', 'mz-title', s.title));
    wrap.appendChild(h);
    if (s.lead) wrap.appendChild(el('p', 'mz-lead', s.lead));
  }
  function img(src, alt) { const d = el('div', 'mz-img'); const i = el('img'); i.src = src; i.alt = alt || ''; i.loading = 'lazy'; d.appendChild(i); return d; }
  function note(s, wrap, reveal) { if (s.note) { const n = el('div', 'mz-note' + (reveal ? ' rv' : ''), s.note); wrap.appendChild(n); } }

  // ---------- סוגי שקפים ----------
  const R = {};

  R.cover = function (s, sl, inner) {
    sl.classList.add('cover');
    if (s.kick) inner.appendChild(el('div', 'kick', s.kick));
    inner.appendChild(el('h1', 'mz-title', s.title));
    if (s.lead) inner.appendChild(el('p', 'mz-lead', s.lead));
    const b = el('button', 'btn gold go no-read', 'מתחילים ←'); b.onclick = () => go(cur + 1); inner.appendChild(b);
    if (s.deco) { const d = el('div', 'deco no-read'); s.deco.forEach((e, i) => { const x = el('span', '', e); x.style.setProperty('--i', i); d.appendChild(x); }); sl.appendChild(d); }
    if (s.big) sl.appendChild(el('div', 'bigemo no-read', s.big));
    if (s.img) sl.appendChild(img(s.img, s.title));
  };

  R.points = function (s, sl, inner) {
    head(s, inner);
    const body = el('div', 'mz-body'); const col = el('div', 'mz-col');
    if (s.flow) col.appendChild(flowEl(s.flow, true));
    const ul = el('ul', 'pts');
    (s.items || []).forEach((t) => ul.appendChild(el('li', s.static ? '' : 'rv', '<span>' + t + '</span>')));
    col.appendChild(ul);
    note(s, col, !s.static);
    body.appendChild(col);
    if (s.img) body.appendChild(img(s.img, s.title));
    if (s.side) { const sd = el('div', 'side no-read', s.side); body.appendChild(sd); }
    inner.appendChild(body);
  };

  // ---------- דוגמה פתורה (לימוד, לא תרגול) ----------
  R.worked = function (s, sl, inner) {
    head(Object.assign({ kick: 'דוגמה פתורה' }, s), inner);
    const w = el('div', 'worked');
    w.appendChild(el('div', 'wq', '<span class="tag">השאלה</span>' + s.q));
    if (s.given) w.appendChild(el('div', 'wg', '<span class="tag">נתונים</span>' + s.given));
    const ol = el('ol', 'wsteps');
    s.steps.forEach((t) => ol.appendChild(el('li', 'rv', '<span>' + t + '</span>')));
    w.appendChild(ol);
    if (s.ans) w.appendChild(el('div', 'wans rv', '✅ ' + s.ans));
    inner.appendChild(w);
    note(s, inner, true);
  };

  // ---------- עצרו וחשבו (שאלה ותשובה שנחשפת) ----------
  R.think = function (s, sl, inner) {
    head(Object.assign({ kick: 'עצרו וחשבו 🤔' }, s), inner);
    const w = el('div', 'think');
    w.appendChild(el('div', 'tq', s.q));
    w.appendChild(el('div', 'tpause no-read', '⏸️ חשבו רגע — ואז לחצו "הבא" לגלות'));
    w.appendChild(el('div', 'ta rv', '<span class="tag">💡 ההסבר</span>' + s.a));
    inner.appendChild(w);
  };

  function flowEl(f, play) {
    const w = el('div', 'flow');
    f.forEach((b, i) => {
      if (i) w.appendChild(el('span', 'ar', '←'));
      w.appendChild(el('div', 'box', '<b>' + b.h + '</b>' + (b.s ? '<span>' + b.s + '</span>' : '')));
    });
    if (play) {
      const boxes = () => $$('.box', w); let t = null;
      w.style.cursor = 'pointer'; w.title = 'לחצו להרצת הזרימה';
      w.onclick = () => { clearInterval(t); let i = 0; const bs = boxes(); const tick = () => { bs.forEach((b, j) => b.classList.toggle('hot', j === i)); i++; if (i > bs.length) { clearInterval(t); bs.forEach((b) => b.classList.remove('hot')); } }; tick(); t = setInterval(tick, 800); };
    }
    return w;
  }

  R.flow = function (s, sl, inner) {
    head(s, inner);
    const col = el('div', 'mz-col');
    const f = flowEl(s.boxes, true); col.appendChild(f);
    const c = el('div', 'ctl no-read'); const b = el('button', 'btn gold', '▶ הריצו את הזרימה'); b.onclick = () => f.click(); c.appendChild(b); col.appendChild(c);
    if (s.items) { const ul = el('ul', 'pts'); s.items.forEach((t) => ul.appendChild(el('li', 'rv', '<span>' + t + '</span>'))); col.appendChild(ul); }
    note(s, col, true);
    inner.appendChild(col);
  };

  R.cards = function (s, sl, inner) {
    head(s, inner);
    const n = s.cols || Math.min(s.cards.length, 3);
    const g = el('div', 'cards c' + n);
    s.cards.forEach((c) => {
      const open = !!c.more;
      const k = el(open ? 'button' : 'div', 'card' + (s.reveal ? ' rv' : ''));
      if (open) k.type = 'button';
      let h = '';
      if (c.img) h += '<div class="ph"><img src="' + c.img + '" alt="" loading="lazy"></div>';
      else if (c.ic) h += '<div class="ic">' + c.ic + '</div>';
      h += '<h4>' + c.h + '</h4>';
      if (c.t) h += '<p>' + c.t + '</p>';
      if (open) h += '<p class="more">' + c.more + '</p><span class="tap">לחצו לפרטים +</span>';
      k.innerHTML = h;
      if (open) k.onclick = () => { k.classList.toggle('open'); if (TTS.on && k.classList.contains('open')) TTS.read(k); };
      g.appendChild(k);
    });
    inner.appendChild(g);
    note(s, inner, !!s.reveal);
  };

  R.cycle = function (s, sl, inner) {
    head(s, inner);
    const g = el('div', 'cyc');
    const order = [0, 1, 3, 2]; // סידור ויזואלי עם כיוון השעון (RTL): ימין-עליון, שמאל-עליון, שמאל-תחתון, ימין-תחתון
    const st = s.steps.map((x, i) => el('div', 'st', '<span class="n">' + (i + 1) + '</span><h4>' + x.h + (x.en ? ' <small>' + x.en + '</small>' : '') + '</h4><p>' + x.t + '</p>'));
    order.forEach((i) => st[i] && g.appendChild(st[i]));
    inner.appendChild(g);
    const c = el('div', 'ctl no-read'); const play = el('button', 'btn gold', '▶ הפעילו מחזור'); const step = el('button', 'btn ghost', 'צעד אחד'); const cnt = el('span', 'counter', '');
    c.append(play, step, cnt); inner.appendChild(c);
    let i = -1, cycles = 0, t = null;
    function adv() { i = (i + 1) % st.length; if (i === 0 && cnt.dataset.started) cycles++; cnt.dataset.started = 1; st.forEach((e, j) => e.classList.toggle('hot', j === i)); cnt.textContent = 'שלב ' + (i + 1) + ' מתוך ' + st.length + (cycles ? ' · מחזורים שהושלמו: ' + cycles : ''); }
    step.onclick = () => { clearInterval(t); play.textContent = '▶ הפעילו מחזור'; adv(); };
    play.onclick = () => { if (t) { clearInterval(t); t = null; play.textContent = '▶ הפעילו מחזור'; return; } adv(); t = setInterval(adv, 1100); play.textContent = '⏸ עצרו'; };
    sl._leave = () => { clearInterval(t); t = null; play.textContent = '▶ הפעילו מחזור'; };
    note(s, inner, false);
  };

  R.hotspots = function (s, sl, inner) {
    head(s, inner);
    const body = el('div', 'mz-body');
    const hs = el('div', 'hs'); const box = el('div', 'hs-box'); box.innerHTML = SVG[s.svg] || ''; hs.appendChild(box);
    const panel = el('div', 'hs-panel');
    const card = el('div', 'box', '<h4>' + (s.startH || 'לחצו על הנקודות') + '</h4><p class="t">' + (s.startT || 'כל נקודה מסמנת רכיב. לחצו כדי לגלות מה הוא עושה.') + '</p>');
    const prog = el('div', 'counter', '');
    panel.append(card, prog);
    const seen = new Set();
    s.spots.forEach((p, i) => {
      const b = el('button', 'spot', String(i + 1)); b.style.right = p.x + '%'; b.style.top = p.y + '%'; b.setAttribute('aria-label', p.h);
      b.onclick = () => {
        $$('.spot', box).forEach((x) => x.classList.remove('act')); b.classList.add('act', 'seen'); seen.add(i);
        card.innerHTML = '<h4>' + (i + 1) + '. ' + p.h + '</h4><p class="t">' + p.t + '</p>';
        prog.textContent = 'גיליתם ' + seen.size + ' מתוך ' + s.spots.length + (seen.size === s.spots.length ? ' — כל הכבוד! 🎉' : '');
        if (TTS.on) TTS.read(card);
      };
      box.appendChild(b);
    });
    prog.textContent = 'גיליתם 0 מתוך ' + s.spots.length;
    body.append(hs, panel); inner.appendChild(body);
  };

  R.sort = function (s, sl, inner) {
    head(s, inner);
    const w = el('div', 'sort');
    const pool = el('div', 'pool'); const bins = el('div', 'bins'); bins.style.gridTemplateColumns = 'repeat(' + s.bins.length + ',1fr)';
    const fb = el('div', 'fb'); let sel = null, done = 0;
    const binEls = s.bins.map((b, i) => { const e = el('div', 'bin', '<h4>' + b + '</h4><div class="got"></div>'); e.onclick = () => drop(i); bins.appendChild(e); return e; });
    shuffle(s.items).forEach((it) => {
      const c = el('button', 'chip', it.t); c._it = it;
      c.onclick = () => { if (c.classList.contains('ok')) return; $$('.chip.sel', pool).forEach((x) => x.classList.remove('sel')); sel = c; c.classList.add('sel'); binEls.forEach((b) => b.classList.add('ready')); fb.textContent = ''; fb.className = 'fb'; };
      pool.appendChild(c);
    });
    function drop(i) {
      if (!sel) { fb.className = 'fb bad'; fb.textContent = 'קודם בחרו פריט, ואז את הקבוצה שלו.'; return; }
      const it = sel._it; binEls.forEach((b) => b.classList.remove('ready'));
      if (it.b === i) {
        sel.classList.remove('sel'); sel.classList.add('ok'); $('.got', binEls[i]).appendChild(sel); done++;
        fb.className = 'fb ok'; fb.innerHTML = '✓ נכון' + (it.why ? ' — ' + it.why : '');
        if (done === s.items.length) { fb.innerHTML = '🎉 מעולה! מיינתם את כל ' + done + ' הפריטים.' + (s.done ? ' ' + s.done : ''); award(sl, fb); }
      } else {
        const c = sel; c.classList.remove('sel'); c.classList.add('shake'); setTimeout(() => c.classList.remove('shake'), 450);
        fb.className = 'fb bad'; fb.innerHTML = '✗ לא בדיוק' + (it.hint ? ' — ' + it.hint : '. נסו קבוצה אחרת.');
      }
      sel = null;
    }
    w.append(pool, bins, fb); inner.appendChild(w);
  };

  R.quiz = function (s, sl, inner) {
    if (s.title) head({ title: s.title, kick: s.kick || 'בדיקת הבנה' }, inner);
    const w = el('div', 'quiz'); w.appendChild(el('div', 'q', s.q));
    const o = el('div', 'opts'); const fb = el('div', 'fb');
    let miss = 0;
    shuffle(s.options).forEach((op) => {
      const b = el('button', 'opt', op.t);
      b.onclick = () => {
        if (!op.ok) miss++;
        if (op.ok) { if (!miss) award(sl, b); b.classList.add('ok'); $$('.opt', o).forEach((x) => x.disabled = true); fb.className = 'fb ok'; fb.innerHTML = '✓ ' + (op.fb || 'נכון!') + (s.why ? ' ' + s.why : ''); }
        else { b.classList.add('bad'); b.disabled = true; fb.className = 'fb bad'; fb.innerHTML = '✗ ' + (op.fb || 'לא בדיוק, נסו שוב.'); }
        if (TTS.on) TTS.read(fb);
      };
      o.appendChild(b);
    });
    w.append(o, fb); inner.appendChild(w);
  };

  R.order = function (s, sl, inner) {
    head(s, inner);
    const w = el('div', 'order');
    const slots = el('div', 'slots'); const pool = el('div', 'pool'); const fb = el('div', 'fb');
    const sEls = s.steps.map((x, i) => { const e = el('div', 'slot', '<span class="n">' + (i + 1) + '</span>'); slots.appendChild(e); return e; });
    let k = 0;
    shuffle(s.steps.map((x, i) => Object.assign({ i }, x))).forEach((x) => {
      const c = el('button', 'chip', x.h);
      c.onclick = () => {
        if (x.i === k) {
          sEls[k].classList.add('fill'); sEls[k].innerHTML = '<span class="n">' + (k + 1) + '</span><b>' + x.h + '</b>' + (x.s ? '<span>' + x.s + '</span>' : '');
          c.remove(); k++; fb.className = 'fb ok'; fb.textContent = k === s.steps.length ? '🎉 ' + (s.done || 'הסדר נכון!') : '✓ נכון. מה בא אחר כך?'; if (k === s.steps.length) award(sl, fb);
        } else { c.classList.add('shake'); setTimeout(() => c.classList.remove('shake'), 450); fb.className = 'fb bad'; fb.textContent = '✗ זה עוד לא השלב הזה. ' + (s.hint || 'חשבו מה חייב לקרות קודם.'); }
      };
      pool.appendChild(c);
    });
    w.append(slots, pool, fb); inner.appendChild(w);
  };

  R.compare = function (s, sl, inner) {
    head(s, inner);
    const t = el('table', 'cmp');
    let h = '<thead><tr><th></th>' + s.cols.map((c) => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>';
    s.rows.forEach((r) => { h += '<tr><th>' + r.h + '</th>' + r.cells.map((c, i) => '<td class="col rv" data-g="' + i + '">' + c + '</td>').join('') + '</tr>'; });
    t.innerHTML = h + '</tbody>'; inner.appendChild(t);
    note(s, inner, false);
  };

  R.power = function (s, sl, inner) {
    head(s, inner);
    const w = el('div', 'pwr');
    const mk = (title, sub) => { const d = el('div', 'dev', '<h4>' + title + '</h4><p class="t">' + sub + '</p>'); const c = el('div', 'cells'); for (let i = 0; i < 8; i++) c.appendChild(el('div', 'cell', '—')); d.appendChild(c); return d; };
    const ram = mk('🧠 זיכרון RAM', 'מהיר מאוד · נדיף'); const ssd = mk('💾 כונן SSD', 'איטי יותר · קבוע');
    w.append(ram, ssd); inner.appendChild(w);
    const files = ['מסמך', 'דפדפן', 'שיר', 'משחק', 'תמונה', 'מצגת', 'קוד', 'וידאו'];
    let n = 0, on = true;
    const c = el('div', 'ctl no-read'); const open = el('button', 'btn gold', '📂 פתחו תוכנה'); const save = el('button', 'btn', '💾 שמרו לכונן'); const pw = el('button', 'btn ghost', '🔌 כבו את המחשב');
    const fb = el('div', 'fb');
    const cells = (d) => $$('.cell', d);
    open.onclick = () => { if (!on) { fb.className = 'fb bad'; fb.textContent = 'המחשב כבוי — הדליקו אותו קודם.'; return; } if (n >= 8) return; const cl = cells(ram)[n]; cl.textContent = files[n]; cl.classList.add('full'); n++; fb.className = 'fb ok'; fb.textContent = 'התוכנה נטענה ל-RAM — המעבד עובד מולה במהירות.'; };
    save.onclick = () => { if (!on) return; let k = 0; cells(ram).forEach((cl, i) => { if (cl.classList.contains('full')) { const d = cells(ssd)[i]; d.textContent = cl.textContent; d.classList.add('full'); k++; } }); fb.className = 'fb ok'; fb.textContent = k ? 'נשמר! מה שבכונן יישאר גם בלי חשמל.' : 'אין עדיין מה לשמור — פתחו קודם תוכנה.'; };
    pw.onclick = () => {
      on = !on; ram.classList.toggle('off', !on); ssd.classList.toggle('off', !on);
      if (!on) { cells(ram).forEach((cl) => { cl.textContent = '—'; cl.classList.remove('full'); }); n = 0; pw.textContent = '⚡ הדליקו מחדש'; fb.className = 'fb bad'; fb.textContent = 'החשמל כבה: ה-RAM התרוקן לגמרי (זיכרון נדיף), אבל מה שנשמר ב-SSD נשאר.'; }
      else { pw.textContent = '🔌 כבו את המחשב'; fb.className = 'fb ok'; fb.textContent = 'המחשב דלק. ה-RAM ריק ומתמלא מחדש כשפותחים תוכנות — מתוך הכונן.'; }
      if (TTS.on) TTS.read(fb);
    };
    c.append(open, save, pw); inner.append(c, fb);
    note(s, inner, false);
  };

  R.summary = function (s, sl, inner) {
    R.cards(Object.assign({}, s, { reveal: true }), sl, inner);
    if (s.links) {
      const c = el('div', 'ctl no-read');
      s.links.forEach((l) => { const a = el('a', 'btn ' + (l.gold ? 'gold' : 'ghost'), l.t); a.href = l.href; a.style.textDecoration = 'none'; if (embed) a.target = '_top'; c.appendChild(a); });
      inner.appendChild(c);
    }
  };

  // ---------- תרגיל פתוח עם בדיקה ----------
  R.solve = function (s, sl, inner) {
    head(Object.assign({ kick: 'תרגול' }, s), inner);
    const w = el('div', 'solve');
    w.appendChild(el('div', 'q', s.q));
    if (s.given) w.appendChild(el('div', 'given', s.given));
    const row = el('div', 'ansrow no-read');
    const inp = el('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.placeholder = 'התשובה שלכם'; inp.setAttribute('aria-label', 'התשובה שלכם');
    const unit = el('span', 'unit', s.unit || '');
    const chk = el('button', 'btn gold', 'בדיקה'); const show = el('button', 'btn ghost', 'הצגת הפתרון');
    row.append(inp, unit, chk, show); w.appendChild(row);
    const fb = el('div', 'fb'); w.appendChild(fb);
    const st = el('ol', 'steps'); (s.steps || []).forEach((x) => st.appendChild(el('li', '', x))); st.hidden = true; w.appendChild(st);
    let tries = 0;
    function num(v) { return parseFloat(String(v).replace(/,/g, '').replace(/[^\d.\-]/g, '')); }
    chk.onclick = () => {
      const v = num(inp.value); if (isNaN(v)) { fb.className = 'fb bad'; fb.textContent = 'כתבו מספר.'; return; }
      const tol = s.tol != null ? s.tol : Math.max(Math.abs(s.answer) * 0.02, 0.01);
      if (Math.abs(v - s.answer) <= tol) { fb.className = 'fb ok'; fb.innerHTML = '✓ מצוין! ' + (s.ok || ''); if (st.hidden) award(sl, fb); st.hidden = false; }
      else { tries++; fb.className = 'fb bad'; fb.innerHTML = '✗ עוד לא. ' + (tries === 1 ? (s.hint || 'בדקו את היחידות ואת הנוסחה.') : (s.hint2 || s.hint || 'אפשר ללחוץ על "הצגת הפתרון".')); }
      if (TTS.on) TTS.read(fb);
    };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.stopPropagation(); chk.click(); } else e.stopPropagation(); });
    show.onclick = () => { st.hidden = false; if (TTS.on) TTS.read(st); };
    inner.appendChild(w);
  };

  // ---------- מחשבון / הדמיה עם מחוונים ----------
  const fmt = (n, d) => { if (!isFinite(n)) return '—'; const r = Math.round(n * Math.pow(10, d == null ? 2 : d)) / Math.pow(10, d == null ? 2 : d); return r.toLocaleString('he-IL'); };
  function slider(o, onch) {
    const w = el('label', 'sld');
    w.innerHTML = '<span class="l">' + o.label + '</span>';
    const r = el('input'); r.type = 'range'; r.min = o.min; r.max = o.max; r.step = o.step || 1; r.value = o.val;
    const v = el('b', 'v');
    const upd = () => { v.textContent = fmt(+r.value, o.dec == null ? 2 : o.dec) + ' ' + (o.unit || ''); onch(); };
    r.addEventListener('input', upd); r.addEventListener('keydown', (e) => e.stopPropagation());
    v.textContent = fmt(+o.val, o.dec == null ? 2 : o.dec) + ' ' + (o.unit || '');
    w.append(r, v); w._r = r; w._upd = upd; return w;
  }
  function barRow(label, cls) { const d = el('div', 'ebar ' + cls, '<span class="bl">' + label + '</span><span class="bt"><span class="bf"></span></span><span class="bv"></span>'); return d; }
  function setBar(b, val, max, txt) { $('.bf', b).style.width = Math.max(0, Math.min(100, max ? val / max * 100 : 0)) + '%'; $('.bv', b).textContent = txt; }

  const CALC = {
    ep: function (box, out) {
      const m = slider({ label: 'מסה m', min: 1, max: 100, val: 4, unit: 'ק"ג', dec: 0 }, go);
      const h = slider({ label: 'גובה h', min: 0, max: 50, step: .5, val: 1.5, unit: 'מ׳', dec: 1 }, go);
      box.append(m, h);
      const b = barRow('Ep', 'p'); out.appendChild(b); const f = el('div', 'formula'); out.appendChild(f);
      function go() { const M = +m._r.value, H = +h._r.value, E = M * 10 * H; setBar(b, E, M * 10 * 50, fmt(E, 0) + ' J'); f.innerHTML = 'E<sub>p</sub> = m·g·h = ' + fmt(M, 0) + ' · 10 · ' + fmt(H, 1) + ' = <b>' + fmt(E, 0) + ' J</b>'; }
      return go;
    },
    ek: function (box, out) {
      const m = slider({ label: 'מסה m', min: 10, max: 1500, step: 10, val: 100, unit: 'ק"ג', dec: 0 }, go);
      const v = slider({ label: 'מהירות', min: 0, max: 120, val: 30, unit: 'קמ"ש', dec: 0 }, go);
      box.append(m, v);
      const b = barRow('Ek', 'k'); out.appendChild(b); const f = el('div', 'formula'); out.appendChild(f);
      function go() { const M = +m._r.value, K = +v._r.value, V = K / 3.6, E = .5 * M * V * V; setBar(b, E, .5 * M * (120 / 3.6) * (120 / 3.6), fmt(E, 0) + ' J');
        f.innerHTML = 'v = ' + fmt(K, 0) + ' ÷ 3.6 = ' + fmt(V, 2) + ' מ׳/ש׳<br>E<sub>k</sub> = ½·m·v² = 0.5 · ' + fmt(M, 0) + ' · ' + fmt(V, 2) + '² = <b>' + fmt(E, 0) + ' J</b>'; }
      return go;
    },
    eel: function (box, out) {
      const k = slider({ label: 'קבוע הקפיץ k', min: 50, max: 1000, step: 10, val: 200, unit: 'נ׳/מ׳', dec: 0 }, go);
      const x = slider({ label: 'מתיחה x', min: 0, max: 50, val: 10, unit: 'ס"מ', dec: 0 }, go);
      box.append(k, x);
      const sp = el('div', 'spring', '<span class="coil"></span>'); out.appendChild(sp);
      const b = barRow('Eel', 'e'); out.appendChild(b); const f = el('div', 'formula'); out.appendChild(f);
      function go() { const K = +k._r.value, X = +x._r.value / 100, E = .5 * K * X * X; setBar(b, E, .5 * K * .25, fmt(E, 2) + ' J'); $('.coil', sp).style.width = (35 + X * 120) + '%';
        f.innerHTML = 'x = ' + fmt(X * 100, 0) + ' ÷ 100 = ' + fmt(X, 2) + ' מ׳<br>E<sub>el</sub> = ½·k·x² = 0.5 · ' + fmt(K, 0) + ' · ' + fmt(X, 2) + '² = <b>' + fmt(E, 2) + ' J</b>'; }
      return go;
    },
    kwh: function (box, out, s) {
      const p = slider({ label: 'הספק', min: 5, max: 3000, step: 5, val: 1500, unit: 'וואט', dec: 0 }, go);
      const t = slider({ label: 'שעות ביום', min: 0, max: 24, step: .5, val: 4, unit: 'ש׳', dec: 1 }, go);
      const c = slider({ label: 'מחיר לקוט"ש', min: .3, max: 1, step: .01, val: .64, unit: '₪', dec: 2 }, go);
      box.append(p, t, c);
      const b = barRow('ביום', 'k'); const b2 = barRow('בחודש', 'p'); out.append(b, b2); const f = el('div', 'formula'); out.appendChild(f);
      function go() { const P = +p._r.value, T = +t._r.value, C = +c._r.value, d = P * T / 1000, mo = d * 30;
        setBar(b, d, P * 24 / 1000, fmt(d, 2) + ' קוט"ש'); setBar(b2, mo, P * 24 * 30 / 1000, fmt(mo, 0) + ' קוט"ש · ' + fmt(mo * C, 0) + ' ₪');
        f.innerHTML = fmt(P, 0) + ' × ' + fmt(T, 1) + ' ÷ 1000 = <b>' + fmt(d, 2) + ' קוט"ש ביום</b> · כפול 30 ≈ ' + fmt(mo, 0) + ' קוט"ש בחודש'; }
      return go;
    },
    eff: function (box, out) {
      const tot = slider({ label: 'אנרגיה נכנסת', min: 10, max: 1000, step: 10, val: 100, unit: 'J', dec: 0 }, go);
      const use = slider({ label: 'אנרגיה שימושית', min: 0, max: 100, val: 60, unit: '%', dec: 0 }, go);
      box.append(tot, use);
      const b = barRow('שימושית', 'k'); const b2 = barRow('חום מבוזבז', 'h'); out.append(b, b2); const f = el('div', 'formula'); out.appendChild(f);
      function go() { const T = +tot._r.value, U = T * use._r.value / 100; setBar(b, U, T, fmt(U, 0) + ' J'); setBar(b2, T - U, T, fmt(T - U, 0) + ' J');
        f.innerHTML = 'נצילות = (' + fmt(U, 0) + ' ÷ ' + fmt(T, 0) + ') × 100% = <b>' + fmt(U / T * 100, 0) + '%</b>'; }
      return go;
    },
    coaster: function (box, out) {
      const H0 = 20, M = 500;
      const pos = slider({ label: 'מיקום הקרונית', min: 0, max: 100, val: 0, unit: '%', dec: 0 }, go);
      const fr = el('label', 'tog no-read', '<input type="checkbox"> עם חיכוך ותנגודת אוויר');
      box.append(pos, fr);
      const svg = el('div', 'track', '<svg viewBox="0 0 400 140" preserveAspectRatio="none" style="transform:scaleX(-1)"><path d="M0 20 C60 20 80 130 140 130 S 220 50 260 55 S 330 130 400 125" fill="none" stroke="#a97c14" stroke-width="4"/></svg><span class="cart">🚃</span>');
      out.appendChild(svg);
      const bp = barRow('Ep גובה', 'p'), bk = barRow('Ek תנועה', 'k'), bh = barRow('חום', 'h'); out.append(bp, bk, bh);
      const f = el('div', 'formula'); out.appendChild(f);
      const path = $('path', svg);
      function go() {
        const t = +pos._r.value / 100; const L = path.getTotalLength(); const pt = path.getPointAtLength(L * t);
        const cart = $('.cart', svg); cart.style.left = (100 - pt.x / 400 * 100) + '%'; cart.style.top = (pt.y / 140 * 100) + '%';
        const h = H0 * (130 - pt.y) / 110; const E0 = M * 10 * H0; const loss = $('input', fr).checked ? E0 * 0.25 * t : 0;
        const Ep = M * 10 * Math.max(0, h), Ek = Math.max(0, E0 - Ep - loss), v = Math.sqrt(2 * Ek / M);
        setBar(bp, Ep, E0, fmt(Ep / 1000, 1) + ' kJ'); setBar(bk, Ek, E0, fmt(Ek / 1000, 1) + ' kJ'); setBar(bh, loss, E0, fmt(loss / 1000, 1) + ' kJ');
        f.innerHTML = 'גובה ≈ ' + fmt(Math.max(0, h), 1) + ' מ׳ · מהירות ≈ ' + fmt(v, 1) + ' מ׳/ש׳ · סה"כ: <b>' + fmt((Ep + Ek + loss) / 1000, 1) + ' kJ</b>';
      }
      $('input', fr).addEventListener('change', go);
      return go;
    }
  };
  R.calc = function (s, sl, inner) {
    head(Object.assign({ kick: 'מעבדה אינטראקטיבית' }, s), inner);
    const body = el('div', 'mz-body calc');
    const box = el('div', 'mz-col ctrls no-read'), out = el('div', 'mz-col outp');
    const go = CALC[s.kind](box, out, s);
    body.append(box, out); inner.appendChild(body);
    note(s, inner, false);
    go();
  };


  // ---------- עובדות מהעולם (מספרים שנספרים) ----------
  R.facts = function (s, sl, inner) {
    head(Object.assign({ kick: 'מהעולם האמיתי' }, s), inner);
    const n = s.cols || Math.min(s.facts.length, 3);
    const g = el('div', 'facts c' + n);
    s.facts.forEach((f) => {
      const c = el('div', 'fact rv');
      c.innerHTML = (f.ic ? '<div class="fic">' + f.ic + '</div>' : '') + '<div class="num"><b data-n="' + f.n + '">' + f.n + '</b>' + (f.u ? '<span>' + f.u + '</span>' : '') + '</div><h4>' + f.h + '</h4>' + (f.t ? '<p>' + f.t + '</p>' : '') +
        (f.src ? '<a class="src no-read" href="' + f.src.u + '" target="_blank" rel="noopener">מקור: ' + f.src.t + ' ↗</a>' : '');
      g.appendChild(c);
    });
    inner.appendChild(g);
    note(s, inner, true);
  };
  function countUp(sl) {
    $$('.num b[data-n]', sl).forEach((b) => {
      if (!b.closest('.rv.in') || b._done) return; b._done = 1;
      const raw = b.dataset.n; const num = parseFloat(raw.replace(/,/g, '')); if (isNaN(num) || /[^\d.,]/.test(raw)) return;
      const dec = (raw.split('.')[1] || '').length; const t0 = performance.now(), T = 900;
      const step = (t) => { const k = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - k, 3); b.textContent = (num * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: raw.indexOf(',') >= 0 }); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  // ---------- סימולציית PhET מוטמעת ----------
  R.sim = function (s, sl, inner) {
    head(Object.assign({ kick: 'סימולציה · PhET' }, s), inner);
    const body = el('div', 'mz-body simb');
    const box = el('div', 'simbox');
    const url = 'https://phet.colorado.edu/sims/html/' + s.sim + '/latest/' + s.sim + '_iw.html';
    box.innerHTML = '<div class="simcover no-read"><div class="simic">' + (s.ic || '🧪') + '</div><b>' + (s.name || 'סימולציה') + '</b><span>סימולציה אינטראקטיבית של PhET, אוניברסיטת קולורדו</span></div>';
    const go = el('button', 'btn gold no-read', '▶ הפעלת הסימולציה');
    $('.simcover', box).appendChild(go);
    go.onclick = () => { box.innerHTML = '<iframe src="' + url + '" title="' + (s.name || 'סימולציה') + '" allowfullscreen></iframe>'; };
    const side = el('div', 'mz-col simtasks');
    side.appendChild(el('h4', '', '🎯 משימות בסימולציה'));
    const ol = el('ol', 'tasks'); (s.tasks || []).forEach((t) => ol.appendChild(el('li', '', t))); side.appendChild(ol);
    const a = el('a', 'simlink no-read', 'פתיחה בחלון חדש ↗'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; side.appendChild(a);
    body.append(box, side); inner.appendChild(body);
  };

  // ---------- איורים ----------
  const SVG = {
    motherboard: '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<rect x="4" y="4" width="392" height="292" rx="10" fill="#1f5a43" stroke="#0f3a2a" stroke-width="3"/>' +
      '<g stroke="#2d7a5a" stroke-width="1.2" fill="none" opacity=".8"><path d="M60 40h80v60M200 70h40v-40M180 160h120M60 150h50v80M250 230h80M150 230v40"/></g>' +
      // לוח פינות חיבור (I/O) בצד
      '<rect x="10" y="20" width="28" height="120" rx="3" fill="#9aa4ad"/><rect x="14" y="28" width="20" height="14" fill="#3a4450"/><rect x="14" y="50" width="20" height="14" fill="#3a4450"/><rect x="14" y="72" width="20" height="10" fill="#2a6fdb"/><rect x="14" y="88" width="20" height="10" fill="#2a6fdb"/><rect x="14" y="106" width="20" height="24" fill="#3a4450"/>' +
      // מעבד
      '<rect x="150" y="40" width="80" height="80" rx="6" fill="#c9ccd1" stroke="#7d848c" stroke-width="2"/><rect x="166" y="56" width="48" height="48" rx="4" fill="#5b636d"/><text x="190" y="85" text-anchor="middle" font-size="12" font-family="Heebo,sans-serif" font-weight="700" fill="#fff">CPU</text>' +
      // זיכרון
      '<g fill="#0f2f22" stroke="#d6b34a" stroke-width="1.5"><rect x="262" y="30" width="10" height="110" rx="2"/><rect x="278" y="30" width="10" height="110" rx="2"/><rect x="294" y="30" width="10" height="110" rx="2"/><rect x="310" y="30" width="10" height="110" rx="2"/></g>' +
      '<rect x="279" y="32" width="8" height="106" fill="#3fa36a"/><rect x="311" y="32" width="8" height="106" fill="#3fa36a"/>' +
      // חשמל 24 פין
      '<rect x="352" y="40" width="22" height="84" rx="3" fill="#e9e9e9" stroke="#999"/><g fill="#999"><rect x="356" y="46" width="5" height="5"/><rect x="365" y="46" width="5" height="5"/><rect x="356" y="56" width="5" height="5"/><rect x="365" y="56" width="5" height="5"/><rect x="356" y="66" width="5" height="5"/><rect x="365" y="66" width="5" height="5"/><rect x="356" y="76" width="5" height="5"/><rect x="365" y="76" width="5" height="5"/><rect x="356" y="86" width="5" height="5"/><rect x="365" y="86" width="5" height="5"/><rect x="356" y="96" width="5" height="5"/><rect x="365" y="96" width="5" height="5"/></g>' +
      // שבב גשר / chipset
      '<rect x="250" y="175" width="50" height="50" rx="4" fill="#5b636d"/><circle cx="275" cy="200" r="12" fill="#7d848c"/>' +
      // חריצי PCIe
      '<g fill="#14181d"><rect x="60" y="170" width="160" height="12" rx="2"/><rect x="60" y="205" width="160" height="12" rx="2"/><rect x="60" y="240" width="100" height="10" rx="2"/></g>' +
      // SATA
      '<g fill="#e05a2b"><rect x="335" y="180" width="18" height="12" rx="2"/><rect x="335" y="198" width="18" height="12" rx="2"/><rect x="358" y="180" width="18" height="12" rx="2"/><rect x="358" y="198" width="18" height="12" rx="2"/></g>' +
      // BIOS + סוללה
      '<rect x="200" y="250" width="26" height="18" rx="2" fill="#2b2f35"/><text x="213" y="263" text-anchor="middle" font-size="7" fill="#d6b34a" font-family="Heebo,sans-serif">BIOS</text><circle cx="260" cy="258" r="13" fill="#d7dade" stroke="#9aa"/>' +
      '</svg>'
  };

  // ---------- ביטויים מתמטיים משמאל לימין ----------
  const MATH_RE = /[A-Za-z\d(√][A-Za-z\d\s.,×÷+\-−=·()%²³√/<>≈]*[\d)%²³A-Za-z]/g;
  const MATH_OP = /[×÷+=·≈²√]|\d\s*[\-−/]\s*\d/;
  function ltrMath(root) {
    $$('.eq', root).forEach((e) => { e.setAttribute('dir', 'ltr'); });
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest('.eq,.m,script,style,input,svg') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach((n) => {
      const t = n.nodeValue; MATH_RE.lastIndex = 0; let m, last = 0, frag = null;
      while ((m = MATH_RE.exec(t))) {
        const str = m[0].trim(); if (!MATH_OP.test(str) || !/\d/.test(str)) continue;
        const st = m.index + m[0].indexOf(str);
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(t.slice(last, st)));
        const sp = document.createElement('span'); sp.className = 'm'; sp.setAttribute('dir', 'ltr'); sp.textContent = str; frag.appendChild(sp);
        last = st + str.length;
      }
      if (frag) { frag.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(frag, n); }
    });
  }

  // ---------- בנייה ----------
  const stage = $('#mzStage'); const dotsEl = $('#mzDots'); const countEl = $('#mzCount');
  const slides = D.slides.map((s, i) => {
    const sl = el('section', 'mz-slide'); sl.setAttribute('aria-roledescription', 'שקף'); sl.setAttribute('aria-label', (i + 1) + ' מתוך ' + D.slides.length);
    const inner = el('div', 'mz-inner'); sl.appendChild(inner); sl.dataset.i = i; if (s.type) sl.classList.add('t-' + s.type);
    (R[s.type] || R.points)(s, sl, inner);
    ltrMath(sl);
    // קבוצות חשיפה
    const groups = []; const map = {};
    $$('.rv', sl).forEach((e) => { const g = e.dataset.g; if (g != null) { if (!map[g]) { map[g] = []; groups.push(map[g]); } map[g].push(e); } else groups.push([e]); });
    sl._groups = groups; sl._shown = 0;
    stage.appendChild(sl);
    const d = el('button'); d.setAttribute('aria-label', 'שקף ' + (i + 1)); d.title = s.title || ''; d.onclick = () => go(i, true); dotsEl.appendChild(d);
    return sl;
  });

  let cur = 0;
  try { const v = Number(localStorage.getItem(KEY)); if (v > 0 && v < slides.length) cur = v; } catch (e) {}

  function showUpTo(sl, n, instant) {
    sl.classList.toggle('instant', !!instant);
    sl._groups.forEach((g, i) => g.forEach((e) => e.classList.toggle('in', i < n)));
    sl._shown = n;
    countUp(sl);
  }
  function go(i, full) {
    if (i < 0 || i >= slides.length) return;
    const old = slides[cur]; if (old._leave) old._leave();
    const back = i < cur;
    slides.forEach((sl, j) => { sl.classList.toggle('on', j === i); sl.classList.toggle('prev', j < i); });
    cur = i;
    const sl = slides[i];
    if (back || full) showUpTo(sl, sl._groups.length, true); else if (sl._shown === 0) showUpTo(sl, 0);
    sl.querySelector('.mz-inner').scrollTop = 0;
    $$('button', dotsEl).forEach((d, j) => { d.className = j === i ? 'cur' : (j < i ? 'done' : ''); });
    countEl.textContent = (i + 1) + ' מתוך ' + slides.length;
    $('#mzPrev').disabled = i === 0;
    try { localStorage.setItem(KEY, String(i)); } catch (e) {}
    TTS.stop(); if (TTS.on) setTimeout(() => TTS.read(sl), 380);
  }
  function next() {
    const sl = slides[cur];
    if (sl._shown < sl._groups.length) { showUpTo(sl, sl._shown + 1); if (TTS.on) { TTS.stop(); TTS.read(el('div', '', sl._groups[sl._shown - 1].map((e) => e.outerHTML.replace(/class="[^"]*"/, '')).join(' '))); } return; }
    go(cur + 1);
  }
  function prev() { go(cur - 1); }

  $('#mzNext').innerHTML = ICON.next; $('#mzPrev').innerHTML = ICON.prev;
  $('#mzNext').onclick = next; $('#mzPrev').onclick = prev;
  const tools = $('.mz-tools'); if (tools && !document.getElementById('mzStars')) { const sb = el('span', 'mz-stars'); sb.id = 'mzStars'; sb.title = 'כוכבים שאספתם במצגת: תשובה נכונה בניסיון ראשון, תרגיל שנפתר בלי לראות פתרון, ופעילות שהושלמה'; tools.prepend(sb); }
  paintStars();
  const tb = $('#mzTts'); tb.innerHTML = ICON.tts;
  if (!TTS.ok) tb.style.display = 'none';
  tb.classList.toggle('on', TTS.on);
  tb.onclick = () => { const on = TTS.toggle(); tb.classList.toggle('on', on); tb.title = on ? 'הקראה פעילה — לחצו לכיבוי' : 'הקראת השקף'; if (on) TTS.read(slides[cur]); };
  const fs = $('#mzFull'); fs.innerHTML = ICON.full;
  fs.onclick = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => window.open(location.pathname, '_blank')); else window.open(location.pathname, '_blank'); };
  const rs = $('#mzRestart'); rs.innerHTML = ICON.restart; rs.onclick = () => { slides.forEach((s) => showUpTo(s, 0)); go(0); };

  document.addEventListener('keydown', (e) => {
    if (/input|textarea/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft' || e.key === 'PageDown' || (e.key === ' ' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); next(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(0, true); else if (e.key === 'End') go(slides.length - 1, true);
  });
  let tx = null, ty = 0;
  stage.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (tx == null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx > 0) next(); else prev(); }
  });

  go(cur, cur > 0);
  window.MATZEGET_API = { go, next, prev, get cur() { return cur; }, count: slides.length };
})();
