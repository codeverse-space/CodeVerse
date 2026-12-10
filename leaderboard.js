/* CodeVerse — لوحة الترتيب. تعرض نقاطاً أكّدها الخادم فقط؛ لا نقاط محلية ولا ضيوف. كل بيانات المستخدمين تُرسم عبر textContent أو CV_ACCOUNT.avatarEl (المُحقَّق). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var LANGKEY = 'cv-enc-lang', lang = 'ar';
  try { var sl = window.CV_LANG ? CV_LANG.get() : localStorage.getItem(LANGKEY); if (sl === 'en' || sl === 'ar') lang = sl; } catch (e) {}
  var T = {
    ar: { title: 'لوحة الترتيب', sub: 'أفضل المستكشفين حسب النقاط الموثّقة من الخادم (تحديات الاختبار فقط). المشاركة اختيارية.', refresh: 'تحديث', refreshing: 'جارٍ التحديث…',
      loading: 'جارٍ تحميل الترتيب…', empty: 'لا يوجد مشاركون بعد. كن أول من يظهر هنا: أكمل تحديات، ثم فعّل «أظهرني في لوحة الترتيب» من ملفك الشخصي.',
      err: 'تعذّر تحميل لوحة الترتيب. تحقق من اتصالك بالإنترنت ثم حاول مجدداً.', retry: 'إعادة المحاولة', off: 'لوحة الترتيب تحتاج إلى تفعيل الحسابات (إعداد Supabase) على هذا الموقع.',
      pts: 'نقطة', rank: 'المرتبة', tie: 'تعادل', you: 'أنت', nav: { ch: 'التحديات', enc: 'الموسوعة', home: 'الرئيسية' },
      guest: 'سجّل الدخول لترى ترتيبك. النقاط التي تُحتسب هي النقاط الموثّقة في حسابك فقط.', login: 'تسجيل الدخول',
      meIn: 'ترتيبك', meOf: 'من', meOut: 'ترتيبك بين المشاركين', meNoPts: 'لم تجمع نقاطاً موثّقة بعد. أكمل تحديات الاختبار لتظهر في اللوحة.',
      meOptOut: 'أنت غير ظاهر للآخرين. هذا ترتيبك التقديري لو شاركت (يراه أنت فقط). فعّل المشاركة من ملفك الشخصي.', profile: 'افتح ملفي الشخصي', meOutTop: 'أنت خارج أفضل 100 حالياً.',
      foot: 'الترتيب: النقاط الأعلى أولاً، والمتعادلون يشتركون في المرتبة نفسها ويُرتّبون أبجدياً. لا تُعرض الإيميلات أو أي بيانات خاصة. الأسماء يختارها أصحابها.', total: 'المشاركون' },
    en: { title: 'Leaderboard', sub: 'Top explorers by server-verified points (quiz-type challenges only). Taking part is optional.', refresh: 'Refresh', refreshing: 'Refreshing…',
      loading: 'Loading the leaderboard…', empty: 'No one has joined yet. Be the first: complete challenges, then turn on “Show me on the leaderboard” in your profile.',
      err: 'Could not load the leaderboard. Check your connection and try again.', retry: 'Try again', off: 'The leaderboard needs accounts (Supabase setup) to be enabled on this site.',
      pts: 'pts', rank: 'Rank', tie: 'tied', you: 'You', nav: { ch: 'Challenges', enc: 'Encyclopedia', home: 'Home' },
      guest: 'Sign in to see your rank. Only the verified points in your account are counted.', login: 'Sign in',
      meIn: 'Your rank', meOf: 'of', meOut: 'Your rank among participants', meNoPts: 'You have no verified points yet. Complete quiz-type challenges to appear on the board.',
      meOptOut: 'You are hidden from others. This is your hypothetical rank if you joined (only you can see it). Turn participation on in your profile.', profile: 'Open my profile', meOutTop: 'You are currently outside the top 100.',
      foot: 'Ranking: highest points first; tied users share the same rank and are listed alphabetically. Emails and private data are never shown. Names are chosen by their owners.', total: 'Participants' }
  };
  function t(k) { return T[lang][k]; }
  var A = window.CV_ACCOUNT, data = null, busy = false, seq = 0;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function num(n) { try { return Number(n).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US'); } catch (e) { return String(n); } }
  function setState(kind, msg, retry) {
    var s = $('lb-state'); s.textContent = ''; if (!kind) { s.hidden = true; return; }
    s.hidden = false; s.className = 'lb-state' + (kind === 'err' ? ' err' : ''); s.appendChild(el('p', null, msg));
    if (retry) { var b = el('button', 'lb-btn', t('retry')); b.type = 'button'; b.onclick = load; s.appendChild(b); }
  }
  function applyStatic() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = t('title') + ' — CodeVerse';
    $('lb-title').textContent = t('title'); $('lb-sub').textContent = t('sub'); $('lb-foot').textContent = t('foot');
    $('nav-ch').textContent = t('nav').ch; $('nav-enc').textContent = t('nav').enc; $('nav-home').textContent = t('nav').home;
    $('lb-refresh').textContent = busy ? t('refreshing') : t('refresh');
  }
  function validRows(d) {
    if (!d || !Array.isArray(d.rows)) return [];
    return d.rows.filter(function (r) { return r && typeof r.name === 'string' && isFinite(r.points) && isFinite(r.rank) && typeof r.pid === 'string'; });
  }
  /* بطاقة/صف: الاسم عبر textContent فقط */
  var photoHolders = {};
  function avatarFor(r, size) {
    var w = A.avatarEl(r.avatar || null, size, r.name);
    if (r.photo) { (photoHolders[r.pid] = photoHolders[r.pid] || []).push({ w: w, size: size, name: r.name }); }
    return w;
  }
  function tieSet(rows) { var c = {}; rows.forEach(function (r) { c[r.rank] = (c[r.rank] || 0) + 1; }); return c; }
  function render() {
    photoHolders = {};
    var rows = validRows(data), ties = tieSet(rows), pod = $('lb-podium'), list = $('lb-list');
    pod.textContent = ''; list.textContent = '';
    var top = rows.filter(function (r) { return r.rank <= 3; }).slice(0, 3), isMeRow = function (r) { return !!(data.me && data.me.participating && data.me.pid && data.me.pid === r.pid); };
    /* المنصّة: أول ثلاثة صفوف بالترتيب (بغضّ النظر عن التعادل) كي تكون ثلاثة دائماً إن وُجدت */
    top = rows.slice(0, 3);
    if (top.length) {
      var order = top.length === 3 ? [top[1], top[0], top[2]] : top.length === 2 ? [top[1], top[0]] : [top[0]];
      order.forEach(function (r) {
        var c = el('article', 'lb-pod r' + Math.min(r.rank, 3) + (isMeRow(r) ? ' me' : ''));
        c.appendChild(el('span', 'medal', '#' + r.rank)); c.appendChild(avatarFor(r, r === top[0] ? 84 : 66));
        c.appendChild(el('div', 'nm', r.name)); c.lastChild.title = r.name; c.appendChild(el('div', 'pt', num(r.points) + ' ' + t('pts')));
        if (ties[r.rank] > 1) c.appendChild(el('div', 'lb-tie', t('tie')));
        pod.appendChild(c);
      });
      pod.hidden = false;
    } else pod.hidden = true;
    rows.slice(3).forEach(function (r) {
      var li = el('li', 'lb-row' + (isMeRow(r) ? ' me' : '')); li.appendChild(el('span', 'rk', '#' + r.rank)); li.appendChild(avatarFor(r, 42));
      var nm = el('span', 'nm', r.name); nm.title = r.name; li.appendChild(nm);
      if (ties[r.rank] > 1) li.appendChild(el('span', 'lb-tie', t('tie')));
      li.appendChild(el('span', 'pt', num(r.points) + ' ' + t('pts'))); list.appendChild(li);
    });
    if (!rows.length) setState('empty', t('empty')); else setState(null);
    renderMe(rows.length); loadPhotos(rows);
  }
  function renderMe(n) {
    var m = $('lb-me'); m.textContent = ''; m.hidden = false;
    var me = data && data.me;
    if (!me) { m.appendChild(el('span', null, t('guest'))); if (A && A.enabled) { var b = el('button', 'lb-btn', t('login')); b.type = 'button'; b.onclick = function () { A.open(); }; m.appendChild(b); } return; }
    if (!(me.points > 0)) { m.appendChild(el('span', null, t('meNoPts'))); return; }
    var rank = me.rank == null ? 1 : me.rank, b2 = el('b', null, '#' + rank);
    m.appendChild(el('span', null, (me.participating ? t('meIn') : t('meOut')) + ': ')); m.lastChild.appendChild(b2);
    m.appendChild(el('span', null, ' · ' + num(me.points) + ' ' + t('pts')));
    if (data.total) m.appendChild(el('span', null, ' · ' + t('total') + ': ' + num(data.total)));
    if (!me.participating) { m.appendChild(el('p', 'lb-me-note', t('meOptOut'))); var pb = el('button', 'lb-btn', t('profile')); pb.type = 'button'; pb.onclick = function () { A.open(); }; m.appendChild(pb); }
    else if (me.rank > 100 || rowsLen() === 0 || me.rank > rowsLen() && rowsLen() >= 100) m.appendChild(el('p', 'lb-me-note', t('meOutTop')));
  }
  function rowsLen() { return validRows(data).length; }
  /* صور المشاركين المرفوعة: على دفعات ≤ 24 معرّفاً عاماً، وتُتحقَّق داخل avatarEl */
  function loadPhotos(rows) {
    var pids = rows.filter(function (r) { return r.photo; }).map(function (r) { return r.pid; }), my = seq;
    for (var i = 0; i < pids.length; i += 24) (function (chunk) {
      A.client().rpc('cv_leaderboard_avatars', { p_ids: chunk }).then(function (res) {
        if (my !== seq || res.error || !res.data || typeof res.data !== 'object') return;
        chunk.forEach(function (pid) { var v = res.data[pid]; if (typeof v !== 'string') return;
          (photoHolders[pid] || []).forEach(function (h) { var nw = A.avatarEl(v, h.size, h.name); if (h.w.parentNode) h.w.parentNode.replaceChild(nw, h.w); h.w = nw; }); });
      }, function () {});
    })(pids.slice(i, i + 24));
  }
  function load() {
    if (!A || !A.enabled || !A.client()) { setState('err', t('off'), false); $('lb-refresh').disabled = true; return; }
    if (busy) return; busy = true; var my = ++seq; $('lb-refresh').disabled = true; applyStatic();
    if (!data) setState('load', t('loading'));
    var done = function () { busy = false; $('lb-refresh').disabled = false; applyStatic(); };
    var fail = function () { if (my !== seq) return; done(); if (data) { render(); var s = $('lb-state'); s.hidden = false; s.className = 'lb-state err'; s.textContent = t('err'); } else { $('lb-podium').hidden = true; $('lb-me').hidden = true; setState('err', t('err'), true); } };
    Promise.resolve(A.client().rpc('cv_leaderboard', { p_limit: 100 })).then(function (res) {
      if (my !== seq) return;
      if (res.error || !res.data || !Array.isArray(res.data.rows)) return fail();
      data = res.data; done(); render();
    }, fail);
  }
  $('lb-refresh').onclick = load;
  if (window.CV_LANG) CV_LANG.onChange(function (l) { lang = l; applyStatic(); if (data) render(); });
  if (A && A.onChange) { var first = true; A.onChange(function () { if (first) { first = false; load(); } else { data = null; load(); } }); } else load();
  document.addEventListener('visibilitychange', function () { if (!document.hidden && data) load(); });
  applyStatic();
  /* نجوم الخلفية */
  (function () {
    var cv = $('stars'), cx = cv.getContext && cv.getContext('2d'); if (!cx) return; var W, H, st = [], raf = 0;
    function size() { var r = window.devicePixelRatio || 1; W = cv.width = innerWidth * r; H = cv.height = innerHeight * r; st = []; for (var i = 0; i < 140; i++) st.push({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.4 + .3) * r, s: Math.random() * 2 + .5, p: Math.random() * 6 }); }
    function tick(ts) { cx.globalAlpha = 1; cx.fillStyle = '#02040a'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#fff'; for (var i = 0; i < st.length; i++) { var s = st[i]; cx.globalAlpha = .45 + .45 * Math.sin(ts / 1000 * s.s + s.p); cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.283); cx.fill(); } raf = requestAnimationFrame(tick); }
    size(); addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) raf = requestAnimationFrame(tick); });
    raf = requestAnimationFrame(tick);
  })();
})();