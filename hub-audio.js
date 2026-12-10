/* ==========================================================================
   CodeVerse — hub-audio.js
   صوت قاعة المحطة: خطوات، تنفس، أجواء فضائية خفيفة، ونغمات عند الاقتراب من الكواكب.

   - كل الأصوات مولّدة برمجياً عبر Web Audio (لا ملفات صوتية، فلا يوجد ما يفشل تحميله).
   - لا يُنشأ AudioContext ولا يُشغَّل أي صوت قبل أن يستدعي hub.js الدالة unlock()
     من داخل نقرة المستخدم (احتراماً لسياسة المتصفح).
   - أي فشل في Web Audio يُعطّل الصوت بصمت ولا يكسر القاعة.
   - الواجهة: unlock, setVolume, setMuted, update, footstep, land, jump, chime, setGate, suspend, resume

   ملاحظة صريحة: الخطوات والتنفس هنا اصطناعية (ضجيج مفلتر ومغلَّف زمنياً) وليست تسجيلات
   حقيقية. إن أردت تسجيلات حقيقية فيمكن استبدالها لاحقاً بملفات ضمن مجلد audio/.
   ========================================================================== */
(function () {
  'use strict';

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  function create() {
    var AC = window.AudioContext || window.webkitAudioContext;
    var api = { available: !!AC };
    var ctx = null, master = null, bus = null, noiseBuf = null, brownBuf = null;
    var volume = 0.7, muted = false, unlocked = false, failed = false;
    var stepSide = 1;
    var nextBreath = 0, breathPhase = 0, nextBleep = 0, lastChime = 0;
    var gateGain = null, humGain = null, echoIn = null, duck = 1;

    function hasPan() { return ctx && typeof ctx.createStereoPanner === 'function'; }

    function makeNoise(seconds, brown) {
      var len = Math.floor(ctx.sampleRate * seconds);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0), last = 0;
      for (var i = 0; i < len; i++) {
        var w = Math.random() * 2 - 1;
        if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } else d[i] = w;
      }
      return buf;
    }

    function applyGain() {
      if (!master || !ctx) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(muted ? 0 : volume * duck, ctx.currentTime, 0.15);
    }

    /** مخرج مشترك: (اختياري) تحريك يمين/يسار ثم الناقل الرئيسي. */
    function outNode(pan, echo) {
      var dest = bus;
      if (echo && echoIn) {
        var send = ctx.createGain(); send.gain.value = 1;
        send.connect(bus); send.connect(echoIn);
        dest = send;
      }
      if (!hasPan() || !pan) return dest;
      var p = ctx.createStereoPanner();
      p.pan.value = clamp(pan, -1, 1);
      p.connect(dest);
      return p;
    }

    function buildAmbience() {
      // طنين منخفض لأجهزة المحطة (اهتزاز خفيف بين ترددين متقاربين)
      humGain = ctx.createGain();
      humGain.gain.value = 0;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 260;
      [55, 55.7, 110.4].forEach(function (f, i) {
        var o = ctx.createOscillator();
        o.type = i === 2 ? 'sine' : 'triangle';
        o.frequency.value = f;
        var g = ctx.createGain(); g.gain.value = i === 2 ? 0.25 : 0.5;
        o.connect(g); g.connect(lp); o.start();
      });
      lp.connect(humGain); humGain.connect(bus);
      humGain.gain.setTargetAtTime(0.05, ctx.currentTime, 2.5);

      // هواء التهوية: ضجيج بني منخفض جداً مع تنفس بطيء في القطع
      var air = ctx.createBufferSource();
      air.buffer = brownBuf; air.loop = true;
      var af = ctx.createBiquadFilter();
      af.type = 'lowpass'; af.frequency.value = 420;
      var ag = ctx.createGain(); ag.gain.value = 0;
      var lfo = ctx.createOscillator(); lfo.frequency.value = 0.06;
      var lfoG = ctx.createGain(); lfoG.gain.value = 140;
      lfo.connect(lfoG); lfoG.connect(af.frequency); lfo.start();
      air.connect(af); af.connect(ag); ag.connect(bus); air.start();
      ag.gain.setTargetAtTime(0.11, ctx.currentTime, 3);

      // همس البوابة: يعلو كلما اقترب الزائر منها
      gateGain = ctx.createGain(); gateGain.gain.value = 0;
      var go = ctx.createOscillator(); go.type = 'sine'; go.frequency.value = 73;
      var go2 = ctx.createOscillator(); go2.type = 'sine'; go2.frequency.value = 146.6;
      var gg2 = ctx.createGain(); gg2.gain.value = 0.4;
      go.connect(gateGain); go2.connect(gg2); gg2.connect(gateGain);
      gateGain.connect(bus); go.start(); go2.start();
    }

    /** نغمة إلكترونية بعيدة وقصيرة. */
    function bleep() {
      var t = ctx.currentTime;
      var base = [660, 784, 880, 988, 1174, 1318][Math.floor(Math.random() * 6)];
      var o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(base, t);
      if (Math.random() < 0.5) o.frequency.setValueAtTime(base * 1.5, t + 0.09);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.018, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      var d = ctx.createDelay(1); d.delayTime.value = 0.23;
      var fb = ctx.createGain(); fb.gain.value = 0.35;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
      var out = outNode(rand(-0.8, 0.8));
      o.connect(g); g.connect(lp); lp.connect(out);
      lp.connect(d); d.connect(fb); fb.connect(d); d.connect(out);
      o.start(t); o.stop(t + 0.7);
      setTimeout(function () { try { d.disconnect(); fb.disconnect(); } catch (e) { /* تجاهل */ } }, 3000);
    }

    /** نفخة ضجيج مفلترة بغلاف زمني: أساس الخطوات والتنفس. */
    function noiseHit(opts) {
      var t = ctx.currentTime + (opts.delay || 0);
      var src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      var f = ctx.createBiquadFilter();
      f.type = opts.type || 'bandpass';
      f.frequency.setValueAtTime(opts.f0, t);
      if (opts.f1) f.frequency.linearRampToValueAtTime(opts.f1, t + opts.dur);
      f.Q.value = opts.q || 0.8;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(opts.gain, t + (opts.attack || 0.004));
      g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
      src.connect(f); f.connect(g); g.connect(outNode(opts.pan, opts.echo));
      src.start(t, Math.random() * 1.2, opts.dur + 0.05);
    }

    function thump(freq, dur, gain, pan, echo) {
      var t = ctx.currentTime;
      var o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + dur);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(outNode(pan, echo));
      o.start(t); o.stop(t + dur + 0.02);
    }

    function ring(freq, dur, gain, pan) {
      var t = ctx.currentTime + 0.004;
      var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(outNode(pan, true));
      o.start(t); o.stop(t + dur + 0.02);
    }

    /** ضجيج بغلاف ناعم (منحنى جيبي): يستخدم للتنفس فيخلو من أي بداية حادة. */
    function softBreath(f0, f1, q, dur, gain, peak, pan, delay) {
      var t = ctx.currentTime + (delay || 0);
      var src = ctx.createBufferSource(); src.buffer = brownBuf; src.loop = true;
      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180;
      var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
      f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + dur);
      var f2 = ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = f1 * 1.9; f2.gain.value = 5; f2.Q.value = 1.2;
      var g = ctx.createGain();
      var n = 48, curve = new Float32Array(n);
      for (var i = 0; i < n; i++) {
        var x = i / (n - 1);
        var up = Math.pow(Math.sin(Math.min(x / peak, 1) * Math.PI / 2), 2);
        var down = x > peak ? Math.pow(Math.cos((x - peak) / (1 - peak) * Math.PI / 2), 2) : 1;
        curve[i] = Math.max(0.0001, gain * up * down);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.setValueCurveAtTime(curve, t, dur);
      src.connect(hp); hp.connect(f); f.connect(f2); f2.connect(g); g.connect(outNode(pan));
      src.start(t, Math.random() * 2, dur + 0.1);
    }

    api.unlock = function () {
      if (failed || !AC) return false;
      try {
        if (!ctx) {
          ctx = new AC();
          master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
          bus = ctx.createGain(); bus.gain.value = 1;
          var comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -18; comp.ratio.value = 4;
          bus.connect(comp); comp.connect(master);
          noiseBuf = makeNoise(2, false);
          brownBuf = makeNoise(4, true);
          // صدى قاعة حقيقي: استجابة نبضية مولّدة (ضجيج يتلاشى أُسّياً مع امتصاص أعلى للترددات العالية)
          echoIn = ctx.createGain(); echoIn.gain.value = 0.5;
          if (!ctx.createConvolver) { echoIn.connect(bus); } else {
          var conv = ctx.createConvolver();
          var irLen = Math.floor(ctx.sampleRate * 1.9);
          var ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
          for (var ch = 0; ch < 2; ch++) {
            var d = ir.getChannelData(ch), lp = 0;
            for (var i = 0; i < irLen; i++) {
              var tt = i / irLen;
              var a = 0.18 + 0.82 * tt;                    // تعتيم تدريجي للترددات العالية
              lp += a * ((Math.random() * 2 - 1) - lp);
              d[i] = lp * Math.pow(1 - tt, 3.2) * (i < 900 ? i / 900 : 1);
            }
          }
          conv.buffer = ir;
          var wet = ctx.createGain(); wet.gain.value = 0.55;
          echoIn.connect(conv); conv.connect(wet); wet.connect(bus);
          }
          buildAmbience();
          nextBreath = ctx.currentTime + 1.2;
          nextBleep = ctx.currentTime + rand(4, 8);
        }
        if (ctx.state === 'suspended') ctx.resume();
        unlocked = true;
        applyGain();
        return true;
      } catch (e) {
        console.warn('[CodeVerse/audio] تعذّر تشغيل الصوت:', e);
        failed = true; unlocked = false;
        return false;
      }
    };

    api.isReady = function () { return unlocked && !failed; };
    api.isMuted = function () { return muted; };
    api.getVolume = function () { return volume; };
    api.setVolume = function (v) { volume = clamp(v, 0, 1); applyGain(); };
    api.setMuted = function (m) { muted = !!m; applyGain(); };
    /** يخفض الأصوات أثناء كلام المرشد (1 = عادي). */
    api.setDuck = function (f) { duck = clamp(f, 0.1, 1); applyGain(); };

    api.suspend = function () { if (ctx && ctx.state === 'running') { try { ctx.suspend(); } catch (e) { /* تجاهل */ } } };
    api.resume = function () { if (unlocked && ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* تجاهل */ } } };

    /**
     * خطوة واحدة. floor: 'hall' بلاط لامع | 'pad' منصة. strength: 0.5 مشي هادئ .. 1.2 جري.
     * كل خطوة تختلف قليلاً في الحدّة والقوة واليمين/اليسار فلا تبدو آلية.
     */
    api.footstep = function (floor, strength, run) {
      if (!api.isReady() || muted) return;
      try {
        stepSide = -stepSide;
        var s = clamp(strength || 0.8, 0.3, 1.4);
        var pan = stepSide * rand(0.06, 0.18);
        var k = rand(0.9, 1.12) * (run ? 1.1 : 1);
        var toe = run ? 0.055 : 0.09 + rand(0, 0.02);   // الفاصل بين الكعب والمقدمة
        if (floor === 'pad') {
          // منصة: أخفّ وأكثر كتماً
          noiseHit({ f0: 520 * k, f1: 300 * k, q: 0.9, dur: 0.11, gain: 0.2 * s, pan: pan, echo: true });
          thump(88 * k, 0.13, 0.22 * s, pan, true);
          noiseHit({ f0: 900 * k, f1: 500 * k, q: 0.9, dur: 0.07, gain: 0.1 * s, pan: pan, delay: toe, echo: true });
        } else {
          // حذاء فضائي على شبك معدني: ضربة كعب ثقيلة ← انزلاق ← وضع المقدمة ← رنين معدني قصير
          thump(78 * k, 0.14, 0.34 * s, pan, true);                                              // جسم الكعب
          noiseHit({ f0: 1250 * k, f1: 520 * k, q: 0.7, dur: 0.06, gain: 0.3 * s, pan: pan, echo: true });   // طرقة الكعب
          noiseHit({ f0: 2300 * k, f1: 1400 * k, q: 1.2, dur: 0.045, gain: 0.07 * s, pan: pan, delay: toe * 0.45 });   // احتكاك النعل
          noiseHit({ f0: 850 * k, f1: 450 * k, q: 0.8, dur: 0.07, gain: 0.2 * s, pan: pan, delay: toe, echo: true });  // المقدمة
          thump(110 * k, 0.07, 0.12 * s, pan, true);
          // رنين لوح معدني (ثلاث نغمات غير متناسقة تخمد بسرعة)
          [[287, 0.2], [521, 0.13], [843, 0.08]].forEach(function (p, i) {
            ring(p[0] * k * rand(0.97, 1.03), 0.22 - i * 0.04, 0.014 * s * (1 - i * 0.2), pan);
          });
          // حفيف قماش الزي مع الحركة
          noiseHit({ type: 'highpass', f0: 3800, q: 0.5, dur: 0.12, gain: 0.012 * s, pan: pan, delay: 0.02 });
        }
      } catch (e) { /* تجاهل */ }
    };

    api.jump = function () {
      if (!api.isReady() || muted) return;
      try { noiseHit({ f0: 500, f1: 900, q: 0.7, dur: 0.12, gain: 0.07 }); } catch (e) { /* تجاهل */ }
    };

    api.land = function (floor) {
      if (!api.isReady() || muted) return;
      try {
        noiseHit({ f0: floor === 'pad' ? 600 : 1500, f1: 500, q: 0.8, dur: 0.14, gain: 0.3 });
        thump(80, 0.16, 0.3);
      } catch (e) { /* تجاهل */ }
    };

    /** نغمة ناعمة عند الاقتراب من منصة كوكب. */
    api.chime = function (index) {
      if (!api.isReady() || muted) return;
      var now = ctx.currentTime;
      if (now - lastChime < 1.5) return;
      lastChime = now;
      try {
        var scale = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5, 1174.66];
        var f = scale[((index || 0) % scale.length + scale.length) % scale.length];
        [1, 1.5, 2].forEach(function (m, i) {
          var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * m;
          var g = ctx.createGain();
          g.gain.setValueAtTime(0, now + i * 0.05);
          g.gain.linearRampToValueAtTime(0.03 / (i + 1), now + i * 0.05 + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 1.3);
          o.connect(g); g.connect(bus);
          o.start(now + i * 0.05); o.stop(now + i * 0.05 + 1.4);
        });
      } catch (e) { /* تجاهل */ }
    };

    /** صوت عبور البوابة: اجتياح هواء صاعد مع انتفاخ منخفض (قصير، يُسمع قبل انتقال المشهد). */
    api.whoosh = function () {
      if (!api.isReady() || muted) return;
      try {
        noiseHit({ f0: 250, f1: 3200, q: 1.1, dur: 0.85, gain: 0.16, attack: 0.55, echo: true });
        thump(60, 0.8, 0.22);
        var t = ctx.currentTime, o = ctx.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.8);
        var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.9);
      } catch (e) { /* تجاهل */ }
    };

    /** power: 0..1، يعلو همس البوابة بالاقتراب. */
    api.setGate = function (power) {
      if (!api.isReady() || !gateGain) return;
      gateGain.gain.setTargetAtTime(clamp(power, 0, 1) * 0.07, ctx.currentTime, 0.3);
    };

    /** تنفس هادئ داخل الخوذة: شهيق أقصر يعلو تدريجياً، توقف قصير، ثم زفير أطول وأعمق؛ ببداية ونهاية ناعمتين. */
    function breathe(exertion) {
      var e = clamp(exertion, 0, 1);
      var inh = rand(1.5, 1.9) * (1 - 0.38 * e);
      var exh = rand(2.0, 2.6) * (1 - 0.42 * e);
      var amp = 0.05 + 0.05 * e;
      softBreath(520, 980, 1.4, inh, amp, 0.62, -0.04);
      softBreath(300, 640, 1.1, inh, amp * 0.5, 0.62, -0.04);                       // جسم الصدر
      softBreath(900, 420, 1.2, exh, amp * 1.1, 0.3, 0.04, inh + 0.18);
      softBreath(260, 160, 0.9, exh, amp * 0.55, 0.3, 0.04, inh + 0.18);
      if (Math.random() < 0.12) softBreath(2200, 1400, 2, 0.16, amp * 0.5, 0.4, 0, inh + exh + 0.1);   // شهقة أنفية نادرة
      return inh + exh + rand(0.7, 1.9) * (1 - 0.6 * e);
    }

    /** يُستدعى كل إطار. st = {playing, moving, sprint}. */
    api.update = function (dt, st) {
      if (!api.isReady() || !ctx || ctx.state !== 'running') return;
      var now = ctx.currentTime;
      if (humGain) humGain.gain.setTargetAtTime(st.playing ? 0.05 : 0.03, now, 0.8);
      if (!st.playing) return;
      if (now >= nextBreath && !muted) {
        var exertion = st.sprint ? 1 : st.moving ? 0.25 : 0;
        nextBreath = now + breathe(exertion);
      }
      if (now >= nextBleep && !muted) {
        bleep();
        nextBleep = now + rand(7, 16);
      }
    };

    return api;
  }

  window.CodeVerseHubAudio = { create: create };
})();