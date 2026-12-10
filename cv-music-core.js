/* ==========================================================================
   CodeVerse — cv-music-core.js : محرّك الموسيقى المشترك لكل الموقع
   مقطع واحد فقط في الموقع كله: audio/space-alexgrohl.mp3 (موسيقى الموسوعة).

   - تكرار بلا فجوة: قبل نهاية المقطع بنحو 4 ثوانٍ تبدأ نسخة ثانية من المقطع نفسه
     وتتقاطع معه (crossfade بقدرة متساوية)، فلا يسمع المستمع صمتاً ولا قفزة عند الإعادة.
     (إن كان المقطع أقصر من 12 ثانية يُستخدم loop العادي.)
   - مؤثرات (Web Audio): صدى فضائي (reverb مولَّد)، ومرشّح «تنفّس» بطيء يفتح ويغلق،
     وصدى ستيريو خفيف. تعمل عبر http/https فقط؛ على file:// يمنع المتصفح قراءة الصوت
     عبر Web Audio فتُعطَّل المؤثرات تلقائياً ويبقى الصوت الأصلي سليماً.
   - لا يُشغَّل أي شيء قبل استدعاء play() من داخل تفاعل المستخدم.
   الواجهة: CVMusic.create(file) → { play, pause, resume, fadeTo, setLevel, stopNow, isPlaying, fx, onerror }
   ========================================================================== */
(function () {
  'use strict';
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* داخل «الغلاف» (انظر transitions.js): الصفحة لا تملك محرّكاً خاصاً بل وكيلاً للمحرّك الدائم في الصفحة العليا،
     فلا ينقطع الصوت عند الانتقال بين الصفحات. */
  function proxy(P) {
    var api = { fx: false, onerror: null };
    P.onerror = function (e) { if (api.onerror) api.onerror(e); };
    api.play = function () { var r = P.play(); api.fx = !!P.fx; return r; };
    api.preload = function () { if (P.preload) P.preload(); };
    api.fadeTo = function (t, ms, d) { P.fadeTo(t, ms, d); };
    api.setLevel = function (v) { P.setLevel(v); };
    /* إيقاف/استئناف الصوت عند إخفاء التبويب يتولاه الغلاف نفسه؛ أما تغيّر رؤية الإطار أثناء الانتقال بين الصفحات فلا يجب أن يوقف الصوت */
    api.pause = function () {};
    api.resume = function () {};
    api.stopNow = function () { P.stopNow(); };
    api.isPlaying = function () { return P.isPlaying(); };
    return api;
  }

  function create(file) {
    try { if (window.top !== window && window.top.CVShellMusic) return proxy(window.top.CVShellMusic); } catch (e) {}
    var api = { fx: false, onerror: null };
    var els = [new Audio(), new Audio()];
    els.forEach(function (a) { a.preload = 'auto'; a.setAttribute('playsinline', ''); });
    var cur = 0, nextStarted = false, playing = false, level = 0, tick = 0, fadeT = 0, srcSet = false;
    var k = [1, 0];                       // معامل تقاطع كل نسخة
    var ctx = null, fxIn = null, mediaNodes = [];

    function apply() { for (var i = 0; i < 2; i++) { try { els[i].volume = clamp(level * k[i], 0, 1); } catch (e) {} } }

    /* ---------- المؤثرات ---------- */
    function impulse(seconds, decay) {
      var len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) {
        var d = buf.getChannelData(c);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
      return buf;
    }
    /* الهاتف: الصدى (Convolver 4.2 ث) + التأخير المتغذّي ثقيلان على معالجات الهواتف الضعيفة فيتقطّع الصوت؛
       نشغّل المقطع مباشرة بلا مؤثرات على أجهزة اللمس الصغيرة. الحاسوب يبقى كما هو. */
    function lowPower() { try { return window.matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 700; } catch (e) { return false; } }
    function buildFx() {
      if (lowPower()) return false;
      if (!/^https?:$/.test(location.protocol)) return false;      // file:// → بلا مؤثرات (سلامة الصوت)
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      try {
        ctx = new AC();
        var dry = ctx.createGain(); dry.gain.value = 0.82;
        var wet = ctx.createGain(); wet.gain.value = 0.34;
        var conv = ctx.createConvolver(); conv.buffer = impulse(4.2, 2.6);
        var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; lp.Q.value = 0.4;
        var lfo = ctx.createOscillator(), lfoG = ctx.createGain();
        lfo.frequency.value = 0.045; lfoG.gain.value = 2600; lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start();   // «تنفّس» 22 ثانية
        var delay = ctx.createDelay(1.5); delay.delayTime.value = 0.43;
        var fb = ctx.createGain(); fb.gain.value = 0.28;
        var dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2600;
        var echoOut = ctx.createGain(); echoOut.gain.value = 0.16;
        fxIn = ctx.createGain();
        fxIn.connect(dry); fxIn.connect(conv); conv.connect(wet);
        fxIn.connect(delay); delay.connect(dlp); dlp.connect(fb); fb.connect(delay); dlp.connect(echoOut);
        var mix = ctx.createGain();
        dry.connect(mix); wet.connect(mix); echoOut.connect(mix);
        mix.connect(lp); lp.connect(ctx.destination);
        for (var i = 0; i < 2; i++) { var n = ctx.createMediaElementSource(els[i]); n.connect(fxIn); mediaNodes.push(n); }
        return true;
      } catch (e) {
        if (window.console) console.warn('[CodeVerse] تعذّر تفعيل مؤثرات الموسيقى:', e);
        ctx = null; fxIn = null; mediaNodes = [];
        return false;
      }
    }

    /* ---------- التكرار بلا فجوة ---------- */
    function swap() {
      var old = cur; cur = 1 - cur; nextStarted = false;
      try { els[old].pause(); els[old].currentTime = 0; } catch (e) {}
      k[cur] = 1; k[old] = 0; apply();
    }
    var lastSave = 0;
    function savePos() { try { localStorage.setItem('cv-music-pos', JSON.stringify({ t: els[cur].currentTime, at: Date.now() })); } catch (e) {} }
    window.addEventListener('pagehide', function () { if (playing) savePos(); });
    window.addEventListener('cv:leaving', function () { if (playing) savePos(); });
    function loop() {
      if (!playing) return;
      if (Date.now() - lastSave > 1000) { lastSave = Date.now(); savePos(); }
      var a = els[cur], d = a.duration, t = a.currentTime;
      if (!isFinite(d) || d < 12) return;
      var X = Math.min(4, d / 4), rem = d - t;
      if (rem <= X) {
        var n = els[1 - cur];
        if (!nextStarted) {
          nextStarted = true;
          try { n.currentTime = 0; } catch (e) {}
          var p = n.play(); if (p && p.catch) p.catch(function () {});
        }
        var x = clamp(1 - rem / X, 0, 1);                 // 0 → 1 عبر مدة التقاطع
        k[cur] = Math.cos(x * Math.PI / 2); k[1 - cur] = Math.sin(x * Math.PI / 2);
        apply();
        if (rem <= 0.05 || a.ended) swap();
      } else if (k[cur] !== 1) { k[cur] = 1; k[1 - cur] = 0; apply(); }
    }

    function fail(err) { playing = false; clearInterval(tick); if (api.onerror) api.onerror(err); }
    els.forEach(function (a) {
      a.addEventListener('error', function () { if (srcSet) fail({ name: 'MediaError', message: 'الملف غير موجود أو غير قابل للقراءة: ' + file }); });
    });

    /* تحميل مسبق للمقطع (دون تشغيل) كي يبدأ الصوت فور أول تفاعل بلا انتظار */
    function prepare() {
      if (srcSet) return;
      els.forEach(function (a) { a.src = file; }); srcSet = true;
      api.fx = buildFx();
      try { els[0].load(); } catch (e) {}
    }
    api.preload = prepare;
    /* سياق Web Audio يبقى «معلّقاً» قبل أول تفاعل فيصمت الصوت رغم أن العنصر يعمل: نتأكد أنه يعمل فعلاً وإلا نعدّه ممنوعاً */
    function ctxReady() {
      if (!ctx || ctx.state === 'running') return Promise.resolve();
      var r; try { r = ctx.resume(); } catch (e) { r = null; }
      return new Promise(function (ok, no) {
        var done = false;
        function deny() { if (done) return; done = true; var er = new Error('audio context suspended'); er.name = 'NotAllowedError'; no(er); }
        setTimeout(function () { if (ctx.state === 'running') { if (!done) { done = true; ok(); } } else deny(); }, 180);
        if (r && r.then) r.then(function () { if (!done) { done = true; ok(); } }, deny);
      });
    }
    api.play = function () {
      if (playing) {   // يعمل أصلاً (مثلاً صفحة جديدة داخل الغلاف): لا نعيد البدء ولا نقطع الصوت
        if (els[cur].paused) api.resume();
        return ctxReady();
      }
      prepare();
      if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      cur = 0; nextStarted = false; k[0] = 1; k[1] = 0; level = 0; apply();
      /* متابعة من نفس الموضع بعد التنقل بين الصفحات (إن كان آخر حفظ قبل أقل من 20 ثانية) */
      try {
        var sp = JSON.parse(localStorage.getItem('cv-music-pos') || 'null');
        if (sp && isFinite(sp.t) && Date.now() - sp.at < 20000) els[0].currentTime = Math.max(0, sp.t + (Date.now() - sp.at) / 1000);
      } catch (e) {}
      try { els[1].pause(); els[1].currentTime = 0; } catch (e) {}
      var p = els[0].play();
      var begin = function () { playing = true; clearInterval(tick); tick = setInterval(loop, 40); };
      if (p && p.then) return p.then(begin).then(ctxReady);
      begin(); return ctxReady();
    };
    api.fadeTo = function (target, ms, done) {
      clearInterval(fadeT);
      var from = level, t0 = performance.now();
      fadeT = setInterval(function () {
        var q = Math.min(1, (performance.now() - t0) / Math.max(1, ms));
        level = clamp(from + (target - from) * q, 0, 1); apply();
        if (q >= 1) { clearInterval(fadeT); if (done) done(); }
      }, 40);
    };
    api.setLevel = function (v) { clearInterval(fadeT); level = clamp(v, 0, 1); apply(); };
    api.pause = function () { els.forEach(function (a) { try { a.pause(); } catch (e) {} }); if (ctx) { try { ctx.suspend(); } catch (e) {} } };
    api.resume = function () {
      if (!playing) return;
      if (ctx) { try { ctx.resume(); } catch (e) {} }
      var p = els[cur].play(); if (p && p.catch) p.catch(function () {});
      if (nextStarted) { var q = els[1 - cur].play(); if (q && q.catch) q.catch(function () {}); }
    };
    api.stopNow = function () { playing = false; clearInterval(tick); clearInterval(fadeT); els.forEach(function (a) { try { a.pause(); } catch (e) {} }); level = 0; nextStarted = false; };
    api.isPlaying = function () { return playing; };
    return api;
  }
  window.CVMusic = { create: create, FILE: 'audio/space-alexgrohl.mp3' };
})();