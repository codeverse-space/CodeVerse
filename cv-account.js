/* CODEVERSE — الحسابات عبر Supabase Auth + مزامنة تقدم التحديات.
   يعتمد على: cv-config.js ثم مكتبة supabase-js (UMD) قبل هذا الملف.
   الأمان: يستعمل الـ Publishable Key فقط. التصحيح والنقاط والإنجازات تُحسب على الخادم فقط عبر دوال RPC (انظر supabase-01-schema.sql)؛ هذا الملف لا يرسل «نتيجة» أبداً، يرسل الإجابات فقط. */
(function () {
  'use strict';
  var SELF = document.currentScript && document.currentScript.src;
  var cfg = window.CV_SUPABASE || {}, lib = window.supabase;
  var enabled = !!(lib && lib.createClient && cfg.url && cfg.key && !/PASTE|YOUR_/i.test(cfg.key));
  var sb = null, user = null, resolved = false, lastUid = undefined, listeners = [];

  /* ---------- نصوص ---------- */
  var TX = {
    ar: { signin: 'تسجيل الدخول', signup: 'حساب جديد', signout: 'تسجيل الخروج', email: 'البريد الإلكتروني', pass: 'كلمة المرور', name: 'اسم العرض', go1: 'دخول', go2: 'إنشاء الحساب',
      h1: 'سجّل دخولك', h2: 'أنشئ حسابك', sub1: 'يُحفظ تقدمك ونقاطك وإنجازاتك في حسابك ويظهر على أي جهاز.', sub2: 'احفظ تقدمك في التحديات ونقاطك وإنجازاتك على أي جهاز.',
      forgot: 'نسيت كلمة المرور؟', resetSent: 'أرسلنا رابط إعادة تعيين كلمة المرور إلى بريدك.', confirmMail: 'تم إنشاء الحساب. افتح بريدك واضغط رابط التأكيد ثم سجّل الدخول.',
      newpass: 'كلمة مرور جديدة', savepass: 'حفظ كلمة المرور', passSaved: 'تم تغيير كلمة المرور.', close: 'إغلاق', account: 'حسابي', synced: 'محفوظ في حسابك ✓', pending: 'بانتظار المزامنة…', saveName: 'حفظ الاسم', nameSaved: 'تم حفظ الاسم.',
      menuProfile: 'الملف الشخصي', menuProg: 'النقاط والتقدم', menuAch: 'الإنجازات', points: 'النقاط', done: 'تحديات مكتملة', perfect: 'علامات كاملة', attempts: 'محاولات', loading: 'جارٍ التحميل…', loadErr: 'تعذّر تحميل بياناتك الآن.', noAch: 'لا إنجازات بعد. أكمل أول تحدٍّ!', reset: 'إرسال رابط تغيير كلمة المرور', openCh: 'فتح التحديات', accIcon: 'الحساب',
      off: 'نظام الحساب غير مفعّل بعد: ضع الـ Publishable Key في cv-config.js.', busy: 'لحظة…', needEmail: 'أدخل بريداً صحيحاً.', needPass: 'كلمة المرور 8 أحرف على الأقل.', needName: 'اسم العرض من حرفين إلى 40 حرفاً.',
      eCred: 'البريد أو كلمة المرور غير صحيحة.', eExists: 'هذا البريد مسجّل من قبل. جرّب تسجيل الدخول.', eConfirm: 'أكّد بريدك الإلكتروني أولاً (افتح رسالة التأكيد).', eRate: 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.', eNet: 'تعذّر الاتصال. تحقق من الإنترنت وأعد المحاولة.', eGen: 'حدث خطأ. أعد المحاولة.', ePassWeak: 'كلمة المرور ضعيفة. اختر كلمة أطول.', guest: 'ضيف — التقدم محفوظ على هذا الجهاز فقط' },
    en: { signin: 'Sign in', signup: 'Sign up', signout: 'Sign out', email: 'Email', pass: 'Password', name: 'Display name', go1: 'Sign in', go2: 'Create account',
      h1: 'Sign in', h2: 'Create your account', sub1: 'Your progress, points and achievements are saved to your account on any device.', sub2: 'Save your challenge progress, points and achievements on any device.',
      forgot: 'Forgot password?', resetSent: 'We sent a password reset link to your email.', confirmMail: 'Account created. Open your email, confirm, then sign in.',
      newpass: 'New password', savepass: 'Save password', passSaved: 'Password changed.', close: 'Close', account: 'My account', synced: 'Saved to your account ✓', pending: 'Waiting to sync…', saveName: 'Save name', nameSaved: 'Name saved.',
      menuProfile: 'Profile', menuProg: 'Points & progress', menuAch: 'Achievements', points: 'Points', done: 'Challenges completed', perfect: 'Perfect scores', attempts: 'Attempts', loading: 'Loading…', loadErr: 'Could not load your data right now.', noAch: 'No achievements yet. Complete your first challenge!', reset: 'Email me a password reset link', openCh: 'Open challenges', accIcon: 'Account',
      off: 'Accounts are not enabled yet: put the Publishable Key in cv-config.js.', busy: 'One moment…', needEmail: 'Enter a valid email.', needPass: 'Password must be at least 8 characters.', needName: 'Display name must be 2–40 characters.',
      eCred: 'Wrong email or password.', eExists: 'This email is already registered. Try signing in.', eConfirm: 'Please confirm your email first (open the confirmation message).', eRate: 'Too many attempts. Wait a bit and try again.', eNet: 'Could not connect. Check your internet and retry.', eGen: 'Something went wrong. Try again.', ePassWeak: 'Password is too weak. Use a longer one.', guest: 'Guest — progress is saved on this device only' }
  };
  TX.ar.trust = 'النقاط والإنجازات تُحسب وتُحفظ على الخادم فقط بعد التحقق من إجاباتك.'; TX.en.trust = 'Points and achievements are calculated and stored on the server only, after your answers are verified.';
  TX.ar.compPts = 'نقاط لوحة المتصدرين'; TX.en.compPts = 'Leaderboard points';
  TX.ar.legacyN = 'تقدم قديم غير موثّق'; TX.en.legacyN = 'Old unverified progress';
  TX.ar.legacyH = 'التقدم القديم محفوظ لكنه لا يمنح نقاطاً ولا إنجازات ولا يدخل لوحة المتصدرين.'; TX.en.legacyH = 'Old progress is kept, but it grants no points or achievements and is not on the leaderboard.';
  function lang() { return (document.documentElement.lang || 'ar').slice(0, 2) === 'en' ? 'en' : 'ar'; }
  function t(k) { return (TX[lang()] || TX.ar)[k] || k; }
  function errMsg(e) {
    var m = String((e && (e.message || e.error_description)) || e || '').toLowerCase(), c = e && (e.code || e.status);
    if (/invalid login|invalid credentials/.test(m)) return t('eCred');
    if (/already registered|already been registered|user_already_exists/.test(m) || c === 'user_already_exists') return t('eExists');
    if (/not confirmed|email_not_confirmed/.test(m)) return t('eConfirm');
    if (/rate limit|too many|over_email_send_rate/.test(m) || c === 429) return t('eRate');
    if (/weak|at least|password should/.test(m)) return t('ePassWeak');
    if (/fetch|network|failed to load|timeout/.test(m)) return t('eNet');
    return t('eGen');
  }

  /* ---------- جلسة سابقة (قراءة متزامنة لمعرّف المستخدم فقط، يتحقق منها Supabase بعد قليل) ---------- */
  function storedUid() {
    try {
      var ref = String(cfg.url || '').replace(/^https?:\/\//, '').split('.')[0], raw = localStorage.getItem('sb-' + ref + '-auth-token');
      if (!raw) return null; var o = JSON.parse(raw); return (o && o.user && o.user.id) || null;
    } catch (e) { return null; }
  }
  function uid() { return resolved ? (user ? user.id : null) : storedUid(); }

  /* ---------- بقايا طابور الإصدار القديم (v1): تُقرأ فقط لتُنقل كتقدم «غير موثّق»، ولا يُرسل منها أي نقاط ---------- */
  function qKey() { var u = uid(); return u ? 'cv-pending:' + u : null; }
  function qGet() { var k = qKey(); if (!k) return []; try { var a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function qClear() { var k = qKey(); if (k) try { localStorage.removeItem(k); } catch (e) {} }

  /* ---------- طبقة الاتصال: تصنيف الأخطاء (شبكة / جلسة / خادم) + محاولة تجديد جلسة واحدة ---------- */
  var CODES = /not_authenticated|attempt_closed|attempt_expired|bad_attempt|out_of_order|bad_answer|bad_request|too_fast|rate_limited|incomplete|no_questions|unknown_challenge|bad_items/;
  function classify(e) {
    var m = String((e && (e.message || e.details || e.hint)) || e || ''), c = e && (e.code || e.status), mm = m.match(CODES), code = mm ? mm[0] : '', kind = 'server';
    if (code === 'not_authenticated' || c === 'PGRST301' || c === 401 || c === '28000' || /jwt|not authenticated/i.test(m)) kind = 'auth';
    else if (!code && (/fetch|network|failed to load|load failed|timeout|abort/i.test(m) || c === 0 || (typeof c === 'number' && c >= 500))) kind = 'network';
    return { kind: kind, code: code, message: m };
  }
  function rpc(name, args) {
    if (!sb) return Promise.reject({ kind: 'auth', code: 'not_authenticated', message: 'no client' });
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.reject({ kind: 'network', code: '', message: 'offline' });
    function call() {
      return sb.rpc(name, args).then(function (r) { if (r.error) throw classify(r.error); return r.data; },
        function (e) { throw (e && e.kind) ? e : classify(e || 'network'); });
    }
    return call().catch(function (e) {
      if (e.kind !== 'auth') throw e;
      return sb.auth.refreshSession().then(function (r) { if (r.error || !r.data || !r.data.session) throw e; return call(); }, function () { throw e; });
    });
  }

  /* ---------- واجهة برمجية ---------- */
  function emit(u) { listeners.slice().forEach(function (fn) { try { fn(u); } catch (e) { console.error(e); } }); updBtn(); }
  var A = window.CV_ACCOUNT = {
    enabled: enabled, uid: uid, user: function () { return user; },
    onChange: function (fn) { listeners.push(fn); if (resolved) setTimeout(function () { fn(user); }, 0); },
    snapshot: function () { return rpc('cv_get_snapshot'); },
    startAttempt: function (id) { return rpc('cv_start_attempt', { p_challenge: id }); },
    answer: function (attempt, i, ans) { return rpc('cv_submit_answer', { p_attempt: attempt, p_q: i, p_answer: ans }); },
    finish: function (attempt) { return rpc('cv_finish_attempt', { p_attempt: attempt }); },
    importLegacy: function (items) { return rpc('cv_import_legacy', { p_items: items }); },
    legacyQueue: qGet, clearLegacyQueue: qClear, open: function (m) { openModal(m); },
    lang: lang, client: function () { return sb; }, avatar: function () { return avatarVal; }, displayName: function () { return dispName(); }, get presets() { return PRESETS; }, avatarEl: function (v, s, n) { return avatarEl(v, s, n); },
    setAvatar: function (v) { avatarVal = v || null; updBtn(); }, setName: function (n) { if (user) user.user_metadata = Object.assign({}, user.user_metadata, { display_name: n }); updBtn(); }
  };

  /* ---------- الصورة الشخصية: صور جاهزة (SVG داخلي) أو صورة مرفوعة data:image ---------- */
  var PRESETS = ['astronaut', 'rocket', 'saturn', 'earth', 'moon', 'comet', 'star', 'sun', 'satellite', 'alien', 'telescope', 'galaxy'];
  var BG = { astronaut: ['#3a5ba8', '#162244'], rocket: ['#ff8a1f', '#7a2a0c'], saturn: ['#c9a25a', '#3b2a12'], earth: ['#2a74d6', '#0b2a55'], moon: ['#6b778f', '#222a3a'], comet: ['#34d3ff', '#0d2a4a'],
    star: ['#ffd24d', '#7a4a00'], sun: ['#ffb21e', '#8a2c00'], satellite: ['#5a6ea0', '#141c33'], alien: ['#3df0a0', '#0b3a2c'], telescope: ['#9a7bff', '#251a52'], galaxy: ['#ff7aa8', '#2a1245'] };
  var GLYPH = {
    astronaut: '<circle cx="32" cy="32" r="17" fill="#eef3ff"/><rect x="21" y="25" width="22" height="15" rx="7" fill="#101a33"/><path d="M24 29c3-3 8-3 10-2" stroke="#7fb4ff" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="26" y="47" width="12" height="5" rx="2" fill="#cfd8f0"/>',
    rocket: '<path d="M32 10c8 6 10 16 8 28H24c-2-12 0-22 8-28z" fill="#eef3ff"/><circle cx="32" cy="27" r="4.5" fill="#34d3ff"/><path d="M24 38l-7 8 8-2zM40 38l7 8-8-2z" fill="#ff5a5a"/><path d="M28 40h8l-4 12z" fill="#ffd24d"/>',
    saturn: '<circle cx="32" cy="32" r="12" fill="#f3d38a"/><ellipse cx="32" cy="32" rx="24" ry="7" fill="none" stroke="#fff3c9" stroke-width="3" transform="rotate(-18 32 32)"/><path d="M22 28c6-3 14-3 20 0" stroke="#d9a94a" stroke-width="2" fill="none"/>',
    earth: '<circle cx="32" cy="32" r="20" fill="#3b8cff"/><path d="M20 22c6-3 10 0 9 6-2 4-8 3-10 8-3-3-4-10 1-14zM37 36c5-2 9 1 8 6-2 4-7 5-10 2-2-3-1-6 2-8z" fill="#52d17a"/>',
    moon: '<circle cx="32" cy="32" r="20" fill="#cfd5e3"/><circle cx="25" cy="26" r="4.5" fill="#aab2c4"/><circle cx="39" cy="35" r="6" fill="#aab2c4"/><circle cx="28" cy="42" r="3" fill="#aab2c4"/>',
    comet: '<path d="M10 52 40 26" stroke="#9fe6ff" stroke-width="10" stroke-linecap="round" opacity=".35"/><path d="M14 46 40 26" stroke="#d9f6ff" stroke-width="5" stroke-linecap="round" opacity=".7"/><circle cx="42" cy="24" r="9" fill="#fff"/>',
    star: '<path d="M32 9l6.6 14 15.4 2-11.3 10.6 2.9 15.2L32 43.4 18.4 50.8l2.9-15.2L10 25l15.4-2z" fill="#fff3a8" stroke="#ffe07a" stroke-width="2" stroke-linejoin="round"/>',
    sun: '<circle cx="32" cy="32" r="12" fill="#fff0a0"/><g stroke="#fff0a0" stroke-width="3.5" stroke-linecap="round"><path d="M32 8v8M32 48v8M8 32h8M48 32h8M15 15l6 6M43 43l6 6M49 15l-6 6M21 43l-6 6"/></g>',
    satellite: '<rect x="25" y="25" width="14" height="14" rx="2" fill="#dfe6f5" transform="rotate(45 32 32)"/><rect x="6" y="27" width="14" height="10" fill="#4f8cff" transform="rotate(45 13 32)"/><rect x="44" y="27" width="14" height="10" fill="#4f8cff" transform="rotate(45 51 32)"/><circle cx="32" cy="32" r="3" fill="#ffb21e"/>',
    alien: '<path d="M32 12c12 0 18 10 15 20-2 8-8 16-15 16S19 40 17 32c-3-10 3-20 15-20z" fill="#7dffb8"/><ellipse cx="24" cy="30" rx="5" ry="8" fill="#0a1a12" transform="rotate(20 24 30)"/><ellipse cx="40" cy="30" rx="5" ry="8" fill="#0a1a12" transform="rotate(-20 40 30)"/>',
    telescope: '<rect x="12" y="22" width="30" height="11" rx="3" fill="#e8ecff" transform="rotate(-25 27 28)"/><rect x="36" y="14" width="10" height="13" rx="2" fill="#b9c2e0" transform="rotate(-25 41 20)"/><path d="M30 34l-9 18M30 34l9 18M30 34v18" stroke="#cfd8f0" stroke-width="3" stroke-linecap="round"/>',
    galaxy: '<path d="M32 32c0-8 10-10 14-5 5 7-3 17-13 17-12 0-19-12-13-21 8-12 26-7 26 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/><circle cx="32" cy="32" r="4" fill="#fff0a0"/><circle cx="14" cy="14" r="1.6" fill="#fff"/><circle cx="52" cy="48" r="1.6" fill="#fff"/><circle cx="50" cy="14" r="1.2" fill="#fff"/>'
  };
  var avSeq = 0, avatarVal = null;
  function presetSVG(k) {
    var c = BG[k] || BG.star, id = 'pav' + (++avSeq);
    return '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true"><defs><radialGradient id="' + id + '" cx=".3" cy=".25" r="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></radialGradient></defs><circle cx="32" cy="32" r="32" fill="url(#' + id + ')"/>' + (GLYPH[k] || '') + '</svg>';
  }
  /* عنصر الصورة: صورة مرفوعة (img) أو صورة جاهزة (svg) أو الحرف الأول؛ لا نستعمل innerHTML إلا مع نصوص SVG الثابتة أعلاه */
  function avatarEl(v, size, name) {
    var w = mk('span', 'av-i'); w.style.width = w.style.height = size + 'px';
    if (typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v)) { var im = document.createElement('img'); im.alt = ''; im.src = v; im.draggable = false; w.appendChild(im); }
    else if (typeof v === 'string' && /^p:[a-z0-9-]{1,24}$/.test(v) && GLYPH[v.slice(2)]) w.innerHTML = presetSVG(v.slice(2));
    else { w.classList.add('ltr'); w.textContent = String(name || dispName() || '?').trim().charAt(0).toUpperCase() || '?'; w.style.fontSize = Math.round(size * 0.46) + 'px'; }
    return w;
  }
  function loadProfile() {
    if (!sb || !user) return; var id = user.id;
    sb.from('cv_profiles').select('display_name,avatar').eq('id', id).maybeSingle().then(function (r) {
      if (r.error && user && user.id === id) {                       // عمود avatar غير موجود بعد (لم يُشغَّل ملف 04): نقرأ الاسم فقط
        return sb.from('cv_profiles').select('display_name').eq('id', id).maybeSingle().then(function (r2) { if (r2.data && r2.data.display_name && user && user.id === id) { user.user_metadata = Object.assign({}, user.user_metadata, { display_name: r2.data.display_name }); updBtn(); } });
      }
      if (!user || user.id !== id || r.error || !r.data) return; avatarVal = r.data.avatar || null;
      if (r.data.display_name) { user.user_metadata = Object.assign({}, user.user_metadata, { display_name: r.data.display_name }); }
      updBtn();
    }, function () {});
  }
  var profLoading = null;
  function ensureProfile() {
    if (window.CV_PROFILE) return Promise.resolve(window.CV_PROFILE);
    if (profLoading) return profLoading;
    profLoading = new Promise(function (res, rej) {
      var base = (document.currentScript && document.currentScript.src || SELF || '').replace(/[^\/]*$/, '');
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'cv-profile.css'; document.head.appendChild(l);
      var s = document.createElement('script'); s.src = base + 'cv-profile.js'; s.onload = function () { res(window.CV_PROFILE); }; s.onerror = function () { profLoading = null; rej(new Error('profile module')); }; document.head.appendChild(s);
    });
    return profLoading;
  }

  var ACH_T = {"first": ["★", "الخطوة الأولى", "First step"], "five": ["✦", "مستكشف", "Explorer"], "fifteen": ["✹", "رحّالة الكواكب", "Planet traveller"], "perfect": ["◎", "إصابة تامة", "Perfect score"], "perfect5": ["◉", "خمس علامات كاملة", "Five perfect scores"], "lvl-b": ["Ⅰ", "أتقنت المبتدئ", "Beginner mastered"], "lvl-i": ["Ⅱ", "أتقنت المتوسط", "Intermediate mastered"], "lvl-a": ["Ⅲ", "أتقنت المتقدم", "Advanced mastered"], "orders": ["⇅", "سيّد الترتيب", "Order master"], "moons": ["☾", "صائد الأقمار", "Moon hunter"], "puzzles": ["▦", "بنّاء الصور", "Picture builder"], "m1": ["①", "أتممت المهمة 1", "Mission 1 complete"], "m2": ["②", "أتممت المهمة 2", "Mission 2 complete"], "m3": ["③", "أتممت المهمة 3", "Mission 3 complete"], "m4": ["④", "أتممت المهمة 4", "Mission 4 complete"], "allm": ["🚀", "قائد المهمات", "Mission commander"], "p500": ["500", "500 نقطة", "500 points"], "p1500": ["1.5K", "1500 نقطة", "1500 points"]};   // عناوين الإنجازات (مطابقة لـ challenges-data.js)
  /* ---------- أيقونة الحساب (أعلى يمين الصفحة) + القائمة ---------- */
  var btn = null, menu = null;
  function dispName() { if (!user) return ''; var m = user.user_metadata || {}; return (m.display_name || (user.email || '').split('@')[0] || '').slice(0, 24); }
  var SVG_USER = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4.8 20c.9-3.7 3.9-5.6 7.2-5.6s6.3 1.9 7.2 5.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  function mountBtn() {
    if (document.getElementById('acct-btn')) return;                 // لا أيقونة مكررة إن وُجد نظام حسابات في الصفحة
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'acct-btn'; btn.className = 'acct-fab';
    btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function (e) { e.stopPropagation(); toggleMenu(); });
    document.body.appendChild(btn); document.body.classList.add('cv-acct'); watchPages();
    document.addEventListener('click', function (e) { if (menu && !menu.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    updBtn();
  }
  /* موضع الأيقونة: ثابتة أعلى اليمين في كل الصفحات، وداخل تجربة الاستكشاف ثلاثية الأبعاد تدخل شريط الأدوات
     كأول زر فيه فلا تغطي أي أداة تحكم. يُعاد الوضع عند تبدّل الصفحة. */
  var inBar = false;
  function place() {
    if (!btn) return;
    var sol = document.getElementById('solar-page'), grp = sol && sol.classList.contains('is-active') ? sol.querySelector('.toolbar__group') : null;
    if (grp) { if (btn.parentNode !== grp) grp.insertBefore(btn, grp.firstChild); inBar = true; btn.className = 'icon-btn acct-in-bar'; }
    else { if (btn.parentNode !== document.body) document.body.appendChild(btn); inBar = false; btn.className = 'acct-fab'; }
    updBtn(); if (menu) posMenu();
  }
  function posMenu() {
    if (!menu || !btn) return; var r = btn.getBoundingClientRect(), w = menu.offsetWidth || 270, vw = document.documentElement.clientWidth;
    var left = (r.left + r.width / 2 > vw / 2) ? r.right - w : r.left; left = Math.max(8, Math.min(vw - w - 8, left));
    menu.style.left = left + 'px'; menu.style.right = 'auto'; menu.style.top = Math.round(r.bottom + 8) + 'px';
  }
  function watchPages() {
    var mo = new MutationObserver(function () { place(); });
    ['landing-page', 'hub-page', 'solar-page'].forEach(function (id) { var n = document.getElementById(id); if (n) mo.observe(n, { attributes: true, attributeFilter: ['class', 'aria-hidden'] }); });
    window.addEventListener('resize', function () { if (menu) posMenu(); });
    place();
  }
  function updBtn() {
    if (!btn) return; btn.textContent = ''; btn.setAttribute('aria-label', t('accIcon'));
    btn.classList.toggle('in', !!user);
    if (user) {
      var s = mk('span', 'av'); s.appendChild(avatarEl(avatarVal, inBar ? 26 : 34)); btn.appendChild(s);
      btn.appendChild(mk('span', 'dot')); btn.title = dispName() || t('account');
    } else { btn.innerHTML = SVG_USER; btn.title = enabled ? t('signin') : t('off'); }
  }
  function closeMenu() { if (menu) { menu.remove(); menu = null; if (btn) btn.setAttribute('aria-expanded', 'false'); } }
  function toggleMenu() { if (menu) return closeMenu(); closeModal(); openMenu(); }
  function item(txt, fn, cls) { var b = mk('button', 'mi' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.onclick = function (e) { e.stopPropagation(); closeMenu(); fn(); }; return b; }
  function openMenu() {
    menu = mk('div', 'acct-menu'); menu.setAttribute('role', 'menu');
    if (!enabled) { menu.appendChild(mk('p', 'mh', t('off'))); }
    else if (!user) {
      menu.appendChild(mk('p', 'mh', t('guest')));
      menu.appendChild(item(t('signin'), function () { openModal('in'); }));
      menu.appendChild(item(t('signup'), function () { openModal('up'); }, 'alt'));
    } else {
      var h = mk('div', 'mh2'); h.appendChild(avatarEl(avatarVal, 44)); var hw = mk('div', 'mt'); hw.appendChild(mk('b', null, dispName())); hw.appendChild(mk('span', null, user.email || '')); h.appendChild(hw); menu.appendChild(h);
      menu.appendChild(item(t('menuProfile'), function () { openModal('acct'); }));
      menu.appendChild(item(t('menuProg'), function () { openModal('prog'); }));
      menu.appendChild(item(t('menuAch'), function () { openModal('ach'); }));
      menu.appendChild(item(t('signout'), function () { sb.auth.signOut(); }, 'out'));   // الخروج لا يحذف شيئاً: البيانات محفوظة في حسابك
    }
    document.body.appendChild(menu); posMenu(); btn.setAttribute('aria-expanded', 'true');
    var f = menu.querySelector('button'); if (f) f.focus();
  }

  /* ---------- النافذة ---------- */
  var back = null, mode = 'in';
  function closeModal() { if (back) { back.remove(); back = null; document.removeEventListener('keydown', onKey); } }
  function onKey(e) { if (e.key === 'Escape') closeModal(); }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function openModal(m) {
    closeModal(); mode = m || (user ? 'acct' : 'in');
    if (user && (mode === 'acct' || mode === 'prog' || mode === 'ach')) {            // الواجهات الكبيرة للملف والنقاط والإنجازات
      ensureProfile().then(function (P) { if (user) P.open(mode); }, function () { openSmall(m); }); return;
    }
    openSmall(m);
  }
  function openSmall(m) {
    closeModal(); mode = m || (user ? 'acct' : 'in');
    back = mk('div', 'acct-back'); back.addEventListener('mousedown', function (e) { if (e.target === back) closeModal(); });
    var box = mk('div', 'acct'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); back.appendChild(box); document.body.appendChild(back); document.addEventListener('keydown', onKey);
    render(box);
  }
  function field(box, id, label, type, ac) {
    box.appendChild(Object.assign(mk('label', null, label), { htmlFor: id }));
    var i = mk('input'); i.id = id; i.type = type; i.autocomplete = ac; i.required = true; box.appendChild(i); return i;
  }
  function msg(box, kind, text) { var o = box.querySelector('.msg'); if (o) o.remove(); if (!text) return; var m = mk('p', 'msg ' + kind, text); m.setAttribute('role', kind === 'err' ? 'alert' : 'status'); box.appendChild(m); }
  function render(box) {
    box.textContent = ''; var x = mk('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', t('close')); x.onclick = closeModal; box.appendChild(x);
    if (!enabled) { box.appendChild(mk('h2', null, t('signin'))); box.appendChild(mk('p', 'sub', t('off'))); return; }
    if (mode === 'acct') return renderAcct(box);
    if (mode === 'prog' || mode === 'ach') return renderData(box);
    if (mode === 'newpass') return renderNewPass(box);
    var signup = mode === 'up';
    box.appendChild(mk('h2', null, signup ? t('h2') : t('h1'))); box.appendChild(mk('p', 'sub', signup ? t('sub2') : t('sub1')));
    var tabs = mk('div', 'acct-tabs'), b1 = mk('button', signup ? '' : 'on', t('signin')), b2 = mk('button', signup ? 'on' : '', t('signup')); b1.type = b2.type = 'button';
    b1.onclick = function () { mode = 'in'; render(box); }; b2.onclick = function () { mode = 'up'; render(box); }; tabs.appendChild(b1); tabs.appendChild(b2); box.appendChild(tabs);
    var form = mk('form'); form.noValidate = true; box.appendChild(form);
    var nm = signup ? field(form, 'acct-name', t('name'), 'text', 'nickname') : null; if (nm) nm.maxLength = 40;
    var em = field(form, 'acct-email', t('email'), 'email', 'email'), pw = field(form, 'acct-pass', t('pass'), 'password', signup ? 'new-password' : 'current-password');
    var go = mk('button', 'go', signup ? t('go2') : t('go1')); go.type = 'submit'; form.appendChild(go);
    if (!signup) { var fg = mk('button', 'lnk', t('forgot')); fg.type = 'button'; fg.onclick = function () { reset(form, em, go); }; form.appendChild(fg); }
    form.onsubmit = function (e) {
      e.preventDefault(); var email = em.value.trim(), pass = pw.value;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return msg(form, 'err', t('needEmail'));
      if (pass.length < 8) return msg(form, 'err', t('needPass'));
      var name = nm ? nm.value.trim() : ''; if (signup && (name.length < 2 || name.length > 40)) return msg(form, 'err', t('needName'));
      go.disabled = true; msg(form, 'ok', t('busy'));
      var p = signup ? sb.auth.signUp({ email: email, password: pass, options: { data: { display_name: name }, emailRedirectTo: location.origin + location.pathname } }) : sb.auth.signInWithPassword({ email: email, password: pass });
      p.then(function (r) {
        go.disabled = false; if (r.error) return msg(form, 'err', errMsg(r.error));
        if (signup && (!r.data.session || (r.data.user && r.data.user.identities && !r.data.user.identities.length))) {
          if (r.data.user && r.data.user.identities && !r.data.user.identities.length) return msg(form, 'err', t('eExists'));
          return msg(form, 'ok', t('confirmMail'));
        }
        closeModal();
      }, function (e2) { go.disabled = false; msg(form, 'err', errMsg(e2)); });
    };
    setTimeout(function () { (nm || em).focus(); }, 30);
  }
  function reset(form, em, go) {
    var email = em.value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return msg(form, 'err', t('needEmail'));
    go.disabled = true; sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }).then(function (r) { go.disabled = false; msg(form, r.error ? 'err' : 'ok', r.error ? errMsg(r.error) : t('resetSent')); }, function (e) { go.disabled = false; msg(form, 'err', errMsg(e)); });
  }
  function renderNewPass(box) {
    box.appendChild(mk('h2', null, t('newpass'))); var form = mk('form'); form.noValidate = true; box.appendChild(form);
    var pw = field(form, 'acct-np', t('newpass'), 'password', 'new-password'), go = mk('button', 'go', t('savepass')); go.type = 'submit'; form.appendChild(go);
    form.onsubmit = function (e) { e.preventDefault(); if (pw.value.length < 8) return msg(form, 'err', t('needPass')); go.disabled = true;
      sb.auth.updateUser({ password: pw.value }).then(function (r) { go.disabled = false; if (r.error) return msg(form, 'err', errMsg(r.error)); msg(form, 'ok', t('passSaved')); setTimeout(closeModal, 1200); }, function (e2) { go.disabled = false; msg(form, 'err', errMsg(e2)); }); };
  }
  function renderAcct(box) {
    box.appendChild(mk('h2', null, t('account')));
    [[t('email'), user.email || ''], [t('name'), dispName()]].forEach(function (r) { var d = mk('div', 'row'); d.appendChild(mk('span', null, r[0])); d.appendChild(mk('b', null, r[1])); box.appendChild(d); });
    var st = mk('p', 'sub', t('trust')); st.style.marginTop = '10px'; box.appendChild(st);
    var form = mk('form'); form.noValidate = true; box.appendChild(form);
    var nm = field(form, 'acct-name2', t('name'), 'text', 'nickname'); nm.maxLength = 40; nm.value = dispName(); nm.required = false;
    var sv = mk('button', 'go ghost', t('saveName')); sv.type = 'submit'; form.appendChild(sv);
    form.onsubmit = function (e) { e.preventDefault(); var n = nm.value.trim(); if (n.length < 2 || n.length > 40) return msg(form, 'err', t('needName')); sv.disabled = true;
      sb.from('cv_profiles').update({ display_name: n }).eq('id', user.id).then(function (r) {
        if (r.error) { sv.disabled = false; return msg(form, 'err', errMsg(r.error)); }
        return sb.auth.updateUser({ data: { display_name: n } }).then(function () { sv.disabled = false; msg(form, 'ok', t('nameSaved')); updBtn(); }); }, function (e2) { sv.disabled = false; msg(form, 'err', errMsg(e2)); }); };
    var rs = mk('button', 'lnk', t('reset')); rs.type = 'button'; rs.onclick = function () { rs.disabled = true; sb.auth.resetPasswordForEmail(user.email, { redirectTo: location.origin + location.pathname }).then(function (r) { rs.disabled = false; msg(form, r.error ? 'err' : 'ok', r.error ? errMsg(r.error) : t('resetSent')); }, function (e) { rs.disabled = false; msg(form, 'err', errMsg(e)); }); }; form.appendChild(rs);
    var so = mk('button', 'go ghost', t('signout')); so.type = 'button'; so.onclick = function () { so.disabled = true; sb.auth.signOut().then(function () { closeModal(); }, function () { so.disabled = false; }); }; box.appendChild(so);
  }

  function renderData(box) {
    var isProg = mode === 'prog'; box.appendChild(mk('h2', null, isProg ? t('menuProg') : t('menuAch')));
    var body = mk('div'); body.appendChild(mk('p', 'sub', t('loading'))); box.appendChild(body);
    A.snapshot().then(function (s) {
      if (!back || !body.isConnected) return; body.textContent = '';
      var P = s.progress || [], done = P.filter(function (p) { return p.completed; }).length, perf = P.filter(function (p) { return p.bestPct === 100; }).length, att = P.reduce(function (a, p) { return a + (p.attempts || 0); }, 0);
      if (isProg) {
        [[t('points'), s.points || 0], [t('compPts'), s.pointsCompetitive || 0], [t('done'), done], [t('perfect'), perf], [t('attempts'), att], [t('legacyN'), (s.legacy || []).length]].forEach(function (r) { var d = mk('div', 'row'); d.appendChild(mk('span', null, r[0])); d.appendChild(mk('b', null, String(r[1]))); body.appendChild(d); });
        body.appendChild(mk('p', 'sub', t('legacyH')).cloneNode(true)); body.lastChild.style.marginTop = '10px';
        var go = mk('a', 'go ghost', t('openCh')); go.href = 'challenges.html'; go.style.cssText = 'display:block;text-align:center;text-decoration:none;box-sizing:border-box'; body.appendChild(go);
      } else {
        var ids = Object.keys(s.achievements || {}); if (!ids.length) body.appendChild(mk('p', 'sub', t('noAch')));
        ids.forEach(function (id) { var a = ACH_T[id]; if (!a) return; var d = mk('div', 'row'); d.appendChild(mk('span', null, a[0] + '  ' + (lang() === 'en' ? a[2] : a[1]))); body.appendChild(d); });
      }
    }).catch(function () { if (body.isConnected) { body.textContent = ''; body.appendChild(mk('p', 'msg err', t('loadErr'))); } });
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    mountBtn();
    new MutationObserver(function () { updBtn(); if (menu) { closeMenu(); } if (back) { var b = back.firstChild; if (b) render(b); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    if (!enabled) { resolved = true; console.warn('[CodeVerse] الحساب غير مفعّل: ضع الـ Publishable Key في cv-config.js'); emit(null); return; }
    sb = lib.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    sb.auth.onAuthStateChange(function (ev, session) {
      setTimeout(function () {                       // لا نستدعي Supabase داخل الـ callback مباشرة (تفادي التعليق)
        user = session ? session.user : null; var id = user ? user.id : null, first = !resolved; resolved = true;
        if (ev === 'PASSWORD_RECOVERY') openModal('newpass');
        if (first || id !== lastUid) { lastUid = id; avatarVal = null; emit(user); if (user) loadProfile(); if (!user && window.CV_PROFILE) window.CV_PROFILE.close(); } else updBtn();
      }, 0);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();