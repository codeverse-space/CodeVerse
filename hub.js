/* ==========================================================================
   CodeVerse — hub.js  (المرحلة ب، الإصدار 2)
   قاعة المحطة بمنظور الشخص الأول + معرض الكواكب + البوابة الفضائية.

   ما فيها:
   - ممر معماري متعدد الطبقات: أرضية لامعة تعكس المعروضات، أعمدة كل 12م، عوارض وأضلاع سقف،
     خطوط LED مدمجة، نافذة بانورامية على اليسار تُرى منها الأرض والنجوم.
   - لوحات الجدار الأيمن موضوعة في «خلجان» بين الأعمدة (الأعمدة كل 12م واللوحة 8.4م)،
     فلا يتقاطع أي عمود مع أي لوحة، ولكل لوحة إطار وإضاءة خاصة بها.
   - لافتة CODEVERSE معلّقة عبر الممر، تُقرأ كاملة من نقطة البداية.
   - الكواكب الثمانية (الأرض في المنتصف كمعروض رئيسي) + القمر، موزعة على طول الممر،
     لكل منها منصة، لوحة اسم ومعلومة، وتظهر معلومة أطول عند الاقتراب.
   - الأرض الرئيسية: خريطة نهار/ليل، غيوم، غلاف جوي، حلقات عرض، وقمر صغير يدور حولها.
   - صوت (خطوات، تنفس، أجواء) عبر hub-audio.js، ويعمل بعد أول نقرة فقط.
   - البوابة في آخر القاعة تستدعي deps.onGate() فيدخل script.js مباشرة إلى الفضاء.

   الأحجام في المعرض رمزية (مناسبة للقاعة) وليست بمقياس حقيقي.

   التحكم: W A S D أو الأسهم · الفأرة للنظر · Shift للجري · Space للقفز · E للبوابة.
   الهاتف: عصا يسرى + سحب يمين + أزرار.

   يُصدّر: window.CodeVerseHub.create(deps) ويرجع {start, stop, resize, update, render, isActive, debugState}
   ========================================================================== */
(function () {
  'use strict';

  if (typeof THREE === 'undefined') {
    console.error('[CodeVerse/hub] Three.js غير محمّل.');
    return;
  }

  var TAU = Math.PI * 2;

  /* أبعاد القاعة بالأمتار. اتجاه المشي الأمامي هو -Z. */
  var HALL_W = 22, HALL_H = 14, WALL_X = 11;
  var Z_BACK = 10, Z_END = -52;
  var GATE_Z = -50, GATE_Y = 6.0;
  var START_X = 0, START_Z = 5;
  var EYE = 1.7, WALK = 3.8, SPRINT = 7.0, GRAVITY = 15, JUMP_V = 5.4;
  var X_MIN = -9.6, X_MAX = 9.6, Z_MIN = -51.2, Z_MAX = 9.2;

  /* الكواكب الثمانية على منصات جانبية: أربعة يساراً وأربعة يميناً بالترتيب من المدخل إلى البوابة.
     الأحجام رمزية: متفاوتة بصرياً (المشتري وزحل الأكبر، عطارد الأصغر) لكن ليست بمقياس حقيقي. */
  var PLANET_X = 6.6, PLANET_Y = 3.55;
  var EXHIBITS = [
    { id: 'mercury', ar: 'عطارد', en: 'Mercury', side: -1, z: -4, r: 0.57, tex: ['mercury'], color: 0xb3aaa1, glow: 0xb9b0a6, spin: 0.10, tilt: 0.0,
      short: 'أقرب كواكب الشمس وأصغرها',
      fact: 'عطارد: أقرب كواكب الشمس وأصغرها، وتبلغ سنته 88 يوماً أرضياً فقط.' },
    { id: 'venus', ar: 'الزهرة', en: 'Venus', side: -1, z: -14.5, r: 0.86, tex: ['venusAtmosphere', 'venusSurface'], color: 0xe3b36b, glow: 0xf0c27a, spin: 0.05, tilt: 0.05,
      atm: { color: 0xf0c27a, k: 1.07, i: 0.7 },
      short: 'أسخن الكواكب بسبب غلافها الكثيف',
      fact: 'الزهرة: حرارة سطحها نحو 465°م، وهي الأسخن رغم أن عطارد أقرب إلى الشمس.' },
    { id: 'earth', ar: 'الأرض', en: 'Earth', side: -1, z: -25, r: 0.95, earth: true, color: 0x3f8cff, glow: 0x4f9bff, spin: 0, tilt: 0.41,
      short: 'موطننا، الكوكب الوحيد المعروف بالحياة',
      fact: 'الأرض: نحو 71% من سطحها ماء، وهي الكوكب الوحيد المعروف الذي يحتضن الحياة.' },
    { id: 'mars', ar: 'المريخ', en: 'Mars', side: -1, z: -36, r: 0.65, tex: ['mars'], color: 0xc5603a, glow: 0xd1673b, spin: 0.30, tilt: 0.44,
      atm: { color: 0xd98a5a, k: 1.05, i: 0.35 },
      short: 'الكوكب الأحمر بسبب أكسيد الحديد',
      fact: 'المريخ: لونه الأحمر من أكسيد الحديد، وعليه أعلى بركان معروف: أوليمبوس.' },
    { id: 'jupiter', ar: 'المشتري', en: 'Jupiter', side: 1, z: -4, r: 1.96, tex: ['jupiter'], color: 0xc9a27a, glow: 0xd8b48c, spin: 0.55, tilt: 0.05,
      atm: { color: 0xe0b890, k: 1.05, i: 0.4 },
      short: 'أكبر كواكب المجموعة الشمسية',
      fact: 'المشتري: أكبر الكواكب، وبقعته الحمراء عاصفة أوسع من الأرض.' },
    { id: 'saturn', ar: 'زحل', en: 'Saturn', side: 1, z: -14.5, r: 1.5, tex: ['saturn'], color: 0xdcc795, glow: 0xe3cf9c, spin: 0.50, tilt: 0.47, ring: true,
      atm: { color: 0xe8d6a4, k: 1.05, i: 0.35 },
      short: 'عملاق غازي بحلقات جليدية واسعة',
      fact: 'زحل: حلقاته من جليد وصخور، وكثافته المتوسطة أقل من كثافة الماء.' },
    { id: 'uranus', ar: 'أورانوس', en: 'Uranus', side: 1, z: -25, r: 1.19, tex: ['uranus'], color: 0x8fd8dc, glow: 0x8ee0e4, spin: 0.35, tilt: 1.7,
      atm: { color: 0x8ee0e4, k: 1.07, i: 0.55 },
      short: 'عملاق جليدي يدور على جنبه',
      fact: 'أورانوس: ميله المحوري نحو 98°، فيدور على جنبه تقريباً.' },
    { id: 'neptune', ar: 'نبتون', en: 'Neptune', side: 1, z: -36, r: 1.16, tex: ['neptune'], color: 0x3f63e8, glow: 0x4d73ff, spin: 0.40, tilt: 0.49,
      atm: { color: 0x4d73ff, k: 1.07, i: 0.6 },
      short: 'أبعد الكواكب وأشدّها رياحاً',
      fact: 'نبتون: أبعد الكواكب عن الشمس، وتبلغ سرعة رياحه نحو 2000 كم/س.' }
  ];

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function $(id) { return document.getElementById(id); }

  function create(deps) {
    var canvas = deps.canvas;
    var isMobile = !!deps.isMobile;
    var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    var touchMode = coarse || isMobile;
    var aniso = deps.maxAniso || 4;
    var SEG = isMobile ? 32 : 56;

    var el = {
      overlay: $('hub-overlay'), overlayTitle: $('hub-overlay-title'), overlayText: $('hub-overlay-text'),
      startBtn: $('hub-start-btn'), prompt: $('hub-prompt'), hint: $('hub-controls-hint'),
      touch: $('hub-touch'), cross: $('hub-crosshair'), act: null, jump: null,
      soundBtn: $('hub-sound-btn'), volume: $('hub-volume')
    };

    var renderer = deps.createRenderer(canvas);
    renderer.setClearColor(0x02030a, 1);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;   // يمنع الإفراط في السطوع ويعطي تدرجاً سينمائياً
    renderer.toneMappingExposure = 0.95;
    var useShadows = !isMobile;
    if (useShadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(72, 1, 0.1, 2400);
    camera.rotation.order = 'YXZ';

    /* ---------- الصوت (اختياري: إن غاب hub-audio.js تعمل القاعة بصمت) ---------- */
    var audio = null;
    try { if (window.CodeVerseHubAudio) audio = window.CodeVerseHubAudio.create(); } catch (e) { audio = null; }

    /* ---------- حالة اللاعب والإدخال ---------- */
    var player = { x: START_X, y: 0, z: START_Z, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0 };
    var keys = {};
    var joy = { x: 0, y: 0, mag: 0 };
    var active = false, started = false, locked = false, triggered = false;
    var auto = false, jumpReq = false, dragging = false, lastDX = 0, lastDY = 0;
    var time = 0, bobT = 0, moveAmt = 0, stepIdx = 0, wasAir = false, sprinting = false;
    var lastPromptText = null, nearKey = null, indTick = 0, baseFov = 72;

    var anim = {
      earth: null, clouds: null, moonOrbit: null, gimbals: [], spinners: [],
      gateOuter: null, discMat: null, particles: null, pPos: null, pSeed: null, chevron: null, pulses: []
    };
    var solids = [];       // دوائر تصادم {x, z, r}

    /* ---------- خامات Canvas (تُعاد رسمها بعد تحميل الخطوط) ---------- */
    var canvasTextures = [];
    function canvasTexture(w, h, draw, anis, k) {
      k = k || 1;
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var g = c.getContext('2d');
      g.scale(k, k);
      draw(g, w / k, h / k);
      var t = new THREE.CanvasTexture(c);
      t.encoding = THREE.sRGBEncoding;
      t.anisotropy = anis || aniso;
      canvasTextures.push({ c: c, w: w, h: h, k: k, draw: draw, t: t });
      return t;
    }

    function redrawCanvasTextures() {
      canvasTextures.forEach(function (e) {
        var g = e.c.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, e.w, e.h);
        g.scale(e.k, e.k);
        e.draw(g, e.w / e.k, e.h / e.k);
        e.t.needsUpdate = true;
      });
    }

    try {
      if (document.fonts && document.fonts.load) {
        Promise.all([
          document.fonts.load('900 40px Orbitron', 'CODEVERSE'),
          document.fonts.load('700 40px Orbitron', 'Earth'),
          document.fonts.load('800 40px Cairo', 'عطارد'),
          document.fonts.load('600 30px Cairo', 'محطة')
        ]).then(redrawCanvasTextures).catch(function () { /* تبقى الخطوط الاحتياطية */ });
      }
    } catch (e) { /* تجاهل */ }

    /* ---------- خامات مشتركة ---------- */
    var M = {
      steel: new THREE.MeshStandardMaterial({ color: 0x7d838d, metalness: 0.85, roughness: 0.38 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.55, roughness: 0.55 }),
      wall: new THREE.MeshStandardMaterial({ color: 0x4a4e56, metalness: 0.4, roughness: 0.6 }),
      led: new THREE.MeshBasicMaterial({ color: 0xdfe8f6 }),
      ledSoft: new THREE.MeshBasicMaterial({ color: 0x5d6f8f }),
      ledWarm: new THREE.MeshBasicMaterial({ color: 0xffc275 }),
      ledWhite: new THREE.MeshBasicMaterial({ color: 0xc9dcff })
    };

    function box(w, h, d, mat, x, y, z, parent) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      (parent || scene).add(m);
      return m;
    }

    function addMat(color, opacity) {
      return new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    }

    function softTexture() {
      return canvasTexture(128, 128, function (g, w, h) {
        var gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }, 1);
    }

    /* ================================================================
       الإضاءة
       ================================================================ */
    var SUN_DIR = new THREE.Vector3(0.35, 0.42, 0.85).normalize();
    var sunLight = null;

    function addLights() {
      scene.add(new THREE.AmbientLight(0x4a5266, 0.5));
      scene.add(new THREE.HemisphereLight(0xb8c4dc, 0x14161c, 0.28));
      var sun = new THREE.DirectionalLight(0xfff1de, useShadows ? 1.35 : 0.6);
      sun.position.copy(SUN_DIR).multiplyScalar(45);
      scene.add(sun);
      scene.add(sun.target);
      if (useShadows) {
        // شمس حقيقية تدخل من النوافذ وتُسقط ظلال الإطارات والمعروضات على الأرض
        sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048);
        var sc = sun.shadow.camera;
        sc.left = -26; sc.right = 26; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 130;
        sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 2.5;
      }
      sunLight = sun;
      [[0, 11.2, 2], [0, 11.2, -12], [0, 11.2, -26], [0, 11.2, -40]].forEach(function (p) {
        var l = new THREE.PointLight(0xffefd9, 0.5, 30, 1.6);
        l.position.set(p[0], p[1], p[2]);
        scene.add(l);
      });
      var gl = new THREE.PointLight(0x8aa6ff, 1.3, 30, 1.4);
      gl.position.set(0, GATE_Y, GATE_Z + 4);
      scene.add(gl);
    }

    /* ================================================================
       الأرضية والجدران والسقف
       ================================================================ */
    function floorTexture() {
      var t = canvasTexture(512, 512, function (g, w, h) {
        g.fillStyle = '#25282e'; g.fillRect(0, 0, w, h);
        for (var i = 0; i < 2600; i++) {
          var v = 40 + Math.random() * 40 | 0;
          g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v + 4) + ',' + (Math.random() * 0.35).toFixed(2) + ')';
          g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
        }
        // نقش الصفيحة المعينية المضادة للانزلاق
        for (var y = 22; y < h - 10; y += 26) {
          for (var x = 22; x < w - 10; x += 26) {
            var off = ((y / 26) | 0) % 2 ? 13 : 0;
            g.save(); g.translate(x + off, y); g.rotate(((x / 26 + y / 26) | 0) % 2 ? 0.7 : -0.7);
            g.fillStyle = 'rgba(190,196,206,0.16)'; g.fillRect(-7, -1.8, 14, 3.6);
            g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(-7, 1.8, 14, 1.2);
            g.restore();
          }
        }
        // خدوش وآثار استخدام
        for (var k = 0; k < 40; k++) {
          g.strokeStyle = 'rgba(200,205,215,' + (0.04 + Math.random() * 0.09).toFixed(2) + ')'; g.lineWidth = 1;
          var sx = Math.random() * w, sy = Math.random() * h, a = Math.random() * TAU, l = 20 + Math.random() * 90;
          g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); g.stroke();
        }
        g.strokeStyle = 'rgba(8,9,12,0.9)'; g.lineWidth = 5; g.strokeRect(2.5, 2.5, w - 5, h - 5);
        g.strokeStyle = 'rgba(210,214,222,0.12)'; g.lineWidth = 1; g.strokeRect(6.5, 6.5, w - 13, h - 13);
        g.fillStyle = 'rgba(160,166,176,0.6)';
        [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 3.2, 0, TAU); g.fill(); });
      }, aniso);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set((HALL_W + 1.8) / 5, (Z_BACK - Z_END + 0.6) / 5);
      return t;
    }

    /* لوح جدار/سقف مطلي: درزات، برشام، تفاوت لوني، آثار اتساخ وخدوش */
    function panelTexture() {
      return canvasTexture(512, 512, function (g, w, h) {
        var base = 196 + (Math.random() * 12 | 0);
        g.fillStyle = 'rgb(' + base + ',' + (base + 2) + ',' + (base + 5) + ')'; g.fillRect(0, 0, w, h);
        for (var i = 0; i < 900; i++) {
          var v = 150 + Math.random() * 90 | 0;
          g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (Math.random() * 0.12).toFixed(3) + ')';
          g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
        }
        for (var s2 = 0; s2 < 14; s2++) {     // خطوط اتساخ رأسية تنساب من الأعلى
          var sx = Math.random() * w, gr = g.createLinearGradient(0, 0, 0, h);
          gr.addColorStop(0, 'rgba(60,60,64,0)'); gr.addColorStop(1, 'rgba(60,60,64,' + (0.04 + Math.random() * 0.09).toFixed(3) + ')');
          g.fillStyle = gr; g.fillRect(sx, 0, 2 + Math.random() * 7, h);
        }
        g.strokeStyle = 'rgba(40,42,48,0.75)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
        g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1.5; g.strokeRect(8, 8, w - 16, h - 16);
        g.strokeStyle = 'rgba(40,42,48,0.35)'; g.lineWidth = 2; g.strokeRect(30, 30, w - 60, h - 60);
        g.fillStyle = 'rgba(88,92,100,0.9)';
        for (var rx = 24; rx < w; rx += (w - 48) / 4) { [24, h - 24].forEach(function (ry) { g.beginPath(); g.arc(rx, ry, 3.4, 0, TAU); g.fill(); }); }
        for (var ry2 = 24 + (h - 48) / 4; ry2 < h - 24; ry2 += (h - 48) / 4) { [24, w - 24].forEach(function (rx2) { g.beginPath(); g.arc(rx2, ry2, 3.4, 0, TAU); g.fill(); }); }
        for (var k = 0; k < 18; k++) {
          g.strokeStyle = 'rgba(70,72,78,' + (0.06 + Math.random() * 0.1).toFixed(2) + ')'; g.lineWidth = 1;
          var ax = Math.random() * w, ay = Math.random() * h, an = Math.random() * TAU, l = 16 + Math.random() * 70;
          g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + Math.cos(an) * l, ay + Math.sin(an) * l); g.stroke();
        }
      }, aniso);
    }
    function hazardTexture() {
      var t = canvasTexture(64, 64, function (g, w, h) {
        g.fillStyle = '#16171a'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#d4a21c';
        for (var i = -h; i < w + h; i += 32) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + 16, h); g.lineTo(i + 16 + h, 0); g.lineTo(i + h, 0); g.closePath(); g.fill(); }
      }, aniso);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    }

    function chevronTexture() {
      var t = canvasTexture(64, 128, function (g) {
        g.strokeStyle = 'rgba(120,190,255,0.95)'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(10, 92); g.lineTo(32, 56); g.lineTo(54, 92); g.stroke();
        g.strokeStyle = 'rgba(120,190,255,0.35)';
        g.beginPath(); g.moveTo(10, 120); g.lineTo(32, 84); g.lineTo(54, 120); g.stroke();
      }, aniso);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    }

    var mirrorRoot = null;   // مجموعة الانعكاس (y = -1)، تُملأ لاحقاً

    /* خرائط PBR مولّدة: ناعمة الحواف لتلتقط الضوء (normal) وخشونة متفاوتة بين سطح البلاطة وأخاديدها (roughness). */
    function linearCanvas(w, h, draw) {
      var t = canvasTexture(w, h, draw, aniso);
      t.encoding = THREE.LinearEncoding;
      return t;
    }
    function tileNormalMap() {
      return linearCanvas(256, 256, function (g, w, h) {
        g.fillStyle = 'rgb(128,128,255)'; g.fillRect(0, 0, w, h);
        var b = 12;
        g.fillStyle = 'rgb(51,128,230)'; g.fillRect(0, 0, b, h);
        g.fillStyle = 'rgb(204,128,230)'; g.fillRect(w - b, 0, b, h);
        g.fillStyle = 'rgb(128,204,230)'; g.fillRect(0, 0, w, b);
        g.fillStyle = 'rgb(128,51,230)'; g.fillRect(0, h - b, w, b);
      });
    }
    function tileRoughMap() {
      return linearCanvas(256, 256, function (g, w, h) {
        g.fillStyle = 'rgb(58,58,58)'; g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgb(215,215,215)';
        g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h); g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
        for (var i = 0; i < 46; i++) {
          g.strokeStyle = 'rgba(190,190,190,' + (0.1 + Math.random() * 0.2).toFixed(2) + ')'; g.lineWidth = 1;
          var x = Math.random() * w, y = Math.random() * h, a = Math.random() * TAU, l = 20 + Math.random() * 60;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
        }
      });
    }
    function applyRepeat(mat, rx, ry) {
      ['map', 'normalMap', 'roughnessMap'].forEach(function (k) {
        if (mat[k]) { mat[k].wrapS = mat[k].wrapT = THREE.RepeatWrapping; mat[k].repeat.set(rx, ry); }
      });
    }
    function aoTexture() {
      return canvasTexture(128, 128, function (g, w, h) {
        var gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }, 1);
    }
    function aoStripTexture() {
      return canvasTexture(8, 128, function (g, w, h) {
        var gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }, 1);
    }

    /* بيئة انعكاسات: تُولَّد مرة واحدة (PMREM) من مشهد صغير فيه أضواء شريطية، فتعطي المعادن والزجاج انعكاسات واقعية. */
    function addEnvironment() {
      try {
        if (!THREE.PMREMGenerator) return;
        var envScene = new THREE.Scene();
        var skyTex = canvasTexture(16, 256, function (g, w, h) {
          var gr = g.createLinearGradient(0, 0, 0, h);
          gr.addColorStop(0, '#1b2b5e'); gr.addColorStop(0.5, '#0a1130'); gr.addColorStop(1, '#03050d');
          g.fillStyle = gr; g.fillRect(0, 0, w, h);
        }, 1);
        envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })));
        var blue = new THREE.MeshBasicMaterial({ color: 0x6f9be0 }), white = new THREE.MeshBasicMaterial({ color: 0xc6d6f5 });
        [[0, 13, 0, 1.2, 0.3, 40, white], [-6, 13, 0, 0.6, 0.3, 40, blue], [6, 13, 0, 0.6, 0.3, 40, blue],
         [-16, 6, 0, 0.4, 7, 40, blue], [16, 6, 0, 0.4, 7, 40, blue], [0, 6, -26, 8, 8, 0.4, blue]].forEach(function (b) {
          var m = new THREE.Mesh(new THREE.BoxGeometry(b[3], b[4], b[5]), b[6]);
          m.position.set(b[0], b[1], b[2]);
          envScene.add(m);
        });
        var pm = new THREE.PMREMGenerator(renderer);
        var rt = pm.fromScene(envScene, 0.03);
        scene.environment = rt.texture;
        pm.dispose();
      } catch (e) {
        console.warn('[CodeVerse/hub] تعذّر بناء خريطة الانعكاس، تُستخدم إضاءة عادية:', e);
      }
    }

    function emblemTexture() {
      return canvasTexture(512, 512, function (g, w, h) {
        var c = w / 2;
        g.clearRect(0, 0, w, h);
        g.strokeStyle = 'rgba(120,190,255,0.9)'; g.lineWidth = 5;
        [220, 180, 120].forEach(function (r, i) { g.globalAlpha = i === 1 ? 0.5 : 0.9; g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); });
        g.globalAlpha = 0.8; g.lineWidth = 3;
        for (var i = 0; i < 48; i++) {
          var a = i / 48 * TAU, r0 = 226, r1 = i % 4 === 0 ? 246 : 238;
          g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.stroke();
        }
        g.globalAlpha = 1; g.lineWidth = 8;
        g.beginPath(); g.arc(c, c, 46, 0, TAU); g.stroke();
        g.save(); g.translate(c, c); g.rotate(-0.4); g.scale(1, 0.32);
        g.beginPath(); g.arc(0, 0, 96, 0, TAU); g.stroke(); g.restore();
      }, aniso);
    }

    /* النوافذ الكبرى (ثلاث على كل جانب) والمقاطع الصلبة بينها تحمل الشاشات. لا توجد أعمدة متكررة. */
    var WIN_Y0 = 3.4, WIN_Y1 = 11.8;
    var WINDOWS = [[4, -8], [-15, -31], [-38, -48]];
    var SOLIDS = [[Z_BACK, 4], [-8, -15], [-31, -38], [-48, Z_END]];

    function addHall() {
      var length = Z_BACK - Z_END;
      var midZ = (Z_BACK + Z_END) / 2;
      var WX = WALL_X;
      var pTex = panelTexture(), pNrm = tileNormalMap(), pRgh = tileRoughMap(), pCache = {};
      function panelMat(w, h, tint, metal) {
        var rx = Math.max(1, Math.round(w / 2.2)), ry = Math.max(1, Math.round(h / 2.2));
        var key = rx + '_' + ry + '_' + tint;
        if (pCache[key]) return pCache[key];
        var m = new THREE.MeshStandardMaterial({ map: pTex.clone(), normalMap: pNrm.clone(), roughnessMap: pRgh.clone(), color: tint, metalness: metal, roughness: 2.4, envMapIntensity: 0.55 });
        m.normalScale = new THREE.Vector2(0.8, 0.8);
        ['map', 'normalMap', 'roughnessMap'].forEach(function (k) { m[k].needsUpdate = true; });
        applyRepeat(m, rx, ry);
        pCache[key] = m;
        return m;
      }

      /* ---- الأرضية: حجر داكن مصقول بخرائط normal وroughness، وانعكاس المعروضات ---- */
      var floorMat = new THREE.MeshStandardMaterial({
        map: floorTexture(), normalMap: tileNormalMap(), roughnessMap: tileRoughMap(),
        color: 0xffffff, metalness: 0.55, roughness: 1.6, envMapIntensity: 0.7,
        transparent: !isMobile, opacity: isMobile ? 1 : 0.9
      });
      floorMat.normalScale = new THREE.Vector2(0.9, 0.9);
      applyRepeat(floorMat, (HALL_W + 1.8) / 5, (length + 0.6) / 5);
      var floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL_W + 1.8, length + 0.6), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(0, 0, midZ);
      floor.renderOrder = -10;
      scene.add(floor);

      // تطعيمات الأرضية: مسارا إضاءة، وخطوط مدارية تصل بين كل زوج من الكواكب، وشعار ضخم عند المدخل
      [-3.6, 3.6].forEach(function (x) { box(0.06, 0.012, length - 4, M.ledSoft, x, 0.01, midZ, scene).renderOrder = 2; });
      EXHIBITS.filter(function (e) { return e.side < 0; }).map(function (e) { return e.z; }).forEach(function (z) {
        box(PLANET_X * 2, 0.012, 0.035, M.ledSoft, 0, 0.01, z, scene).renderOrder = 2;
      });
      var emb = new THREE.Mesh(new THREE.PlaneGeometry(9, 9),
        new THREE.MeshBasicMaterial({ map: emblemTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.32 }));
      emb.rotation.x = -Math.PI / 2; emb.position.set(0, 0.024, 0.5); emb.renderOrder = 3; scene.add(emb);
      var chev = chevronTexture();
      chev.repeat.set(1, 10);
      var guide = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 20),
        new THREE.MeshBasicMaterial({ map: chev, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.45 }));
      guide.rotation.x = -Math.PI / 2;
      guide.position.set(0, 0.025, -38);
      guide.renderOrder = 3;
      scene.add(guide);
      anim.chevron = chev;

      // ظلال تماس (انسداد محيطي مُصطنع) على طول قواعد الجدران
      var aoS = aoStripTexture();
      [-1, 1].forEach(function (sd) {
        var s = new THREE.Mesh(new THREE.PlaneGeometry(length, 1.8), new THREE.MeshBasicMaterial({ map: aoS, transparent: true, depthWrite: false }));
        s.rotation.x = -Math.PI / 2; s.rotation.z = sd * Math.PI / 2;
        s.position.set(sd * (WX - 0.9), 0.02, midZ); s.renderOrder = 1; scene.add(s);
      });

      /* ---- السقف متعدد الطبقات: ألواح مضيئة داخل أطر غائرة، عوارض عرضية، فتحة ضوء مركزية، وحواف مشطوفة ---- */
      var ceilMat = panelMat(HALL_W + 2, length, 0x8e929a, 0.3);
      var ceil = new THREE.Mesh(new THREE.PlaneGeometry(HALL_W + 2, length), ceilMat);
      ceil.rotation.x = Math.PI / 2;
      ceil.position.set(0, HALL_H, midZ);
      scene.add(ceil);
      var lightPanel = new THREE.MeshBasicMaterial({ color: 0xcfcbc2 });   // ألواح إنارة بيضاء دافئة
      for (var rz = 7; rz > Z_END + 3; rz -= 5.6) {
        var cw = 15, cl = 4.4, cy = HALL_H - 0.3;
        box(cw, 0.55, 0.3, M.steel, 0, cy, rz + cl / 2, scene);
        box(cw, 0.55, 0.3, M.steel, 0, cy, rz - cl / 2, scene);
        box(0.3, 0.55, cl, M.steel, -cw / 2, cy, rz, scene);
        box(0.3, 0.55, cl, M.steel, cw / 2, cy, rz, scene);
        box(cw - 0.5, 0.04, 0.05, M.ledSoft, 0, cy - 0.3, rz + cl / 2 - 0.18, scene);
        box(cw - 0.5, 0.04, 0.05, M.ledSoft, 0, cy - 0.3, rz - cl / 2 + 0.18, scene);
        var pnl = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.6, cl - 0.6), lightPanel);
        pnl.rotation.x = Math.PI / 2; pnl.position.set(0, HALL_H - 0.04, rz); scene.add(pnl);
      }
      [3, -11, -25, -39].forEach(function (gz) {
        box(HALL_W + 1.6, 0.8, 1.1, M.steel, 0, HALL_H - 0.7, gz, scene);
        box(HALL_W - 2, 0.05, 0.12, M.led, 0, HALL_H - 1.14, gz + 0.5, scene);
        box(HALL_W - 2, 0.05, 0.12, M.led, 0, HALL_H - 1.14, gz - 0.5, scene);
      });
      box(1.1, 0.04, length - 5, new THREE.MeshBasicMaterial({ color: 0xe6e9f2 }), 0, HALL_H - 0.03, midZ, scene);
      [-1, 1].forEach(function (sd) {
        var ch = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.9, length), M.steel);
        ch.rotation.z = sd * Math.PI / 4;
        ch.position.set(sd * (WX - 0.55), HALL_H - 0.55, midZ);
        scene.add(ch);
        var cl2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, length - 1), M.led);
        cl2.position.set(sd * (WX - 1.5), HALL_H - 0.12, midZ); scene.add(cl2);
      });

      /* ---- الجدران: مقاطع صلبة + قاعدة سفلية + عتب علوي حول النوافذ الكبرى ---- */
      var wallMat = panelMat(10, HALL_H, 0xbcc0c6, 0.25);
      var seamMat = new THREE.MeshBasicMaterial({ color: 0x2a2d33 });
      function wallBlock(sd, z0, z1, y0, y1) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(0.5, y1 - y0, Math.abs(z0 - z1)), panelMat(Math.abs(z0 - z1), y1 - y0, 0xbcc0c6, 0.25));
        m.position.set(sd * (WX + 0.25), (y0 + y1) / 2, (z0 + z1) / 2);
        scene.add(m);
      }
      [-1, 1].forEach(function (sd) {
        SOLIDS.forEach(function (s) {
          wallBlock(sd, s[0], s[1], 0, HALL_H);
          for (var z = Math.min(s[0], s[1]) + 1.75; z < Math.max(s[0], s[1]) - 0.5; z += 1.75) {
            box(0.02, HALL_H, 0.03, seamMat, sd * (WX - 0.012), HALL_H / 2, z, scene);
          }
        });
        WINDOWS.forEach(function (w) {
          wallBlock(sd, w[0], w[1], 0, WIN_Y0);
          wallBlock(sd, w[0], w[1], WIN_Y1, HALL_H);
          var wl = Math.abs(w[0] - w[1]), wm = (w[0] + w[1]) / 2;
          var glass = new THREE.Mesh(new THREE.PlaneGeometry(wl, WIN_Y1 - WIN_Y0),
            new THREE.MeshBasicMaterial({ color: 0x4f8cff, transparent: true, opacity: 0.03, depthWrite: false, side: THREE.DoubleSide }));
          glass.rotation.y = Math.PI / 2;
          glass.position.set(sd * (WX + 0.1), (WIN_Y0 + WIN_Y1) / 2, wm);
          scene.add(glass);
          // إطار النافذة: عتب وعتبة سفلية سميكة + حواف جانبية، مع خط ضوء داخلي
          box(0.9, 0.55, wl + 0.8, M.steel, sd * (WX - 0.35), WIN_Y1 + 0.2, wm, scene);
          box(0.9, 0.5, wl + 0.8, M.steel, sd * (WX - 0.35), WIN_Y0 - 0.15, wm, scene);
          [w[0], w[1]].forEach(function (ez) {
            box(0.8, WIN_Y1 - WIN_Y0 + 0.5, 0.4, M.steel, sd * (WX - 0.3), (WIN_Y0 + WIN_Y1) / 2, ez, scene);
          });
          box(0.03, 0.05, wl - 0.4, M.led, sd * (WX - 0.78), WIN_Y1 - 0.12, wm, scene);
          box(0.03, 0.05, wl - 0.4, M.led, sd * (WX - 0.78), WIN_Y0 + 0.12, wm, scene);
          // مقصورات تحت النافذة: ألواح مائلة بمنافذ
          for (var vz = Math.min(w[0], w[1]) + 1.2; vz < Math.max(w[0], w[1]) - 1.0; vz += 2.4) {
            box(0.06, 1.7, 1.7, M.dark, sd * (WX - 0.03), 1.55, vz, scene);
            box(0.03, 0.03, 1.5, M.ledSoft, sd * (WX - 0.07), 0.82, vz, scene);
          }
        });
        box(0.06, 0.05, length, M.ledSoft, sd * (WX - 0.03), 0.62, midZ, scene);
      });

      /* ---- جدار الخلف (مدخل) وجدار النهاية (حنية البوابة) ---- */
      var back = new THREE.Mesh(new THREE.PlaneGeometry(HALL_W + 2, HALL_H), wallMat);
      back.rotation.y = Math.PI;
      back.position.set(0, HALL_H / 2, Z_BACK);
      scene.add(back);
      box(7.2, 9.2, 0.3, M.dark, 0, 4.6, Z_BACK - 0.15, scene);
      box(6.8, 0.07, 0.1, M.led, 0, 9.1, Z_BACK - 0.35, scene);
      [-3.4, 3.4].forEach(function (x) { box(0.07, 8.8, 0.1, M.led, x, 4.5, Z_BACK - 0.35, scene); });

      var endWall = new THREE.Mesh(new THREE.PlaneGeometry(HALL_W + 2, HALL_H), panelMat(HALL_W + 2, HALL_H, 0x8d9199, 0.3));
      endWall.position.set(0, HALL_H / 2, Z_END);
      scene.add(endWall);
      // حلقات الحنية المتحدة المركز خلف البوابة (مقطوعة عند الأرض)
      [[6.9, 7.6, 0x59606c], [8.0, 8.4, 0x30353d], [8.8, 10.2, 0x59606c]].forEach(function (r, i) {
        var lim = Math.min(1, (GATE_Y - 0.05) / r[1]);
        var ts = -Math.asin(lim);
        var ring = new THREE.Mesh(new THREE.RingGeometry(r[0], r[1], 120, 1, ts, Math.PI - 2 * ts),
          new THREE.MeshStandardMaterial({ color: r[2], metalness: 0.85, roughness: 0.32, side: THREE.DoubleSide, envMapIntensity: 1 }));
        ring.position.set(0, GATE_Y, Z_END + 0.06 + i * 0.03);
        scene.add(ring);
        var rim = new THREE.Mesh(new THREE.TorusGeometry((r[0] + r[1]) / 2, 0.025, 6, 120, Math.PI - 2 * ts), i === 1 ? M.led : M.ledSoft);
        rim.rotation.z = ts;
        rim.position.set(0, GATE_Y, Z_END + 0.1 + i * 0.03);
        scene.add(rim);
      });
      [Z_END + 0.05, Z_BACK - 0.05].forEach(function (zz) {
        box(HALL_W + 1.5, 0.7, 0.12, M.steel, 0, 0.35, zz, scene);
        box(HALL_W + 1.5, 0.05, 0.05, M.ledSoft, 0, 0.74, zz + (zz > 0 ? -0.05 : 0.05), scene);
      });
      addIndustrial(length, midZ);
    }

    /* تفاصيل صناعية واقعية: شريط تحذير أرضي، درابزين، أنابيب وكابلات، حوامل، مجاري هواء */
    function addIndustrial(length, midZ) {
      var WX = WALL_X;
      var hz = hazardTexture();
      var rail = new THREE.MeshStandardMaterial({ color: 0xb4bac4, metalness: 0.95, roughness: 0.28 });
      var pipeA = new THREE.MeshStandardMaterial({ color: 0x9a9fa8, metalness: 0.8, roughness: 0.4 });
      var pipeB = new THREE.MeshStandardMaterial({ color: 0xb8872a, metalness: 0.5, roughness: 0.55 });
      var duct = new THREE.MeshStandardMaterial({ color: 0x8b9099, metalness: 0.7, roughness: 0.45 });
      function cylZ(r, len, mat, x, y, z) {
        var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), mat);
        m.rotation.x = Math.PI / 2; m.position.set(x, y, z); scene.add(m); return m;
      }
      [-1, 1].forEach(function (sd) {
        // شريط تحذير على حافة الأرض
        var hzMat = new THREE.MeshStandardMaterial({ map: hz.clone(), roughness: 0.7, metalness: 0.1 });
        hzMat.map.needsUpdate = true; hzMat.map.repeat.set(1, (length - 2) / 0.6);
        var strip = new THREE.Mesh(new THREE.PlaneGeometry(0.34, length - 2), hzMat);
        strip.rotation.x = -Math.PI / 2; strip.position.set(sd * (WX - 0.75), 0.012, midZ); scene.add(strip);
        // درابزين على طول الجدار مع حوامل
        cylZ(0.035, length - 3, rail, sd * (WX - 0.32), 1.05, midZ);
        for (var z = Z_BACK - 2; z > Z_END + 3; z -= 3) {
          box(0.28, 0.05, 0.05, M.steel, sd * (WX - 0.16), 1.05, z, scene);
          box(0.05, 0.05, 0.12, M.steel, sd * (WX - 0.02), 1.05, z, scene);
        }
        // أنبوبان متوازيان مع مشابك
        cylZ(0.09, length - 2, pipeA, sd * (WX - 0.22), 2.35, midZ);
        cylZ(0.065, length - 2, pipeB, sd * (WX - 0.2), 2.62, midZ);
        for (var z2 = Z_BACK - 1.5; z2 > Z_END + 2; z2 -= 2.5) {
          box(0.14, 0.62, 0.1, M.dark, sd * (WX - 0.14), 2.48, z2, scene);
        }
        // صينية كابلات علوية
        box(0.62, 0.1, length - 3, M.dark, sd * 6.2, HALL_H - 2.0, midZ, scene);
        box(0.62, 0.22, 0.08, M.dark, sd * 6.2, HALL_H - 1.92, midZ, scene).visible = false;
        for (var z3 = Z_BACK - 2; z3 > Z_END + 3; z3 -= 1.2) {
          box(0.66, 0.05, 0.05, M.steel, sd * 6.2, HALL_H - 1.93, z3, scene);
        }
        cylZ(0.05, length - 3, new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.7 }), sd * 6.1, HALL_H - 1.85, midZ);
        cylZ(0.04, length - 3, new THREE.MeshStandardMaterial({ color: 0x8a2a24, roughness: 0.7 }), sd * 6.35, HALL_H - 1.85, midZ);
        // مجرى هواء كبير تحت العوارض
        cylZ(0.34, length - 4, duct, sd * 3.9, HALL_H - 2.0, midZ);
        for (var z4 = Z_BACK - 3; z4 > Z_END + 4; z4 -= 6) {
          var ring = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.03, 6, 20), M.steel);
          ring.position.set(sd * 3.9, HALL_H - 2.0, z4); scene.add(ring);
        }
      });
    }

    /* مؤشرات رقمية متحركة مدمجة في مقصورات الجدار السفلية */
    var indicators = [];
    function makeIndicator(drawFn) {
      var ind = { phase: 0 };
      ind.tex = canvasTexture(256, 128, function (g, w, h) { drawFn(g, w, h, ind.phase); }, aniso);
      ind.entry = canvasTextures[canvasTextures.length - 1];
      return ind;
    }
    function drawBars(g, w, h, ph) {
      g.fillStyle = '#050a1a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(111,200,255,0.6)'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
      g.fillStyle = '#6fc8ff'; g.font = '700 18px Orbitron, sans-serif'; g.textAlign = 'left'; g.fillText('SYS', 12, 26);
      for (var i = 0; i < 10; i++) {
        var v = 0.25 + 0.75 * Math.abs(Math.sin(ph * (0.6 + i * 0.17) + i));
        g.fillStyle = i % 4 === 3 ? '#ffc275' : '#78b2ff';
        g.fillRect(14 + i * 23, h - 12 - v * 70, 15, v * 70);
      }
    }
    function drawWave(g, w, h, ph) {
      g.fillStyle = '#050a1a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(111,200,255,0.6)'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
      g.strokeStyle = '#78b2ff'; g.lineWidth = 3; g.beginPath();
      for (var x = 8; x < w - 8; x += 4) {
        var y = h / 2 + Math.sin(x * 0.05 + ph * 2) * 24 * Math.sin(x * 0.013 + ph * 0.5 + 1);
        if (x === 8) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
      g.fillStyle = '#6fc8ff'; g.font = '700 16px Orbitron, sans-serif'; g.textAlign = 'left'; g.fillText('SIGNAL', 12, 24);
    }
    function addDetails() {
      var inds = [makeIndicator(drawBars), makeIndicator(drawWave)];
      indicators = inds;
      var n = 0;
      WINDOWS.forEach(function (w) {
        var wm = (w[0] + w[1]) / 2, wl = Math.abs(w[0] - w[1]);
        [-1, 1].forEach(function (sd) {
          for (var vz = Math.min(w[0], w[1]) + 1.2; vz < Math.max(w[0], w[1]) - 1.0; vz += 4.8) {
            var pl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: inds[n++ % 2].tex, color: 0xd5deef }));
            pl.rotation.y = -sd * Math.PI / 2;
            pl.position.set(sd * (WALL_X - 0.075), 1.55, vz);
            scene.add(pl);
          }
        });
      });
    }

    /* ================================================================
       الشاشات الكبرى: ألواح طولية مدمجة في المقاطع الصلبة بين النوافذ (لا يتقاطع معها أي عنصر)
       ================================================================ */
    function bannerFrame(g, w, h, accent) {
      g.fillStyle = '#060a1a'; g.fillRect(0, 0, w, h);
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(40,80,190,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = accent || 'rgba(120,180,255,0.6)'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
      g.lineWidth = 7;
      [[8, 8, 1, 1], [w - 8, 8, -1, 1], [8, h - 8, 1, -1], [w - 8, h - 8, -1, -1]].forEach(function (c) {
        g.beginPath(); g.moveTo(c[0], c[1] + c[3] * 40); g.lineTo(c[0], c[1]); g.lineTo(c[0] + c[2] * 40, c[1]); g.stroke();
      });
    }
    function planetLogo(g, cx, cy, s) {
      g.strokeStyle = '#4fb3ff'; g.lineWidth = 9 * s;
      g.beginPath(); g.arc(cx, cy, 52 * s, 0, TAU); g.stroke();
      g.save(); g.translate(cx, cy); g.rotate(-0.4); g.scale(1, 0.32);
      g.beginPath(); g.arc(0, 0, 104 * s, 0, TAU); g.stroke(); g.restore();
    }
    function bannerLogo(g, w, h) {
      bannerFrame(g, w, h, 'rgba(111,200,255,0.7)');
      planetLogo(g, w / 2, 190, 1);
      g.textAlign = 'center';
      g.fillStyle = '#eef3ff'; g.font = '900 76px Orbitron, sans-serif'; g.fillText('CODE', w / 2, 420);
      g.fillStyle = '#4fb3ff'; g.fillText('VERSE', w / 2, 500);
      g.fillStyle = 'rgba(120,180,255,0.5)'; g.fillRect(70, 545, w - 140, 3);
      g.fillStyle = '#b4c8ff'; g.font = '500 34px Orbitron, sans-serif';
      g.fillText('EXPLORE', w / 2, 620); g.fillText('LEARN', w / 2, 680); g.fillText('CREATE', w / 2, 740);
      g.direction = 'rtl'; g.fillStyle = '#8fb4ff'; g.font = '700 44px Cairo, sans-serif';
      g.fillText('محطة استكشاف الكون', w / 2, 880);
      g.direction = 'ltr';
    }
    function bannerOrbits(g, w, h) {
      bannerFrame(g, w, h);
      var cx = w / 2, cy = 270;
      var cols = ['#a8a39b', '#e6b86a', '#3f8cff', '#d1673b', '#d8a878', '#e3cf9c', '#8ee0e4', '#3f6bff'];
      g.fillStyle = '#ffb020'; g.beginPath(); g.arc(cx, cy, 15, 0, TAU); g.fill();
      for (var i = 0; i < 8; i++) {
        var r = 34 + i * 20;
        g.strokeStyle = 'rgba(140,170,255,0.3)'; g.lineWidth = 2;
        g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
        var a = i * 0.9 + 0.5;
        g.fillStyle = cols[i]; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, i > 3 ? 8 : 5, 0, TAU); g.fill();
      }
      g.textAlign = 'center'; g.direction = 'rtl';
      g.fillStyle = '#e9eeff'; g.font = '800 54px Cairo, sans-serif'; g.fillText('المجموعة', cx, 540); g.fillText('الشمسية', cx, 604);
      g.fillStyle = '#8fb4ff'; g.font = '600 34px Cairo, sans-serif';
      g.fillText('الشمس وثمانية كواكب', cx, 700); g.fillText('وأقمار وكويكبات', cx, 750);
      g.fillStyle = '#6f86c8'; g.font = '500 30px Cairo, sans-serif'; g.fillText('تجوّل بين المعروضات', cx, 860);
      g.direction = 'ltr';
    }
    function bannerControls(g, w, h) {
      bannerFrame(g, w, h);
      g.textAlign = 'center'; g.direction = 'rtl';
      g.fillStyle = '#e9eeff'; g.font = '800 50px Cairo, sans-serif'; g.fillText('التحكم', w / 2, 130);
      var rows = [['المشي', 'W A S D'], ['النظر', 'الفأرة'], ['الجري', 'Shift'], ['القفز', 'Space'], ['البوابة', 'E'], ['إعادة الاسم', 'R']];
      rows.forEach(function (r, i) {
        var y = 250 + i * 120;
        g.direction = 'rtl'; g.fillStyle = '#8fb4ff'; g.font = '600 34px Cairo, sans-serif'; g.fillText(r[0], w / 2, y);
        g.direction = 'ltr'; g.fillStyle = '#e9eeff'; g.font = '700 36px Orbitron, Cairo, sans-serif'; g.fillText(r[1], w / 2, y + 52);
        g.strokeStyle = 'rgba(120,160,255,0.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(60, y + 78); g.lineTo(w - 60, y + 78); g.stroke();
      });
    }
    function bannerGate(g, w, h) {
      bannerFrame(g, w, h, 'rgba(180,140,255,0.65)');
      g.strokeStyle = '#78beff'; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(w / 2 - 70, 330); g.lineTo(w / 2, 210); g.lineTo(w / 2 + 70, 330); g.stroke();
      g.beginPath(); g.moveTo(w / 2, 210); g.lineTo(w / 2, 420); g.stroke();
      g.textAlign = 'center'; g.direction = 'rtl';
      g.fillStyle = '#e9eeff'; g.font = '800 52px Cairo, sans-serif'; g.fillText('البوابة', w / 2, 560); g.fillText('أمامك', w / 2, 626);
      g.fillStyle = '#8fb4ff'; g.font = '600 32px Cairo, sans-serif';
      g.fillText('اعبرها لتدخل', w / 2, 740); g.fillText('إلى الفضاء', w / 2, 788);
      g.direction = 'ltr';
    }

    function addScreens() {
      var k = isMobile ? 1.2 : 1.6;
      var defs = [
        [7, -1, bannerControls, 0x78b2ff], [7, 1, bannerOrbits, 0x78b2ff],
        [-11.5, -1, bannerLogo, 0x6fc8ff], [-11.5, 1, bannerLogo, 0x6fc8ff],
        [-34.5, -1, bannerGate, 0xb48cff], [-34.5, 1, bannerLogo, 0x6fc8ff]
      ];
      var SW = 3.6, SH = 9.0, SY = 6.6, X = WALL_X - 0.14;
      defs.forEach(function (d) {
        var bz = d[0], sd = d[1];
        var g = new THREE.Group();
        g.position.set(sd * X, SY, bz);
        g.rotation.y = -sd * Math.PI / 2;          // الوجه نحو الممر
        var tex = canvasTexture(Math.round(400 * k), Math.round(1000 * k), d[2], aniso, k);
        // مسطّح غائر: صفيحة خلفية مظلمة + إطار + شريط ضوء، والشاشة نفسها لا تتأثر بإضاءة المشهد
        box(SW + 0.7, SH + 0.7, 0.2, M.dark, 0, 0, -0.12, g);
        var face = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, color: 0xd8e0f2 }));
        g.add(face);
        var tm = new THREE.MeshBasicMaterial({ color: d[3] });
        box(SW + 0.5, 0.05, 0.1, tm, 0, SH / 2 + 0.2, 0.0, g);
        box(SW + 0.5, 0.05, 0.1, tm, 0, -SH / 2 - 0.2, 0.0, g);
        box(0.05, SH + 0.45, 0.1, tm, -SW / 2 - 0.22, 0, 0.0, g);
        box(0.05, SH + 0.45, 0.1, tm, SW / 2 + 0.22, 0, 0.0, g);
        scene.add(g);
      });
    }

    /* لافتة CODEVERSE فوق البوابة (إطار مشطوف، ووجه كامل الوضوح) */
    function addHeaderSign() {
      var SW = 8.0, SH = 1.7, SZ = GATE_Z - 1.4, SY = 12.7, C = 0.4;
      var tex = canvasTexture(2048, 512, function (g, w, h) {
        g.fillStyle = '#050816'; g.fillRect(0, 0, w, h);
        var gr = g.createLinearGradient(0, 0, w, 0);
        gr.addColorStop(0, 'rgba(60,110,255,0.22)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(120,80,255,0.22)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
        planetLogo(g, 250, 256, 1.05);
        g.textAlign = 'left';
        g.fillStyle = '#eef3ff'; g.font = '900 190px Orbitron, sans-serif';
        g.fillText('CODE', 440, 300);
        var cw = g.measureText('CODE').width;
        g.fillStyle = '#4fb3ff'; g.fillText('VERSE', 440 + cw + 8, 300);
        g.fillStyle = '#b4c8ff'; g.font = '500 54px Orbitron, sans-serif';
        g.fillText('EXPLORE  ·  LEARN  ·  CREATE', 450, 420);
      }, aniso);
      var shape = new THREE.Shape();
      var hw = SW / 2 + 0.2, hh = SH / 2 + 0.2;
      shape.moveTo(-hw + C, -hh); shape.lineTo(hw - C, -hh); shape.lineTo(hw, -hh + C); shape.lineTo(hw, hh - C);
      shape.lineTo(hw - C, hh); shape.lineTo(-hw + C, hh); shape.lineTo(-hw, hh - C); shape.lineTo(-hw, -hh + C); shape.lineTo(-hw + C, -hh);
      var frame = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }), M.steel);
      frame.position.set(0, SY, SZ - 0.15);
      scene.add(frame);
      var face = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.set(0, SY, SZ + 0.2);
      scene.add(face);
      box(SW + 0.5, 0.05, 0.08, M.led, 0, SY - hh - 0.08, SZ + 0.2, scene);
      box(SW + 0.5, 0.05, 0.08, M.ledSoft, 0, SY + hh + 0.08, SZ + 0.2, scene);
    }

    /* ================================================================
       الكواكب والمنصات
       ================================================================ */
    function infoPlate(def) {
      var accent = '#' + ('000000' + def.color.toString(16)).slice(-6);
      var tex = canvasTexture(768, 384, function (g, w, h) {
        g.fillStyle = '#070b1d'; g.fillRect(0, 0, w, h);
        g.strokeStyle = accent; g.globalAlpha = 0.9; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16); g.globalAlpha = 1;
        g.fillStyle = accent; g.fillRect(8, 8, 10, h - 16);
        g.textAlign = 'center';
        g.fillStyle = '#9fb7ff'; g.font = '700 38px Orbitron, sans-serif';
        g.fillText(def.en.toUpperCase(), w / 2 + 6, 70);
        g.direction = 'rtl';
        g.fillStyle = '#f2f5ff'; g.font = '800 104px Cairo, sans-serif';
        g.fillText(def.ar, w / 2 + 6, 192);
        g.fillStyle = '#a9bbef'; g.font = '600 38px Cairo, sans-serif';
        g.fillText(def.short, w / 2 + 6, 276);
        g.direction = 'ltr';
        g.fillStyle = accent; g.globalAlpha = 0.6; g.fillRect(70, 322, w - 140, 4); g.globalAlpha = 1;
      }, aniso);
      var plate = new THREE.Group();
      var slab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 0.12), M.steel);
      plate.add(slab);
      var face = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.79), new THREE.MeshBasicMaterial({ map: tex, color: 0xdfe5f7 }));
      face.position.z = 0.07;
      plate.add(face);
      var tm = new THREE.MeshBasicMaterial({ color: def.glow });
      var edge = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.04, 0.14), tm);
      edge.position.y = 0.44; plate.add(edge);
      return plate;
    }

    function planetMesh(def, radius) {
      var tex = null;
      for (var i = 0; i < def.tex.length && !tex; i++) tex = deps.getTex ? deps.getTex(def.tex[i]) : null;
      var mat = tex
        ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0 })
        : new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.92, metalness: 0 });
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(1, SEG, Math.round(SEG * 0.75)), mat);
      mesh.scale.setScalar(radius);
      return mesh;
    }

    function ringMesh(def) {
      var inner = def.r * 1.3, outer = def.r * 2.3;
      var geo = new THREE.RingGeometry(inner, outer, 96, 1);
      var rt = deps.getTex ? deps.getTex('saturnRing') : null;
      var vertical = !!(rt && rt.image && rt.image.height > rt.image.width);
      var pos = geo.attributes.position, uv = geo.attributes.uv;
      for (var i = 0; i < pos.count; i++) {
        var x = pos.getX(i), y = pos.getY(i);
        var t = (Math.sqrt(x * x + y * y) - inner) / (outer - inner);
        if (vertical) uv.setXY(i, 0.5, t); else uv.setXY(i, t, 0.5);
      }
      uv.needsUpdate = true;
      var mat = rt
        ? new THREE.MeshStandardMaterial({ map: rt, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1, metalness: 0 })
        : new THREE.MeshBasicMaterial({ color: 0xd9c79a, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
      var ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = -Math.PI / 2;
      return ring;
    }

    var aoDecal = null;
    function makeExhibit(def) {
      if (!aoDecal) aoDecal = aoTexture();
      var x = def.side * PLANET_X;
      var g = new THREE.Group();
      g.position.set(x, 0, def.z);
      var inward = -def.side;     // اتجاه الممر

      // منصة عرض معاصرة: قرص أرضي مطعّم، باعث مركزي، ثلاث دعامات مائلة، حلقتا إسقاط هولوغرافي
      var glowMat = new THREE.MeshBasicMaterial({ color: def.glow });
      var ao = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), new THREE.MeshBasicMaterial({ map: aoDecal, transparent: true, depthWrite: false }));
      ao.rotation.x = -Math.PI / 2; ao.position.y = 0.018; ao.renderOrder = 1; g.add(ao);
      var disc0 = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.7, 0.2, 56), M.dark);
      disc0.position.y = 0.1; g.add(disc0);
      var disc1 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.35, 0.12, 56), M.steel);
      disc1.position.y = 0.26; g.add(disc1);
      var inlay = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.03, 8, 72), glowMat);
      inlay.rotation.x = Math.PI / 2; inlay.position.y = 0.33; g.add(inlay);
      var inlay2 = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.02, 6, 72), glowMat);
      inlay2.rotation.x = Math.PI / 2; inlay2.position.y = 0.205; g.add(inlay2);
      var emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.3, 1.0, 16), M.steel);
      emitter.position.y = 0.8; g.add(emitter);
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), glowMat);
      head.position.y = 1.36; g.add(head);
      for (var pr = 0; pr < 3; pr++) {
        var pa = pr / 3 * TAU + 0.5;
        var prong = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 1.25, 8), M.steel);
        prong.position.set(Math.cos(pa) * 0.62, 0.9, Math.sin(pa) * 0.62);
        prong.rotation.z = -Math.cos(pa) * 0.42; prong.rotation.x = Math.sin(pa) * 0.42;
        g.add(prong);
      }
      var pool = new THREE.Mesh(new THREE.RingGeometry(1.95, 2.05, 64), addMat(def.glow, 0.5));
      pool.rotation.x = -Math.PI / 2; pool.position.y = 0.025; pool.renderOrder = 3; g.add(pool);
      var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.14, PLANET_Y - 1.5, 20, 1, true), addMat(def.glow, 0.09));
      beam.position.y = (PLANET_Y + 1.45) / 2; g.add(beam);
      if (!def.ring) {
        [[1.55, 0.35, 'a', 0.22], [1.8, -0.5, 'b', -0.15]].forEach(function (gm) {
          var holder = new THREE.Group();
          holder.position.y = PLANET_Y;
          holder.rotation.x = Math.PI / 2 + gm[1] * 0.5;
          holder.rotation.z = gm[1];
          holder.name = 'gm_' + def.id + gm[2];
          holder.add(new THREE.Mesh(new THREE.TorusGeometry(def.r * gm[0] + 0.25, 0.01, 6, 96), new THREE.MeshBasicMaterial({ color: def.glow, transparent: true, opacity: 0.55 })));
          g.add(holder);
          anim.gimbals.push({ o: holder, speed: gm[3], name: holder.name });
        });
      }

      // الكوكب مع ميله المحوري
      var tilt = new THREE.Group();
      tilt.position.y = PLANET_Y;
      tilt.rotation.z = def.tilt || 0;

      if (def.earth) {
        // الأرض: خريطة نهار/ليل + غيوم + غلاف جوي + قمر صغير
        var earth = new THREE.Mesh(new THREE.SphereGeometry(1, isMobile ? 64 : 112, isMobile ? 48 : 84), deps.createEarthMaterial(SUN_DIR));
        earth.scale.setScalar(def.r);
        earth.name = 'hero_earth';
        tilt.add(earth);
        anim.earth = earth;
        var ct = deps.getTex ? deps.getTex('earthClouds') : null;
        if (ct) {
          var clouds = new THREE.Mesh(new THREE.SphereGeometry(1, isMobile ? 48 : 80, isMobile ? 36 : 60),
            new THREE.MeshLambertMaterial({ color: 0xffffff, alphaMap: ct, transparent: true, opacity: 0.88, depthWrite: false }));
          clouds.scale.setScalar(def.r * 1.012);
          clouds.name = 'hero_clouds';
          tilt.add(clouds);
          anim.clouds = clouds;
        }
        var eatm = new THREE.Mesh(new THREE.SphereGeometry(1, 56, 40), deps.createAtmosphereMaterial(0x4f9bff, 1.15));
        eatm.scale.setScalar(def.r * 1.13);
        tilt.add(eatm);
        var orbit = new THREE.Group();
        orbit.name = 'hero_orbit';
        var moonTex = deps.getTex ? deps.getTex('moon') : null;
        var moon = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18),
          new THREE.MeshStandardMaterial({ map: moonTex || null, color: moonTex ? 0xffffff : 0xc9c7c2, roughness: 1 }));
        moon.scale.setScalar(0.16);
        moon.position.set(def.r * 2.5, 0.1, 0);
        orbit.add(moon);
        var oring = new THREE.Mesh(new THREE.TorusGeometry(def.r * 2.5, 0.006, 4, 96), new THREE.MeshBasicMaterial({ color: 0x78b2ff, transparent: true, opacity: 0.35 }));
        oring.rotation.x = Math.PI / 2;
        tilt.add(oring);
        tilt.add(orbit);
        anim.moonOrbit = orbit;
      } else {
        var planet = planetMesh(def, def.r);
        planet.name = 'sp_' + def.id;
        tilt.add(planet);
        anim.spinners.push({ o: planet, speed: def.spin, name: planet.name });
        if (def.atm) {
          var atm = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), deps.createAtmosphereMaterial(def.atm.color, def.atm.i));
          atm.scale.setScalar(def.r * def.atm.k * 1.08);
          tilt.add(atm);
        }
        if (def.ring) tilt.add(ringMesh(def));
      }
      g.add(tilt);

      // لوحة الاسم والمعلومة مائلة نحو الممر
      var plateRot = new THREE.Group();
      plateRot.position.set(inward * 2.05, 0.66, 0);
      plateRot.rotation.y = inward * Math.PI / 2;
      var plate = infoPlate(def);
      plate.rotation.x = -0.5;
      plateRot.add(plate);
      g.add(plateRot);
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.7, 8), M.steel);
      post.position.set(inward * 2.05, 0.35, 0); g.add(post);

      var glow = deps.createGlowSprite(def.glow, def.r * 4.2, 0.2);
      glow.position.y = PLANET_Y;
      g.add(glow);

      scene.add(g);
      solids.push({ x: x, z: def.z, r: 1.55 });
      solids.push({ x: x + inward * 2.05, z: def.z, r: 0.95 });
      return g;
    }

    function terminalTexture(title, lines) {
      return canvasTexture(512, 320, function (g, w, h) {
        g.fillStyle = '#050a1a'; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(111,200,255,0.55)'; g.lineWidth = 3; g.strokeRect(6, 6, w - 12, h - 12);
        g.textAlign = 'left'; g.fillStyle = '#6fc8ff'; g.font = '700 26px Orbitron, sans-serif';
        g.fillText(title, 28, 56);
        g.fillStyle = '#c9d8ff'; g.font = '600 24px Cairo, Orbitron, sans-serif';
        lines.forEach(function (l, i) { g.fillText(l, 28, 108 + i * 44); });
      }, aniso);
    }

    function makeTerminal(side, x, z, title, lines) {
      var g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = -side * Math.PI / 2;
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.0, 14), M.steel);
      post.position.y = 0.5; g.add(post);
      var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.08, 24), M.dark);
      foot.position.y = 0.04; g.add(foot);
      var head = new THREE.Group();
      head.position.set(0, 1.18, 0.04);
      head.rotation.x = -0.45;
      box(0.84, 0.56, 0.06, M.steel, 0, 0, 0, head);
      var scr = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.48), new THREE.MeshBasicMaterial({ map: terminalTexture(title, lines), color: 0xdfe5f7 }));
      scr.position.z = 0.04; head.add(scr);
      g.add(head);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.015, 6, 36), M.led);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.09; g.add(ring);
      scene.add(g);
      solids.push({ x: x, z: z, r: 0.5 });
      return g;
    }

    /* الانعكاس على الأرضية: نسخ من المعروضات تحت مستوى الأرض (تشارك الهندسة والخامات) */
    function buildMirror(groups) {
      if (isMobile) return;
      mirrorRoot = new THREE.Group();
      mirrorRoot.scale.y = -1;
      groups.forEach(function (src) {
        var c = src.clone(true);
        mirrorRoot.add(c);
        // اربط العناصر المتحركة بنسخها
        anim.spinners.forEach(function (s) { if (!s.m) { var f = c.getObjectByName(s.name); if (f) s.m = f; } });
        anim.gimbals.forEach(function (s) { if (!s.m) { var f = c.getObjectByName(s.name); if (f) s.m = f; } });
        if (!anim.cloudsM && anim.clouds) { var cf = c.getObjectByName('hero_clouds'); if (cf) anim.cloudsM = cf; }
        if (!anim.earthM && anim.earth) { var ef = c.getObjectByName('hero_earth'); if (ef) anim.earthM = ef; }
        if (!anim.orbitM && anim.moonOrbit) { var of = c.getObjectByName('hero_orbit'); if (of) anim.orbitM = of; }
      });
      scene.add(mirrorRoot);
    }

    /* الأرض خارج النافذتين: نفس خامات وجودة الأرض الداخلية (نهار/ليل، غيوم، غلاف جوي مزدوج) */
    function makeFarEarth(px, py, pz, R, sunDir, segs) {
      var tilt = new THREE.Group();
      tilt.position.set(px, py, pz);
      tilt.rotation.z = 0.41;
      var earth = new THREE.Mesh(new THREE.SphereGeometry(1, segs, Math.round(segs * 0.75)), deps.createEarthMaterial(sunDir));
      earth.scale.setScalar(R);
      tilt.add(earth);
      var ct = deps.getTex ? deps.getTex('earthClouds') : null;
      var clouds = null;
      if (ct) {
        clouds = new THREE.Mesh(new THREE.SphereGeometry(1, Math.round(segs * 0.8), Math.round(segs * 0.6)),
          new THREE.MeshLambertMaterial({ color: 0xffffff, alphaMap: ct, transparent: true, opacity: 0.9, depthWrite: false }));
        clouds.scale.setScalar(R * 1.008);
        tilt.add(clouds);
      }
      var atm = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), deps.createAtmosphereMaterial(0x4f9bff, 1.25));
      atm.scale.setScalar(R * 1.12);
      tilt.add(atm);
      var rim = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), deps.createAtmosphereMaterial(0x8cc4ff, 0.55));
      rim.scale.setScalar(R * 1.035);
      tilt.add(rim);
      scene.add(tilt);
      anim.farEarths.push({ earth: earth, clouds: clouds });
    }

    /* كوكب حلقي بعيد خارج النوافذ اليمنى (بدل تكرار الأرض) */
    function makeFarSaturn(px, py, pz, R) {
      var tilt = new THREE.Group();
      tilt.position.set(px, py, pz);
      tilt.rotation.z = 0.5; tilt.rotation.x = 0.25;
      var def = { r: R, tex: ['saturn'], color: 0xdcc795 };
      var pl = planetMesh(def, R);
      tilt.add(pl);
      var atm = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 36), deps.createAtmosphereMaterial(0xe8d6a4, 0.45));
      atm.scale.setScalar(R * 1.1);
      tilt.add(atm);
      tilt.add(ringMesh(def));
      scene.add(tilt);
      tilt.traverse(function (o) { o.userData.ns = true; });
      anim.farEarths.push({ earth: pl, clouds: null });
    }

    function addOutside() {
      anim.farEarths = [];
      makeFarEarth(-125, 26, -30, 50, SUN_DIR, isMobile ? 80 : 160);
      makeFarSaturn(112, 22, -30, 26);

      scene.add(deps.createStars(isMobile ? 1800 : 3600, 420, 900, 1.15));
      [[0x5b3df0, 300, 0.16, -190, 36, -90], [0x1c6bff, 240, 0.12, 150, -44, -170], [0xffd9a0, 90, 0.5, -170, 90, -200]].forEach(function (n) {
        var s = deps.createGlowSprite(n[0], n[1], n[2]);
        s.position.set(n[3], n[4], n[5]);
        scene.add(s);
      });
    }

    /* ================================================================
       البوابة الفضائية — تصميم جديد كلياً:
       إطار معدني ضخم مصقول + قطاعات درع مبثوقة + حلقة تروس دوّارة + حلقات أقواس متداخلة +
       قرص طاقة على هيئة مجرة حلزونية + جسيمات + أبراج أسطوانية + درجات أمامية + بركة ضوء على الأرض.
       ================================================================ */
    var DISC_VERT = 'varying vec2 vUv;\nvoid main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
    var DISC_FRAG = [
      'varying vec2 vUv;',
      'uniform float uTime;',
      'uniform float uPower;',
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }',
      'float noise(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.0-2.0*f);',
      '  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x), mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x), f.y); }',
      'float fbm(vec2 p){ float a=0.5; float s=0.0; for(int i=0;i<5;i++){ s+=a*noise(p); p*=2.02; a*=0.5; } return s; }',
      'void main(){',
      '  vec2 p = vUv*2.0-1.0;',
      '  float r = length(p);',
      '  float ang = atan(p.y, p.x);',
      '  float sw = ang*2.0 - 7.0*sqrt(r) + uTime*0.55;',
      '  float arm = pow(0.5+0.5*sin(sw), 2.2) * smoothstep(1.0,0.15,r);',
      '  vec2 q = vec2(cos(ang - uTime*0.3), sin(ang - uTime*0.3)) * r * 2.4;',
      '  float n = fbm(q*2.0 + 3.0);',
      '  float n2 = fbm(q*5.0 - uTime*0.2);',
      '  vec3 col = vec3(0.015,0.04,0.22);',
      '  col += vec3(0.10,0.35,1.0) * arm * (0.4 + 1.1*n);',
      '  col += vec3(0.55,0.25,1.0) * arm * n2 * 0.55;',
      '  col += vec3(0.7,0.85,1.0) * exp(-r*5.5) * (1.1 + 0.8*uPower);',
      '  vec2 sp = p*16.0; vec2 id = floor(sp); float h = hash(id);',
      '  float st = step(0.965,h) * smoothstep(0.5,0.0,length(fract(sp)-0.5));',
      '  col += st * (0.5 + 0.5*sin(uTime*2.0 + h*30.0));',
      '  float rp = 0.5 + 0.5*sin(r*24.0 - uTime*3.0);',
      '  col += vec3(0.2,0.45,1.0) * pow(rp, 7.0) * (1.0-r) * 0.45 * (0.6+uPower);',
      '  col += vec3(0.45,0.65,1.0) * smoothstep(0.84,1.0,r) * 0.9;',
      '  col *= 0.75 + 0.7*uPower;',
      '  gl_FragColor = vec4(col * smoothstep(1.0,0.97,r), 1.0);',
      '}'
    ].join('\n');

    function addGate() {
      var gate = new THREE.Group();
      gate.position.set(0, GATE_Y, GATE_Z);
      gate.scale.setScalar(1.3);
      scene.add(gate);
      anim.iris = [];

      var armor = new THREE.MeshStandardMaterial({ color: 0x6a717d, metalness: 0.92, roughness: 0.32 });
      var armor2 = new THREE.MeshStandardMaterial({ color: 0x32363e, metalness: 0.88, roughness: 0.38 });
      var glow = new THREE.MeshBasicMaterial({ color: 0xcfdfff });
      var glow2 = new THREE.MeshBasicMaterial({ color: 0xffb066 });

      // تجويف خلفي مظلم + إطار خارجي مصقول
      var back = new THREE.Mesh(new THREE.CircleGeometry(4.9, 72), new THREE.MeshStandardMaterial({ color: 0x070b19, metalness: 0.6, roughness: 0.5 }));
      back.position.z = -0.5; gate.add(back);
      gate.add(new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.32, 24, 160), armor));

      // قطاعات درع مبثوقة (12 قطعة) مع فواصل مضيئة
      var inner = 3.2, outer = 3.75, a1 = TAU / 12 * 0.84;
      var shape = new THREE.Shape();
      shape.moveTo(inner, 0);
      shape.lineTo(outer, 0);
      shape.absarc(0, 0, outer, 0, a1, false);
      shape.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner);
      shape.absarc(0, 0, inner, a1, 0, true);
      var segGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 10 });
      for (var i = 0; i < 12; i++) {
        var seg = new THREE.Mesh(segGeo, i % 2 ? armor : armor2);
        seg.rotation.z = i * TAU / 12;
        seg.position.z = -0.12;
        gate.add(seg);
        anim.iris.push({ m: seg, base: i * TAU / 12 });
        var mid = (i + 0.92) * TAU / 12;
        var led = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.1), i % 3 === 0 ? glow2 : glow);
        led.position.set(Math.cos(mid) * 3.48, Math.sin(mid) * 3.48, 0.26);
        led.rotation.z = mid;
        gate.add(led);
      }
      gate.add(new THREE.Mesh(new THREE.TorusGeometry(3.12, 0.045, 8, 120), glow));
      var bezel = new THREE.Mesh(new THREE.TorusGeometry(3.06, 0.1, 12, 120), armor2);
      bezel.position.z = 0.04; gate.add(bezel);

      // حلقة تروس خارجية دوّارة
      var gear = new THREE.Group();
      gear.position.z = -0.32;
      var toothGeo = new THREE.BoxGeometry(0.16, 0.42, 0.2);
      for (var t = 0; t < 48; t++) {
        var ta = t / 48 * TAU;
        var tooth = new THREE.Mesh(toothGeo, t % 6 === 0 ? glow : armor2);
        tooth.position.set(Math.cos(ta) * 4.75, Math.sin(ta) * 4.75, 0);
        tooth.rotation.z = ta;
        gear.add(tooth);
      }
      gear.add(new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.03, 8, 140), glow));
      gate.add(gear);
      anim.gateOuter = gear;

      // برشام الإطار، حلقة تحذير، مكابس هيدروليكية، ومصابيح إنذار
      var boltGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.08, 10);
      for (var bi = 0; bi < 32; bi++) {
        var ba = bi / 32 * TAU;
        var bolt = new THREE.Mesh(boltGeo, M.steel);
        bolt.rotation.x = Math.PI / 2;
        bolt.position.set(Math.cos(ba) * 4.0, Math.sin(ba) * 4.0, 0.33);
        gate.add(bolt);
      }
      var hzA = new THREE.MeshStandardMaterial({ color: 0xd4a21c, roughness: 0.6, metalness: 0.2 });
      for (var hi = 0; hi < 40; hi++) {
        var ha = hi / 40 * TAU;
        var hs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.08), hi % 2 ? hzA : armor2);
        hs.position.set(Math.cos(ha) * 4.36, Math.sin(ha) * 4.36, -0.18);
        hs.rotation.z = ha;
        gate.add(hs);
      }
      [-1, 1].forEach(function (sd) {
        var pis = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.4, 14), armor2);
        pis.position.set(sd * 6.0, -3.0, -0.3); pis.rotation.z = sd * 0.62; gate.add(pis);
        var rod = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.8, 12), M.steel);
        rod.position.set(sd * 5.0, -1.9, -0.3); rod.rotation.z = sd * 0.62; gate.add(rod);
        [[5.5, 3.4], [5.9, -0.2]].forEach(function (p) {
          var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff8a2a }));
          lamp.position.set(sd * p[0], p[1], 0.1); gate.add(lamp);
        });
      });

      // حلقات أقواس مضيئة متداخلة بسرعات واتجاهات مختلفة
      anim.gateRings = [];
      [[3.9, 0.035, 3, 0.55, 0.3, glow], [5.2, 0.03, 4, 0.4, -0.22, glow2], [5.85, 0.025, 6, 0.28, 0.12, glow]].forEach(function (r, ri) {
        var grp = new THREE.Group();
        grp.position.z = 0.35 + ri * 0.2;
        for (var a2 = 0; a2 < r[2]; a2++) {
          var arc = new THREE.Mesh(new THREE.TorusGeometry(r[0], r[1], 8, 48, TAU / r[2] * r[3]), r[5]);
          arc.rotation.z = a2 * TAU / r[2];
          grp.add(arc);
        }
        gate.add(grp);
        anim.gateRings.push({ o: grp, speed: r[4] });
      });

      // قرص الطاقة (مجرة حلزونية)
      var disc = new THREE.Mesh(new THREE.CircleGeometry(3.05, 96), new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uPower: { value: 0 } },
        vertexShader: DISC_VERT, fragmentShader: DISC_FRAG, side: THREE.DoubleSide
      }));
      disc.position.z = -0.05;
      gate.add(disc);
      anim.discMat = disc.material;

      // جسيمات تنساب إلى المركز
      var N = isMobile ? 160 : 320;
      anim.pPos = new Float32Array(N * 3);
      anim.pSeed = new Float32Array(N * 2);
      for (var k = 0; k < N; k++) { anim.pSeed[k * 2] = Math.random() * TAU; anim.pSeed[k * 2 + 1] = Math.random(); }
      var pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.BufferAttribute(anim.pPos, 3));
      var dot = canvasTexture(64, 64, function (g, w, h) {
        var gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }, 1);
      var pts = new THREE.Points(pg, new THREE.PointsMaterial({
        size: 0.15, map: dot, color: 0x9fc8ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      pts.frustumCulled = false;
      gate.add(pts);
      anim.particles = pts;

      // جناحان جداريان مائلان على جانبي البوابة (بدل الأعمدة) مع شقوق ضوء رأسية
      [-1, 1].forEach(function (sd) {
        var wg = new THREE.Group();
        wg.position.set(sd * 8.6, 6.6, GATE_Z + 1.6);
        wg.rotation.y = -sd * 0.5;
        box(4.0, 13.0, 0.6, armor2, 0, 0, 0, wg);
        box(3.5, 12.4, 0.12, armor, 0, 0, 0.34, wg);
        [-1.2, 0, 1.2].forEach(function (ox) { box(0.06, 10.5, 0.06, glow, ox, 0, 0.42, wg); });
        box(4.1, 0.08, 0.7, glow2, 0, 6.5, 0, wg);
        scene.add(wg);
      });

      // درجات أمامية نصف دائرية (زخرفية بارتفاع بسيط جداً فلا تعيق المشي)
      [10.0, 9.0, 8.0].forEach(function (r, i) {
        var st = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 64, 1, false, -Math.PI / 2, Math.PI), armor2);
        st.position.set(0, 0.025 + i * 0.05, GATE_Z + 1.2);
        scene.add(st);
        var rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 6, 64, Math.PI), i === 2 ? glow : new THREE.MeshBasicMaterial({ color: 0x3a6ad0 }));
        rim.rotation.x = Math.PI / 2;
        rim.position.set(0, 0.06 + i * 0.05, GATE_Z + 1.2);
        scene.add(rim);
      });

      // بركة ضوء وهالة على الأرض أمام البوابة
      var poolTex = softTexture();
      var pool = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshBasicMaterial({ map: poolTex, color: 0x6f86c8, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }));
      pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.04, GATE_Z + 4.5); pool.renderOrder = 3; scene.add(pool);
      anim.gatePool = pool;
      var halo = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: poolTex, color: 0x8aa0d8, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.position.set(0, GATE_Y, GATE_Z + 0.4); scene.add(halo);
    }

    /* ---------- التجميع ---------- */
    addEnvironment();
    addLights();
    addHall();
    addScreens();
    addHeaderSign();
    addDetails();
    var exhibitGroups = EXHIBITS.map(makeExhibit);
    var terminals = [
      makeTerminal(-1, -9.0, 1.5, 'SOLAR SYSTEM', ['ثمانية كواكب', 'أربعة على كل جانب', 'اقترب من أي منصة']),
      makeTerminal(1, 9.0, 1.5, 'CODEVERSE', ['اعبر البوابة لتدخل', 'الفضاء مباشرة', 'وتنتقل بين الكواكب']),
      makeTerminal(-1, -9.0, -40, 'ATLAS', ['من عطارد إلى نبتون', 'تنقّل حر بين الكواكب', 'يبدأ عند البوابة']),
      makeTerminal(1, 9.0, -40, 'STATION', ['الأنظمة تعمل', 'الجاذبية مستقرة', 'البوابة جاهزة'])
    ];
    buildMirror(exhibitGroups.concat(terminals));
    addOutside();
    addGate();
    if (useShadows) {
      scene.traverse(function (o) {
        if (!o.isMesh || o.userData.ns) return;
        var mt = o.material;
        if (mt && mt.isMeshStandardMaterial && !mt.transparent) { o.castShadow = true; o.receiveShadow = true; }
      });
      scene.traverse(function (o) { if (o.isMesh && o.material && o.material.isMeshStandardMaterial && o.material.transparent && o.geometry && o.geometry.type === 'PlaneGeometry') o.receiveShadow = true; });
      if (mirrorRoot) mirrorRoot.traverse(function (o) { o.castShadow = false; o.receiveShadow = false; });
    }

    /* ================================================================
       الواجهة: تلميحات، شاشة البدء، أزرار اللمس، الصوت
       ================================================================ */
    function setPrompt(text) {
      if (!el.prompt || text === lastPromptText) return;
      lastPromptText = text;
      if (text) { el.prompt.textContent = text; el.prompt.hidden = false; } else { el.prompt.hidden = true; }
    }

    function showOverlay(title, text, btn) {
      if (!el.overlay) return;
      if (el.overlayTitle) el.overlayTitle.textContent = title;
      if (el.overlayText) el.overlayText.textContent = text;
      if (el.startBtn) el.startBtn.textContent = btn;
      el.overlay.hidden = false;
    }

    function updateTouchUI() {
      if (!el.touch) return;
      el.touch.hidden = !(touchMode && active && started);
      if (el.cross) el.cross.hidden = touchMode || !started;
    }

    /* التحكم بالصوت: حفظ الاختيار في التخزين المحلي (اختياري) */
    var VOL_KEY = 'codeverse.hubVolume', MUTE_KEY = 'codeverse.hubMuted';
    function loadPref(key, fallback) {
      try { var v = window.localStorage.getItem(key); return v === null ? fallback : v; } catch (e) { return fallback; }
    }
    function savePref(key, val) { try { window.localStorage.setItem(key, String(val)); } catch (e) { /* تجاهل */ } }

    function syncSoundUI() {
      if (!audio) return;
      var muted = audio.isMuted();
      if (el.soundBtn) {
        el.soundBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
        var lbl = el.soundBtn.querySelector('span:last-child');
        if (lbl) lbl.textContent = muted ? 'الصوت مكتوم' : 'صوت المحطة';
      }
      if (el.volume) el.volume.value = String(Math.round(audio.getVolume() * 100));
    }

    function initSoundControls() {
      if (!audio) {
        if (el.soundBtn) el.soundBtn.hidden = true;
        if (el.volume) el.volume.hidden = true;
        return;
      }
      var v = parseFloat(loadPref(VOL_KEY, '0.7'));
      audio.setVolume(isNaN(v) ? 0.7 : v);
      audio.setMuted(loadPref(MUTE_KEY, '0') === '1');
      syncSoundUI();
      if (el.soundBtn) el.soundBtn.addEventListener('click', function () {
        audio.setMuted(!audio.isMuted());
        savePref(MUTE_KEY, audio.isMuted() ? '1' : '0');
        syncSoundUI();
      });
      if (el.volume) el.volume.addEventListener('input', function () {
        var val = clamp(parseFloat(el.volume.value) / 100, 0, 1);
        if (isNaN(val)) return;
        audio.setVolume(val);
        if (val > 0 && audio.isMuted()) { audio.setMuted(false); savePref(MUTE_KEY, '0'); }
        savePref(VOL_KEY, val);
        syncSoundUI();
      });
    }

    function buildTouchUI() {
      if (!el.touch || !touchMode || el.touch.childNodes.length) return;
      function div(cls) { var d = document.createElement('div'); d.className = cls; return d; }

      var stick = div('hub-stick'), base = div('hub-stick__base'), knob = div('hub-stick__knob');
      base.appendChild(knob); stick.appendChild(base);
      var lookZone = div('hub-lookzone');
      var jump = document.createElement('button'); jump.type = 'button'; jump.className = 'hub-btn hub-btn--jump'; jump.textContent = 'قفز';
      var act = document.createElement('button'); act.type = 'button'; act.className = 'hub-btn hub-btn--act'; act.textContent = 'عبور البوابة'; act.hidden = true;
      el.touch.appendChild(lookZone); el.touch.appendChild(stick); el.touch.appendChild(jump); el.touch.appendChild(act);
      el.act = act; el.jump = jump;

      var stickId = null, radius = 48;
      function setStick(e) {
        var r = base.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        var m = Math.hypot(dx, dy);
        if (m > radius) { dx = dx / m * radius; dy = dy / m * radius; m = radius; }
        joy.x = dx / radius; joy.y = dy / radius; joy.mag = m / radius;
        knob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      }
      function endStick() { stickId = null; joy.x = joy.y = joy.mag = 0; knob.style.transform = ''; }
      stick.addEventListener('pointerdown', function (e) {
        if (stickId !== null) return;
        stickId = e.pointerId;
        try { stick.setPointerCapture(e.pointerId); } catch (err) { /* تجاهل */ }
        setStick(e); e.preventDefault();
      });
      stick.addEventListener('pointermove', function (e) { if (e.pointerId === stickId) setStick(e); });
      stick.addEventListener('pointerup', function (e) { if (e.pointerId === stickId) endStick(); });
      stick.addEventListener('pointercancel', function (e) { if (e.pointerId === stickId) endStick(); });

      var lookId = null, lx = 0, ly = 0;
      lookZone.addEventListener('pointerdown', function (e) {
        if (lookId !== null) return;
        lookId = e.pointerId; lx = e.clientX; ly = e.clientY;
        try { lookZone.setPointerCapture(e.pointerId); } catch (err) { /* تجاهل */ }
      });
      lookZone.addEventListener('pointermove', function (e) {
        if (e.pointerId !== lookId || !started || auto) return;
        player.yaw -= (e.clientX - lx) * 0.0048;
        player.pitch = clamp(player.pitch - (e.clientY - ly) * 0.0048, -1.3, 1.3);
        lx = e.clientX; ly = e.clientY;
      });
      function endLook(e) { if (e.pointerId === lookId) lookId = null; }
      lookZone.addEventListener('pointerup', endLook);
      lookZone.addEventListener('pointercancel', endLook);

      jump.addEventListener('pointerdown', function (e) { jumpReq = true; e.preventDefault(); });
      act.addEventListener('click', startAuto);
    }

    function lockPointer() {
      try {
        var r = canvas.requestPointerLock && canvas.requestPointerLock();
        if (r && r.catch) r.catch(function () { /* تجاهل: يعمل السحب بدلاً منه */ });
      } catch (e) { /* تجاهل */ }
    }

    function beginPlay() {
      if (!active) return;
      started = true;
      if (el.overlay) el.overlay.hidden = true;
      if (!touchMode) lockPointer();
      if (audio) audio.unlock();       // من داخل نقرة المستخدم فقط
      updateTouchUI();
    }

    function pause() {
      if (!active || !started || auto || triggered) return;
      started = false;
      keys = {};
      if (audio) audio.suspend();
      showOverlay('متوقف مؤقتاً', 'انقر للمتابعة من حيث توقفت.', 'تابع');
      updateTouchUI();
    }

    function startAuto() {
      if (!active || !started || auto || triggered) return;
      player.yaw = ((player.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI;
      auto = true;
      setPrompt(null);
    }

    if (el.startBtn) el.startBtn.addEventListener('click', beginPlay);
    if (el.overlay) el.overlay.addEventListener('click', function (e) { if (e.target === el.overlay) beginPlay(); });
    initSoundControls();

    document.addEventListener('pointerlockchange', function () {
      locked = document.pointerLockElement === canvas;
      if (!locked && active && started && !touchMode) pause();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && audio) audio.suspend();
      else if (!document.hidden && active && started && audio) audio.resume();
    });

    document.addEventListener('mousemove', function (e) {
      if (!active || !started || auto) return;
      if (locked) {
        player.yaw -= e.movementX * 0.0022;
        player.pitch = clamp(player.pitch - e.movementY * 0.0022, -1.3, 1.3);
      }
    });

    canvas.addEventListener('pointerdown', function (e) {
      if (!active || !started || locked || e.pointerType !== 'mouse') return;
      dragging = true; lastDX = e.clientX; lastDY = e.clientY;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging || !active || auto) return;
      player.yaw -= (e.clientX - lastDX) * 0.003;
      player.pitch = clamp(player.pitch - (e.clientY - lastDY) * 0.003, -1.3, 1.3);
      lastDX = e.clientX; lastDY = e.clientY;
    });
    window.addEventListener('pointerup', function () { dragging = false; });

    var HANDLED = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, ShiftLeft: 1, ShiftRight: 1, Space: 1, KeyE: 1 };
    window.addEventListener('keydown', function (e) {
      if (!active || !started) return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!HANDLED[e.code]) return;
      e.preventDefault();
      if (e.code === 'Space') { if (!e.repeat) jumpReq = true; return; }
      if (e.code === 'KeyE') { if (!e.repeat && player.z - GATE_Z < 22) startAuto(); return; }
      keys[e.code] = true;
    });
    window.addEventListener('keyup', function (e) { if (HANDLED[e.code]) keys[e.code] = false; });
    window.addEventListener('blur', function () { keys = {}; });

    /* ================================================================
       التحديث
       ================================================================ */
    function collide() {
      player.x = clamp(player.x, X_MIN, X_MAX);
      player.z = clamp(player.z, Z_MIN, Z_MAX);
      for (var i = 0; i < solids.length; i++) {
        var s = solids[i];
        var dx = player.x - s.x, dz = player.z - s.z;
        var d = Math.hypot(dx, dz), min = s.r + 0.3;
        if (d < min && d > 0.0001 && player.y < 1.1) {
          player.x = s.x + dx / d * min;
          player.z = s.z + dz / d * min;
        }
      }
    }

    function checkGate() {
      if (triggered) return;
      if (player.z < GATE_Z + 1.0 && Math.abs(player.x) < 5.0) {
        triggered = true;
        setPrompt(null);
        if (audio && audio.whoosh) audio.whoosh();
        if (deps.onGate) deps.onGate();
      }
    }


    function floorType() {
      return 'hall';
    }

    /** خطوة صوتية كلما اكتملت نصف دورة اهتزاز الكاميرا، فتتزامن مع الحركة والسرعة. */
    function stepSound(speed) {
      var idx = Math.floor(bobT / Math.PI);
      if (idx !== stepIdx) {
        stepIdx = idx;
        if (audio && speed > 0.6 && player.y <= 0.02) audio.footstep(floorType(), clamp(speed / WALK, 0.5, 1.3), sprinting);
      }
    }

    function updatePlayer(dt) {
      var fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y;
      var side = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
      var len = Math.hypot(fwd, side);
      if (len > 1) { fwd /= len; side /= len; }
      var sprint = !!(keys.ShiftLeft || keys.ShiftRight || joy.mag > 0.92);
      var speed = sprint ? SPRINT : WALK;
      var s = Math.sin(player.yaw), c = Math.cos(player.yaw);
      var tx = (-s * fwd + c * side) * speed;
      var tz = (-c * fwd - s * side) * speed;
      var k = 1 - Math.exp(-dt * 9);
      player.vx += (tx - player.vx) * k;
      player.vz += (tz - player.vz) * k;
      player.x += player.vx * dt;
      player.z += player.vz * dt;

      if (jumpReq && player.y <= 0.001) { player.vy = JUMP_V; if (audio) audio.jump(); }
      jumpReq = false;
      player.vy -= GRAVITY * dt;
      player.y += player.vy * dt;
      if (player.y < 0) { player.y = 0; player.vy = 0; }

      var air = player.y > 0.02;
      if (wasAir && !air && audio) audio.land(floorType());
      wasAir = air;

      collide();
      checkGate();
      var v = Math.hypot(player.vx, player.vz);
      sprinting = sprint && v > WALK * 0.8;
      moveAmt = air ? 0 : Math.min(1, v / WALK);
      bobT += v * dt * (sprint ? 1.25 : 1.7);
      stepSound(v);
    }

    function updateAuto(dt) {
      var dx = -player.x, dz = (GATE_Z - 0.9) - player.z;
      var d = Math.hypot(dx, dz), step = Math.min(d, 3.8 * dt);
      if (d > 0.01) { player.x += dx / d * step; player.z += dz / d * step; }
      var k = 1 - Math.exp(-dt * 4);
      player.yaw += (0 - player.yaw) * k;
      player.pitch += (0.05 - player.pitch) * k;
      moveAmt = 1;
      sprinting = false;
      bobT += 3.8 * dt * 1.7;
      stepSound(3.8);
      checkGate();
    }

    function spin(list, dt) {
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        s.o.rotation.y += dt * s.speed;
        if (s.m) s.m.rotation.y = s.o.rotation.y;
      }
    }

    /** 0..1 أثناء المشي الآلي نحو البوابة: يزداد قرب الزائر منها. */
    function gateRush() { return 1 - clamp((player.z - (GATE_Z - 0.9)) / 16, 0, 1); }

    function updateScene(dt) {
      var t = time;
      spin(anim.spinners, dt);
      spin(anim.gimbals, dt);
      if (anim.earth) {
        anim.earth.rotation.y += dt * 0.07;
        if (anim.earthM) anim.earthM.rotation.y = anim.earth.rotation.y;
      }
      if (anim.clouds) {
        anim.clouds.rotation.y += dt * 0.085;
        if (anim.cloudsM) anim.cloudsM.rotation.y = anim.clouds.rotation.y;
      }
      if (anim.moonOrbit) {
        anim.moonOrbit.rotation.y += dt * 0.18;
        if (anim.orbitM) anim.orbitM.rotation.y = anim.moonOrbit.rotation.y;
      }
      if (anim.farEarths) for (var fe = 0; fe < anim.farEarths.length; fe++) {
        anim.farEarths[fe].earth.rotation.y += dt * 0.012;
        if (anim.farEarths[fe].clouds) anim.farEarths[fe].clouds.rotation.y += dt * 0.016;
      }
      if (anim.gatePool) anim.gatePool.material.opacity = 0.34 + 0.08 * Math.sin(t * 1.7) + (auto ? gateRush() * 0.25 : 0);
      if (anim.gateOuter) anim.gateOuter.rotation.z -= dt * 0.12;
      if (anim.iris) {
        var open = clamp((1 - clamp((player.z - GATE_Z) / 30, 0, 1)) * 0.5 + (auto ? gateRush() : 0), 0, 1);
        for (var ir = 0; ir < anim.iris.length; ir++) anim.iris[ir].m.rotation.z = anim.iris[ir].base + open * 0.14;
      }
      if (anim.gateRings) for (var gr = 0; gr < anim.gateRings.length; gr++) anim.gateRings[gr].o.rotation.z += dt * anim.gateRings[gr].speed;
      if (anim.chevron) anim.chevron.offset.y -= dt * 0.55;
      if (anim.discMat) {
        anim.discMat.uniforms.uTime.value = t;
        anim.discMat.uniforms.uPower.value = (1 - clamp((player.z - GATE_Z) / 30, 0, 1)) + (auto ? gateRush() * 1.2 : 0);
      }
      indTick += dt;
      if (indTick > 0.3) {
        indTick = 0;
        for (var q = 0; q < indicators.length; q++) {
          var ind = indicators[q], en = ind.entry;
          ind.phase = time;
          var g2 = en.c.getContext('2d');
          g2.setTransform(1, 0, 0, 1, 0, 0);
          en.draw(g2, en.w, en.h);
          en.t.needsUpdate = true;
        }
      }
      var P = anim.pPos, S = anim.pSeed, n = S.length / 2;
      for (var j = 0; j < n; j++) {
        var u = (S[j * 2 + 1] + t * 0.1) % 1;
        var r = lerp(4.6, 0.15, u * u);
        var a = S[j * 2] + u * 4.0 + t * 0.2;
        P[j * 3] = Math.cos(a) * r;
        P[j * 3 + 1] = Math.sin(a) * r;
        P[j * 3 + 2] = lerp(8, 0.2, u);
      }
      anim.particles.geometry.attributes.position.needsUpdate = true;
    }

    /** يحدد أقرب معروض ضمن مدى التفاعل ويعرض معلومته. وإلا يعرض تلميح البوابة. */
    function updatePrompts() {
      var gateDist = player.z - GATE_Z;
      var key = null, text = null, idx = 0;
      if (started && !triggered && !auto) {
        var best = 1e9;
        for (var i = 0; i < EXHIBITS.length; i++) {
          var e = EXHIBITS[i];
          var d = Math.hypot(player.x - e.side * PLANET_X, player.z - e.z);
          if (d < 4.2 && d < best) { best = d; key = e.id; text = e.fact; idx = i; }
        }
      }
      if (key !== nearKey) {
        nearKey = key;
        if (key && audio) audio.chime(idx);
        if (key && deps.onNear) { try { deps.onNear(key); } catch (e) { /* تجاهل */ } }
      }
      var near = started && !triggered && !auto && gateDist < 14;
      if (text) setPrompt(text);
      else if (near) setPrompt(touchMode ? 'تقدّم نحو البوابة أو اضغط زر العبور' : 'اضغط E لعبور البوابة، أو تقدّم نحوها');
      else if (!auto) setPrompt(null);
      if (el.act) el.act.hidden = !(started && !triggered && !auto && gateDist < 22);
    }

    function update(dt) {
      if (!active) return;
      dt = Math.min(dt, 0.05);
      time += dt;
      if (auto) updateAuto(dt);
      else if (started) updatePlayer(dt);
      else moveAmt *= 0.9;
      updateScene(dt);
      updatePrompts();
      if (audio) {
        audio.update(dt, { playing: started || auto, moving: moveAmt > 0.15, sprint: sprinting });
        audio.setGate(started || auto ? 1 - clamp(((player.z - GATE_Z) - 2) / 22, 0, 1) : 0);
      }
      var bob = Math.sin(bobT) * 0.04 * moveAmt;
      var idle = started ? 0 : Math.sin(time * 0.4) * 0.02;
      var rush = auto ? gateRush() : 0;
      var wantFov = baseFov + 24 * rush * rush;
      if (Math.abs(camera.fov - wantFov) > 0.05) { camera.fov = wantFov; camera.updateProjectionMatrix(); }
      camera.position.set(player.x, EYE + player.y + bob, player.z);
      camera.rotation.set(player.pitch, player.yaw + idle, 0);
      if (sunLight && useShadows) {
        sunLight.target.position.set(player.x, 0, player.z);
        sunLight.position.copy(SUN_DIR).multiplyScalar(45).add(sunLight.target.position);
      }
    }

    function render() { renderer.render(scene, camera); }

    function resize() {
      var w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, deps.maxPixelRatio || 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      baseFov = w / h < 1 ? 98 : 72;
      camera.fov = baseFov;
      camera.updateProjectionMatrix();
    }

    function start() {
      active = true; started = false; triggered = false; auto = false; wasAir = false; sprinting = false;
      player.x = START_X; player.z = START_Z; player.y = 0;
      player.vx = player.vy = player.vz = 0; player.yaw = 0; player.pitch = 0;
      keys = {}; joy.x = joy.y = joy.mag = 0; jumpReq = false; dragging = false;
      nearKey = null; lastPromptText = null; stepIdx = Math.floor(bobT / Math.PI);
      buildTouchUI();
      if (el.hint) {
        el.hint.textContent = touchMode
          ? 'العصا اليسرى للمشي، واسحب باليمين للنظر'
          : 'W A S D للمشي · الفأرة للنظر · Shift للجري · Space للقفز · E لعبور البوابة';
      }
      showOverlay('محطة CodeVerse',
        touchMode ? 'المس الزر للدخول. حرّك العصا لتمشي، واسحب لتنظر، وتجوّل بين الكواكب وصولاً إلى البوابة في آخر القاعة.'
                  : 'انقر للدخول. امشِ بـ W A S D وانظر بالفأرة، وتجوّل بين الكواكب وصولاً إلى البوابة في آخر القاعة. سيبدأ الصوت بعد نقرتك.',
        'ادخل المحطة');
      setPrompt(null);
      updateTouchUI();
      resize();
      update(0);
    }

    function stop() {
      active = false; started = false; auto = false; dragging = false;
      keys = {}; joy.x = joy.y = joy.mag = 0;
      try { if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock(); } catch (e) { /* تجاهل */ }
      if (audio) audio.suspend();
      if (el.overlay) el.overlay.hidden = true;
      setPrompt(null);
      updateTouchUI();
    }

    return {
      start: start, stop: stop, resize: resize, update: update, render: render,
      isActive: function () { return active; },
      setDuck: function (f) { if (audio && audio.setDuck) audio.setDuck(f); },
      debugState: function () { return { x: player.x, y: player.y, z: player.z, yaw: player.yaw, started: started, auto: auto, triggered: triggered, near: nearKey, solids: solids.length }; }
    };
  }

  window.CodeVerseHub = { create: create };
})();