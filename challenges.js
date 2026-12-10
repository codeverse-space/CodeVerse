/* CodeVerse — challenges.js : واجهة تحديات الفضاء ومحرّك النقاط والحفظ.
   لا يغيّر أي ملف آخر. البيانات من challenges-data.js (المشتق من الموسوعة). */
(function () {
  'use strict';
  var C = window.CV_CHALLENGES;
  var $ = function (id) { return document.getElementById(id); };
  if (!C) { $('ch-sub').textContent = 'تعذّر تحميل بيانات الموسوعة.'; return; }
  var D = C.D, shuffle = C.util.shuffle;

  /* ---------- اللغة والنصوص ---------- */
  var LANGKEY = 'cv-enc-lang';
  var lang = 'ar';
  try { var sl = window.CV_LANG ? CV_LANG.get() : localStorage.getItem(LANGKEY); if (sl === 'en' || sl === 'ar') lang = sl; } catch (e) {}
  var S = {
    ar: { sub: 'اختبر معلوماتك عن الكواكب والأقمار والشمس والفضاء العميق والمركبات. كل الأسئلة مبنية على بيانات الموسوعة الموثّقة، ويظهر التفسير العلمي بعد كل إجابة.',
      points: 'النقاط', done: 'التحديات المكتملة', level: 'مستوى التقدّم', prog: 'التقدّم الكلي', ach: 'الإنجازات', achBtn: 'الإنجازات',
      all: 'الكل', cat: { quiz: 'اختبارات', order: 'ترتيب الكواكب', match: 'اكتشاف الأقمار', measure: 'المقاييس الفلكية', puzzle: 'تركيب الصور', explore: 'استكشاف الكواكب', mission: 'مهمات المجموعة الشمسية' },
      lvlNow: function (n) { return 'مستواك الحالي: ' + n + '. أنهِ كل تحدياته (60% فأكثر) لينتقل بك الموقع إلى المستوى التالي.'; }, lvlEnd: 'أنهيت المستويات الثلاثة. يمكنك إعادة أي تحدٍّ لتحسين نتيجتك.', count: function (n) { return n + ' تحدٍّ معروض'; },
      st: { todo: 'غير مكتمل', start: 'بدأته · غير مكتمل', done: 'مكتمل' }, pts: 'نقطة', best: 'أفضل نتيجة', start: 'ابدأ', retry: 'أعد المحاولة', locked: 'أكمل الخطوة السابقة أولاً',
      back: 'رجوع إلى التحديات', next: 'السؤال التالي', finish: 'إنهاء التحدي', check: 'تحقق من الإجابة', q: 'السؤال', of: 'من',
      ok: 'إجابة صحيحة ✓', no: 'إجابة خاطئة ✗', part: function (a, b) { return 'صحيح ' + a + ' من ' + b; }, right: 'الإجابة الصحيحة', why: 'التفسير العلمي', learn: 'ما تتعلمه', src: 'افتح مدخل الموسوعة', src3d: 'ادخل تجربة المجموعة الشمسية',
      dragHint: 'أمسك أي كوكب بالفأرة (أو بإصبعك) واسحبه إلى مكانه في السطر. بالكيبورد: ركّز عليه ثم استخدم السهمين ← →.', pick: 'اختر…', up: 'أعلى', down: 'أسفل', yourOrder: 'ترتيبك', correctOrder: 'الترتيب الصحيح',
      res: 'نتيجة التحدي', score: 'النتيجة', correctN: 'إجابات صحيحة', wrongN: 'إجابات خاطئة', earned: 'نقاط هذه المحاولة', added: 'أُضيف إلى مجموعك', total: 'مجموع نقاطك',
      passed: 'اكتمل التحدي (60% فأكثر).', failed: 'لم يكتمل بعد: تحتاج 60% على الأقل. حاول مرة أخرى.', rule: 'تُحتسب أفضل نتيجة لكل تحدٍّ مرة واحدة فقط؛ إعادة المحاولة لا تضاعف النقاط.',
      review: 'مراجعة سريعة', summary: 'ملخص ما تعلّمته', mistakes: 'للمراجعة', nextStep: 'الخطوة التالية', mission: 'المهمة', step: 'الخطوة', goal: 'الهدف', stepsDone: function (a, b) { return 'أنجزت ' + a + ' من ' + b + ' خطوات'; },
      newAch: 'إنجاز جديد: ', imported: 'حُفظ تقدمك القديم في حسابك كتقدم غير موثّق (بلا نقاط) ✓', exit: 'خروج', foot: 'مصدر المعرفة: بيانات الموسوعة نفسها (جدول NASA لحقائق الكواكب، جداول JPL للأقمار، صفحات NASA/ESA/JPL). يُحفظ تقدمك في هذا المتصفح فقط. 1 وحدة فلكية = متوسط بعد الأرض عن الشمس في جدول NASA.',
      lv: ['مستكشف مبتدئ', 'ملاح', 'قائد مهمة', 'أسطورة الفضاء'], unans: 'اختر إجابة لكل بند', streak: 'سلسلة صحيحة', cheer: function (p) { return p >= 90 ? 'ممتاز! أداء أسطوري 🚀' : p >= 75 ? 'رائع! أنت تتقدّم بسرعة ✨' : p >= 60 ? 'أحسنت! أكملت التحدي 👏' : 'لا بأس، المحاولة التالية ستكون أفضل 💪'; }, nextCh: 'التحدي التالي', backMain: 'الرجوع إلى التحديات', lvUp: function (n) { return 'أحسنت! انتقلت إلى مستوى جديد: ' + n; }, pzPrep: 'جارٍ تجهيز الصورة…', pzHint: 'إظهار/إخفاء الصورة الأصلية', pzGive: 'إنهاء المحاولة', pzPlaced: function (a, b) { return 'القطع الصحيحة: ' + a + ' / ' + b; }, pzMoves: 'الحركات', pzSolved: 'أحسنت! أعدت تركيب الصورة كاملة.', pzStopped: 'أنهيت المحاولة قبل اكتمال الصورة.', none: 'لا تحديات في هذا التصنيف.' },
    en: { sub: 'Test your knowledge of planets, moons, the Sun, deep space and spacecraft. Every question is built from the verified Encyclopedia data, with a scientific explanation after each answer.',
      points: 'Points', done: 'Completed', level: 'Progress level', prog: 'Overall progress', ach: 'Achievements', achBtn: 'Achievements',
      all: 'All', cat: { quiz: 'Quizzes', order: 'Planet order', match: 'Moon discovery', measure: 'Cosmic measurements', puzzle: 'Picture puzzles', explore: 'Planet exploration', mission: 'Solar System missions' },
      lvlNow: function (n) { return 'Your current level: ' + n + '. Finish all its challenges (60%+) and the site moves you to the next level.'; }, lvlEnd: 'You finished all three levels. Retry any challenge to improve your score.', count: function (n) { return n + ' challenges shown'; },
      st: { todo: 'Not completed', start: 'Started · not completed', done: 'Completed' }, pts: 'pts', best: 'Best', start: 'Start', retry: 'Try again', locked: 'Finish the previous step first',
      back: 'Back to challenges', next: 'Next question', finish: 'Finish challenge', check: 'Check answer', q: 'Question', of: 'of',
      ok: 'Correct ✓', no: 'Wrong ✗', part: function (a, b) { return a + ' of ' + b + ' correct'; }, right: 'Correct answer', why: 'Scientific explanation', learn: 'What to learn', src: 'Open Encyclopedia entry', src3d: 'Enter the Solar System experience',
      dragHint: 'Grab any planet with the mouse (or your finger) and drag it to its place in the line. Keyboard: focus it, then use the ← → arrows.', pick: 'Choose…', up: 'Up', down: 'Down', yourOrder: 'Your order', correctOrder: 'Correct order',
      res: 'Challenge result', score: 'Score', correctN: 'Correct', wrongN: 'Wrong', earned: 'Points this attempt', added: 'Added to your total', total: 'Your total points',
      passed: 'Challenge completed (60% or more).', failed: 'Not completed yet: you need at least 60%. Try again.', rule: 'Only your best result per challenge counts, once; retrying never doubles points.',
      review: 'Quick review', summary: 'What you learned', mistakes: 'To review', nextStep: 'Next step', mission: 'Mission', step: 'Step', goal: 'Goal', stepsDone: function (a, b) { return a + ' of ' + b + ' steps done'; },
      newAch: 'New achievement: ', imported: 'Your old progress was saved to your account as unverified (no points) ✓', exit: 'Exit', foot: 'Knowledge source: the Encyclopedia data itself (NASA planetary fact sheet, JPL moon tables, NASA/ESA/JPL pages). Progress is saved in this browser only. 1 AU = Earth\'s mean distance from the Sun in the NASA table.',
      lv: ['Junior explorer', 'Navigator', 'Mission commander', 'Space legend'], unans: 'Pick an answer for every item', streak: 'Correct streak', cheer: function (p) { return p >= 90 ? 'Outstanding! Legendary run 🚀' : p >= 75 ? 'Great! You are moving fast ✨' : p >= 60 ? 'Well done! Challenge complete 👏' : 'No worries, the next try will be better 💪'; }, nextCh: 'Next challenge', backMain: 'Back to challenges', lvUp: function (n) { return 'Well done! You moved up to: ' + n; }, pzPrep: 'Preparing the picture…', pzHint: 'Show/hide the original picture', pzGive: 'End attempt', pzPlaced: function (a, b) { return 'Correct pieces: ' + a + ' / ' + b; }, pzMoves: 'Moves', pzSolved: 'Great! You rebuilt the whole picture.', pzStopped: 'You ended the attempt before the picture was complete.', none: 'No challenges in this category.' }
  };
  var SX = {
    ar: { guestNote: 'وضع الضيف: نتائجك هنا غير موثّقة ولا تدخل لوحة المتصدرين. سجّل الدخول لتُحتسب نقاطك وإنجازاتك على الخادم.', loadingSrv: 'جارٍ تحميل تقدمك الموثّق من الخادم…', srvFail: 'تعذّر تحميل تقدمك الموثّق الآن، ولا تُعرض نقاط حتى يؤكدها الخادم.', retryLoad: 'أعد التحميل',
      verifiedNote: 'حسابك مفعّل: النقاط والإنجازات تُحتسب على الخادم فقط بعد التحقق من إجاباتك.', legacyNote: 'لديك تقدم قديم (غير موثّق) محفوظ في حسابك: يفتح لك المستويات لكنه لا يمنح نقاطاً ولا إنجازات ولا يدخل لوحة المتصدرين.',
      legacyTag: 'تقدم قديم · غير موثّق', unv: 'غير موثّق', verified: 'موثّق من الخادم ✓', guestRes: 'نتيجة غير موثّقة: لا تدخل لوحة المتصدرين، وتُحفظ على هذا الجهاز فقط.', practiceRes: 'وضع تدريب: لم تُسجَّل نقاط ولا تقدم.',
      practice: 'وضع تدريب — لا تُسجَّل نقاط', practiceBtn: 'تدريب بلا نقاط', verifying: 'جارٍ التحقق من إجابتك على الخادم… لا تُحتسب نقاط قبل تأكيده.', verifyingRes: 'جارٍ التحقق من نتيجتك على الخادم… لا تُعرض نقاط قبل تأكيده.',
      resend: 'أعد الإرسال', signin: 'تسجيل الدخول', restart: 'محاولة جديدة', resumed: 'استأنفنا محاولتك من حيث توقفت.', prevAns: 'سؤال أُجيب عنه قبل الانقطاع', notCounted: 'هذه النتيجة سبق احتسابها؛ لم تُضف نقاط جديدة.',
      eNet: 'تعذّر الاتصال بالخادم. إجابتك لم تُسجَّل بعد. أعد الإرسال، وإن أغلقت الصفحة تُستأنف المحاولة من حيث توقفت.', eAuth: 'انتهت جلستك. سجّل الدخول مجدداً لمتابعة المحاولة الموثّقة.',
      eExp: 'انتهت صلاحية هذه المحاولة أو أُغلقت. ابدأ محاولة جديدة.', eRate: 'محاولات كثيرة في وقت قصير. انتظر قليلاً ثم أعد المحاولة.', eFast: 'وصلت الإجابة أسرع من المعتاد. انتظر لحظات ثم أعد الإرسال.', eGen: 'رفض الخادم هذه العملية. ابدأ محاولة جديدة.', startFail: 'تعذّر بدء محاولة موثّقة.' },
    en: { guestNote: 'Guest mode: your results here are unverified and do not enter the leaderboard. Sign in to have points and achievements counted on the server.', loadingSrv: 'Loading your verified progress from the server…', srvFail: 'Could not load your verified progress right now. No points are shown until the server confirms them.', retryLoad: 'Reload',
      verifiedNote: 'Signed in: points and achievements are calculated on the server only, after your answers are verified.', legacyNote: 'You have old (unverified) progress saved in your account: it unlocks levels but grants no points or achievements and is not on the leaderboard.',
      legacyTag: 'Old progress · unverified', unv: 'unverified', verified: 'Verified by the server ✓', guestRes: 'Unverified result: not on the leaderboard, stored on this device only.', practiceRes: 'Practice mode: no points or progress were recorded.',
      practice: 'Practice mode — no points recorded', practiceBtn: 'Practice without points', verifying: 'Verifying your answer on the server… no points are counted before it confirms.', verifyingRes: 'Verifying your result on the server… no points are shown before it confirms.',
      resend: 'Resend', signin: 'Sign in', restart: 'New attempt', resumed: 'We resumed your attempt where you left off.', prevAns: 'Question answered before the interruption', notCounted: 'This result was already counted; no new points were added.',
      eNet: 'Could not reach the server. Your answer was not recorded yet. Resend it; if you close the page the attempt resumes where you left off.', eAuth: 'Your session expired. Sign in again to continue the verified attempt.',
      eExp: 'This attempt expired or was closed. Start a new attempt.', eRate: 'Too many attempts in a short time. Wait a moment and try again.', eFast: 'The answer arrived faster than usual. Wait a few seconds and resend.', eGen: 'The server rejected this action. Start a new attempt.', startFail: 'Could not start a verified attempt.' }
  };
  function tv(k) { return SX[lang][k]; }
  function t(k) { return S[lang][k]; }
  function L(x) { return x == null ? '' : (typeof x === 'string' ? x : (x[lang] || x.ar || '')); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function norm(o) { return typeof o === 'string' ? { ar: o, en: o } : o; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }

  /* ---------- التخزين (محوّل قابل للاستبدال بنظام الحسابات لاحقاً) ---------- */
  var KEY = 'cv-challenges-v1', mem = null;
  function acct() { var a = window.CV_ACCOUNT; return a && a.enabled ? a : null; }
  function loggedIn() { var a = acct(); return !!(a && a.uid()); }
  function blank() { return { v: 1, ch: {}, ach: {}, log: [] }; }
  /* التخزين المحلي للضيف فقط (نتائج غير موثّقة). نتائج الحساب لا تُحفظ محلياً أبداً: مصدرها الوحيد لقطة الخادم. */
  var Store = {
    load: function () {
      if (loggedIn()) return blank();
      try { var r = localStorage.getItem(KEY); if (r) { var d = JSON.parse(r); if (d && d.v === 1 && d.ch) { d.ach = d.ach || {}; d.log = d.log || []; return d; } } } catch (e) {}
      return mem || blank();
    },
    save: function (d) { if (loggedIn()) return; mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  };
  /* srv: حالة الاتصال بالخادم لهذا المستخدم. legacy = تقدم قديم غير موثّق (يفتح المستويات فقط، بلا نقاط ولا إنجازات) */
  var srv = { state: loggedIn() ? 'loading' : 'guest', legacy: {}, comp: 0, err: null };
  var data = Store.load();
  function rec(id) { return data.ch[id] || (data.ch[id] = { best: 0, bestPct: 0, attempts: 0, started: 0, completed: false, lastPct: 0, lastAt: 0 }); }
  function catOf(c) { return c.topic === 'mission' ? 'mission' : c.topic === 'measure' ? 'measure' : c.type === 'quiz' ? 'quiz' : c.type === 'order' ? 'order' : c.type === 'match' ? 'match' : c.type === 'puzzle' ? 'puzzle' : 'explore'; }
  function stats() {
    var S0 = { points: 0, done: 0, perfect: 0, levelAll: { b: true, i: true, a: true }, typeAll: { order: true, match: true, puzzle: true }, mission: {} };
    C.MISSIONS.forEach(function (m) { S0.mission[m.id] = true; });
    C.CHALLENGES.forEach(function (c) {
      var r = data.ch[c.id] || {}, cat = catOf(c), ok = !!r.completed;
      S0.points += r.best || 0; if (ok) S0.done++; if (r.bestPct === 100) S0.perfect++;
      if (!ok) { S0.levelAll[c.level] = false; if (cat === 'order') S0.typeAll.order = false; if (cat === 'match') S0.typeAll.match = false; if (cat === 'puzzle') S0.typeAll.puzzle = false; if (c.mission) S0.mission[c.mission] = false; }
    });
    return S0;
  }
  function checkAch() {
    if (loggedIn()) return [];                         // إنجازات الحساب يمنحها الخادم وحده
    var s = stats(), fresh = [];
    C.ACH.forEach(function (a) { if (!data.ach[a.id] && a.test(s)) { data.ach[a.id] = Date.now(); fresh.push(a); } });
    return fresh;
  }
  function legacyDone(id) { var l = srv.legacy[id]; return !!(l && l.bestPct >= 60); }
  function isDone(id) { return !!(data.ch[id] || {}).completed || legacyDone(id); }   // التقدم القديم يفتح المستويات فقط
  function stateOf(c) { var r = data.ch[c.id]; return isDone(c.id) ? 'done' : (r && (r.started || r.attempts)) || srv.legacy[c.id] ? 'start' : 'todo'; }


  /* ---------- حيوية: عدّ تصاعدي، قصاصات احتفال، نجوم ---------- */
  var REDUCED = false; try { REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  function countUp(node, to, suffix, ms) {
    suffix = suffix || ''; if (REDUCED || !window.requestAnimationFrame) { node.textContent = to + suffix; return; }
    var t0 = 0; node.textContent = '0' + suffix;
    (function step(ts) { if (!node.isConnected) return; if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / (ms || 700)); node.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suffix; if (k < 1) requestAnimationFrame(step); })(performance.now());
  }
  var confettiOn = false;
  function confetti(n) {
    if (REDUCED || confettiOn || !window.requestAnimationFrame) return; confettiOn = true;
    var cv = document.createElement('canvas'); cv.className = 'ch-confetti'; cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
    var cx = cv.getContext('2d'), cols = ['#ffb21e', '#34d3ff', '#3df0a0', '#ff6b6b', '#ffffff', '#c792ff'], ps = [];
    for (var i = 0; i < (n || 120); i++) ps.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 3, r: 3 + Math.random() * 5, c: cols[i % cols.length], a: Math.random() * 6, va: (Math.random() - .5) * .4 });
    var t0 = performance.now();
    (function step(ts) {
      var el0 = ts - t0; cx.clearRect(0, 0, cv.width, cv.height);
      ps.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.a += p.va; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.globalAlpha = Math.max(0, 1 - el0 / 2600); cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.restore(); });
      if (el0 < 2600) requestAnimationFrame(step); else { cv.remove(); confettiOn = false; }
    })(t0);
  }
  var TYPE_ICON = { quiz: ['planet', 'jupiter'], order: ['planet', 'saturn'], match: ['planet', 'moon'], explore: ['planet', 'earth'], measure: ['emoji', '📐'], puzzle: ['emoji', '🧩'], mission: ['emoji', '🚀'] };
  function typeIcon(c) {
    var k = catOf(c), d = TYPE_ICON[k] || ['emoji', '⭐'], w = el('span', 'ch-ic');
    if (d[0] === 'planet') w.appendChild(planetImg(d[1])); else w.appendChild(el('span', 'em', d[1]));
    return w;
  }

  /* ---------- القائمة ---------- */
  var ui = { cat: 'all', ach: false };
  function levelDone(l) { return C.CHALLENGES.filter(function (c) { return c.level === l; }).every(function (c) { return isDone(c.id); }); }
  function curLevel() { for (var i = 0; i < C.LEVELS.length; i++) if (!levelDone(C.LEVELS[i])) return C.LEVELS[i]; return 'all'; }   // 'all' = أنهى كل المستويات
  var CATS = ['quiz', 'order', 'match', 'measure', 'explore', 'puzzle', 'mission'];
  var toastT = 0;
  function toast(msg) { var n = $('ch-toast'); n.textContent = msg; n.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { n.hidden = true; }, 3500); }
  function applyLang() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('nav-enc').textContent = lang === 'ar' ? 'الموسوعة' : 'Encyclopedia';
    $('nav-home').textContent = lang === 'ar' ? 'الرئيسية' : 'Home';
    if ($('nav-lb')) $('nav-lb').textContent = lang === 'ar' ? 'الترتيب' : 'Leaderboard';
    document.title = lang === 'ar' ? 'SPACE CHALLENGES — تحديات الفضاء' : 'SPACE CHALLENGES';
  }

  /* ---------- كرات عالية الجودة: إسقاط كروي حقيقي بـ WebGL (بدون Three.js) ----------
     تُرسم كل كرة مرة واحدة بإضاءة الشمس وحافة جوّية، وتُخزَّن صورةً (دقة أعلى بمرتين ثم تصغير) لتُستعمل في البطاقات والتصنيفات.
     كوكب الأرض في المشهد الافتتاحي يدور مباشرة بسحبه. إن لم يتوفر WebGL أو منع المتصفح قراءة الخامة (file://) نعود للعرض السابق. */
  var GLSRC = {
    vs: 'attribute vec2 p; varying vec2 v; void main(){ v=p; gl_Position=vec4(p,0.0,1.0); }',
    fs: 'precision highp float; varying vec2 v; uniform sampler2D uT; uniform sampler2D uC; uniform float uHasT, uHasC, uRot, uCRot, uEmis, uAmb; uniform vec3 uL, uBase, uAtm;' +
      'void main(){ vec2 q=v/0.86; float r2=dot(q,q); float d=sqrt(r2);' +
      ' if(r2>1.0){ float h=smoothstep(1.16,1.0,d); h=h*h*0.55; vec3 c=uAtm*h; gl_FragColor=vec4(c,h); return; }' +
      ' float z=sqrt(1.0-r2); vec3 n=vec3(q.x,q.y,z);' +
      ' float lon=atan(n.x,n.z)+uRot; float lat=asin(clamp(n.y,-1.0,1.0));' +
      ' vec2 uv=vec2(fract(lon/6.2831853+0.5),0.5+lat/3.14159265);' +
      ' vec3 c=uHasT>0.5?texture2D(uT,uv).rgb:uBase;' +
      ' float dl=dot(n,normalize(uL));' +
      ' if(uHasC>0.5){ float cl=texture2D(uC,vec2(fract(lon/6.2831853+0.5+uCRot),uv.y)).r; c=mix(c,vec3(1.0),cl*0.82); }' +
      ' float dif=smoothstep(-0.12,0.55,dl);' +
      ' float lit=uEmis>0.5?(0.82+0.18*z):(uAmb+(1.08-uAmb)*dif);' +
      ' c*=lit; if(uEmis>0.5){ c*=vec3(1.25,1.08,0.85); }' +
      ' float rim=pow(clamp(1.0-z,0.0,1.0),2.4); c+=uAtm*rim*(0.25+0.9*max(dl,0.0))*(uEmis>0.5?0.5:1.0);' +
      ' c*=mix(0.62,1.0,pow(clamp(z,0.0,1.0),0.35));' +
      ' float a=smoothstep(1.0,0.985,d); gl_FragColor=vec4(c*a,a); }'
  };
  function makeGL(canvas, keep) {
    var gl; try { gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!keep }) || canvas.getContext('experimental-webgl'); } catch (e) { gl = null; }
    if (!gl) return null;
    function sh(t, src) { var s0 = gl.createShader(t); gl.shaderSource(s0, src); gl.compileShader(s0); return gl.getShaderParameter(s0, gl.COMPILE_STATUS) ? s0 : null; }
    var vs = sh(gl.VERTEX_SHADER, GLSRC.vs), fs = sh(gl.FRAGMENT_SHADER, GLSRC.fs); if (!vs || !fs) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); var q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uT', 'uC', 'uHasT', 'uHasC', 'uRot', 'uCRot', 'uEmis', 'uAmb', 'uL', 'uBase', 'uAtm'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return {
      gl: gl, maxTex: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      tex: function (img) {
        var t0 = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } catch (e) { return null; }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t0;
      },
      del: function (t0) { if (t0) gl.deleteTexture(t0); },
      draw: function (o) {
        gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.t || null); gl.uniform1i(U.uT, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.c || null); gl.uniform1i(U.uC, 1);
        gl.uniform1f(U.uHasT, o.t ? 1 : 0); gl.uniform1f(U.uHasC, o.c ? 1 : 0); gl.uniform1f(U.uRot, o.rot || 0); gl.uniform1f(U.uCRot, o.crot || 0);
        gl.uniform1f(U.uEmis, o.emis ? 1 : 0); gl.uniform1f(U.uAmb, o.amb == null ? 0.07 : o.amb);
        var L0 = o.light || [-0.55, 0.45, 0.7]; gl.uniform3f(U.uL, L0[0], L0[1], L0[2]);
        var B = o.base || [.5, .5, .55]; gl.uniform3f(U.uBase, B[0], B[1], B[2]); var A = o.atm || [.35, .6, 1]; gl.uniform3f(U.uAtm, A[0], A[1], A[2]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
  }
  var BAKE = { earth: { rot: 0.55, atm: [.35, .62, 1] }, mars: { rot: 1.2, atm: [1, .55, .35] }, jupiter: { rot: 0, atm: [.9, .75, .55] }, saturn: { rot: 0, atm: [.9, .8, .55] }, venus: { rot: 0, atm: [1, .85, .55] },
    mercury: { rot: 0.5, atm: [.5, .5, .55] }, moon: { rot: 0.2, atm: [.5, .5, .55] }, uranus: { rot: 0, atm: [.5, .9, .95] }, neptune: { rot: 0, atm: [.35, .5, 1] }, sun: { emis: true, rot: 0.4, atm: [1, .6, .2] } };
  var bakeGL = null, bakeCV = null, bakeCache = {}, bakeQ = [], bakeBusy = false, SIDE = 360;
  function bake(id, cb) {
    if (bakeCache[id] !== undefined) { cb(bakeCache[id]); return; }
    bakeQ.push([id, cb]); if (!bakeBusy) bakeNext();
  }
  function bakeNext() {
    var job = bakeQ.shift(); if (!job) { bakeBusy = false; return; } bakeBusy = true;
    var id = job[0], cb = job[1];
    if (bakeCache[id] !== undefined) { cb(bakeCache[id]); return bakeNext(); }
    function fin(u) { bakeCache[id] = u; cb(u); setTimeout(bakeNext, 0); }
    try {
      if (!bakeCV) { bakeCV = document.createElement('canvas'); bakeCV.width = bakeCV.height = SIDE * 2; bakeGL = makeGL(bakeCV, true); }
      if (!bakeGL) return fin(null);
    } catch (e) { return fin(null); }
    loadTex(id, function (im) {
      try {
        var t0 = im ? bakeGL.tex(im) : null, P = BAKE[id] || {}, e = C.util.ent(id), col = ((e && e.color) || '#889').replace('#', ''), n = parseInt(col.length === 3 ? col.replace(/./g, '$&$&') : col, 16);
        if (im && !t0) return fin(null);
        bakeGL.draw({ t: t0, rot: P.rot || 0, emis: P.emis, atm: P.atm, base: [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] });
        var out = document.createElement('canvas'); out.width = out.height = SIDE; var cx = out.getContext('2d'); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high'; cx.drawImage(bakeCV, 0, 0, SIDE, SIDE);
        var url = out.toDataURL('image/png'); bakeGL.del(t0); fin(url);
      } catch (e2) { fin(null); }
    });
  }

  /* ================= الواجهة الرئيسية (خارجية فقط) ================= */
  var HUB = {
    ar: { kicker: 'مركز المهمات الفلكية', go: 'ابدأ الاستكشاف', next: 'تابع رحلتك', catsH: 'اختر وجهتك', availH: 'تحديات متاحة الآن', doneH: 'تحديات مكتملة', pathH: 'مسار المستويات',
      cd: { all: 'كل تحديات مستواك', quiz: 'اختبر معلوماتك', order: 'رتّب الأجرام بالسحب', match: 'اربط الأقمار بكواكبها', measure: 'مسافات وأقطار وحسابات', explore: 'تعرّف على الكوكب', puzzle: 'ركّب صورة الفضاء', mission: 'رحلات من 3 خطوات' } },
    en: { kicker: 'Astronomy mission control', go: 'Start exploring', next: 'Continue your journey', catsH: 'Choose your destination', availH: 'Available now', doneH: 'Completed', pathH: 'Level path',
      cd: { all: 'All challenges at your level', quiz: 'Test your knowledge', order: 'Drag bodies into order', match: 'Match moons to planets', measure: 'Distances, sizes, maths', explore: 'Identify the planet', puzzle: 'Rebuild a space picture', mission: '3-step journeys' } }
  };
  function hh(k) { return HUB[lang][k]; }
  function sphere(id, cls) {
    var e = C.util.ent(id), s = el('span', 'hub-sph ' + (cls || '') + ' b-' + id); s.style.setProperty('--c', (e && e.color) || '#8a93a6'); s.setAttribute('aria-hidden', 'true');
    if (id === 'saturn') s.appendChild(el('i', 'hub-ringb'));
    findImage(id, function (u) {
      if (!u) return;
      bake(id, function (b) {
        if (b) { s.style.backgroundImage = 'url("' + b + '")'; s.classList.add('baked'); }
        else { s.style.backgroundImage = 'url("' + u + '")'; s.classList.add('tex'); }
      });
    });
    return s;
  }
  var ART = [['q-planets', 'jupiter'], ['q-sun', 'sun'], ['q-moons', 'moon'], ['q-deep', ['🌌']], ['q-craft', ['🛰️']], ['q-dwarf', ['❄️']], ['o-moons', 'moon'], ['o-dist', 'saturn'], ['o-diam', 'jupiter'], ['o-period', 'neptune'], ['o-density', 'earth'], ['o-escape', 'jupiter'], ['o-velocity', 'mercury'],
    ['m-', 'moon'], ['u-measure-b', 'earth'], ['u-measure-i', 'venus'], ['u-measure-a', 'neptune'], ['x-id-b', 'mars'], ['x-id-i', 'venus'], ['x-id-a', 'uranus'], ['x-cmp', 'earth'], ['p-', ['🧩']], ['ms1', 'mars'], ['ms2', 'jupiter'], ['ms3', 'moon'], ['ms4', 'sun']];
  function artOf(c) { for (var i = 0; i < ART.length; i++) if (c.id.indexOf(ART[i][0]) === 0) return ART[i][1]; return ['✦']; }
  function artNode(a) { return typeof a === 'string' ? sphere(a) : el('span', 'hub-emo', a[0]); }
  var CATART = { all: ['🌌'], quiz: 'jupiter', order: 'saturn', match: 'moon', measure: 'sun', explore: 'mars', puzzle: ['🧩'], mission: ['🚀'] };
  var swapGrid = false;

  var lastShown = { p: -1, d: -1 };
  function gauge(pct) {
    var NS = 'http://www.w3.org/2000/svg', R = 52, CIR = 2 * Math.PI * R, w = el('div', 'hub-gauge'), svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 120 120'); svg.setAttribute('aria-hidden', 'true');
    var tr = document.createElementNS(NS, 'circle'), pr = document.createElementNS(NS, 'circle');
    [tr, pr].forEach(function (c) { c.setAttribute('cx', 60); c.setAttribute('cy', 60); c.setAttribute('r', R); c.setAttribute('fill', 'none'); c.setAttribute('stroke-width', 9); });
    tr.setAttribute('stroke', '#16233f'); pr.setAttribute('stroke', 'url(#hubGrad)'); pr.setAttribute('stroke-linecap', 'round');
    pr.setAttribute('stroke-dasharray', CIR.toFixed(1)); pr.setAttribute('stroke-dashoffset', CIR.toFixed(1)); pr.setAttribute('transform', 'rotate(-90 60 60)'); pr.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1)';
    var df = document.createElementNS(NS, 'defs'), lg = document.createElementNS(NS, 'linearGradient'); lg.setAttribute('id', 'hubGrad');
    [['0', '#34d3ff'], ['1', '#ffb21e']].forEach(function (x) { var st = document.createElementNS(NS, 'stop'); st.setAttribute('offset', x[0]); st.setAttribute('stop-color', x[1]); lg.appendChild(st); });
    df.appendChild(lg); svg.appendChild(df); svg.appendChild(tr); svg.appendChild(pr); w.appendChild(svg);
    var tx = el('div', 'hub-gauge-tx'), b = el('b', null, '0%'); tx.appendChild(b); tx.appendChild(el('small', null, t('prog'))); w.appendChild(tx);
    countUp(b, pct, '%', 1000); setTimeout(function () { pr.setAttribute('stroke-dashoffset', (CIR * (1 - pct / 100)).toFixed(1)); }, 60);
    return w;
  }
  function renderStats() {
    var s = stats(), max = C.maxPoints(), pending = srv.state === 'loading' || srv.state === 'error';
    if (pending) { s.points = 0; s.done = 0; }                       // لا نقاط «معتمدة» تُعرض قبل تأكيد الخادم
    var pct = Math.round(s.points / max * 100), n = C.CHALLENGES.length;
    var lvIdx = pct < 20 ? 0 : pct < 50 ? 1 : pct < 80 ? 2 : 3, box = $('ch-stats'); clear(box);
    box.appendChild(gauge(pct));
    var g = el('div', 'hub-nums'); box.appendChild(g);   // يُضاف قبل العدّ التصاعدي: countUp يتوقف إن كان العنصر غير متصل بالصفحة
    function num(label, cls) { var d = el('div', 'hub-num ' + cls); var b = el('b'); d.appendChild(b); d.appendChild(el('span', null, label)); g.appendChild(d); return b; }
    var pb = num(t('points'), 'gold'), db = num(t('done'), 'cyan');
    if (pending) { pb.textContent = '—'; db.textContent = '—'; }
    else {
    if (lastShown.p !== s.points) countUp(pb, s.points, ' / ' + max); else pb.textContent = s.points + ' / ' + max;
    if (lastShown.d !== s.done) countUp(db, s.done, ' / ' + n); else db.textContent = s.done + ' / ' + n; }
    lastShown.p = s.points; lastShown.d = s.done;
    var lb = el('div', 'hub-num rank'); lb.appendChild(el('b', null, t('lv')[lvIdx])); lb.appendChild(el('span', null, t('level'))); g.appendChild(lb);
    var nk = srv.state === 'guest' ? 'guestNote' : srv.state === 'loading' ? 'loadingSrv' : srv.state === 'error' ? 'srvFail' : Object.keys(srv.legacy).length ? 'legacyNote' : 'verifiedNote';
    var np = el('p', 'ch-trust-note ' + (srv.state === 'ready' ? 'srv' : 'unv'), tv(nk)); np.setAttribute('role', 'status'); box.appendChild(np);
    if (srv.state === 'error') { var rb = el('button', 'ch-btn ghost', tv('retryLoad')); rb.type = 'button'; rb.onclick = function () { loadSrv(); }; box.appendChild(rb); }
  }
  function renderLevel() {
    var box = $('ch-level'); clear(box); var cl = curLevel();
    box.appendChild(el('h3', 'hub-path-h', hh('pathH')));
    var tl = el('div', 'ch-lvl-track'), BODY = { b: 'earth', i: 'jupiter', a: 'neptune' };
    C.LEVELS.forEach(function (l, k) {
      var all = C.CHALLENGES.filter(function (c) { return c.level === l; }), n = all.filter(function (c) { return isDone(c.id); }).length;
      var st = n === all.length ? 'done' : l === cl ? 'cur' : 'lock', d = el('div', 'ch-lvl hub-node ' + st);
      var sp = sphere(BODY[l], 'sm'); d.appendChild(sp);
      var tx = el('div', 'hub-node-tx'); tx.appendChild(el('b', null, (st === 'done' ? '✓ ' : st === 'lock' ? '🔒 ' : '▶ ') + L(C.LVL_NAME[l]))); tx.appendChild(el('span', null, n + ' / ' + all.length));
      var bar = el('div', 'ch-bar'), i = el('i'); i.style.width = Math.round(n / all.length * 100) + '%'; bar.appendChild(i); tx.appendChild(bar); d.appendChild(tx); tl.appendChild(d);
      if (k < C.LEVELS.length - 1) tl.appendChild(el('span', 'hub-link' + (st === 'done' ? ' on' : '')));
    });
    box.appendChild(tl);
    box.appendChild(el('p', 'hint', cl === 'all' ? t('lvlEnd') : t('lvlNow')(L(C.LVL_NAME[cl]))));
  }
  function countFor(key) { var cl = curLevel(); return C.CHALLENGES.filter(function (c) { return (cl === 'all' || c.level === cl) && (key === 'all' || catOf(c) === key); }).length; }
  function renderFilters() {
    var cats = $('ch-cats'), lv = $('ch-lvls'); clear(cats); clear(lv); $('hub-cats-h').textContent = hh('catsH');
    function tile(key, label, on, fn) {
      var b = el('button', 'hub-cat k-' + key + (on ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var w = el('span', 'hub-cat-art'); w.appendChild(artNode(CATART[key])); b.appendChild(w);
      var tx = el('span', 'hub-cat-tx'); tx.appendChild(el('b', null, label)); tx.appendChild(el('small', null, hh('cd')[key])); b.appendChild(tx);
      b.appendChild(el('span', 'hub-cat-n', String(countFor(key)))); if (on) b.appendChild(el('span', 'hub-cat-ck', '✓'));
      b.onclick = fn; cats.appendChild(b);
    }
    tile('all', t('all'), ui.cat === 'all', function () { ui.cat = 'all'; swapGrid = true; renderList(); });
    CATS.forEach(function (k) { tile(k, t('cat')[k], ui.cat === k, function () { ui.cat = k; swapGrid = true; renderList(); }); });
    var b = el('button', 'chip' + (ui.ach ? ' is-on' : ''), '🏆 ' + t('achBtn') + ' (' + Object.keys(data.ach).length + '/' + C.ACH.length + ')'); b.type = 'button'; b.setAttribute('aria-pressed', ui.ach ? 'true' : 'false');
    b.onclick = function () { ui.ach = !ui.ach; renderList(); }; lv.appendChild(b);
  }
  function renderAch() {
    var box = $('ch-ach'); box.hidden = !ui.ach; clear(box); if (!ui.ach) return;
    box.appendChild(el('h3', null, t('ach') + (srv.state === 'guest' ? ' · ' + tv('unv') : '')));
    var g = el('div', 'ch-ach-grid');
    C.ACH.forEach(function (a) {
      var on = !!data.ach[a.id], i = el('div', 'ch-ach-i' + (on ? ' on' : '')), ic = el('span', 'ic', a.icon), tx = el('div');
      tx.appendChild(el('b', null, L(a.title))); tx.appendChild(el('small', null, L(a.desc))); i.appendChild(ic); i.appendChild(tx); g.appendChild(i);
    });
    box.appendChild(g);
  }
  function card(c, locked, idx) {
    var r = data.ch[c.id] || {}, s = stateOf(c), d = el('article', 'ch-card k-' + catOf(c) + (s === 'done' ? ' done' : '') + (locked ? ' ch-lock' : '')); d.style.setProperty('--i', Math.min(idx || 0, 14));
    var art = el('div', 'hc-art'); art.appendChild(artNode(artOf(c)));
    var top = el('div', 'hc-top'); top.appendChild(el('span', 'ch-tag ' + c.level, L(C.LVL_NAME[c.level])));
    if (c.mission) top.appendChild(el('span', 'hc-step', t('step') + ' ' + c.step));
    if (s === 'done') top.appendChild(el('span', 'ch-medal', '✓')); art.appendChild(top); d.appendChild(art);
    var body = el('div', 'hc-body'); body.appendChild(el('h3', null, L(c.title))); body.appendChild(el('p', null, L(c.desc)));
    var m = el('div', 'ch-meta'); m.appendChild(el('span', 'ch-pts', '★ ' + c.points + ' ' + t('pts'))); m.appendChild(el('span', 'ch-st ' + s, t('st')[s])); body.appendChild(m);
    if (r.attempts) body.appendChild(el('div', 'hc-best', t('best') + ': ' + r.bestPct + '% · ' + r.best + '/' + c.points + (srv.state === 'guest' ? ' · ' + tv('unv') : '')));
    else if (srv.legacy[c.id]) body.appendChild(el('div', 'hc-best legacy', tv('legacyTag') + ': ' + srv.legacy[c.id].bestPct + '%'));
    d.appendChild(body);
    var b = el('button', 'ch-btn', r.attempts ? t('retry') : t('start')); b.type = 'button';
    if (locked) { b.disabled = true; b.title = t('locked'); b.textContent = '🔒 ' + t('locked'); } else b.onclick = function () { startChallenge(c); };
    d.appendChild(b); return d;
  }
  function secHead(txt, n, cls) { var h = el('h3', 'hub-sec-h ' + (cls || '')); h.appendChild(el('span', null, txt)); h.appendChild(el('em', null, String(n))); return h; }
  function renderGrid() {
    var box = $('ch-grid'); clear(box); var shown = 0;
    var cl = curLevel(), ok = function (c) { return cl === 'all' || c.level === cl; };
    if (ui.cat !== 'mission') {
      var list = C.CHALLENGES.filter(function (c) { var k = catOf(c); return k !== 'mission' && (ui.cat === 'all' || k === ui.cat) && ok(c); });
      shown += list.length;
      var av = list.filter(function (c) { return stateOf(c) !== 'done'; }), dn = list.filter(function (c) { return stateOf(c) === 'done'; });
      [[av, hh('availH'), ''], [dn, hh('doneH'), 'done']].forEach(function (grp) {
        if (!grp[0].length) return; var sec = el('section', 'hub-sec'); sec.appendChild(secHead(grp[1], grp[0].length, grp[2]));
        var g = el('div', 'ch-grid'); grp[0].forEach(function (c, i) { g.appendChild(card(c, false, i)); }); sec.appendChild(g); box.appendChild(sec);
      });
    }
    if (ui.cat === 'all' || ui.cat === 'mission') {
      C.MISSIONS.forEach(function (m) {
        var steps = C.CHALLENGES.filter(function (c) { return c.mission === m.id; }), vis = steps.filter(ok);
        if (!vis.length) return; shown += vis.length;
        var doneN = steps.filter(function (c) { return stateOf(c) === 'done'; }).length;
        var sec = el('section', 'ch-msn'), hd = el('div', 'hub-msn-hd'); hd.appendChild(artNode(artOf(steps[0])));
        var tx = el('div'); tx.appendChild(el('h2', null, L(m.title))); tx.appendChild(el('p', null, t('goal') + ': ' + L(m.goal))); hd.appendChild(tx); sec.appendChild(hd);
        var pr = el('div', 'ch-prog'); var lb = el('div', 'lbl'); lb.appendChild(el('span', null, t('stepsDone')(doneN, steps.length))); pr.appendChild(lb);
        var sd = el('div', 'ch-steps'); steps.forEach(function (c) { sd.appendChild(el('i', stateOf(c) === 'done' ? 'd' : '')); }); pr.appendChild(sd); sec.appendChild(pr);
        var g = el('div', 'ch-grid');
        vis.forEach(function (c) { var prev = steps[c.step - 2]; g.appendChild(card(c, !!prev && stateOf(prev) !== 'done', c.step)); });
        sec.appendChild(g); box.appendChild(sec);
      });
    }
    if (!shown) box.appendChild(el('p', 'empty', t('none')));
    $('ch-count').textContent = t('count')(shown);
    if (swapGrid) { box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap'); swapGrid = false; }
  }
  function renderList() {
    $('ch-sub').textContent = t('sub'); $('ch-foot').textContent = t('foot'); $('hub-kicker').textContent = hh('kicker');
    $('hub-go').textContent = hh('go') + ' ↓';
    var nx = nextChallenge({ id: '__' }), nb = $('hub-next'); nb.hidden = !nx; nb.textContent = hh('next') + ' ›'; nb.onclick = nx ? function () { startChallenge(nx); } : null;
    renderStats(); renderLevel(); renderFilters(); renderAch(); renderGrid();
  }

  /* ---------- التنقّل بين القائمة والتحدّي ---------- */
  function applySnap(s) {
    var d = blank();
    (s.progress || []).forEach(function (p) { d.ch[p.id] = { best: p.best, bestPct: p.bestPct, attempts: p.attempts, started: p.started, completed: !!p.completed, lastPct: p.lastPct, lastAt: p.lastAt }; });
    Object.keys(s.achievements || {}).forEach(function (k) { d.ach[k] = s.achievements[k]; });
    data = d; srv.state = 'ready'; srv.err = null; srv.comp = s.pointsCompetitive || 0; srv.legacy = {};
    (s.legacy || []).forEach(function (l) { srv.legacy[l.id] = l; });
  }
  function loadSrv() {
    var A = acct(); if (!A || !loggedIn()) return Promise.resolve();
    srv.state = 'loading'; if (!run) renderList();
    return A.snapshot().then(function (s) { applySnap(s); if (!run) renderList(); return s; }).catch(function (e) { srv.state = 'error'; srv.err = e; if (!run) renderList(); });
  }
  var run = null;
  function show(v) { $('view-list').hidden = v !== 'list'; $('view-run').hidden = v !== 'run'; window.scrollTo(0, 0); }
  function exitRun() { run = null; clear($('view-run')); show('list'); renderList(); }

  /* ---------- تشغيل تحدٍّ ---------- */
  function buildQuestions(c) {
    var qs = [], tries = 0;
    do {
      qs = (c.build() || []).filter(Boolean); var seen = {}, dup = false;
      qs.forEach(function (q) { var k = L(q.prompt) + (q.items ? '' : '') + '|' + (q.t === 'mc' ? '' : ''); var key = q.prompt.ar; if (seen[key]) dup = true; seen[key] = 1; });
      tries++; if (!dup) break;
    } while (tries < 8);
    return qs.map(function (q) {
      var p = { q: q, st: { picked: null, order: null, sel: {}, checked: false, n: 0, m: 0 } };
      if (q.t === 'mc' || q.t === 'tf') {
        var arr = q.options.map(function (o, i) { return { o: norm(o), ok: i === q.correct }; });
        p.opts = q.t === 'mc' ? shuffle(arr) : arr;
      }
      if (q.t === 'order') p.st.order = q.items.map(function (i) { return i.id; });
      return p;
    });
  }
  function mkServerP(pub) {
    var q = JSON.parse(JSON.stringify(pub)), p = { q: q, st: { picked: null, order: null, sel: {}, checked: false, n: 0, m: 0 } };
    if (q.t === 'mc' || q.t === 'tf') { var arr = q.options.map(function (o, i) { return { o: norm(o), ok: false, idx: i }; }); p.opts = q.t === 'mc' ? shuffle(arr) : arr; }
    if (q.t === 'order') p.st.order = q.items.map(function (i) { return i.id; });
    return p;
  }
  function stubP() { return { q: { t: 'stub', prompt: { ar: SX.ar.prevAns, en: SX.en.prevAns } }, st: { counted: true, n: 0, m: 0 } }; }
  function startChallenge(c) { if (loggedIn() && acct()) startServer(c); else startLocal(c, 'guest'); }
  function startLocal(c, mode) {
    if (mode === 'guest') { var r = rec(c.id); if (!r.started) r.started = Date.now(); Store.save(data); }   // «بدأ» فقط — بلا نقاط
    run = { c: c, mode: mode, lv: curLevel(), qs: buildQuestions(c), i: 0, units: { ok: 0, all: 0 }, done: [], result: null };
    show('run'); draw();
  }
  function startServer(c) {
    var A = acct(), my = run = { c: c, mode: 'server', lv: curLevel(), qs: [], i: 0, units: { ok: 0, all: 0 }, done: [], result: null, boot: 'loading' };
    show('run'); draw();
    A.startAttempt(c.id).then(function (r) {
      if (run !== my) return;
      my.attempt = r.attempt; my.boot = null; my.resumed = !!r.resumed;
      for (var k = 0; k < r.qcount; k++) my.qs.push(null);
      (r.answered || []).forEach(function (a) { var sp = stubP(); my.qs[a.i] = sp; my.done.push({ p: sp, n: a.n, m: a.m }); my.units.ok += a.n; my.units.all += a.m; });
      my.i = Math.min(r.next, r.qcount - 1);
      if (r.question) my.qs[r.next] = mkServerP(r.question);
      if (r.next >= r.qcount) { finish(); return; }
      draw();
    }).catch(function (e) { if (run !== my) return; my.boot = 'error'; my.err = e; draw(); });
  }
  function applyReveal(p, r) {
    var q = p.q, rv = r.reveal || {};
    if (rv.explain) q.explain = rv.explain; if (rv.learn) q.learn = rv.learn; if (rv.entry) q.entry = rv.entry; if (rv.src) q.src = rv.src;
    if (q.t === 'mc' || q.t === 'tf') p.opts.forEach(function (x) { x.ok = x.idx === rv.correct; });
    else if (q.t === 'order') { q.correct = rv.correct || []; q.items.forEach(function (it) { it.text = (rv.texts || {})[it.id] || ''; }); }
    else if (q.t === 'match') q.items.forEach(function (it) { it.answer = (rv.answers || {})[it.id]; });
  }
  /* إرسال إجابة للخادم: لا نتيجة ولا نقاط محلية قبل ردّه */
  function gradeServer(p, payload) {
    var my = run, A = acct(); p.st.pending = true; p.st.err = null; draw();
    A.answer(my.attempt, my.i, payload).then(function (r) {
      if (run !== my) return;
      p.st.pending = false; applyReveal(p, r); p.st.checked = true; p.st.n = r.n; p.st.solved = r.n === r.m; my.next = r.next || null; record(r.n, r.m); draw();
    }).catch(function (e) { if (run !== my) return; p.st.pending = false; p.st.err = e; p.st.retry = function () { gradeServer(p, payload); }; draw(); });
  }
  function errText(e) {
    var k = e && e.kind, c = e && e.code;
    if (k === 'network') return tv('eNet'); if (k === 'auth') return tv('eAuth');
    if (c === 'rate_limited') return tv('eRate'); if (c === 'too_fast') return tv('eFast');
    if (c === 'attempt_expired' || c === 'attempt_closed' || c === 'bad_attempt' || c === 'out_of_order') return tv('eExp');
    return tv('eGen');
  }
  function errBox(e, retry, allowPractice) {
    var f = el('div', 'ch-fb no'), k = e && e.kind, c = e && e.code; f.setAttribute('role', 'alert'); f.appendChild(el('div', 'v', errText(e)));
    var act = el('div', 'ch-act');
    function b(txt, fn, cls) { var x = el('button', 'ch-btn' + (cls ? ' ' + cls : ''), txt); x.type = 'button'; x.onclick = fn; act.appendChild(x); }
    var restartable = c === 'attempt_expired' || c === 'attempt_closed' || c === 'bad_attempt' || c === 'out_of_order' || c === 'bad_answer' || c === 'no_questions' || c === 'unknown_challenge';
    if (k === 'auth') b(tv('signin'), function () { var A = acct(); if (A && A.open) A.open('in'); });
    if (restartable) b(tv('restart'), function () { startChallenge(run.c); });
    else if (retry) b(tv('resend'), retry, k === 'auth' ? 'ghost' : '');
    if (allowPractice) b(tv('practiceBtn'), function () { startLocal(run.c, 'practice'); }, 'ghost');
    f.appendChild(act); return f;
  }
  function serverStatus(box, p) {
    if (run.mode !== 'server') return;
    if (p.st.pending) { var m = el('p', 'ch-pend', '⏳ ' + tv('verifying')); m.setAttribute('role', 'status'); box.appendChild(m); }
    else if (p.st.err) box.appendChild(errBox(p.st.err, p.st.retry, false));
  }
  function drawBoot(v) {
    var c = run.c, h = el('div', 'ch-run-head'); h.appendChild(el('h2', null, L(c.title)));
    var ex = el('button', 'ch-btn ghost', t('back')); ex.type = 'button'; ex.onclick = exitRun; h.appendChild(ex); v.appendChild(h);
    var box = el('div', 'ch-q'); v.appendChild(box);
    if (run.boot === 'loading') { var m = el('p', 'ch-pend', '⏳ ' + (lang === 'ar' ? 'جارٍ بدء محاولة موثّقة على الخادم…' : 'Starting a verified attempt on the server…')); m.setAttribute('role', 'status'); box.appendChild(m); return; }
    box.appendChild(el('p', null, tv('startFail')));
    box.appendChild(errBox(run.err, function () { startServer(c); }, true));
  }
  function drawFinishing(v) {
    var box = el('div', 'ch-q'); v.appendChild(box);
    if (run.ferr) { box.appendChild(errBox(run.ferr, function () { finish(); }, false)); return; }
    var m = el('p', 'ch-pend', '⏳ ' + tv('verifyingRes')); m.setAttribute('role', 'status'); box.appendChild(m);
  }
  function draw() {
    if (!run) return; var v = $('view-run'); clear(v);
    if (run.boot) return drawBoot(v);
    head(v); if (run.result) drawResult(v); else if (run.finishing) drawFinishing(v); else drawQ(v);
  }
  function head(v) {
    var c = run.c, h = el('div', 'ch-run-head'); h.appendChild(el('h2', null, L(c.title)));
    var ex = el('button', 'ch-btn ghost', t('back')); ex.type = 'button'; ex.onclick = exitRun; h.appendChild(ex); v.appendChild(h);
    var meta = el('div', 'ch-meta'); if ((run.streak || 0) >= 2 && !run.result) meta.appendChild(el('span', 'ch-streak', '🔥 ' + t('streak') + ': ' + run.streak)); meta.appendChild(el('span', 'ch-tag ' + c.level, L(C.LVL_NAME[c.level]))); meta.appendChild(el('span', 'ch-pts', c.points + ' ' + t('pts')));
    meta.appendChild(el('span', 'ch-trust-tag ' + (run.mode === 'server' ? 'srv' : 'unv'), run.mode === 'server' ? tv('verified').replace(/ ✓$/, '') : run.mode === 'practice' ? tv('practice') : tv('unv')));
    v.appendChild(meta);
    if (run.resumed && !run.result && run.i >= 0) { var rs = el('p', 'hint', tv('resumed')); v.appendChild(rs); }
    if (c.mission) {
      var m = C.MISSIONS.filter(function (x) { return x.id === c.mission; })[0], steps = C.CHALLENGES.filter(function (x) { return x.mission === c.mission; });
      var pr = el('div', 'ch-prog'), lb = el('div', 'lbl'); lb.appendChild(el('span', null, t('mission') + ': ' + L(m.title))); lb.appendChild(el('span', null, t('step') + ' ' + c.step + ' / ' + steps.length)); pr.appendChild(lb);
      var sd = el('div', 'ch-steps'); steps.forEach(function (x) { sd.appendChild(el('i', stateOf(x) === 'done' ? 'd' : x.id === c.id ? 'c' : '')); }); pr.appendChild(sd); v.appendChild(pr);
    }
    if (!run.result) {
      var p = el('div', 'ch-prog'), l2 = el('div', 'lbl'); l2.appendChild(el('span', null, t('q') + ' ' + (Math.min(run.i, run.qs.length - 1) + 1) + ' ' + t('of') + ' ' + run.qs.length));
      var bar = el('div', 'ch-bar'), i = el('i'); i.style.width = Math.round(run.i / run.qs.length * 100) + '%'; bar.appendChild(i); p.appendChild(l2); p.appendChild(bar); v.appendChild(p);
    }
  }
  function entryLink(q) {
    if (!q.entry) return null;
    var a = el('a', null, t('src') + ' ↗'); a.href = 'encyclopedia.html#/entry/' + q.entry; a.target = '_blank'; a.rel = 'noopener'; return a;
  }
  function feedback(q, ok, verdict, rightTxt) {
    var f = el('div', 'ch-fb ' + (ok ? 'ok' : 'no')); f.appendChild(el('div', 'v', verdict));
    if (rightTxt) { var p0 = el('p'); p0.appendChild(el('span', 'k', t('right') + ': ')); p0.appendChild(document.createTextNode(rightTxt)); f.appendChild(p0); }
    if (q.explain) { var p1 = el('p'); p1.appendChild(el('span', 'k', t('why') + ': ')); p1.appendChild(document.createTextNode(L(q.explain))); f.appendChild(p1); }
    if (q.learn) { var p2 = el('p'); p2.appendChild(el('span', 'k', t('learn') + ': ')); p2.appendChild(document.createTextNode(L(q.learn))); f.appendChild(p2); }
    var a = entryLink(q); if (a) { var p3 = el('p'); p3.appendChild(a); if (run.c.type === 'explore') { p3.appendChild(document.createTextNode('  ·  ')); var b = el('a', null, t('src3d') + ' ↗'); b.href = 'index.html'; b.target = '_blank'; b.rel = 'noopener'; p3.appendChild(b); } f.appendChild(p3); }
    return f;
  }
  function nextBtn(box) {
    var last = run.i === run.qs.length - 1, b = el('button', 'ch-btn', last ? t('finish') : t('next')); b.type = 'button';
    b.onclick = function () { if (last) finish(); else { if (run.mode === 'server' && !run.qs[run.i + 1]) { if (!run.next) return; run.qs[run.i + 1] = mkServerP(run.next); } run.i++; draw(); } };
    var w = el('div', 'ch-act'); w.appendChild(b); box.appendChild(w); setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) {} }, 0);
  }
  function record(n, m) { var p = run.qs[run.i]; if (!p.st.counted) { p.st.counted = true; run.streak = n === m ? (run.streak || 0) + 1 : 0; run.units.ok += n; run.units.all += m; run.done.push({ p: p, n: n, m: m }); } }
  function drawQ(v) {
    var p = run.qs[run.i]; if (!p) return; var q = p.q, box = el('div', 'ch-q'); v.appendChild(box);
    box.appendChild(el('h3', null, L(q.prompt)));
    if (q.t === 'mc' || q.t === 'tf') return drawMC(box, p);
    if (q.t === 'order') return drawOrder(box, p);
    if (q.t === 'match') return drawMatch(box, p);
    if (q.t === 'puzzle') return drawPuzzle(box, p);
  }
  function drawMC(box, p) {
    var q = p.q, wrap = el('div', 'ch-opts'), st = p.st, answered = st.picked != null && (run.mode !== 'server' || st.checked);
    p.opts.forEach(function (x, i) {
      var b = el('button', 'ch-opt', L(x.o)); b.type = 'button';
      if (answered) { b.disabled = true; if (x.ok) b.className += ' ok'; else if (i === st.picked) b.className += ' no'; }
      else if (st.pending) { b.disabled = true; if (i === st.picked) b.className += ' pick'; }
      b.onclick = function () { if (st.picked != null && !(st.err && run.mode === 'server')) return; if (st.pending) return; st.picked = i; if (run.mode === 'server') { gradeServer(p, { i: x.idx }); return; } record(x.ok ? 1 : 0, 1); draw(); };
      wrap.appendChild(b);
    });
    box.appendChild(wrap); serverStatus(box, p);
    if (answered) {
      var good = p.opts[st.picked].ok, right = p.opts.filter(function (x) { return x.ok; })[0];
      box.appendChild(feedback(q, good, good ? t('ok') : t('no'), L(right.o))); nextBtn(box);
    }
  }
  /* صور الأجرام: نفس خامات textures/ التي تستعملها الموسوعة وتجربة المجموعة الشمسية */
  var STEMS = {
    mercury: ['2k_mercury', 'mercury'], venus: ['2k_venus_surface', '2k_venus', 'venus_surface', 'venus'],
    earth: ['2k_earth_daymap', '2k_earth_day', 'earth_daymap', 'earth_day', '2k_earth', 'earth'],
    moon: ['2k_moon', 'moon'], mars: ['2k_mars', 'mars'], jupiter: ['2k_jupiter', 'jupiter'], saturn: ['2k_saturn', 'saturn'],
    uranus: ['2k_uranus', 'uranus'], neptune: ['2k_neptune', 'neptune'],
    sun: ['2k_sun', 'sun'], saturnRing: ['2k_saturn_ring_alpha', 'saturn_ring_alpha', '2k_saturn_ring', 'saturn_ring'], milky: ['2k_stars_milky_way'], earthClouds: ['2k_earth_clouds', 'earth_clouds', 'clouds']
  };
  var imgCache = {};
  function findImage(id, cb) {
    if (imgCache[id] !== undefined) { cb(imgCache[id]); return; }
    var st = STEMS[id]; if (!st) { imgCache[id] = null; cb(null); return; }
    var list = [], i = 0; st.forEach(function (s0) { ['jpg', 'png', 'jpeg', 'webp'].forEach(function (x) { list.push('textures/' + s0 + '.' + x); }); });
    if (window.CV_TEX) list = window.CV_TEX.filter(list);   // لا نطلب إلا الموجود فعلاً
    (function next() {
      if (i >= list.length) { imgCache[id] = null; cb(null); return; }
      var im = new Image(), url = list[i++]; im.onload = function () { imgCache[id] = url; cb(url); }; im.onerror = next; im.src = url;
    })();
  }
  function planetImg(id) {
    var e = C.util.ent(id), s = el('span', 'pimg ch-pl'); s.style.setProperty('--c', (e && e.color) || '#8a93a6'); s.setAttribute('aria-hidden', 'true');
    if (e && e.glyph === 'ringed') s.appendChild(el('i', 'ring'));
    findImage(id, function (u) { if (u) { s.style.backgroundImage = 'url("' + u + '")'; s.classList.add('has-img'); } });
    return s;
  }
  function moveTok(st, id, d) { var i = st.order.indexOf(id), j = i + d; if (j < 0 || j >= st.order.length) return; st.order.splice(i, 1); st.order.splice(j, 0, id); }
  function enableDrag(track, st) {
    track.addEventListener('pointerdown', function (e) {
      var row = e.target.closest && e.target.closest('.ch-tok'); if (!row || st.checked || st.pending || (e.button && e.button !== 0)) return;
      e.preventDefault(); try { track.setPointerCapture(e.pointerId); } catch (x) {}
      var r0 = row.getBoundingClientRect(), gx = e.clientX - (r0.left + r0.width / 2), gy = e.clientY - (r0.top + r0.height / 2), rtl = document.documentElement.dir === 'rtl';
      row.classList.add('drag');
      function move(ev) {
        row.style.transform = '';
        var sibs = [].filter.call(track.children, function (r) { return r !== row; }), before = null;
        for (var k = 0; k < sibs.length; k++) {
          var b = sibs[k].getBoundingClientRect(), cx = b.left + b.width / 2;
          if (ev.clientY < b.top) { before = sibs[k]; break; }
          if (ev.clientY <= b.bottom && (rtl ? ev.clientX > cx : ev.clientX < cx)) { before = sibs[k]; break; }
        }
        if (before !== row.nextSibling) track.insertBefore(row, before);
        var r = row.getBoundingClientRect();
        row.style.transform = 'translate(' + (ev.clientX - gx - (r.left + r.width / 2)) + 'px,' + (ev.clientY - gy - (r.top + r.height / 2)) + 'px)';
        [].forEach.call(track.children, function (c, i) { c.querySelector('.n').textContent = i + 1; });
        st.order = [].map.call(track.children, function (c) { return c.dataset.id; });
      }
      function up() { row.classList.remove('drag'); row.style.transform = ''; track.removeEventListener('pointermove', move); track.removeEventListener('pointerup', up); track.removeEventListener('pointercancel', up); try { track.releasePointerCapture(e.pointerId); } catch (x) {} }
      track.addEventListener('pointermove', move); track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up);
    });
  }
  function drawOrder(box, p) {
    var q = p.q, st = p.st, byId = {}; q.items.forEach(function (i) { byId[i.id] = i; });
    if (q.hint && !st.checked) box.appendChild(el('p', 'hint', L(q.hint)));
    if (!st.checked) box.appendChild(el('p', 'hint', t('dragHint')));
    if (q.ends) { var en = el('div', 'ch-ends'); en.appendChild(el('span', null, L(q.ends[0]))); en.appendChild(el('span', null, L(q.ends[1]))); box.appendChild(en); }
    var track = el('div', 'ch-track'); track.setAttribute('role', 'list'); track.setAttribute('aria-label', L(q.prompt));
    st.order.forEach(function (id, idx) {
      var tk = el('div', 'ch-tok'); tk.dataset.id = id; tk.setAttribute('role', 'listitem');
      tk.appendChild(el('span', 'n', String(idx + 1)));
      tk.appendChild(planetImg(id));
      tk.appendChild(el('span', 'nm', L(byId[id].label)));
      if (st.checked) { tk.classList.add(q.correct[idx] === id ? 'ok' : 'no'); tk.appendChild(el('span', 'val', byId[id].text)); }
      else {
        tk.tabIndex = 0;
        tk.addEventListener('keydown', function (e) {
          var rtl = document.documentElement.dir === 'rtl', d = e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : e.key === 'ArrowRight' ? (rtl ? -1 : 1) : 0;
          if (!d || st.pending) return; e.preventDefault(); moveTok(st, id, d); draw(); var n = document.querySelector('.ch-tok[data-id="' + id + '"]'); if (n) n.focus();
        });
      }
      track.appendChild(tk);
    });
    box.appendChild(track); enableDrag(track, st);
    if (!st.checked) {
      var b = el('button', 'ch-btn', t('check')); b.type = 'button';
      b.disabled = !!st.pending;
      b.onclick = function () { if (run.mode === 'server') { if (!st.pending) gradeServer(p, { order: st.order.slice() }); return; } st.checked = true; var n = 0; st.order.forEach(function (id, i) { if (q.correct[i] === id) n++; }); st.n = n; record(n, q.correct.length); draw(); };
      var w = el('div', 'ch-act'); w.appendChild(b); box.appendChild(w); serverStatus(box, p);
    } else {
      var all = st.n === q.correct.length;
      var line = q.correct.map(function (id) { return L(byId[id].label) + ' (' + byId[id].text + ')'; }).join(lang === 'ar' ? ' ← ' : ' → ');
      var fb = feedback(q, all, (all ? t('ok') : t('no')) + ' — ' + t('part')(st.n, q.correct.length), '');
      var pc = el('p'); pc.appendChild(el('span', 'k', t('correctOrder') + ': ')); pc.appendChild(document.createTextNode(line)); fb.insertBefore(pc, fb.children[1] || null);
      box.appendChild(fb); nextBtn(box);
    }
  }
  function drawMatch(box, p) {
    var q = p.q, st = p.st, list = el('div', 'ch-list'), chk = el('button', 'ch-btn', t('check')); chk.type = 'button';
    function upd() { chk.disabled = !q.items.every(function (i) { return st.sel[i.id]; }); }
    q.items.forEach(function (it) {
      var row = el('div', 'ch-row'); row.appendChild(el('span', 't', L(it.label)));
      var sel = el('select', 'ch-sel'); sel.setAttribute('aria-label', L(it.label)); var o0 = el('option', null, t('pick')); o0.value = ''; sel.appendChild(o0);
      q.choices.forEach(function (c) { var o = el('option', null, L(c.label)); o.value = c.id; sel.appendChild(o); });
      sel.value = st.sel[it.id] || '';
      if (st.pending) sel.disabled = true;
      if (st.checked) { sel.disabled = true; row.classList.add(st.sel[it.id] === it.answer ? 'ok' : 'no'); }
      sel.onchange = function () { st.sel[it.id] = sel.value; upd(); };
      row.appendChild(sel);
      if (st.checked && st.sel[it.id] !== it.answer) { var ch = q.choices.filter(function (c) { return c.id === it.answer; })[0]; row.appendChild(el('span', 'val', '✓ ' + L(ch.label))); }
      list.appendChild(row);
    });
    box.appendChild(list);
    if (!st.checked) { chk.onclick = function () { if (run.mode === 'server') { if (!st.pending) gradeServer(p, { sel: Object.assign({}, st.sel) }); return; } st.checked = true; var n = q.items.filter(function (i) { return st.sel[i.id] === i.answer; }).length; st.n = n; record(n, q.items.length); draw(); }; upd(); if (st.pending) chk.disabled = true; var w = el('div', 'ch-act'); w.appendChild(chk); box.appendChild(w); serverStatus(box, p); }
    else {
      var all = st.n === q.items.length, fb = feedback({ explain: { ar: q.items.map(function (i) { return L2(i.label, 'ar') + ' ← ' + L2(C.util.nm(i.answer), 'ar'); }).join('، ') + '.', en: q.items.map(function (i) { return L2(i.label, 'en') + ' → ' + L2(C.util.nm(i.answer), 'en'); }).join(', ') + '.' }, learn: q.learn, entry: q.items[0].id }, all, (all ? t('ok') : t('no')) + ' — ' + t('part')(st.n, q.items.length), '');
      box.appendChild(fb); nextBtn(box);
    }
  }
  function L2(x, l) { return x[l] || x.ar; }

  function nextChallenge(c) {
    var all = C.CHALLENGES, cl = curLevel(), idx = all.indexOf(c);
    function free(x) { if (x.id === c.id || isDone(x.id)) return false; if (cl !== 'all' && x.level !== cl) return false; if (x.mission && x.step > 1) { var pv = all.filter(function (y) { return y.mission === x.mission && y.step === x.step - 1; })[0]; if (pv && !isDone(pv.id)) return false; } return true; }
    if (c.mission) { var ns = all.filter(function (y) { return y.mission === c.mission && y.step === c.step + 1; })[0]; if (ns && free(ns)) return ns; }
    for (var k = 1; k <= all.length; k++) { var x = all[(idx + k) % all.length]; if (free(x)) return x; }
    return null;
  }

  /* ---------- لعبة تركيب الصورة ---------- */
  var SCW = 960, SCH = 640, SCENES = {};
  function prng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function loadTex(id, cb) { findImage(id, function (u) { if (!u) return cb(null); var im = new Image(); im.onload = function () { cb(im); }; im.onerror = function () { cb(null); }; im.src = u; }); }
  /* الإضاءة كما في تجربة المجموعة الشمسية: ضوء الشمس من جهتها، وجه مضيء وجه مظلم، وهالة للشمس بإضافة الضوء */
  function ringPass(cx, x, y, r, tex, front) {
    var inner = 1.24 * r, outer = 2.3 * r, N = 56, cols = null, len = 0;
    if (tex && typeof tex !== 'string') {
      try {
        var vert = tex.height > tex.width, tc = document.createElement('canvas'); len = vert ? tex.height : tex.width; tc.width = vert ? 1 : len; tc.height = vert ? len : 1;
        var tx = tc.getContext('2d'); if (vert) tx.drawImage(tex, tex.width / 2, 0, 1, tex.height, 0, 0, 1, len); else tx.drawImage(tex, 0, tex.height / 2, tex.width, 1, 0, 0, len, 1);
        cols = tx.getImageData(0, 0, vert ? 1 : len, vert ? len : 1).data;
      } catch (e) { cols = null; }
    }
    cx.save(); cx.translate(x, y); cx.rotate(-0.35);
    for (var i = 0; i < N; i++) {
      var f = (i + .5) / N, rad = inner + (outer - inner) * f, col, al;
      if (cols) { var k = Math.min(len - 1, Math.floor(f * len)) * 4; col = [cols[k], cols[k + 1], cols[k + 2]]; al = cols[k + 3] / 255; }
      else { col = [226, 206, 160]; al = (f > .42 && f < .5) ? 0 : .78; }
      if (al <= .02) continue;
      cx.strokeStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + al + ')'; cx.lineWidth = (outer - inner) / N + 1.3;
      cx.beginPath(); cx.ellipse(0, 0, rad, rad * .32, 0, front ? 0 : Math.PI, front ? Math.PI : 2 * Math.PI); cx.stroke();
    }
    cx.restore();
  }
  function drawBody(cx, x, y, r, id, tex, ring, light) {
    var e = C.util.ent(id), col = (e && e.color) || '#8a93a6';
    if (ring) ringPass(cx, x, y, r, ring, false);
    cx.save(); cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.clip();
    if (tex) cx.drawImage(tex, 0, 0, tex.width / 2, tex.height, x - r, y - r, 2 * r, 2 * r); else { cx.fillStyle = col; cx.fillRect(x - r, y - r, 2 * r, 2 * r); }
    var dx = light[0] - x, dy = light[1] - y, d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    var gx = x + dx * r * .55, gy = y + dy * r * .55, g = cx.createRadialGradient(gx, gy, r * .2, gx, gy, r * 1.7);
    g.addColorStop(0, 'rgba(255,245,225,.10)'); g.addColorStop(.5, 'rgba(0,0,0,.30)'); g.addColorStop(1, 'rgba(0,0,6,.95)');
    cx.fillStyle = g; cx.fillRect(x - r, y - r, 2 * r, 2 * r); cx.restore();
    if (ring) ringPass(cx, x, y, r, ring, true);
  }
  function glow(cx, x, y, r, rgb, a) { var g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(.4, 'rgba(' + rgb + ',' + a * .35 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 6.2832); cx.fill(); }
  var SC_IDS = { earthmoon: ['earth', 'moon', 'milky'], jupiter: ['jupiter', 'earth', 'milky'], giants: ['uranus', 'neptune', 'milky'], saturn: ['saturn', 'saturnRing', 'milky'] };
  function buildScene(name, cb) {
    if (SCENES[name]) return cb(SCENES[name]);
    var ids = SC_IDS[name] || (name === 'inner' ? ['mercury', 'venus', 'earth', 'mars', 'moon', 'milky'] : ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'saturnRing', 'milky']), texs = {}, left = ids.length + 1;
    function done() {
      if (--left) return;
      var cv = document.createElement('canvas'); cv.width = SCW; cv.height = SCH; var cx = cv.getContext('2d'), rn = prng(name === 'inner' ? 77 : name === 'solar' ? 4242 : 900 + name.length);
      cx.fillStyle = '#01030a'; cx.fillRect(0, 0, SCW, SCH);
      if (texs.milky) { cx.globalAlpha = .55; cx.drawImage(texs.milky, 0, 0, SCW, SCH); cx.globalAlpha = 1; }
      for (var i = 0; i < 380; i++) { var a = .25 + rn() * .75; cx.fillStyle = 'rgba(255,255,255,' + a + ')'; cx.beginPath(); cx.arc(rn() * SCW, rn() * SCH, .4 + rn() * 1.2, 0, 6.2832); cx.fill(); }
      if (name === 'earthmoon' || name === 'jupiter' || name === 'giants' || name === 'saturn') {
        var Lh = [-520, SCH * .45], big = function (id, x, y, r, ring) { drawBody(cx, x, y, r, id, texs[id], ring || null, Lh); };
        if (name === 'earthmoon') { big('earth', 380, 330, 250); big('moon', 790, 150, 68); }
        else if (name === 'jupiter') { big('jupiter', 360, 330, 290); big('earth', 835, 520, 26); }
        else if (name === 'giants') { big('uranus', 270, 330, 215); big('neptune', 705, 330, 205); }
        else { big('saturn', 480, 320, 168, texs.saturnRing || 'plain'); }
        cx.globalCompositeOperation = 'lighter'; glow(cx, -330, SCH * .45, 760, '255,190,100', .22); cx.globalCompositeOperation = 'source-over';
      } else if (name === 'inner') {
        var Lt = [-500, SCH / 2];
        [['mercury', 150, 170, 72], ['venus', 400, 410, 135], ['earth', 700, 200, 125], ['mars', 850, 470, 88]].forEach(function (q) { drawBody(cx, q[1], q[2], q[3], q[0], texs[q[0]], null, Lt); });
        drawBody(cx, 890, 80, 32, 'moon', texs.moon, null, Lt);
        cx.globalCompositeOperation = 'lighter'; glow(cx, -300, SCH / 2, 700, '255,190,100', .25); cx.globalCompositeOperation = 'source-over';
      } else {
        var sx = -70, sy = SCH / 2, sr = 230, Ls = [sx, sy];
        var R = [['mercury', 15, 0.25], ['venus', 25, -0.3], ['earth', 27, 0.3], ['mars', 20, -0.28], ['jupiter', 74, 0.22], ['saturn', 56, -0.24], ['uranus', 38, 0.2], ['neptune', 36, -0.16]];
        R.forEach(function (q, i) { var rad = 150 + i * 112 + 90; cx.strokeStyle = 'rgba(120,150,210,.22)'; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(sx, sy, rad, 0, 6.2832); cx.stroke(); });
        R.forEach(function (q, i) { var rad = 150 + i * 112 + 90; drawBody(cx, sx + rad * Math.cos(q[2]), sy + rad * Math.sin(q[2]), q[1], q[0], texs[q[0]], q[0] === 'saturn' ? (texs.saturnRing || 'plain') : null, Ls); });
        cx.save(); cx.beginPath(); cx.arc(sx, sy, sr, 0, 6.2832); cx.clip();
        if (texs.sun) cx.drawImage(texs.sun, 0, 0, texs.sun.width / 2, texs.sun.height, sx - sr, sy - sr, 2 * sr, 2 * sr); else { cx.fillStyle = '#ffb21e'; cx.fillRect(sx - sr, sy - sr, 2 * sr, 2 * sr); }
        cx.restore();
        cx.globalCompositeOperation = 'lighter'; glow(cx, sx, sy, sr * 2.6, '255,160,50', .32); glow(cx, sx, sy, sr * 1.5, '255,210,120', .38); cx.globalCompositeOperation = 'source-over';
      }
      SCENES[name] = cv; cb(cv);
    }
    ids.forEach(function (id) { loadTex(id, function (im) { texs[id] = im; done(); }); });
    done();
  }
  function shuffled(n) { var a, ok; do { a = shuffle(Array.apply(null, Array(n)).map(function (_, i) { return i; })); ok = a.every(function (v, i) { return v !== i; }); } while (!ok); return a; }
  function drawPuzzle(box, p) {
    var q = p.q, st = p.st, n = q.cols * q.rows;
    if (!st.src) {
      box.appendChild(el('p', 'hint', t('pzPrep')));
      buildScene(q.scene, function (cv) { st.src = cv; if (run && run.qs[run.i] === p) draw(); });
      return;
    }
    if (!st.pos) { st.pos = shuffled(n); st.moves = 0; st.sel = -1; st.hint = false; }
    var info = el('div', 'ch-pz-info'), cnt = el('span'), mv = el('span'); info.appendChild(cnt); info.appendChild(mv); box.appendChild(info);
    function okN() { var k = 0; st.pos.forEach(function (v, i) { if (v === i) k++; }); return k; }
    function upd() { cnt.textContent = t('pzPlaced')(okN(), n); mv.textContent = t('pzMoves') + ': ' + st.moves; }
    var prev = el('canvas', 'ch-pz-prev'); prev.width = 480; prev.height = 320; prev.getContext('2d').drawImage(st.src, 0, 0, 480, 320); prev.hidden = !st.hint && !st.checked; box.appendChild(prev);
    var board = el('div', 'ch-board'); board.dir = 'ltr'; board.style.gridTemplateColumns = 'repeat(' + q.cols + ',1fr)'; board.style.gridTemplateRows = 'repeat(' + q.rows + ',1fr)'; board.setAttribute('role', 'list');
    var pw = SCW / q.cols, ph = SCH / q.rows;
    function cell(i) {
      var pid = st.pos[i], c = el('div', 'ch-pc' + (pid === i ? ' ok' : '') + (st.sel === i ? ' sel' : '')), cv = document.createElement('canvas');
      cv.width = Math.round(pw); cv.height = Math.round(ph); cv.getContext('2d').drawImage(st.src, (pid % q.cols) * pw, Math.floor(pid / q.cols) * ph, pw, ph, 0, 0, cv.width, cv.height);
      c.appendChild(cv); c.dataset.i = i; c.dataset.p = pid; c.setAttribute('role', 'listitem'); return c;
    }
    function render() { clear(board); for (var i = 0; i < n; i++) board.appendChild(cell(i)); upd(); }
    function swap(a, b) {
      if (a === b || st.pos[a] === a || st.pos[b] === b) return false;
      var tmp = st.pos[a]; st.pos[a] = st.pos[b]; st.pos[b] = tmp; st.moves++; st.sel = -1; return true;
    }
    function after() { render(); if (okN() === n) { setTimeout(function () { if (run && run.qs[run.i] === p && !st.checked && !st.pending) { if (run.mode === 'server') { gradeServer(p, { pos: st.pos.slice() }); return; } st.checked = true; st.solved = true; record(n, n); draw(); } }, 500); } }
    if (!st.checked) {
      board.addEventListener('pointerdown', function (e) {
        var c = e.target.closest && e.target.closest('.ch-pc'); if (!c || st.pending || c.classList.contains('ok') || (e.button && e.button !== 0)) return;
        e.preventDefault(); try { board.setPointerCapture(e.pointerId); } catch (x) {}
        var i0 = +c.dataset.i, r0 = c.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, moved = false;
        function at(ev) { var b = board.getBoundingClientRect(), col = Math.floor((ev.clientX - b.left) / (b.width / q.cols)), row = Math.floor((ev.clientY - b.top) / (b.height / q.rows)); if (col < 0 || row < 0 || col >= q.cols || row >= q.rows) return -1; return row * q.cols + col; }
        function move(ev) { if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 6) return; moved = true; c.classList.add('drag'); c.style.transform = 'translate(' + (ev.clientX - sx) + 'px,' + (ev.clientY - sy) + 'px)'; }
        function up(ev) {
          board.removeEventListener('pointermove', move); board.removeEventListener('pointerup', up); board.removeEventListener('pointercancel', up); try { board.releasePointerCapture(e.pointerId); } catch (x) {}
          c.classList.remove('drag'); c.style.transform = '';
          if (moved) { var j = at(ev); if (j >= 0) swap(i0, j); }
          else { if (st.sel === -1) st.sel = i0; else if (st.sel === i0) st.sel = -1; else swap(st.sel, i0); }
          after();
        }
        board.addEventListener('pointermove', move); board.addEventListener('pointerup', up); board.addEventListener('pointercancel', up);
      });
    }
    render(); box.appendChild(board);
    var act = el('div', 'ch-act');
    if (!st.checked) {
      var hb = el('button', 'ch-btn ghost', '🖼 ' + t('pzHint')); hb.type = 'button'; hb.onclick = function () { st.hint = !st.hint; prev.hidden = !st.hint; }; act.appendChild(hb);
      var gb = el('button', 'ch-btn ghost', t('pzGive')); gb.type = 'button'; gb.onclick = function () { if (run.mode === 'server') { if (!st.pending) gradeServer(p, { pos: st.pos.slice() }); return; } st.checked = true; record(okN(), n); draw(); }; act.appendChild(gb); if (st.pending) gb.disabled = true;
      box.appendChild(act); serverStatus(box, p);
    } else {
      var all = !!st.solved, fb = feedback(q, all, all ? t('ok') + ' — ' + t('pzSolved') : t('no') + ' — ' + t('pzStopped') + ' ' + t('pzPlaced')(okN(), n), '');
      box.appendChild(fb); nextBtn(box);
    }
  }

  /* ---------- النهاية والنتيجة والنقاط ---------- */
  function finish() {
    if (run.mode === 'server') return finishServer();
    var c = run.c, ok = run.units.ok, all = run.units.all || 1, pct = Math.round(ok / all * 100), pts = Math.round(c.points * ok / all);
    if (run.mode === 'practice') { run.result = { ok: ok, all: all, pct: pct, pts: pts, add: 0, fresh: [], practice: true }; draw(); return; }   // تدريب: لا يُحفظ شيء
    var r = rec(c.id), prev = r.best || 0, add = Math.max(0, pts - prev);    // ضيف: أفضل نتيجة فقط، وغير موثّقة
    r.attempts++; r.lastPct = pct; r.lastAt = Date.now(); r.best = Math.max(prev, pts); r.bestPct = Math.max(r.bestPct || 0, pct);
    if (pct >= 60) r.completed = true;
    data.log.push({ id: c.id, pct: pct, pts: pts, at: r.lastAt }); if (data.log.length > 100) data.log.shift();
    var fresh = checkAch(); Store.save(data);
    run.result = { ok: ok, all: all, pct: pct, pts: pts, add: add, fresh: fresh };
    draw(); fresh.forEach(function (a, i) { setTimeout(function () { toast('🏆 ' + t('newAch') + L(a.title)); }, i * 3600); });
  }
  function finishServer() {
    var my = run, A = acct(); my.finishing = true; my.ferr = null; draw();
    A.finish(my.attempt).then(function (s) {
      if (run !== my) return;
      applySnap(s); var r = s.result || {};
      var fresh = (s.newAchievements || []).map(function (id) { return C.ACH.filter(function (a) { return a.id === id; })[0]; }).filter(Boolean);
      my.result = { ok: r.ok, all: r.all, pct: r.pct, pts: r.pts, add: r.add, counted: r.counted, fresh: fresh, verified: true };
      my.finishing = false; draw();
      fresh.forEach(function (a, i) { setTimeout(function () { toast('🏆 ' + t('newAch') + L(a.title)); }, i * 3600); });
    }).catch(function (e) { if (run !== my) return; my.ferr = e; draw(); });
  }
  function drawResult(v) {
    var R = run.result, c = run.c, box = el('div', 'ch-res'); v.appendChild(box);
    box.appendChild(el('h3', null, t('res')));
    var stars = R.pct >= 90 ? 3 : R.pct >= 75 ? 2 : R.pct >= 60 ? 1 : 0, sr = el('div', 'ch-stars');
    for (var si = 0; si < 3; si++) { var sp = el('span', si < stars ? 'on' : '', '★'); sp.style.animationDelay = (0.25 + si * .25) + 's'; sr.appendChild(sp); }
    box.appendChild(sr); var big = el('div', 'big', '0%'); box.appendChild(big); countUp(big, R.pct, '%', 900);
    box.appendChild(el('p', 'ch-cheer', t('cheer')(R.pct))); if (R.pct >= 60) setTimeout(function () { confetti(R.pct >= 90 ? 170 : 110); }, 250);
    var row = el('div', 'row');
    [[t('correctN'), R.ok], [t('wrongN'), R.all - R.ok], [t('earned') + (R.verified ? '' : ' (' + tv('unv') + ')'), R.pts + ' / ' + c.points]].concat(R.practice ? [] : [[t('added'), '+' + R.add], [t('total') + (R.verified ? '' : ' (' + tv('unv') + ')'), stats().points + ' / ' + C.maxPoints()]]).forEach(function (x) { var d = el('div'); d.appendChild(el('b', null, String(x[1]))); d.appendChild(document.createTextNode('  ' + x[0])); row.appendChild(d); });
    box.appendChild(row);
    box.appendChild(el('p', R.pct >= 60 ? 'ch-new' : '', R.pct >= 60 ? t('passed') : t('failed')));
    box.appendChild(el('p', R.verified ? 'ch-trust-note srv' : 'ch-trust-note unv', R.verified ? tv('verified') : R.practice ? tv('practiceRes') : tv('guestRes')));
    if (R.verified && R.counted === false) box.appendChild(el('p', 'hint', tv('notCounted')));
    box.appendChild(el('p', 'hint', t('rule')));
    var cl2 = curLevel(); if (!R.practice && cl2 !== run.lv && cl2 !== 'all') box.appendChild(el('p', 'ch-new', '⬆ ' + t('lvUp')(L(C.LVL_NAME[cl2]))));
    R.fresh.forEach(function (a) { box.appendChild(el('p', 'ch-new', '🏆 ' + t('newAch') + L(a.title) + (R.verified ? '' : ' (' + tv('unv') + ')'))); });
    var lr = el('div', 'ch-learn'), seen = {}, wrongs = run.done.filter(function (d) { return d.n < d.m; }), src = wrongs.length ? wrongs : run.done;
    lr.appendChild(el('h4', null, wrongs.length ? t('mistakes') : t('summary'))); var ul = el('ul');
    src.forEach(function (d) { var tx = d.p.q.learn ? L(d.p.q.learn) : ''; if (tx && !seen[tx] && Object.keys(seen).length < 6) { seen[tx] = 1; ul.appendChild(el('li', null, tx)); } });
    lr.appendChild(ul); box.appendChild(lr);
    var rv = el('div', 'ch-learn'); rv.appendChild(el('h4', null, t('review'))); var u2 = el('ul');
    run.done.forEach(function (d) { u2.appendChild(el('li', null, (d.n === d.m ? '✓ ' : '✗ ') + L(d.p.q.prompt).split('\n')[0])); }); rv.appendChild(u2); box.appendChild(rv);
    var act = el('div', 'ch-act'); act.style.justifyContent = 'center';
    var nx = R.practice ? null : nextChallenge(c);
    if (nx) { var nb = el('button', 'ch-btn', t('nextCh') + ' ›'); nb.type = 'button'; nb.onclick = function () { startChallenge(nx); }; act.appendChild(nb); }
    var rt = el('button', 'ch-btn ghost', '↻ ' + t('retry')); rt.type = 'button'; rt.onclick = function () { if (run.mode === 'practice') startLocal(c, 'practice'); else startChallenge(c); }; act.appendChild(rt);
    var bk = el('button', 'ch-btn ghost', '⌂ ' + t('backMain')); bk.type = 'button'; bk.onclick = exitRun; act.appendChild(bk);
    box.appendChild(act);
  }

  /* ---------- لغة ---------- */
  if (window.CV_LANG) CV_LANG.onChange(function (l) { lang = l; applyLang(); if (run) draw(); else renderList(); });

  /* ---------- خلفية النجوم: حلقة واحدة، تتوقف عند إخفاء التبويب ---------- */
  (function () {
    var cv = $('stars'), cx = cv.getContext && cv.getContext('2d'); if (!cx) return;
    var W, H, st = [], raf = 0;
    function size() { var r = window.devicePixelRatio || 1; W = cv.width = innerWidth * r; H = cv.height = innerHeight * r; st = []; for (var i = 0; i < 160; i++) st.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.3 + .3) * r, p: Math.random() * 6.28, s: .6 + Math.random() * 1.6 }); }
    function tick(ts) { cx.fillStyle = '#02040a'; cx.fillRect(0, 0, W, H); for (var i = 0; i < st.length; i++) { var s = st[i], a = .45 + .45 * Math.sin(ts / 1000 * s.s + s.p); cx.globalAlpha = a; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.283); cx.fill(); } cx.globalAlpha = 1; raf = requestAnimationFrame(tick); }
    size(); addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) raf = requestAnimationFrame(tick); });
    raf = requestAnimationFrame(tick);
  })();


  /* زحل في المشهد الافتتاحي: كرة وحلقات بتتبّع أشعة WebGL (إسقاط كروي حقيقي، حلقات من خامة الحلقة، ظلّ الكوكب على الحلقات وظلّ الحلقات على الكوكب) */
  var SATFS = 'precision highp float; varying vec2 v; uniform sampler2D uT; uniform sampler2D uR; uniform float uHasT, uHasR, uRLum, uRot, uRoll, uElev; uniform vec3 uL;' +
    'vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}' +
    'vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}' +
    'vec3 toP(vec3 p){return rx(rz(p,-uRoll),-uElev);}' +
    'vec4 ringAt(float rho){ float f=(rho-1.24)/(2.27-1.24); if(f<0.0||f>1.0) return vec4(0.0);' +
    ' vec4 t; if(uHasR>0.5){ t=texture2D(uR,vec2(f,0.5)); if(uRLum>0.5){ t.a=dot(t.rgb,vec3(0.33)); } }' +
    ' else { float b=0.55+0.25*sin(f*60.0)+0.15*sin(f*23.0); float gap=smoothstep(0.50,0.52,f)*(1.0-smoothstep(0.58,0.6,f)); t=vec4(vec3(0.86,0.78,0.62)*b,(0.55+0.4*b)*(1.0-gap*0.92)*smoothstep(0.0,0.05,f)*(1.0-smoothstep(0.96,1.0,f))); }' +
    ' t.a*=smoothstep(0.0,0.012,f)*(1.0-smoothstep(0.988,1.0,f)); return t; }' +
    'void main(){ vec2 q=v*2.45; vec3 o=toP(vec3(q,6.0)); vec3 d=toP(vec3(0.0,0.0,-1.0)); vec3 L=normalize(toP(normalize(uL)));' +
    ' float b=dot(o,d); float c=dot(o,o)-1.0; float disc=b*b-c; float ts=1e9; bool hs=disc>0.0; if(hs) ts=-b-sqrt(disc);' +
    ' float tr=1e9; vec4 rg=vec4(0.0); bool hr=false; if(abs(d.y)>1e-4){ tr=-o.y/d.y; vec3 pr=o+tr*d; float rho=length(pr.xz); rg=ringAt(rho); hr=rg.a>0.001;' +
    '  if(hr){ float bb=dot(pr,L); float cc=dot(pr,pr)-1.0; float d2=bb*bb-cc; float sh=(d2>0.0&&(-bb-sqrt(d2))>0.0)?0.22:1.0; float li=0.30+0.70*max(abs(L.y)*0.35+0.65,0.0)*sh; rg.rgb*=li; } }' +
    ' vec4 sp=vec4(0.0);' +
    ' if(hs){ vec3 hp=o+ts*d; vec3 n=hp; float lon=atan(n.x,n.z)+uRot; float lat=asin(clamp(n.y,-1.0,1.0)); vec2 uv=vec2(fract(lon/6.2831853+0.5),0.5+lat/3.14159265);' +
    '  vec3 col=uHasT>0.5?texture2D(uT,uv).rgb:vec3(0.85,0.78,0.6); float dl=dot(n,L); float dif=smoothstep(-0.10,0.55,dl);' +
    '  float sh=1.0; if(abs(L.y)>1e-4){ float t2=-hp.y/L.y; if(t2>0.0){ vec3 pp=hp+t2*L; vec4 rr=ringAt(length(pp.xz)); sh=1.0-rr.a*0.78; } }' +
    '  float lit=0.05+1.12*dif*sh; col*=lit; float z=abs(dot(n,normalize(toP(vec3(0.0,0.0,1.0))))); float rim=pow(clamp(1.0-z,0.0,1.0),2.6); col+=vec3(0.95,0.82,0.55)*rim*(0.15+0.7*max(dl,0.0)); col*=mix(0.6,1.0,pow(clamp(z,0.0,1.0),0.3));' +
    '  float a=smoothstep(0.0,0.03,disc); sp=vec4(col*a,a); }' +
    ' vec4 rp=vec4(rg.rgb*rg.a,rg.a); vec4 fr,bk; if(hr&&tr<ts){ fr=rp; bk=sp; } else { fr=sp; bk=rp; }' +
    ' vec4 o4=fr+bk*(1.0-fr.a); gl_FragColor=o4; }';
  function makeSatGL(canvas) {
    var gl; try { gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }) || canvas.getContext('experimental-webgl'); } catch (e) { gl = null; }
    if (!gl) return null;
    function sh(t, src) { var s0 = gl.createShader(t); gl.shaderSource(s0, src); gl.compileShader(s0); return gl.getShaderParameter(s0, gl.COMPILE_STATUS) ? s0 : null; }
    var vs = sh(gl.VERTEX_SHADER, GLSRC.vs), fs = sh(gl.FRAGMENT_SHADER, SATFS); if (!vs || !fs) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uT', 'uR', 'uHasT', 'uHasR', 'uRLum', 'uRot', 'uRoll', 'uElev', 'uL'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    function tex(img, mip) {
      var t0 = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } catch (e) { return null; }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var pot = function (n) { return (n & (n - 1)) === 0; };
      if (mip && pot(img.width) && pot(img.height)) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      return t0;
    }
    return { tex: tex, draw: function (o) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.t || null); gl.uniform1i(U.uT, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.r || null); gl.uniform1i(U.uR, 1);
      gl.uniform1f(U.uHasT, o.t ? 1 : 0); gl.uniform1f(U.uHasR, o.r ? 1 : 0); gl.uniform1f(U.uRLum, o.rlum ? 1 : 0);
      gl.uniform1f(U.uRot, o.rot); gl.uniform1f(U.uRoll, o.roll); gl.uniform1f(U.uElev, o.elev); gl.uniform3f(U.uL, o.light[0], o.light[1], o.light[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } };
  }
  function liveSaturn(box) {
    var cv = document.createElement('canvas'); cv.className = 'gl'; var G; try { G = makeSatGL(cv); } catch (e) { G = null; } if (!G) return false;
    var imgs = {}, need = 2;
    function go() {
      if (!imgs.t) return; var tT, tR = null;
      try { tT = G.tex(imgs.t, true); if (!tT) return; if (imgs.r) tR = G.tex(imgs.r, false); } catch (e) { return; }
      box.appendChild(cv); box.classList.add('gl'); loop(tT, tR, !!imgs.r && /\.jpe?g/i.test(imgs.r.src));
    }
    function loop(tT, tR, lum) {
      var rot = 0.6, t0 = 0, on = true, vis = true, raf = 0;
      function size() { var r = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(box.clientWidth * r); if (w && cv.width !== w) { cv.width = w; cv.height = w; } }
      function frame(ts) {
        raf = 0; if (!on || !vis) return; size(); var dt = t0 ? Math.min(ts - t0, 60) : 16; t0 = ts; if (!REDUCED) rot += dt * 0.00006;
        var rt = document.documentElement.dir === 'rtl';
        G.draw({ t: tT, r: tR, rlum: lum, rot: rot, roll: rt ? 0.36 : -0.36, elev: 0.34, light: rt ? [0.8, 0.4, 0.55] : [-0.8, 0.4, 0.55] });
        raf = requestAnimationFrame(frame);
      }
      function kick() { if (!raf && on && vis) { t0 = 0; raf = requestAnimationFrame(frame); } }
      document.addEventListener('visibilitychange', function () { on = !document.hidden; kick(); });
      if (window.IntersectionObserver) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; kick(); }).observe(box);
      kick();
    }
    loadTex('saturn', function (im) { imgs.t = im; if (--need === 0) go(); });
    loadTex('saturnRing', function (im) { imgs.r = im; if (--need === 0) go(); });
    return true;
  }

  /* مشهد البطل: كوكب كبير بخامة الأرض، مدارات وأقمار، سديم، وتأثير عمق خفيف مع حركة المؤشر */
  (function () {
    var sc = $('hub-scene'), hero = $('hub-hero'); if (!sc || !hero) return;
    var sat = el('div', 'hs-saturn'); sc.appendChild(sat);
    if (!liveSaturn(sat)) { sat.appendChild(sphere('saturn', 'big')); sat.classList.add('fb'); }
    var raf = 0, px = 0, py = 0;
    hero.addEventListener('pointermove', function (e) { if (REDUCED || raf) return; var cx = e.clientX, cy = e.clientY; raf = requestAnimationFrame(function () { raf = 0; var b = hero.getBoundingClientRect(); px = (cx - b.left) / b.width - .5; py = (cy - b.top) / b.height - .5; hero.style.setProperty('--px', px.toFixed(3)); hero.style.setProperty('--py', py.toFixed(3)); }); });
    hero.addEventListener('pointerleave', function () { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
    $('hub-go').addEventListener('click', function () { var h = $('hub-cats-h'); if (h.scrollIntoView) h.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); });
    /* ضوء يتبع المؤشر على البطاقات (مستمع واحد مفوَّض) */
    var g = $('ch-grid'), r2 = 0;
    g.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.ch-card'); if (!c || r2) return; var x = e.clientX, y = e.clientY;
      r2 = requestAnimationFrame(function () { r2 = 0; var b = c.getBoundingClientRect(); c.style.setProperty('--mx', ((x - b.left) / b.width * 100).toFixed(1) + '%'); c.style.setProperty('--my', ((y - b.top) / b.height * 100).toFixed(1) + '%'); });
    });
  })();
  applyLang(); renderList(); show('list');
  /* ---------- الحساب: استرجاع التقدم تلقائياً عند الدخول ونقل تقدم الجهاز مرة واحدة ---------- */
  (function () {
    var A = acct(); if (!A) return;
    function guestItems() {
      try { var g = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!g || !g.ch) return []; return Object.keys(g.ch).filter(function (id) { return (g.ch[id].attempts || 0) > 0; }).map(function (id) { return { id: id, pct: g.ch[id].bestPct || 0, attempts: g.ch[id].attempts || 1 }; }); } catch (e) { return []; }
    }
    function v1Items() {   // بقايا طابور الإصدار القديم: تُنقل كتقدم غير موثّق فقط
      return (A.legacyQueue() || []).filter(function (x) { return x && x.id && x.total > 0; }).map(function (x) { return { id: x.id, pct: Math.round(100 * (x.correct || 0) / x.total), attempts: 1 }; });
    }
    function importLegacy() {
      var items = guestItems().concat(v1Items()); if (!items.length || !A.uid()) return Promise.resolve();
      var k = 'cv-legacy-sent:' + A.uid(), sig = JSON.stringify(items), done = null; try { done = localStorage.getItem(k); } catch (e) {}
      if (done === sig) return Promise.resolve();
      return A.importLegacy(items).then(function (s2) { applySnap(s2); try { localStorage.setItem(k, sig); } catch (e) {} A.clearLegacyQueue(); toast(t('imported')); if (!run) renderList(); }).catch(function () {});
    }
    var lastU;
    A.onChange(function (u) {
      var id = u ? u.id : null; if (id === lastU && lastU !== undefined) return; lastU = id;
      if (run) { run = null; clear($('view-run')); show('list'); }      // تغيّر الحساب أثناء محاولة: نغلقها حتى لا تختلط نتائج حسابين
      srv = { state: u ? 'loading' : 'guest', legacy: {}, comp: 0, err: null }; data = Store.load(); renderList();
      if (u) loadSrv().then(function () { if (srv.state === 'ready') return importLegacy(); });
    });
  })();
  window.CV_CHALLENGES_UI = { stats: stats, data: function () { return data; } };
})();