/* CodeVerse — انتقالات سلسة بين صفحات الموقع (تلاشٍ إلى الأسود ثم ظهور تدريجي).
   يُحمَّل في <head> من كل صفحة. لا يعتمد على أي مكتبة. يحترم «تقليل الحركة». */
(function () {
  'use strict';

  /* ---------- «الغلاف» الدائم: يجعل الموسيقى متواصلة فعلاً بين الصفحات ----------
     عند فتح أي صفحة مباشرةً (وليس داخل الغلاف) نستبدلها بصفحة فارغة فيها إطار iframe يعرض الصفحة نفسها.
     الغلاف لا يُعاد تحميله أبداً أثناء التنقل بين الرئيسية والموسوعة، فيبقى عنصر الصوت حياً والأغنية لا تنقطع.
     يعمل على http/https فقط (Live Server وGitHub Pages). على file:// أو مع ?noshell يعمل الموقع كالسابق. */
  var inFrame = false;
  try { inFrame = window.top !== window; } catch (e) { inFrame = true; }
  if (!inFrame && /^https?:$/.test(location.protocol) && !/[?&]noshell\b/.test(location.search) && document.documentElement) {
    var startUrl = location.href;
    try { window.stop(); } catch (e) {}
    document.documentElement.innerHTML = '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>CodeVerse</title>' +
      '<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}#cv-frame{position:fixed;left:0;top:0;width:100%;height:100%;border:0;background:#000}</style></head><body></body>';
    var frame = document.createElement('iframe');
    frame.id = 'cv-frame'; frame.title = 'CodeVerse';
    frame.setAttribute('allow', 'fullscreen; autoplay; clipboard-write'); frame.setAttribute('allowfullscreen', '');
    function sync() {
      try {
        var w = frame.contentWindow, u = w.location.href;
        if (u && u !== 'about:blank' && u !== location.href) history.replaceState(null, '', u);
        var t = w.document && w.document.title; if (t) document.title = t;
      } catch (e) {}
    }
    frame.addEventListener('load', function () { sync(); try { frame.contentWindow.addEventListener('hashchange', sync); } catch (e) {} });
    document.body.appendChild(frame);
    var started = false;
    function go() { if (started) return; started = true; frame.src = startUrl; }
    var sc = document.createElement('script');
    sc.src = new URL('cv-music-core.js', startUrl).href;
    sc.onload = function () {
      try { window.CVShellMusic = window.CVMusic.create(new URL(window.CVMusic.FILE, startUrl).href); window.CVShellMusic.preload(); } catch (e) {}
      go();
    };
    sc.onerror = go;
    document.addEventListener('visibilitychange', function () {   // التبويب نفسه أُخفي/أُظهر (وليس انتقال صفحة)
      var m = window.CVShellMusic; if (!m) return;
      if (document.hidden) m.pause(); else m.resume();
    });
    document.head.appendChild(sc);
    setTimeout(go, 3000);   // أمان: لا ننتظر المحرّك أكثر من ذلك
    return;
  }
  /* ---------- بدء الموسيقى فوراً عند أول تفاعل (دون انتظار تحميل الصفحة الثقيل) ----------
     كان الاستماع للنقرات يبدأ متأخراً (بعد تحميل المشهد ثلاثي الأبعاد) فلا تبدأ الأغنية. هنا نركّبه منذ أول لحظة. */
  if (inFrame) {
    (function () {
      var evs = ['pointerdown', 'pointerup', 'mousedown', 'click', 'keydown', 'touchend'], busy = false;
      function disarm() { evs.forEach(function (n) { document.removeEventListener(n, onGesture, true); }); }
      function onGesture(e) {
        var M; try { M = window.top.CVShellMusic; } catch (x) { M = null; }
        if (!M) { disarm(); return; }
        if (M.isPlaying()) { disarm(); return; }
        if (busy) return;
        if (e.type === 'keydown' && e.key === 'Tab') return;
        if (e.target && e.target.closest && e.target.closest('#cv-music-btn,#music-btn,#solar-music-btn,#hub-music-btn,#cv-music-vol,#volume-slider,#landing-volume')) { disarm(); return; }
        var pref = {}; try { pref = JSON.parse(localStorage.getItem('cv-music') || '{}') || {}; } catch (x) { pref = {}; }
        if (pref.on === false) { disarm(); return; }
        var vol = (pref.v >= 3 && typeof pref.vol === 'number' && isFinite(pref.vol)) ? Math.min(1, Math.max(0, pref.vol)) : 0.65;
        busy = true;
        M.play().then(function () { M.fadeTo(vol, 600); disarm(); }, function () { busy = false; });
      }
      evs.forEach(function (n) { document.addEventListener(n, onGesture, true); });
    })();
  }

  var reduce = false;
  try { reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (reduce) return;

  var root = document.documentElement;
  var st = document.createElement('style');
  st.textContent = 'html{background:#000}#cv-veil{position:fixed;inset:0;z-index:2147483000;background:#000;opacity:1;pointer-events:none;transition:opacity .5s cubic-bezier(.4,0,.2,1)}#cv-veil.out{opacity:0}#cv-veil.in{opacity:1;transition-duration:.32s}';
  root.appendChild(st);
  var veil = document.createElement('div'); veil.id = 'cv-veil'; root.appendChild(veil);

  var leaving = false;
  function reveal() {
    leaving = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { veil.className = 'out'; }); });
  }
  // نكشف الصفحة بعد جاهزية المحتوى، وبحدّ أقصى حتى لا يعلق الأسود إن تأخّر تحميل ثقيل
  var done = false;
  function once() { if (done) return; done = true; reveal(); }
  if (document.readyState === 'complete') once();
  else { window.addEventListener('load', once); setTimeout(once, 1400); }
  // الرجوع بزر المتصفح (bfcache)
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) { veil.className = ''; reveal(); } });

  function internal(a) {
    if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return false;
    var u; try { u = new URL(a.href, location.href); } catch (e) { return false; }
    if (u.origin !== location.origin && u.protocol !== 'file:') return false;
    if (u.protocol === 'file:' && u.pathname === location.pathname && u.hash) return false;
    if (u.pathname === location.pathname && u.search === location.search) return false;   // نفس الصفحة (تغيير hash فقط)
    return /\.html?$|\/$/.test(u.pathname) || u.pathname.indexOf('.') === -1;
  }
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || leaving || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target && ev.target.closest ? ev.target.closest('a') : null;
    if (inFrame && a && a.href && !a.target && !a.hasAttribute('download')) {   // الروابط الخارجية لا تُفتح داخل الإطار (كثير من المواقع تمنعه)
      var xu; try { xu = new URL(a.href, location.href); } catch (e) { xu = null; }
      if (xu && /^https?:$/.test(xu.protocol) && xu.origin !== location.origin) { ev.preventDefault(); window.open(a.href, '_blank', 'noopener'); return; }
    }
    if (!internal(a)) return;
    ev.preventDefault(); leaving = true;
    if (!inFrame) { try { window.dispatchEvent(new Event('cv:leaving')); } catch (e) {} }   // داخل الغلاف لا نخفت الموسيقى: تبقى متواصلة
    veil.className = 'in';
    var go = a.href;
    setTimeout(function () { location.href = go; }, 330);
    setTimeout(function () { leaving = false; }, 2500);   // أمان: لو لم يحدث الانتقال
  }, false);
})();