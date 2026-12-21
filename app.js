/* ===== مدرّب الكلام — منطق التطبيق ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const pad = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
}
function vibrate(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
function makeBtn(el, fn) {
  el.setAttribute('role', 'button'); el.tabIndex = 0;
  el.addEventListener('click', fn);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
}

/* ---------- إحصائيات ---------- */
const STAT_KEY = 'kc_stats_v1';
function getStats() {
  const s = store.get(STAT_KEY, null) || { visits: 0, first: dkey(), sessions: 0, minutes: 0, perEx: {}, days: {}, lastDay: '' };
  s.perEx = s.perEx || {}; s.days = s.days || {};
  return s;
}
function saveStats(s) { store.set(STAT_KEY, s); }
function recordSession(exId, seconds) {
  const s = getStats(); const k = dkey();
  s.sessions = (s.sessions || 0) + 1;
  s.minutes = Math.round(((s.minutes || 0) + seconds / 60) * 10) / 10;
  s.perEx[exId] = (s.perEx[exId] || 0) + 1;
  s.days[k] = s.days[k] || { count: 0, sec: 0 };
  s.days[k].count++; s.days[k].sec += seconds;
  s.lastDay = k; saveStats(s);
}
function streakDays() {
  const s = getStats(); let n = 0; const d = new Date();
  if (!(s.days[dkey(d)] && s.days[dkey(d)].count)) d.setDate(d.getDate() - 1);
  while (s.days[dkey(d)] && s.days[dkey(d)].count) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ---------- التنقل ---------- */
let currentScreen = 'home';
function show(id) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  const el = $('#screen-' + id); if (el) el.classList.add('active');
  currentScreen = id;
  const tab = id === 'run' ? 'ex' : id === 'story' ? 'stories' : id === 'admin' ? '' : id;
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.nav === tab));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (id === 'progress') renderProgress();
  if (id === 'stories') renderStories();
  if (id === 'ex') renderExList();
  if (id === 'home') renderHome();
}
$$('.tab').forEach(t => t.addEventListener('click', () => show(t.dataset.nav)));
$$('[data-nav]').forEach(b => { if (!b.classList.contains('tab')) b.addEventListener('click', () => show(b.dataset.nav)); });

/* ---------- التمارين ---------- */
const EX = [
  { id: 'breath478', icon: '◍', title: 'تنفّس 4-7-8', desc: 'شهيق 4 · حبس 7 · زفير 8 — تهدية قبل أي كلام', run: () => runBreath('478') },
  { id: 'box', icon: '▢', title: 'تنفّس الصندوق', desc: '4-4-4-4 — تنفّس متوازن وتركيز', run: () => runBreath('box') },
  { id: 'onset', icon: '◐', title: 'بداية ناعمة للكلمة', desc: 'ابدأ بصوت خفيف بدل ما تدفع الكلمة', run: runOnset },
  { id: 'rhythm', icon: '◔', title: 'قراءة بإيقاع بطيء', desc: 'مؤقت إيقاع مع نص — كلمة مع كل نبضة', run: runRhythm },
  { id: 'record', icon: '◉', title: 'سجّل صوتك واسمعه', desc: 'اسمع نفسك من غير حكم', run: runRecord },
  { id: 'stretch', icon: '⟿', title: 'إطالة وتوصيل', desc: 'فكّ عضلات الكلام + وصّل الكلمات ببعض', run: runStretch }
];
function renderExList() {
  $('#exList').innerHTML = EX.map(e => `
    <div class="card ex-card" data-open="${e.id}">
      <div class="ring">${e.icon}</div>
      <div><h4>${e.title}</h4><p>${e.desc}</p></div>
      <div class="arrow">‹</div>
    </div>`).join('');
  $$('#exList [data-open]').forEach(el => makeBtn(el, () => openEx(el.dataset.open)));
}
function openEx(id) {
  const ex = EX.find(e => e.id === id); if (!ex) return;
  $('#runTitle').textContent = ex.title;
  $('#runStage').innerHTML = '';
  show('run');
  ex.run($('#runStage'));
}
$$('[data-open]').forEach(el => makeBtn(el, () => openEx(el.dataset.open)));
$('#runBack').addEventListener('click', () => { cleanupRun(); show('ex'); });
let runTimers = [];
function clearTimers() { runTimers.forEach(t => clearInterval(t)); runTimers = []; }
function cleanupRun() { clearTimers(); if (window._recStop) { try { window._recStop(); } catch (e) {} } if (window._micStop) { try { window._micStop(); } catch (e) {} } if (window._audioCtx) { try { window._audioCtx.close(); } catch (e) {} window._audioCtx = null; } }
function later(fn, ms) { const t = setTimeout(fn, ms); runTimers.push(t); return t; }

/* ---------- تنفّس ---------- */
function runBreath(mode) {
  const stage = $('#runStage');
  const plan = mode === '478'
    ? [{ n: 'شهيق من الأنف', s: 4, sc: 1.35 }, { n: 'احبس النفس', s: 7, sc: 1.35 }, { n: 'زفير هادي من البق', s: 8, sc: 0.82 }]
    : [{ n: 'شهيق', s: 4, sc: 1.35 }, { n: 'احبس', s: 4, sc: 1.35 }, { n: 'زفير', s: 4, sc: 0.82 }, { n: 'احبس', s: 4, sc: 0.82 }];
  const cycleLen = plan.reduce((a, p) => a + p.s, 0);
  stage.innerHTML = `
    <div class="orb" id="orb"><div><span id="phase">جاهز</span><span class="count mono" id="cnt">—</span></div></div>
    <div class="hint" id="bhint">${mode === '478' ? '٤ دورات كفاية. اقعد مستقيم، وكتافك مرتاحة.' : '٤ دورات. عينك على دايرة التنفّس.'}</div>
    <div class="stepper" id="dots"></div>
    <div class="row"><button class="btn btn-gold" id="bstart">ابدأ</button><button class="btn btn-ghost" id="bstop" hidden>إيقاف</button></div>`;
  const orb = $('#orb'), ph = $('#phase'), cnt = $('#cnt'), dots = $('#dots');
  let running = false, t0 = 0, tick = null, cycles = 0, secAcc = 0;
  const dot = () => { dots.innerHTML = plan.map((p, i) => `<i class="${i <= curPhase ? 'on' : ''}"></i>`).join(''); };
  let curPhase = -1;
  function start() {
    running = true; t0 = performance.now(); cycles = 0; secAcc = 0;
    $('#bstart').hidden = true; $('#bstop').hidden = false;
    tick = setInterval(loop, 90); runTimers.push(tick);
  }
  function loop() {
    if (!running) return;
    const el = (performance.now() - t0) / 1000;
    const cyc = Math.floor(el / cycleLen);
    const inCyc = el % cycleLen;
    let acc = 0, idx = 0;
    for (let i = 0; i < plan.length; i++) { if (inCyc < acc + plan[i].s) { idx = i; break; } acc += plan[i].s; }
    const p = plan[idx];
    const remain = Math.ceil(acc + p.s - inCyc);
    if (idx !== curPhase) {
      curPhase = idx; ph.textContent = p.n; orb.style.transform = `scale(${p.sc})`;
      orb.style.transitionDuration = p.s + 's';
      vibrate(18); dot();
    }
    cnt.textContent = remain;
    secAcc = el;
    if (cyc >= 4) { finish(true); }
  }
  function finish(done) {
    running = false; clearInterval(tick);
    ph.textContent = done ? 'خلصنا' : 'وقفت';
    cnt.textContent = '✓'; orb.style.transform = 'scale(1)';
    $('#bstart').hidden = false; $('#bstop').hidden = true;
    $('#bstart').textContent = 'تاني';
    if (secAcc > 8) recordSession(mode === '478' ? 'breath478' : 'box', Math.min(secAcc, cycleLen * 4));
    if (done) toast('تمام. خد نفس عادي دلوقتي.');
    secAcc = 0;
  }
  $('#bstart').addEventListener('click', start);
  $('#bstop').addEventListener('click', () => finish(false));
  dot();
}

/* ---------- بداية ناعمة ---------- */
const ONSET_STEPS = [
  { t: 'اقعد مستريح', h: 'كتافك لتحت، فكك مرتاح، خد نفس من الأنف وطلّعه بهدوء. متكلمش لسه.', s: 20 },
  { t: 'صوت خفيف: مـــم', h: 'قُل «مـــم» بصوت خفيف جدًا زي الهمس، من غير أي دفع. كررها 5 مرات.', s: 25 },
  { t: 'أول حرف بهدوء', h: 'قول «بـا» وابدأ الحرف الأول خفيف: «بْــااا». متبدأش بقوة.', s: 25 },
  { t: 'كلمة كاملة ببطء', h: 'قول: «بابا» — «ماما» — «نور». كل كلمة لوحدها، وبعدها وقفة صغيرة.', s: 30 },
  { t: 'جملة قصيرة', h: 'قول: «أنا بخير النهاردة.» ببطء، ووقفة بعد كل كلمة تقيلة.', s: 30 },
  { t: 'جرّب كلمة صعبة عليك', h: 'اختار كلمة بتتعبك، وابدأها بنفس الطريقة: نفس هادي + بداية خفيفة + مد.', s: 35 }
];
function runOnset(stage) {
  let i = 0, t = 0, timer = null, secTotal = 0;
  function render() {
    const st = ONSET_STEPS[i];
    stage.innerHTML = `
      <div class="stepper">${ONSET_STEPS.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="big-num mono" id="otime">${pad(Math.floor(t / 60))}:${pad(t % 60)}</div>
      <div style="font-size:19px;font-weight:600">${st.t}</div>
      <div class="hint">${st.h}</div>
      <div class="row">
        <button class="btn btn-ghost btn-sm" id="oprev">السابق</button>
        <button class="btn btn-gold" id="onext">${i === ONSET_STEPS.length - 1 ? 'خلصت' : 'التالي'}</button>
      </div>`;
    $('#onext').addEventListener('click', () => { if (i < ONSET_STEPS.length - 1) { i++; t = 0; render(); startT(); } else done(); });
    $('#oprev').addEventListener('click', () => { if (i > 0) { i--; t = 0; render(); startT(); } });
    if (timer) clearInterval(timer);
    startT();
  }
  function startT() {
    if (timer) clearInterval(timer);
    const limit = ONSET_STEPS[i].s;
    timer = setInterval(() => {
      t++; secTotal++;
      const el = $('#otime'); if (el) el.textContent = pad(Math.floor(t / 60)) + ':' + pad(t % 60);
      if (t >= limit) { clearInterval(timer); if (i < ONSET_STEPS.length - 1) { vibrate(30); } }
    }, 1000);
    runTimers.push(timer);
  }
  function done() {
    if (timer) clearInterval(timer);
    stage.innerHTML = `<div style="font-size:40px">✓</div><div style="font-size:17px">خلصت التمرين</div>
      <div class="hint">قاعدة واحدة تفتكرها: نفس هادي، بداية خفيفة، وبطء. لو حصل توقف، ارجع لنفس النَفَس وابدأ الكلمة تاني بنعومة.</div>
      <button class="btn btn-gold" id="oagain">تاني</button>`;
    recordSession('onset', Math.max(secTotal, 20));
    $('#oagain').addEventListener('click', () => { i = 0; t = 0; secTotal = 0; render(); });
  }
  render();
}

/* ---------- قراءة بإيقاع ---------- */
const PASSAGES = [
  'أنا بقدر أتكلم بهدوء. كل كلمة بتطلع في وقتها. مش لازم أستعجل، ومش لازم أكون سريع عشان الناس تسمعني.',
  'النهاردة هتكلم ببطء ووضوح. هاخد نفس قبل ما أبدأ. لو الكلمة اتأخرت، هستنى ثانية وأكمل.',
  'الكلام مش امتحان. أنا بتمرن، والتمرين بيبقى أحسن كل مرة. صوتي بيستاهل الوقت اللي بديه له.',
  'ببدأ بهدوء. بمد الكلمة الأولى. بوقف ساعة ما أحتاج. وبكمل لحد آخر الجملة.'
];
function runRhythm(stage) {
  let bpm = 50, idx = 0, playing = false, beat = 0, iv = null, secs = 0;
  stage.innerHTML = `
    <div class="chips" id="bpmChips">
      ${[40, 50, 60, 70].map(b => `<button class="chip ${b === bpm ? 'on' : ''}" data-bpm="${b}">${b} نبضة</button>`).join('')}
    </div>
    <div class="beat" id="beat"><span style="color:#f3d98b;font-size:13px">اضغط تشغيل</span></div>
    <div class="passage" id="pas">${PASSAGES[idx]}</div>
    <div class="row">
      <button class="btn btn-gold" id="rplay">تشغيل</button>
      <button class="btn btn-ghost btn-sm" id="rnext">نص تاني</button>
    </div>
    <div class="hint">اقرا كلمة واحدة مع كل نبضة. لو النبضة جت والكلمة لسه ما طلعتش، سيبها وخد اللي بعدها.</div>`;
  const pas = $('#pas'), beatEl = $('#beat');
  function words() { return pas.textContent.split(/\s+/).filter(Boolean); }
  function paint(n) {
    const w = words();
    pas.innerHTML = w.map((x, i) => i === n ? `<b>${x}</b>` : x).join(' ');
  }
  $$('#bpmChips .chip').forEach(c => c.addEventListener('click', () => {
    bpm = +c.dataset.bpm; $$('#bpmChips .chip').forEach(x => x.classList.toggle('on', x === c));
    if (playing) { stop(); start(); }
  }));
  let ctx = null;
  function click() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      window._audioCtx = ctx;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 660; o.type = 'sine';
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.1);
    } catch (e) {}
  }
  function start() {
    playing = true; beat = 0; $('#rplay').textContent = 'إيقاف';
    paint(0);
    const step = 60000 / bpm;
    click(); beatEl.classList.add('hit'); setTimeout(() => beatEl.classList.remove('hit'), 110);
    iv = setInterval(() => {
      beat++; secs += step / 1000;
      if (beat >= words().length) { stop(); recordSession('rhythm', Math.max(secs, 15)); toast('خلصت النص. تمام.'); return; }
      paint(beat); click(); vibrate(10);
      beatEl.classList.add('hit'); setTimeout(() => beatEl.classList.remove('hit'), 110);
    }, step);
    runTimers.push(iv);
  }
  function stop() {
    playing = false; clearInterval(iv); $('#rplay').textContent = 'تشغيل';
    if (secs > 10) { recordSession('rhythm', secs); secs = 0; }
  }
  $('#rplay').addEventListener('click', () => { if (playing) stop(); else start(); });
  $('#rnext').addEventListener('click', () => { stop(); idx = (idx + 1) % PASSAGES.length; pas.innerHTML = PASSAGES[idx]; });
  paint(-1);
}

/* ---------- تسجيل الصوت ---------- */
function idbOpen() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('kc-db', 1);
    r.onupgradeneeded = () => { const db = r.result; if (!db.objectStoreNames.contains('recs')) db.createObjectStore('recs', { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function idbAll() {
  try { const db = await idbOpen(); return await new Promise((res, rej) => {
    const tx = db.transaction('recs', 'readonly'); const rq = tx.objectStore('recs').getAll();
    rq.onsuccess = () => res(rq.result.sort((a, b) => b.id - a.id)); rq.onerror = () => rej(rq.error);
  }); } catch (e) { return []; }
}
async function idbPut(v) { try { const db = await idbOpen(); const tx = db.transaction('recs', 'readwrite'); tx.objectStore('recs').put(v); } catch (e) {} }
async function idbDel(id) { try { const db = await idbOpen(); const tx = db.transaction('recs', 'readwrite'); tx.objectStore('recs').delete(id); } catch (e) {} }

function runRecord(stage) {
  let rec = null, chunks = [], stream = null, t0 = 0, timer = null, blobUrl = null;
  stage.innerHTML = `
    <div class="beat" id="micBtn" style="cursor:pointer"><span style="font-size:34px;color:#f3d98b" id="micIco">◉</span></div>
    <div class="big-num mono" id="recTime">00:00</div>
    <div class="hint" id="recHint">اضغط الدايرة وسجّل ٢٠ ثانية. اقرا أي حاجة — هدفك تسمع نفسك من غير ما تحكم على نفسك.</div>
    <div class="row"><button class="btn btn-gold" id="recBtn">ابدأ التسجيل</button></div>
    <div style="width:100%;margin-top:18px;text-align:right">
      <div style="font-size:13px;color:var(--gold2);margin-bottom:6px">تسجيلاتي</div>
      <div id="recList"></div>
    </div>`;
  const micBtn = $('#micBtn'), recBtn = $('#recBtn'), tEl = $('#recTime');
  function fmt(s) { return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
  async function refresh() {
    const list = $('#recList'); const items = await idbAll();
    if (!items.length) { list.innerHTML = '<div style="color:var(--muted);font-size:13px">مفيش تسجيلات لسه.</div>'; return; }
    list.innerHTML = '';
    items.forEach(it => {
      const url = URL.createObjectURL(it.blob);
      const row = document.createElement('div');
      row.className = 'rec-item';
      row.innerHTML = `<audio controls preload="metadata"></audio><button class="btn btn-ghost btn-sm" data-del="${it.id}">حذف</button>`;
      row.querySelector('audio').src = url;
      row.querySelector('[data-del]').addEventListener('click', async (e) => { e.stopPropagation(); await idbDel(it.id); URL.revokeObjectURL(url); refresh(); toast('اتحذف'); });
      list.appendChild(row);
    });
  }
  async function startRec() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      window._micStop = () => { try { stream.getTracks().forEach(t => t.stop()); } catch (e) {} };
      chunks = [];
      const mt = window.MediaRecorder && (MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : 'audio/webm');
      rec = mt ? new MediaRecorder(stream, { mimeType: mt }) : new MediaRecorder(stream);
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const dur = Math.round((performance.now() - t0) / 1000);
        await idbPut({ id: Date.now(), ts: Date.now(), blob, dur });
        if (dur > 5) recordSession('record', dur);
        micBtn.classList.remove('hit'); $('#micIco').textContent = '◉'; recBtn.textContent = 'ابدأ التسجيل';
        clearInterval(timer); tEl.textContent = fmt(dur);
        if (window._micStop) window._micStop();
        refresh();
        $('#recHint').textContent = 'اسمع التسجيل مرة واحدة بس، وبعدين قول لنفسك حاجة واحدة حلوة سمعتها.';
      };
      rec.start();
      window._recStop = () => { try { if (rec && rec.state === 'recording') rec.stop(); } catch (e) {} };
      t0 = performance.now(); micBtn.classList.add('hit'); $('#micIco').textContent = '■'; recBtn.textContent = 'إيقاف التسجيل';
      timer = setInterval(() => { tEl.textContent = fmt(Math.round((performance.now() - t0) / 1000)); }, 250);
      runTimers.push(timer);
    } catch (e) {
      $('#recHint').textContent = 'الميكروفون مش متاح. لازم تسمح للتطبيق باستخدام الميكروفون من إعدادات المتصفح.';
    }
  }
  recBtn.addEventListener('click', () => { if (rec && rec.state === 'recording') rec.stop(); else startRec(); });
  micBtn.addEventListener('click', () => { if (rec && rec.state === 'recording') rec.stop(); else startRec(); });
  refresh();
}

/* ---------- إطالة وتوصيل ---------- */
const STRETCH = [
  { n: 'فكّ الفك', s: 20, h: 'افتح بقك ببطء لآخر مدى، وبعدين سكّه بهدوء. ٥ مرات.' },
  { n: 'اللسان لفوق', s: 20, h: 'طلّع لسانك لفوق ناحية سقف بقك وامسك ٣ ثواني، وكرر.' },
  { n: 'الشفايف', s: 20, h: 'اضم شفايفك وطلّع صوت «بـــرررر» باهتزاز خفيف.' },
  { n: 'الرقبة والكتاف', s: 20, h: 'لف رقبتك ببطء يمين وشمال، ونزّل كتافك وسيبها.' },
  { n: 'نفس + صوت', s: 25, h: 'خد نفس، وطلّع «آآآه» بصوت هادي طويل من غير دفع.' }
];
const LINK_PHRASES = [
  'أنا هبدأ بالكلمة الأولى بهدوء وبعدين أكمل',
  'الكلام بيروح مع النفس مش ضده',
  'كل جملة ليها وقتها ومش لازم أستعجل'
];
function runStretch(stage) {
  let i = 0, t = 0, timer = null, secs = 0;
  function render() {
    if (i >= STRETCH.length) return linking();
    const st = STRETCH[i];
    stage.innerHTML = `
      <div class="stepper">${STRETCH.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="orb" id="sorb" style="width:150px;height:150px"><span class="count mono" id="scnt">${st.s - t}</span></div>
      <div style="font-size:18px;font-weight:600">${st.n}</div>
      <div class="hint">${st.h}</div>
      <div class="row"><button class="btn btn-gold btn-sm" id="snext">التالي</button></div>`;
    $('#snext').addEventListener('click', () => { i++; t = 0; clearInterval(timer); render(); });
    clearInterval(timer);
    timer = setInterval(() => {
      t++; secs++;
      const el = $('#scnt'); if (el) el.textContent = Math.max(st.s - t, 0);
      if (t >= st.s) { clearInterval(timer); vibrate(30); i++; t = 0; render(); }
    }, 1000);
    runTimers.push(timer);
  }
  function linking() {
    const p = LINK_PHRASES[Math.floor(Math.random() * LINK_PHRASES.length)];
    stage.innerHTML = `
      <div style="font-size:16px;color:var(--gold2)">توصيل الكلمات</div>
      <div class="passage" style="font-size:22px">${p.split(' ').join(' ــ ')}</div>
      <div class="hint">قول الجملة كأنها كلمة واحدة طويلة: من غير وقفات جواها. خد نفس قبلها، وابدأ خفيف.</div>
      <div class="row"><button class="btn btn-gold" id="sdone">خلصت</button><button class="btn btn-ghost btn-sm" id="sagain">جملة تانية</button></div>`;
    $('#sagain').addEventListener('click', linking);
    $('#sdone').addEventListener('click', () => {
      recordSession('stretch', Math.max(secs, 30));
      stage.innerHTML = `<div style="font-size:40px">✓</div><div style="font-size:17px">تمام</div>
        <div class="hint">عضلاتك بقت أرخى. جرّب تقرا فقرة بصوت عالي دلوقتي، هتلاقي الفرق.</div>
        <button class="btn btn-gold" id="srestart">من الأول</button>`;
      $('#srestart').addEventListener('click', () => { i = 0; t = 0; secs = 0; render(); });
    });
  }
  render();
}

/* ---------- التقدّم ---------- */
function renderProgress() {
  const s = getStats();
  $('#stStreak').textContent = streakDays();
  $('#stSessions').textContent = s.sessions || 0;
  $('#stMinutes').textContent = Math.round(s.minutes || 0);
  const days = [];
  for (let k = 6; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); days.push({ k: dkey(d), d }); }
  const max = Math.max(1, ...days.map(x => (s.days[x.k] ? s.days[x.k].sec : 0)));
  const names = ['أحد', 'اثنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'];
  $('#stBars').innerHTML = days.map(x => {
    const sec = s.days[x.k] ? s.days[x.k].sec : 0;
    const h = Math.max(4, Math.round((sec / max) * 96));
    return `<div class="b"><i style="height:${h}px"></i><small>${names[x.d.getDay()]}</small></div>`;
  }).join('');
  const totalSec = days.reduce((a, x) => a + (s.days[x.k] ? s.days[x.k].sec : 0), 0);
  $('#stWeekTotal').textContent = Math.round(totalSec / 60) + ' دقيقة';
  const per = Object.keys(s.perEx || {});
  $('#stPerEx').innerHTML = per.length
    ? per.sort((a, b) => s.perEx[b] - s.perEx[a]).map(id => {
        const ex = EX.find(e => e.id === id);
        return `<div class="list-row"><span>${ex ? ex.title : id}</span><span>${s.perEx[id]}</span></div>`;
      }).join('')
    : '<div style="color:var(--muted);font-size:13px">لسه ما عملتش تمرين. ابدأ بواحد صغير.</div>';
}
$('#stReset').addEventListener('click', () => {
  if (confirm('هتمسح كل الإحصائيات المحلية. متأكد؟')) { localStorage.removeItem(STAT_KEY); renderProgress(); toast('اتصفّرت'); }
});

/* ---------- القصص ---------- */
const ST_KEY = 'kc_stories_v1';
function getStories() {
  let s = store.get(ST_KEY, null);
  if (!s || !Array.isArray(s) || !s.length) { s = JSON.parse(JSON.stringify(BASE_STORIES)); store.set(ST_KEY, s); }
  return s;
}
function saveStories(list) { store.set(ST_KEY, list); }
function renderStories() {
  const list = getStories();
  $('#storyList').innerHTML = list.map(s => `
    <div class="card story-item" data-story="${s.id}">
      <div class="av">${(s.name || '؟').trim().charAt(0)}</div>
      <div><h4>${s.name}</h4><small>${s.field || ''}</small></div>
      <div class="arrow">‹</div>
    </div>`).join('') || '<div class="card">مفيش قصص.</div>';
  $$('#storyList [data-story]').forEach(el => makeBtn(el, () => openStory(el.dataset.story)));
}
function openStory(id) {
  const s = getStories().find(x => x.id === id); if (!s) return;
  $('#storyDetail').innerHTML = `
    <div class="badge">${s.field || ''}</div>
    <h2 style="margin:0 0 12px;font-size:22px">${s.name}</h2>
    <div class="story-body">${(s.story || '').replace(/\n/g, '<br>')}</div>
    <div class="helped"><b>إيه اللي ساعده فعلاً</b>${(s.helped || '').replace(/\n/g, '<br>')}</div>
    ${s.source ? `<a class="src" href="${s.source}" target="_blank" rel="noopener">المصدر: ${s.sourceName || s.source} ↗</a>` : ''}
    <div class="row" style="margin-top:20px">
      <button class="btn btn-gold btn-sm" id="storyTrain">جرّب تمرين بداية ناعمة</button>
    </div>`;
  $('#storyTrain').addEventListener('click', () => openEx('onset'));
  show('story');
}
$('#storyBack').addEventListener('click', () => show('stories'));

/* ---------- الرئيسية ---------- */
function renderHome() {
  const h = new Date().getHours();
  const greet = h < 12 ? 'صباح الخير' : h < 18 ? 'أهلًا بيك' : 'مساء الخير';
  const st = streakDays();
  $('#homeGreet').textContent = greet;
  $('#homeLine').textContent = st > 1
    ? `ماشي ${st} يوم ورا بعض. دقيقتين النهاردة وخلاص.`
    : 'دقيقتين تمرين النهاردة أحسن من ساعة كلام في دماغك.';
  const dayIdx = Math.floor(Date.now() / 86400000);
  const ex = EX[dayIdx % EX.length];
  $('#dailyCard').innerHTML = `
    <div class="row" style="align-items:center;gap:14px;flex-wrap:nowrap">
      <div class="ring" style="width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:rgba(212,175,55,.1);border:1px solid rgba(212,175,55,.28);color:var(--gold2);font-size:20px;flex:0 0 auto">${ex.icon}</div>
      <div style="flex:1"><div style="font-size:15px;font-weight:600">${ex.title}</div>
      <div style="font-size:12.5px;color:var(--muted)">${ex.desc}</div></div>
    </div>
    <button class="btn btn-gold btn-sm" style="margin-top:12px" id="dailyGo">يلا نبدأ</button>`;
  $('#dailyGo').addEventListener('click', () => openEx(ex.id));
  const stories = getStories();
  const q = stories[dayIdx % Math.max(stories.length, 1)];
  if (q) {
    $('#homeQuote').innerHTML = `<div style="font-size:13px;color:var(--gold2);margin-bottom:6px">${q.name}</div>
      <div style="font-size:14px;color:#e6e0d2;line-height:1.9">${(q.helped || '').slice(0, 150)}${(q.helped || '').length > 150 ? '…' : ''}</div>
      <div style="font-size:12px;color:var(--muted);margin-top:8px">اقرا القصة كاملة ‹</div>`;
    $('#homeQuote').onclick = () => openStory(q.id);
  }
}
$('#homeStart').addEventListener('click', () => openEx('breath478'));

/* ---------- الأدمن ---------- */
const ADMIN_USER = 'hisham';
const ADMIN_PASS = 'hisham500o';
let tapCount = 0, tapTimer = null;
$('#brand').addEventListener('click', () => {
  tapCount++; clearTimeout(tapTimer);
  tapTimer = setTimeout(() => { tapCount = 0; }, 1400);
  if (tapCount >= 5) { tapCount = 0; openLogin(); }
});
function openLogin() {
  $('#lgUser').value = ''; $('#lgPass').value = ''; $('#lgErr').textContent = '';
  $('#loginModal').classList.add('open');
  setTimeout(() => $('#lgUser').focus(), 120);
}
$('#lgCancel').addEventListener('click', () => $('#loginModal').classList.remove('open'));
$('#lgGo').addEventListener('click', tryLogin);
$('#lgPass').addEventListener('keydown', e => { if (e.key === 'Enter') tryLogin(); });
function tryLogin() {
  const u = ($('#lgUser').value || '').trim().toLowerCase();
  const p = $('#lgPass').value || '';
  if (u === ADMIN_USER && p === ADMIN_PASS) {
    sessionStorage.setItem('kc_admin', '1');
    $('#loginModal').classList.remove('open');
    renderAdmin(); show('admin');
  } else {
    $('#lgErr').textContent = 'بيانات غلط.';
  }
}
$('#adminExit').addEventListener('click', () => { sessionStorage.removeItem('kc_admin'); show('home'); });

let editId = null;
function renderAdmin() {
  const s = getStats();
  const days = Object.keys(s.days || {}).sort().slice(-5).reverse();
  $('#adminStats').innerHTML = `
    <div class="list-row"><span>زيارات التطبيق</span><span>${s.visits || 0}</span></div>
    <div class="list-row"><span>عدد التمارين</span><span>${s.sessions || 0}</span></div>
    <div class="list-row"><span>إجمالي الدقايق</span><span>${Math.round(s.minutes || 0)}</span></div>
    <div class="list-row"><span>أيام متتابعة</span><span>${streakDays()}</span></div>
    ${days.map(k => `<div class="list-row"><span>${k}</span><span>${s.days[k].count} تمرين · ${Math.round(s.days[k].sec / 60)} د</span></div>`).join('')}`;
  const list = getStories();
  $('#adminCount').textContent = list.length;
  $('#adminList').innerHTML = list.map(x => `
    <div class="card" style="margin-bottom:8px;padding:12px 14px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
        <div><div style="font-size:14px;font-weight:600">${x.name}</div><div style="font-size:11.5px;color:var(--muted)">${x.field || ''}</div></div>
        <div class="row" style="gap:6px;flex-wrap:nowrap">
          <button class="btn btn-ghost btn-sm" data-edit="${x.id}">تعديل</button>
          <button class="btn btn-danger btn-sm" data-delstory="${x.id}">حذف</button>
        </div>
      </div>
    </div>`).join('');
  $$('#adminList [data-edit]').forEach(b => b.addEventListener('click', () => startEdit(b.dataset.edit)));
  $$('#adminList [data-delstory]').forEach(b => b.addEventListener('click', () => {
    if (!confirm('تحذف القصة دي؟')) return;
    saveStories(getStories().filter(x => x.id !== b.dataset.delstory));
    renderAdmin(); renderStories(); toast('اتحذفت');
  }));
}
function startEdit(id) {
  const x = getStories().find(v => v.id === id); if (!x) return;
  editId = id;
  $('#formTitle').textContent = 'تعديل: ' + x.name;
  $('#fName').value = x.name || ''; $('#fField').value = x.field || '';
  $('#fStory').value = x.story || ''; $('#fHelped').value = x.helped || '';
  $('#fSource').value = x.source || ''; $('#fSourceName').value = x.sourceName || '';
  $('#fCancel').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
$('#fCancel').addEventListener('click', resetForm);
function resetForm() {
  editId = null; $('#formTitle').textContent = 'إضافة قصة';
  ['fName', 'fField', 'fStory', 'fHelped', 'fSource', 'fSourceName'].forEach(k => $('#' + k).value = '');
  $('#fCancel').hidden = true;
}
$('#fSave').addEventListener('click', () => {
  const name = $('#fName').value.trim(), story = $('#fStory').value.trim();
  if (!name || !story) { toast('الاسم والقصة مطلوبين'); return; }
  const list = getStories();
  const obj = {
    id: editId || ('c' + Date.now()),
    name, field: $('#fField').value.trim(), story,
    helped: $('#fHelped').value.trim(), source: $('#fSource').value.trim(),
    sourceName: $('#fSourceName').value.trim()
  };
  if (editId) { const i = list.findIndex(v => v.id === editId); if (i > -1) list[i] = obj; }
  else list.unshift(obj);
  saveStories(list); resetForm(); renderAdmin(); renderStories(); toast('اتحفظت');
});
$('#adminRestore').addEventListener('click', () => {
  if (!confirm('هترجع القصص الأصلية وتمسح أي تعديل؟')) return;
  saveStories(JSON.parse(JSON.stringify(BASE_STORIES)));
  renderAdmin(); renderStories(); toast('اترجعت');
});

/* ---------- التثبيت وservice worker ---------- */
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('#btnInstall').hidden = false; });
$('#btnInstall').addEventListener('click', async () => {
  if (!installEvt) { toast('افتح قائمة المتصفح واختار «إضافة إلى الشاشة الرئيسية»'); return; }
  installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {}
  installEvt = null; $('#btnInstall').hidden = true;
});
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

/* ---------- بدء ---------- */
(function init() {
  const s = getStats(); s.visits = (s.visits || 0) + 1; if (!s.first) s.first = dkey(); saveStats(s);
  getStories();
  renderExList(); renderHome();
  if (sessionStorage.getItem('kc_admin') === '1') { /* الجلسة مفتوحة */ }
  show('home');
})();
