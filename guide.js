/* ==========================================================================
   CodeVerse — guide.js
   المرشد الصوتي: ينطق اسم الكوكب فقط (Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune)
   بلا أي شرح أو وصف أو جمل طويلة.

   مصدر الصوت (بالترتيب):
   1) ملف صوتي احترافي إن وُجد: audio/guide/<id>.mp3 (مثل audio/guide/mars.mp3) — يُحمَّل عند الحاجة فقط.
   2) وإلا صوت المتصفح الرجالي الإنجليزي (Web Speech) بنبرة منخفضة وإيقاع بطيء ثابت لتفادي الارتجاف.
   3) إن لم يتوفر صوت إنجليزي يظهر الاسم نصاً فقط.

   ملاحظة صريحة: لا أستطيع إنتاج ملفات صوتية هنا. جودة صوت المتصفح تختلف من جهاز لجهاز؛ لأفضل نتيجة
   سجّل أو ولّد ثمانية ملفات قصيرة (اسم كل كوكب) بصوت رجالي عميق بخدمة صوتية احترافية واحفظها بالأسماء أعلاه.

   القواعد: صوت واحد في كل لحظة · لا تكرار تلقائي للاسم نفسه · إعادة بالزر أو بمفتاح R · كتم ومستوى صوت ·
   يخفض الموسيقى والخطوات أثناء النطق عبر onSpeaking.
   ========================================================================== */
(function () {
  'use strict';

  /* أسماء الكواكب فقط، بترتيب المرور من الأقرب إلى الشمس إلى الأبعد */
  var TEXTS = {
    mercury: { name: 'عطارد', say: 'Mercury' },
    venus: { name: 'الزهرة', say: 'Venus' },
    earth: { name: 'الأرض', say: 'Earth' },
    mars: { name: 'المريخ', say: 'Mars' },
    jupiter: { name: 'المشتري', say: 'Jupiter' },
    saturn: { name: 'زحل', say: 'Saturn' },
    uranus: { name: 'أورانوس', say: 'Uranus' },
    neptune: { name: 'نبتون', say: 'Neptune' }
  };

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function create(opts) {
    opts = opts || {};
    var synth = window.speechSynthesis || null;
    var voice = null, voiceReady = false, noArabic = false;
    var vol = 1, muted = false, visible = false;
    var token = 0, speaking = false, played = {}, lastId = null, fileFailed = {};
    var audioEl = null, bar = null, subEl = null, nameEl = null, muteBtn = null, volEl = null, statusEl = null;

    /* ---------- الواجهة (تُبنى برمجياً، بلا اعتماد على index.html) ---------- */
    function buildUI() {
      if (bar || !document.body) return;
      var st = document.createElement('style');
      st.textContent =
        '#guide-bar{position:fixed;z-index:60;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:min(380px,calc(100vw - 32px));' +
        'background:rgba(5,8,22,.9);border:1px solid rgba(120,150,255,.3);border-inline-start:3px solid #78b2ff;padding:.6rem .8rem;color:#e9eeff;' +
        'font-family:Cairo,sans-serif;direction:rtl;display:none}' +
        '#guide-bar.is-on{display:block}' +
        '#guide-bar .g-name{font-size:.72rem;color:#8fb4ff;letter-spacing:.04em;margin:0 0 .15rem}' +
        '#guide-bar .g-sub{font-size:.92rem;line-height:1.7;margin:0;min-height:1.7em}' +
        '#guide-bar .g-row{display:flex;align-items:center;gap:.5rem;margin-top:.45rem}' +
        '#guide-bar button{background:transparent;border:1px solid rgba(143,180,255,.45);color:#e9eeff;padding:.15rem .6rem;font:inherit;font-size:.8rem;cursor:pointer}' +
        '#guide-bar button[aria-pressed="true"]{background:rgba(143,180,255,.25)}' +
        '#guide-bar input[type=range]{flex:1;min-width:0;accent-color:#78b2ff}' +
        '#guide-bar .g-status{font-size:.7rem;color:#9aa8d6;margin:.3rem 0 0}';
      document.head.appendChild(st);
      bar = document.createElement('div');
      bar.id = 'guide-bar';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'المرشد الصوتي');
      nameEl = document.createElement('p'); nameEl.className = 'g-name'; nameEl.textContent = 'المرشد الفضائي';
      subEl = document.createElement('p'); subEl.className = 'g-sub'; subEl.setAttribute('aria-live', 'polite');
      var row = document.createElement('div'); row.className = 'g-row';
      var rep = document.createElement('button'); rep.type = 'button'; rep.textContent = 'إعادة (R)';
      rep.addEventListener('click', function () { api.replay(); });
      muteBtn = document.createElement('button'); muteBtn.type = 'button'; muteBtn.textContent = 'كتم'; muteBtn.setAttribute('aria-pressed', 'false');
      muteBtn.addEventListener('click', function () { api.setMuted(!muted); });
      volEl = document.createElement('input'); volEl.type = 'range'; volEl.min = '0'; volEl.max = '100'; volEl.value = '100';
      volEl.setAttribute('aria-label', 'مستوى صوت المرشد');
      volEl.addEventListener('input', function () { api.setVolume(clamp(parseFloat(volEl.value) / 100, 0, 1)); });
      row.appendChild(rep); row.appendChild(muteBtn); row.appendChild(volEl);
      statusEl = document.createElement('p'); statusEl.className = 'g-status'; statusEl.hidden = true;
      bar.appendChild(nameEl); bar.appendChild(subEl); bar.appendChild(row); bar.appendChild(statusEl);
      document.body.appendChild(bar);
    }

    function setSub(name, text) {
      if (!bar) return;
      if (name) nameEl.textContent = 'المرشد الفضائي · ' + name;
      subEl.textContent = text || '';
    }

    function setSpeaking(v) {
      if (speaking === v) return;
      speaking = v;
      if (opts.onSpeaking) { try { opts.onSpeaking(v); } catch (e) { /* تجاهل */ } }
    }

    /* ---------- اختيار صوت رجالي إنجليزي واضح ---------- */
    function pickVoice() {
      if (!synth) { noArabic = true; return; }
      var list = synth.getVoices() || [];
      if (!list.length) return;
      voiceReady = true;
      var ar = list.filter(function (v) { return /^en/i.test(v.lang); });
      var prefer = ['Google UK English Male', 'Microsoft Guy', 'Microsoft Ryan', 'Microsoft Mark', 'Microsoft David', 'Daniel', 'Aaron', 'Alex', 'Fred', 'Male', 'David', 'Mark', 'Guy'];
      voice = null;
      for (var i = 0; i < prefer.length && !voice; i++) {
        for (var j = 0; j < ar.length; j++) { if (ar[j].name.indexOf(prefer[i]) !== -1) { voice = ar[j]; break; } }
      }
      voice = voice || ar[0] || null;
      noArabic = false;   // حتى بلا صوت إنجليزي نحاول الصوت الافتراضي للمتصفح
      if (statusEl) {
        statusEl.hidden = !!voice;
        statusEl.textContent = voice ? '' : 'لا يوجد صوت إنجليزي مثبّت؛ يُستخدم صوت المتصفح الافتراضي.';
      }
    }
    if (synth) {
      pickVoice();
      try { synth.addEventListener('voiceschanged', pickVoice); } catch (e) { synth.onvoiceschanged = pickVoice; }
    } else noArabic = true;

    /* ---------- التشغيل ---------- */
    function splitSentences(text) {
      return (text.match(/[^.؟!]+[.؟!]?/g) || []).map(function (s) { return s.trim(); }).filter(Boolean);
    }

    function stopAll() {
      token++;
      try { if (synth) synth.cancel(); } catch (e) { /* تجاهل */ }
      if (audioEl) { try { audioEl.pause(); } catch (e) { /* تجاهل */ } audioEl.removeAttribute('src'); }
      setSpeaking(false);
    }

    function speakTTS(entry, text, my) {
      var parts = splitSentences(text);
      if (!synth || !parts.length) {
        setSub(entry.name, text);
        setSpeaking(true);
        setTimeout(function () { if (my === token) { setSpeaking(false); } }, 2200);
        return;
      }
      if (!voice) pickVoice();   // أصوات كروم تُحمَّل متأخرة: أعد المحاولة وقت النطق
      setSpeaking(true);
      var i = 0;
      function next() {
        if (my !== token) return;
        if (i >= parts.length) { setSpeaking(false); return; }
        var u = new SpeechSynthesisUtterance(parts[i]);
        if (voice) { u.voice = voice; u.lang = voice.lang; } else { u.lang = 'en-US'; }   // كان الخطأ هنا: voice فارغ يوقف النطق بصمت
        u.rate = 0.82; u.pitch = 0.8; u.volume = vol;
        setSub(entry.name, parts[i]);
        u.onend = function () { i++; next(); };
        u.onerror = function () { if (my === token) setSpeaking(false); };
        try { synth.resume(); synth.speak(u); } catch (e) { setSpeaking(false); }
      }
      // كروم يُسقط speak() إن جاء فور cancel(): تأخير قصير يمنع ذلك
      setTimeout(next, 150);
    }

    function playFile(id, entry, my) {
      return new Promise(function (resolve) {
        if (fileFailed[id]) { resolve(false); return; }
        if (!audioEl) audioEl = new Audio();
        audioEl.preload = 'auto';
        var done = false;
        function fail() { if (done) return; done = true; fileFailed[id] = true; resolve(false); }
        audioEl.onerror = fail;
        audioEl.oncanplay = function () {
          if (done) return;
          done = true;
          if (my !== token) { resolve(true); return; }
          audioEl.volume = vol;
          setSub(entry.name, entry.say);
          setSpeaking(true);
          audioEl.onended = function () { if (my === token) setSpeaking(false); };
          var p = audioEl.play();
          if (p && p.catch) p.catch(function () { setSpeaking(false); });
          resolve(true);
        };
        audioEl.src = 'audio/guide/' + id + '.mp3';
        try { audioEl.load(); } catch (e) { fail(); }
        setTimeout(fail, 900);
      });
    }

    var api = {
      texts: TEXTS,
      /** ينطق اسم الكوكب. force: يعيد النطق حتى لو سُمع من قبل. */
      play: function (id, o) {
        o = o || {};
        var entry = TEXTS[id];
        if (!entry || muted) return false;
        var key = id;
        if (played[key] && !o.force) return false;
        played[key] = true;
        lastId = id;
        buildUI();
        stopAll();
        var my = token;
        if (bar && visible) bar.classList.add('is-on');
        var text = entry.say;
        playFile(id, entry, my).then(function (ok) { if (!ok && my === token) speakTTS(entry, text, my); });
        return true;
      },
      stop: function () { stopAll(); setSub(null, ''); },
      replay: function () { if (lastId) api.play(lastId, { force: true }); },
      setVisible: function (v) {
        buildUI();
        if (visible === v) return;
        visible = v;
        if (bar) bar.classList.toggle('is-on', v);
        if (!v) stopAll();
      },
      setVolume: function (v) {
        vol = clamp(v, 0, 1);
        if (audioEl) audioEl.volume = vol;
        if (volEl) volEl.value = String(Math.round(vol * 100));
      },
      setMuted: function (m) {
        muted = !!m;
        if (muted) { stopAll(); setSub(null, ''); }
        if (muteBtn) { muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false'); muteBtn.textContent = muted ? 'مكتوم' : 'كتم'; }
      },
      isSpeaking: function () { return speaking; }
    };

    window.addEventListener('keydown', function (e) {
      if (!visible || e.code !== 'KeyR' || e.repeat) return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      api.replay();
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { try { if (synth) synth.pause(); } catch (e) { /* تجاهل */ } } else { try { if (synth) synth.resume(); } catch (e) { /* تجاهل */ } } });

    return api;
  }

  window.CodeVerseGuide = { create: create, texts: TEXTS };
})();