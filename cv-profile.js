/* CODEVERSE — مركز الملف الشخصي (يُحمَّل عند الحاجة من cv-account.js).
   ثلاث واجهات كبيرة: الملف الشخصي (الصورة والاسم والبريد وكلمة المرور) / النقاط والتقدم / الإنجازات والشارات.
   لا يكتب نقاطاً ولا إنجازات: يقرأها من لقطة الخادم فقط. الصورة تجميلية وتُحفظ في cv_profiles.avatar (ملف SQL رقم 04). */
(function () {
  'use strict';
  var A = window.CV_ACCOUNT; if (!A) return;
  var ACH = [["first","★","الخطوة الأولى","First step","أكمل أول تحدٍّ.","Complete your first challenge."],["five","✦","مستكشف","Explorer","أكمل 5 تحديات.","Complete 5 challenges."],["fifteen","✹","رحّالة الكواكب","Planet traveller","أكمل 15 تحدياً.","Complete 15 challenges."],["perfect","◎","إصابة تامة","Perfect score","احصل على 100% في تحدٍّ.","Score 100% on a challenge."],["perfect5","◉","خمس علامات كاملة","Five perfect scores","احصل على 100% في 5 تحديات.","Score 100% on 5 challenges."],["lvl-b","Ⅰ","أتقنت المبتدئ","Beginner mastered","أكمل كل تحديات المستوى المبتدئ.","Complete every Beginner challenge."],["lvl-i","Ⅱ","أتقنت المتوسط","Intermediate mastered","أكمل كل تحديات المستوى المتوسط.","Complete every Intermediate challenge."],["lvl-a","Ⅲ","أتقنت المتقدم","Advanced mastered","أكمل كل تحديات المستوى المتقدم.","Complete every Advanced challenge."],["orders","⇅","سيّد الترتيب","Order master","أكمل كل تحديات ترتيب الكواكب والأقمار.","Complete all ordering challenges."],["moons","☾","صائد الأقمار","Moon hunter","أكمل كل تحديات مطابقة الأقمار.","Complete all moon-matching challenges."],["puzzles","▦","بنّاء الصور","Picture builder","أكمل كل ألغاز تركيب الصور.","Complete all picture puzzles."],["m1","①","أتممت المهمة 1","Mission 1 complete","أكمل خطوات المهمة الأولى.","Finish all steps of Mission 1."],["m2","②","أتممت المهمة 2","Mission 2 complete","أكمل خطوات المهمة الثانية.","Finish all steps of Mission 2."],["m3","③","أتممت المهمة 3","Mission 3 complete","أكمل خطوات المهمة الثالثة.","Finish all steps of Mission 3."],["m4","④","أتممت المهمة 4","Mission 4 complete","أكمل خطوات المهمة الرابعة.","Finish all steps of Mission 4."],["allm","🚀","قائد المهمات","Mission commander","أتمم المهمات الأربع.","Complete all four missions."],["p500","500","500 نقطة","500 points","اجمع 500 نقطة.","Earn 500 points."],["p1500","1.5K","1500 نقطة","1500 points","اجمع 1500 نقطة.","Earn 1500 points."]];
  var TX = {
    ar: {
      lbH: 'لوحة الترتيب', lbSub: 'اختياري. عند التفعيل يظهر اسمك المعروض وصورتك ونقاطك الموثّقة للجميع في لوحة الترتيب. لا يظهر بريدك أبداً.', lbOn: 'أظهرني في لوحة الترتيب', lbWarn: 'تنبيه: اسمك الحالي قد يكون مأخوذاً من بريدك. غيّره من «اسم العرض» قبل التفعيل إن أردت.', lbSaved: 'تم تحديث إعداد الخصوصية.', lbFail: 'تعذّر حفظ الإعداد. حاول لاحقاً.', lbOpen: 'افتح لوحة الترتيب', lbYes: 'مفعّل: أنت ظاهر للجميع', lbNo: 'غير مفعّل: أنت مخفي',
      tabAcct: 'ملفي الشخصي', tabProg: 'النقاط والتقدم', tabAch: 'الإنجازات', close: 'إغلاق', loading: 'جارٍ التحميل…', loadErr: 'تعذّر تحميل بياناتك الآن. تحقق من الاتصال ثم أعد المحاولة.', retry: 'أعد المحاولة',
      pic: 'الصورة الشخصية', picSub: 'اختر صورة جاهزة أو ارفع صورتك الخاصة.', upload: 'رفع صورة', removePic: 'إزالة الصورة', picSaved: 'تم حفظ الصورة.', picRemoved: 'تمت إزالة الصورة.',
      picBad: 'اختر ملف صورة (JPG أو PNG أو WebP).', picBig: 'الصورة كبيرة جداً. اختر صورة أصغر من 8 ميغابايت.', picFail: 'تعذّر حفظ الصورة. حاول مرة أخرى لاحقاً.',
      nameH: 'اسم العرض', nameL: 'الاسم', saveName: 'حفظ الاسم', nameSaved: 'تم حفظ الاسم.', needName: 'الاسم من حرفين إلى 40 حرفاً.',
      mailH: 'البريد الإلكتروني', mailCur: 'بريدك الحالي', mailNew: 'البريد الجديد', saveMail: 'تغيير البريد', needMail: 'أدخل بريداً صحيحاً مختلفاً عن الحالي.',
      mailSent: 'أرسلنا رسالة تأكيد إلى بريدك الجديد. اضغط الرابط فيها لإتمام التغيير. قد يُطلب منك تأكيد الرسالة التي تصل إلى بريدك القديم أيضاً، ويبقى القديم فعّالاً حتى تكتمل العملية.',
      passH: 'كلمة المرور', passCur: 'كلمة المرور الحالية', passNew: 'كلمة المرور الجديدة', passNew2: 'أعد كتابة الجديدة', savePass: 'تغيير كلمة المرور',
      needPass: 'كلمة المرور الجديدة 8 أحرف على الأقل.', passDiff: 'كلمتا المرور الجديدتان غير متطابقتين.', needCur: 'أدخل كلمة المرور الحالية.', badCur: 'كلمة المرور الحالية غير صحيحة.', passSaved: 'تم تغيير كلمة المرور.',
      signout: 'تسجيل الخروج', signoutNote: 'تسجيل الخروج لا يحذف شيئاً: نقاطك وتقدمك وإنجازاتك محفوظة في حسابك.', busy: 'لحظة…', gen: 'حدث خطأ غير متوقع. حاول مرة أخرى.', net: 'تعذّر الاتصال بالخادم. تحقق من الإنترنت.',
      points: 'نقاطك الموثّقة', outOf: 'من', rank: 'رتبتك', toNext: function (n, r) { return 'تبقّى ' + n + ' نقطة لتصبح «' + r + '»'; }, topRank: 'وصلت إلى أعلى رتبة. أنت أسطورة!',
      done: 'تحديات مكتملة', perfect: 'علامات كاملة', attempts: 'محاولات', comp: 'نقاط لوحة المتصدرين', compNote: 'الألغاز لا تدخل هنا لأن الخادم لا يستطيع إثبات حلّها بشرياً.',
      lvlH: 'التقدم حسب المستوى', catH: 'التقدم حسب النوع', lvB: 'مبتدئ', lvI: 'متوسط', lvA: 'متقدم', legacy: 'لديك تقدم قديم غير موثّق (', legacy2: ' تحدٍّ): محفوظ ويفتح لك المستويات، لكنه لا يمنح نقاطاً ولا إنجازات.',
      go: 'اذهب إلى التحديات', trust: 'كل رقم هنا جاء من الخادم بعد التحقق من إجاباتك.',
      achH: 'شاراتك', achCount: 'شارة مكتسبة', locked: 'مقفلة', earned: 'اكتسبتها', soon: 'استمر…',
      ranks: ['متدرّب فضاء', 'مستكشف', 'ملّاح', 'قبطان', 'عالم فلك', 'أسطورة الكون'],
      cats: { quiz: 'اختبارات', order: 'ترتيب الكواكب', match: 'اكتشاف الأقمار', measure: 'المقاييس الفلكية', puzzle: 'تركيب الصور', explore: 'استكشاف الكواكب', mission: 'مهمات المجموعة الشمسية' }
    },
    en: {
      lbH: 'Leaderboard', lbSub: 'Optional. When on, your display name, picture and verified points are shown publicly on the leaderboard. Your email is never shown.', lbOn: 'Show me on the leaderboard', lbWarn: 'Note: your current name may come from your email. Change it under “Display name” before turning this on if you prefer.', lbSaved: 'Privacy setting updated.', lbFail: 'Could not save the setting. Please try again later.', lbOpen: 'Open the leaderboard', lbYes: 'On: you are visible to everyone', lbNo: 'Off: you are hidden',
      tabAcct: 'My profile', tabProg: 'Points & progress', tabAch: 'Achievements', close: 'Close', loading: 'Loading…', loadErr: 'Could not load your data right now. Check your connection and try again.', retry: 'Try again',
      pic: 'Profile picture', picSub: 'Pick a ready-made picture or upload your own.', upload: 'Upload photo', removePic: 'Remove picture', picSaved: 'Picture saved.', picRemoved: 'Picture removed.',
      picBad: 'Choose an image file (JPG, PNG or WebP).', picBig: 'That image is too large. Choose one under 8 MB.', picFail: 'Could not save the picture. Please try again later.',
      nameH: 'Display name', nameL: 'Name', saveName: 'Save name', nameSaved: 'Name saved.', needName: 'The name must be 2 to 40 characters.',
      mailH: 'Email address', mailCur: 'Your current email', mailNew: 'New email', saveMail: 'Change email', needMail: 'Enter a valid email that is different from the current one.',
      mailSent: 'We sent a confirmation message to your new email. Click the link in it to finish the change. You may also be asked to confirm the message sent to your old address; the old email stays active until the change is complete.',
      passH: 'Password', passCur: 'Current password', passNew: 'New password', passNew2: 'Repeat the new password', savePass: 'Change password',
      needPass: 'The new password must be at least 8 characters.', passDiff: 'The two new passwords do not match.', needCur: 'Enter your current password.', badCur: 'The current password is incorrect.', passSaved: 'Password changed.',
      signout: 'Sign out', signoutNote: 'Signing out deletes nothing: your points, progress and achievements stay saved in your account.', busy: 'One moment…', gen: 'Something went wrong. Please try again.', net: 'Could not reach the server. Check your internet connection.',
      points: 'Your verified points', outOf: 'of', rank: 'Your rank', toNext: function (n, r) { return n + ' more points to become “' + r + '”'; }, topRank: 'You reached the top rank. You are a legend!',
      done: 'Challenges completed', perfect: 'Perfect scores', attempts: 'Attempts', comp: 'Leaderboard points', compNote: 'Puzzles are not counted here because the server cannot prove a human solved them.',
      lvlH: 'Progress by level', catH: 'Progress by type', lvB: 'Beginner', lvI: 'Intermediate', lvA: 'Advanced', legacy: 'You have old unverified progress (', legacy2: ' challenges): it is kept and unlocks levels, but it grants no points or achievements.',
      go: 'Go to the challenges', trust: 'Every number here came from the server after your answers were verified.',
      achH: 'Your badges', achCount: 'badges earned', locked: 'Locked', earned: 'Earned', soon: 'Keep going…',
      ranks: ['Space Cadet', 'Explorer', 'Navigator', 'Captain', 'Astronomer', 'Cosmic Legend'],
      cats: { quiz: 'Quizzes', order: 'Planet order', match: 'Moon discovery', measure: 'Cosmic measurements', puzzle: 'Picture puzzles', explore: 'Planet exploration', mission: 'Solar System missions' }
    }
  };
  var RANK_AT = [0, 5, 20, 45, 75, 95];            // نسبة مئوية من مجموع النقاط
  var TONES = ['#ffb21e', '#34d3ff', '#3df0a0', '#ff7aa8', '#b48cff', '#ff8a1f'];
  function lang() { return A.lang(); }
  function t(k) { var L = TX[lang()] || TX.ar; return L[k] != null ? L[k] : k; }
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function countUp(node, to, suffix, ms) {
    suffix = suffix || ''; if (reduce || !window.requestAnimationFrame) { node.textContent = to + suffix; return; }
    var t0 = null; ms = ms || 1100; node.textContent = '0' + suffix;
    (function step(ts) { if (!node.isConnected) return; if (t0 == null) t0 = ts; var k = Math.min(1, (ts - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      node.textContent = Math.round(to * e) + suffix; if (k < 1) requestAnimationFrame(step); })(performance.now());
  }

  var root = null, tab = 'acct', snap = null, cat = null, loadSeq = 0;
  function close() { if (root) { root.remove(); root = null; document.body.classList.remove('pc-open'); document.removeEventListener('keydown', onKey); } }
  function onKey(e) { if (e.key === 'Escape') close(); }

  function open(which) {
    var u = A.user(); if (!u) return;
    tab = which === 'prog' || which === 'ach' ? which : 'acct';
    if (root) root.remove(); snap = null;
    root = mk('div', 'pc'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', t('tabAcct'));
    document.body.appendChild(root); document.body.classList.add('pc-open'); document.addEventListener('keydown', onKey);
    build(); loadData();
  }

  function build() {
    var u = A.user(); root.textContent = '';
    root.appendChild(mk('div', 'pc-sky'));
    var x = mk('button', 'pc-x', '×'); x.type = 'button'; x.setAttribute('aria-label', t('close')); x.onclick = close; root.appendChild(x);
    var wrap = mk('div', 'pc-wrap'); root.appendChild(wrap);
    var hero = mk('header', 'pc-hero'); wrap.appendChild(hero);
    var ring = mk('div', 'pc-ring'); ring.appendChild(A.avatarEl(A.avatar(), 150)); hero.appendChild(ring);
    var info = mk('div', 'pc-info'); hero.appendChild(info);
    info.appendChild(mk('h2', 'pc-name', A.displayName()));
    info.appendChild(mk('p', 'pc-mail', u.email || ''));
    var chips = mk('div', 'pc-chips'); chips.id = 'pc-chips'; info.appendChild(chips);
    var tabs = mk('nav', 'pc-tabs'); tabs.setAttribute('role', 'tablist'); wrap.appendChild(tabs);
    [['acct', 'tabAcct', '👤'], ['prog', 'tabProg', '📈'], ['ach', 'tabAch', '🏆']].forEach(function (d) {
      var b = mk('button', 'pc-tab' + (tab === d[0] ? ' on' : '')); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', tab === d[0] ? 'true' : 'false');
      b.appendChild(mk('span', 'ic', d[2])); b.appendChild(mk('span', null, t(d[1])));
      b.onclick = function () { tab = d[0]; build(); renderBody(); fillChips(); }; tabs.appendChild(b);
    });
    var body = mk('main', 'pc-body'); body.id = 'pc-body'; wrap.appendChild(body);
    renderBody(); fillChips();
  }

  function rankInfo(points, max) {
    var pct = max ? points / max * 100 : 0, i = 0; RANK_AT.forEach(function (r, k) { if (pct >= r) i = k; });
    var L = TX[lang()] || TX.ar, next = i < RANK_AT.length - 1 ? Math.ceil(RANK_AT[i + 1] / 100 * max) : null;
    return { i: i, name: L.ranks[i], next: next, nextName: next != null ? L.ranks[i + 1] : '', need: next != null ? Math.max(0, next - points) : 0 };
  }
  function fillChips() {
    var c = document.getElementById('pc-chips'); if (!c) return; c.textContent = '';
    if (!snap) return;
    var r = rankInfo(snap.s.points || 0, snap.max);
    var a = mk('span', 'pc-chip rank', '★ ' + r.name); a.style.setProperty('--tone', TONES[r.i % TONES.length]); c.appendChild(a);
    c.appendChild(mk('span', 'pc-chip', '⭐ ' + (snap.s.points || 0) + ' ' + (lang() === 'ar' ? 'نقطة' : 'pts')));
    c.appendChild(mk('span', 'pc-chip', '🏅 ' + Object.keys(snap.s.achievements || {}).length + '/' + ACH.length));
  }

  function loadData() {
    var my = ++loadSeq;
    Promise.all([A.snapshot(), A.client().from('cv_catalog').select('id,cat,level,points')]).then(function (r) {
      if (my !== loadSeq || !root) return; if (r[1].error) throw r[1].error;
      var cat2 = r[1].data || [], max = cat2.reduce(function (s, c) { return s + c.points; }, 0);
      snap = { s: r[0], cat: cat2, max: max }; fillChips(); if (tab !== 'acct') renderBody();
    }).catch(function () { if (my !== loadSeq || !root) return; snap = { err: true }; if (tab !== 'acct') renderBody(); });
  }

  function renderBody() {
    var b = document.getElementById('pc-body'); if (!b) return; b.textContent = ''; b.className = 'pc-body tab-' + tab;
    if (tab === 'acct') return renderAcct(b);
    if (!snap) { b.appendChild(mk('p', 'pc-load', t('loading'))); return; }
    if (snap.err) { b.appendChild(mk('p', 'pc-msg err', t('loadErr'))); var rb = mk('button', 'pc-btn', t('retry')); rb.type = 'button'; rb.onclick = function () { snap = null; renderBody(); loadData(); }; b.appendChild(rb); return; }
    if (tab === 'prog') renderProg(b); else renderAch(b);
  }

  /* ---------- أدوات النماذج ---------- */
  function card(parent, title, sub) { var c = mk('section', 'pc-card'); c.appendChild(mk('h3', null, title)); if (sub) c.appendChild(mk('p', 'pc-sub', sub)); parent.appendChild(c); c.style.setProperty('--i', parent.children.length); return c; }
  function field(parent, id, label, type, ac) { var l = mk('label', null, label); l.htmlFor = id; parent.appendChild(l); var i = mk('input'); i.id = id; i.type = type; i.autocomplete = ac; parent.appendChild(i); return i; }
  function say(c, kind, text) { var o = c.querySelector('.pc-msg'); if (o) o.remove(); if (!text) return; var m = mk('p', 'pc-msg ' + kind, text); m.setAttribute('role', kind === 'err' ? 'alert' : 'status'); c.appendChild(m); }
  function errText(e) {
    var m = String((e && (e.message || e.error_description)) || e || '').toLowerCase();
    if (/fetch|network|failed to load|load failed/.test(m)) return t('net');
    if (/same|different/.test(m) && /password/.test(m)) return lang() === 'ar' ? 'كلمة المرور الجديدة يجب أن تختلف عن الحالية.' : 'The new password must be different from the current one.';
    if (/password/.test(m) && /(at least|weak|short)/.test(m)) return t('needPass');
    if (/already|registered|exists/.test(m)) return lang() === 'ar' ? 'هذا البريد مستعمل في حساب آخر.' : 'This email is already used by another account.';
    if (/rate|too many|429/.test(m)) return lang() === 'ar' ? 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.' : 'Too many attempts. Wait a bit and try again.';
    return t('gen');
  }

  /* ---------- الملف الشخصي ---------- */
  function renderAcct(b) {
    var u = A.user(), sb = A.client();
    // الصورة
    var c1 = card(b, t('pic'), t('picSub')), grid = mk('div', 'pc-avs'); c1.appendChild(grid);
    function refreshAvatars() { var cur = A.avatar(); Array.prototype.forEach.call(grid.children, function (el) { el.classList.toggle('on', el.dataset.v === cur); });
      var r = root && root.querySelector('.pc-ring'); if (r) { r.textContent = ''; r.appendChild(A.avatarEl(cur, 150)); } }
    function save(v, okMsg) {
      say(c1, 'ok', t('busy'));
      sb.from('cv_profiles').update({ avatar: v }).eq('id', u.id).select('avatar').then(function (r) {
        if (r.error || !r.data || !r.data.length) { say(c1, 'err', r.error && /fetch|network/i.test(r.error.message || '') ? t('net') : t('picFail')); return; }
        A.setAvatar(v); refreshAvatars(); say(c1, 'ok', okMsg);
      }, function () { say(c1, 'err', t('net')); });
    }
    A.presets.forEach(function (k) { var v = 'p:' + k, bt = mk('button', 'pc-av'); bt.type = 'button'; bt.dataset.v = v; bt.setAttribute('aria-label', k); bt.appendChild(A.avatarEl(v, 64)); bt.onclick = function () { save(v, t('picSaved')); }; grid.appendChild(bt); });
    refreshAvatars();
    var row = mk('div', 'pc-row'); c1.appendChild(row);
    var up = mk('button', 'pc-btn', '⬆ ' + t('upload')); up.type = 'button'; var fi = mk('input'); fi.type = 'file'; fi.accept = 'image/jpeg,image/png,image/webp'; fi.hidden = true;
    up.onclick = function () { fi.click(); }; row.appendChild(up); row.appendChild(fi);
    var rm = mk('button', 'pc-btn ghost', t('removePic')); rm.type = 'button'; rm.onclick = function () { save(null, t('picRemoved')); }; row.appendChild(rm);
    fi.onchange = function () {
      var f = fi.files && fi.files[0]; fi.value = ''; if (!f) return;
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return say(c1, 'err', t('picBad'));
      if (f.size > 8 * 1024 * 1024) return say(c1, 'err', t('picBig'));
      var url = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var S = 192, cv = document.createElement('canvas'); cv.width = cv.height = S; var cx = cv.getContext('2d'), m = Math.min(im.width, im.height);
        cx.fillStyle = '#0a1019'; cx.fillRect(0, 0, S, S); cx.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S); URL.revokeObjectURL(url);
        var q = 0.86, d = cv.toDataURL('image/jpeg', q); while (d.length > 45000 && q > 0.4) { q -= 0.1; d = cv.toDataURL('image/jpeg', q); }
        if (d.length > 45000) return say(c1, 'err', t('picBig')); save(d, t('picSaved'));
      };
      im.onerror = function () { URL.revokeObjectURL(url); say(c1, 'err', t('picBad')); }; im.src = url;
    };
    // الاسم
    var c2 = card(b, t('nameH')), f2 = mk('form'); f2.noValidate = true; c2.appendChild(f2);
    var nm = field(f2, 'pc-name2', t('nameL'), 'text', 'nickname'); nm.maxLength = 40; nm.value = A.displayName();
    var s2 = mk('button', 'pc-btn', t('saveName')); s2.type = 'submit'; f2.appendChild(s2);
    f2.onsubmit = function (e) { e.preventDefault(); var n = nm.value.trim(); if (n.length < 2 || n.length > 40) return say(c2, 'err', t('needName')); s2.disabled = true; say(c2, 'ok', t('busy'));
      sb.from('cv_profiles').update({ display_name: n }).eq('id', u.id).select('id').then(function (r) {
        if (r.error || !r.data || !r.data.length) { s2.disabled = false; return say(c2, 'err', errText(r.error)); }
        return sb.auth.updateUser({ data: { display_name: n } }).then(function () { s2.disabled = false; A.setName(n); say(c2, 'ok', t('nameSaved')); var h = root && root.querySelector('.pc-name'); if (h) h.textContent = n; });
      }, function (e2) { s2.disabled = false; say(c2, 'err', errText(e2)); }); };
    // البريد
    var c3 = card(b, t('mailH')), f3 = mk('form'); f3.noValidate = true; c3.appendChild(f3);
    var cur = mk('p', 'pc-sub'); cur.appendChild(document.createTextNode(t('mailCur') + ': ')); cur.appendChild(mk('b', null, u.email || '')); f3.appendChild(cur);
    var em = field(f3, 'pc-email', t('mailNew'), 'email', 'email'); var s3 = mk('button', 'pc-btn', t('saveMail')); s3.type = 'submit'; f3.appendChild(s3);
    f3.onsubmit = function (e) { e.preventDefault(); var v = em.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || v.toLowerCase() === String(u.email || '').toLowerCase()) return say(c3, 'err', t('needMail'));
      s3.disabled = true; say(c3, 'ok', t('busy'));
      sb.auth.updateUser({ email: v }, { emailRedirectTo: location.origin + location.pathname }).then(function (r) { s3.disabled = false; if (r.error) return say(c3, 'err', errText(r.error)); em.value = ''; say(c3, 'ok', t('mailSent')); }, function (e2) { s3.disabled = false; say(c3, 'err', errText(e2)); }); };
    // كلمة المرور
    var c4 = card(b, t('passH')), f4 = mk('form'); f4.noValidate = true; c4.appendChild(f4);
    var p0 = field(f4, 'pc-p0', t('passCur'), 'password', 'current-password'), p1 = field(f4, 'pc-p1', t('passNew'), 'password', 'new-password'), p2 = field(f4, 'pc-p2', t('passNew2'), 'password', 'new-password');
    var s4 = mk('button', 'pc-btn', t('savePass')); s4.type = 'submit'; f4.appendChild(s4);
    f4.onsubmit = function (e) { e.preventDefault();
      if (!p0.value) return say(c4, 'err', t('needCur')); if (p1.value.length < 8) return say(c4, 'err', t('needPass')); if (p1.value !== p2.value) return say(c4, 'err', t('passDiff'));
      s4.disabled = true; say(c4, 'ok', t('busy'));
      sb.auth.signInWithPassword({ email: u.email, password: p0.value }).then(function (r) {
        if (r.error) { s4.disabled = false; return say(c4, 'err', /invalid|credentials/i.test(r.error.message || '') ? t('badCur') : errText(r.error)); }
        return sb.auth.updateUser({ password: p1.value }).then(function (r2) { s4.disabled = false; if (r2.error) return say(c4, 'err', errText(r2.error)); p0.value = p1.value = p2.value = ''; say(c4, 'ok', t('passSaved')); });
      }, function (e2) { s4.disabled = false; say(c4, 'err', errText(e2)); }); };
    // لوحة الترتيب (اختياري، مُعطّل افتراضياً)
    var c5 = card(b, t('lbH'), t('lbSub')), lr = mk('label', 'pc-opt'), cb = mk('input'); cb.type = 'checkbox'; cb.disabled = true; cb.className = 'pc-sw'; var tw = mk('span', 'pc-opt-w'), st = mk('span', 'pc-opt-s'); tw.appendChild(mk('span', 'pc-opt-t', t('lbOn'))); tw.appendChild(st); lr.appendChild(tw); lr.appendChild(cb);
    function paint() { st.textContent = cb.checked ? t('lbYes') : t('lbNo'); st.className = 'pc-opt-s ' + (cb.checked ? 'on' : 'off'); } c5.appendChild(lr);
    c5.appendChild(mk('p', 'pc-sub', t('lbWarn'))); var lk = mk('a', 'pc-btn ghost', t('lbOpen')); lk.href = 'leaderboard.html'; c5.appendChild(lk);
    sb.from('cv_profiles').select('show_in_leaderboard').eq('id', u.id).maybeSingle().then(function (r) { if (!r.error && r.data) { cb.checked = !!r.data.show_in_leaderboard; cb.disabled = false; paint(); } }, function () {});
    paint();
    var lbBusy = false;
    cb.onchange = function () {
      if (lbBusy) return; lbBusy = true; var want = cb.checked; paint(); cb.disabled = true; say(c5, 'ok', t('busy'));
      function fin(msg, bad, real) { lbBusy = false; cb.disabled = false; if (typeof real === 'boolean') cb.checked = real; paint(); say(c5, bad ? 'err' : 'ok', msg); }
      sb.from('cv_profiles').update({ show_in_leaderboard: want }).eq('id', u.id).then(function (r) {
        if (r.error) { var c = r.error.code || r.error.message || ''; return fin(errText(r.error) + ' [' + String(c).slice(0, 40) + ']', true, !want); }
        /* لا نعتمد على ما يُرجعه التحديث نفسه: نقرأ القيمة المحفوظة فعلاً ونعرضها */
        return sb.from('cv_profiles').select('show_in_leaderboard').eq('id', u.id).maybeSingle().then(function (r2) {
          var saved = (!r2.error && r2.data) ? !!r2.data.show_in_leaderboard : null;
          if (saved === null) return fin(t('lbSaved'), false);
          if (saved !== want) return fin(t('lbFail'), true, saved);
          fin(t('lbSaved'), false, saved);
        }, function () { fin(t('lbSaved'), false); });
      }, function (e) { fin(errText(e), true, !want); });
    };
    // الخروج
    var c5 = card(b, t('signout'), t('signoutNote')); var so = mk('button', 'pc-btn danger', t('signout')); so.type = 'button';
    so.onclick = function () { so.disabled = true; sb.auth.signOut().then(function () { close(); }, function () { so.disabled = false; }); }; c5.appendChild(so);
  }

  /* ---------- النقاط والتقدم ---------- */
  function renderProg(b) {
    var s = snap.s, cat2 = snap.cat, max = snap.max, P = s.progress || [], byId = {}; P.forEach(function (p) { byId[p.id] = p; });
    var pts = s.points || 0, r = rankInfo(pts, max);
    var hero = mk('section', 'pc-pts'); b.appendChild(hero);
    var R = 78, C = 2 * Math.PI * R, ringBox = mk('div', 'pc-gauge');
    ringBox.innerHTML = '<svg viewBox="0 0 190 190" aria-hidden="true"><defs><linearGradient id="pcg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb21e"/><stop offset="1" stop-color="#34d3ff"/></linearGradient></defs>' +
      '<circle cx="95" cy="95" r="' + R + '" class="bg"/><circle cx="95" cy="95" r="' + R + '" class="fg" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '" transform="rotate(-90 95 95)"/></svg>';
    var mid = mk('div', 'mid'); var big = mk('b', null, '0'); mid.appendChild(big); mid.appendChild(mk('span', null, t('outOf') + ' ' + max)); ringBox.appendChild(mid); hero.appendChild(ringBox);
    var side = mk('div', 'pc-pside'); hero.appendChild(side);
    side.appendChild(mk('p', 'pc-k', t('rank'))); var rn = mk('h3', 'pc-rank', '★ ' + r.name); rn.style.setProperty('--tone', TONES[r.i % TONES.length]); side.appendChild(rn);
    var bar = mk('div', 'pc-bar'), fill = mk('i'); bar.appendChild(fill); side.appendChild(bar);
    side.appendChild(mk('p', 'pc-sub', r.next != null ? (TX[lang()] || TX.ar).toNext(r.need, r.nextName) : t('topRank')));
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      var pct = max ? Math.min(1, pts / max) : 0; ringBox.querySelector('.fg').style.strokeDashoffset = (C * (1 - pct)).toFixed(1);
      var lo = RANK_AT[r.i] / 100 * max, hi = r.next != null ? r.next : max, k = hi > lo ? Math.min(1, (pts - lo) / (hi - lo)) : 1; fill.style.width = Math.round(k * 100) + '%'; countUp(big, pts, '', 1300); }); });
    var done = P.filter(function (p) { return p.completed; }).length, perf = P.filter(function (p) { return p.bestPct === 100; }).length, att = P.reduce(function (a, p) { return a + (p.attempts || 0); }, 0);
    var tiles = mk('div', 'pc-tiles'); b.appendChild(tiles);
    [['🎯', t('done'), done, '/' + cat2.length], ['💯', t('perfect'), perf, ''], ['🔁', t('attempts'), att, ''], ['🏁', t('comp'), s.pointsCompetitive || 0, '']].forEach(function (d, i) {
      var tl = mk('div', 'pc-tile'); tl.style.setProperty('--i', i); tl.appendChild(mk('span', 'ic', d[0])); var v = mk('b', null, '0'); tl.appendChild(v); tl.appendChild(mk('span', 'lb', d[1])); tiles.appendChild(tl); countUp(v, d[2], d[3], 1000); });
    b.appendChild(mk('p', 'pc-sub pc-note', t('compNote')));
    function groupBars(titleKey, keyFn, labels, order) {
      var c = card(b, t(titleKey)), g = {};
      cat2.forEach(function (x) { var k = keyFn(x), o = g[k] || (g[k] = { n: 0, d: 0, p: 0, m: 0 }); o.n++; o.m += x.points; var p = byId[x.id]; if (p) { if (p.completed) o.d++; o.p += Math.min(p.best || 0, x.points); } });
      order.forEach(function (k, i) { var o = g[k]; if (!o) return; var rw = mk('div', 'pc-gr'); rw.style.setProperty('--i', i); var h = mk('div', 'h'); h.appendChild(mk('span', null, labels[k] || k)); h.appendChild(mk('em', null, o.d + '/' + o.n + ' · ' + o.p + '/' + o.m));
        var br = mk('div', 'pc-bar'), f = mk('i'); br.appendChild(f); rw.appendChild(h); rw.appendChild(br); c.appendChild(rw); requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.width = Math.round(o.m ? o.p / o.m * 100 : 0) + '%'; }); }); });
    }
    var L = TX[lang()] || TX.ar;
    groupBars('lvlH', function (x) { return x.level; }, { b: L.lvB, i: L.lvI, a: L.lvA }, ['b', 'i', 'a']);
    groupBars('catH', function (x) { return x.cat; }, L.cats, ['quiz', 'order', 'match', 'measure', 'explore', 'puzzle', 'mission']);
    if ((s.legacy || []).length) b.appendChild(mk('p', 'pc-msg warn', t('legacy') + s.legacy.length + t('legacy2')));
    var go = mk('a', 'pc-btn', t('go')); go.href = 'challenges.html'; b.appendChild(go);
    b.appendChild(mk('p', 'pc-sub pc-note', t('trust')));
  }

  /* ---------- الإنجازات والشارات ---------- */
  function badgeSVG(tone, locked) {
    return '<svg viewBox="0 0 100 112" aria-hidden="true"><defs><linearGradient id="bg' + tone.slice(1) + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + tone + '"/><stop offset="1" stop-color="#1b2540"/></linearGradient></defs>' +
      '<path d="M50 3 93 27v58L50 109 7 85V27z" fill="' + (locked ? '#141c2e' : 'url(#bg' + tone.slice(1) + ')') + '" stroke="' + (locked ? '#33415f' : tone) + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M50 12 85 32v48L50 100 15 80V32z" fill="none" stroke="' + (locked ? '#222c44' : 'rgba(255,255,255,.35)') + '" stroke-width="1.5"/></svg>';
  }
  function renderAch(b) {
    var got = snap.s.achievements || {}, n = Object.keys(got).filter(function (k) { return ACH.some(function (a) { return a[0] === k; }); }).length;
    var head = mk('section', 'pc-achhead'); b.appendChild(head); var cnt = mk('b', null, '0'); head.appendChild(cnt); head.appendChild(mk('span', null, '/ ' + ACH.length + ' ' + t('achCount')));
    var bar = mk('div', 'pc-bar'), f = mk('i'); bar.appendChild(f); head.appendChild(bar); countUp(cnt, n, '', 900); requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.width = Math.round(n / ACH.length * 100) + '%'; }); });
    var grid = mk('div', 'pc-badges'), ar = lang() === 'ar'; b.appendChild(grid);
    ACH.forEach(function (a, i) {
      var has = got[a[0]] != null, tone = TONES[i % TONES.length], el = mk('article', 'pc-badge' + (has ? ' on' : ' off')); el.style.setProperty('--i', i); el.style.setProperty('--tone', tone);
      var art = mk('div', 'art'); art.innerHTML = badgeSVG(tone, !has); art.appendChild(mk('span', 'gl', has ? a[1] : '🔒')); if (has) art.appendChild(mk('span', 'shine')); el.appendChild(art);
      el.appendChild(mk('h4', null, ar ? a[2] : a[3])); el.appendChild(mk('p', null, ar ? a[4] : a[5]));
      var st = mk('small', null, has ? t('earned') + ' · ' + new Date(got[a[0]]).toLocaleDateString(ar ? 'ar' : 'en-GB') : t('locked')); el.appendChild(st); grid.appendChild(el);
    });
    b.appendChild(mk('p', 'pc-sub pc-note', t('trust')));
  }

  /* تغيّرت اللغة أثناء الفتح: أعد البناء */
  new MutationObserver(function () { if (root) { build(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  window.CV_PROFILE = { open: open, close: close };
})();