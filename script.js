/* ==========================================================================
   CodeVerse — script.js  (المرحلة أ)
   Three.js r128 + OrbitControls r128 + data.js + assets.js

   الأقسام:
     0. دوال أساسية        1. فحوص الأمان        2. الإعدادات
     3. أدوات وحالة        4. الخامات (تعتمد على assets.js)
     5. الخامات البرمجية البديلة
     6. الشيدرز والموارد المشتركة      7. الأقمار الصناعية
     8. مشهد الأرض (الهبوط)            9. المجموعة الشمسية
    10. الكاميرا          11. التحديد واللوحة   12. الموسيقى
    13. الانتقال والأزرار 14. حلقة الرسم        15. بدء التشغيل
   ========================================================================== */
(function () {
  'use strict';

  /* ========================================================================
     0. دوال أساسية
     ======================================================================== */
  function $(id) { return document.getElementById(id); }
  function setText(id, text) { const el = $(id); if (el) el.textContent = text; }

  function showError(title, message) {
    setText('error-title', title);
    setText('error-message', message);
    const box = $('error-screen');
    if (box) box.hidden = false; else window.alert(title + '\n' + message);
    document.body.classList.remove('is-loading');
    const loader = $('loader');
    if (loader) loader.hidden = true;
  }

  /** يفحص data.js ويرجع قائمة بالمشاكل (فارغة = سليم). */
  function validateData(D) {
    const p = [];
    if (!D) return ['window.CODEVERSE_DATA غير معرّف'];
    if (!Array.isArray(D.bodies) || D.bodies.length < 9) {
      p.push('bodies يجب أن يحتوي 9 عناصر: الشمس ثم 8 كواكب');
    } else {
      if (D.bodies[0].id !== 'sun') p.push('العنصر الأول في bodies يجب أن يكون الشمس (id: sun)');
      D.bodies.forEach(function (b, i) {
        ['id', 'name', 'en', 'type', 'color', 'desc', 'radius', 'tex'].forEach(function (k) {
          if (b[k] === undefined) p.push('bodies[' + i + '] ينقصه الحقل ' + k);
        });
        if (!Array.isArray(b.stats)) p.push('bodies[' + i + '] ينقصه stats');
        if (!Array.isArray(b.facts)) p.push('bodies[' + i + '] ينقصه facts');
      });
    }
    if (!Array.isArray(D.moons)) {
      p.push('moons غير موجود');
    } else {
      D.moons.forEach(function (m, i) {
        ['id', 'parent', 'name', 'radius', 'orbit', 'speed', 'tex'].forEach(function (k) {
          if (m[k] === undefined) p.push('moons[' + i + '] ينقصه الحقل ' + k);
        });
      });
    }
    if (!Array.isArray(D.extras)) {
      p.push('extras غير موجود');
    } else {
      ['comet', 'belt', 'andromeda'].forEach(function (id) {
        if (!D.extras.some(function (e) { return e.id === id; })) p.push('extras ينقصه العنصر ' + id);
      });
    }
    return p;
  }

  /* ========================================================================
     1. فحوص الأمان
     ======================================================================== */
  if (window.__CODEVERSE_LIB_ERROR__) return;

  if (typeof THREE === 'undefined' || typeof THREE.OrbitControls === 'undefined') {
    showError('المكتبات غير محمّلة', 'لم يتم تحميل Three.js أو OrbitControls. تأكد من الاتصال بالإنترنت أو من وجود مجلد libs/.');
    return;
  }

  if (!window.CodeVerseAssets) {
    showError('ملف assets.js غير محمّل', 'ضع assets.js بجانب index.html، ثم أعد تحميل الصفحة.');
    return;
  }
  const Assets = window.CodeVerseAssets;

  if (!window.CodeVerseHub) {
    showError('ملف hub.js غير محمّل', 'ضع hub.js بجانب index.html، ثم أعد تحميل الصفحة.');
    return;
  }
  const HubLib = window.CodeVerseHub;

  const DATA = window.CODEVERSE_DATA;
  const dataProblems = validateData(DATA);
  if (dataProblems.length) {
    console.error('[CodeVerse] مشاكل في data.js:', dataProblems);
    showError('بيانات data.js غير مكتملة', dataProblems.slice(0, 6).join('\n'));
    return;
  }

  const REQUIRED_IDS = [
    'loader', 'loader-bar', 'loader-text', 'error-screen', 'error-title', 'error-message', 'error-reload-btn',
    'texture-notice', 'texture-notice-text', 'texture-notice-details', 'texture-notice-close',
    'debug-panel', 'debug-close', 'debug-copy', 'debug-summary', 'debug-body',
    'landing-page', 'landing-canvas', 'music-btn', 'music-btn-label', 'music-tip', 'enter-btn', 'enter-btn-label',
    'solar-page', 'solar-canvas', 'labels-layer', 'home-btn', 'reset-btn', 'orbits-btn', 'labels-btn', 'journey-btn',
    'fullscreen-btn', 'solar-music-btn', 'volume-slider', 'speed-slider', 'speed-value', 'planet-nav', 'solar-hint',
    'info-panel', 'close-panel-btn', 'planet-swatch', 'planet-name', 'planet-name-en', 'planet-type',
    'planet-description', 'moon-section', 'moon-title', 'moon-list', 'planet-stats', 'planet-facts',
    'focus-btn', 'panel-reset-btn', 'transition-overlay', 'space-audio',
    'hub-enter-btn', 'hub-page', 'hub-canvas', 'hub-crosshair', 'hub-skip-btn', 'hub-music-btn',
    'hub-prompt', 'hub-controls-hint', 'hub-touch', 'hub-overlay', 'hub-overlay-title', 'hub-overlay-text', 'hub-start-btn'
  ];
  const missingIds = REQUIRED_IDS.filter(function (id) { return !$(id); });
  if (missingIds.length) {
    console.error('[CodeVerse] عناصر ناقصة في index.html:', missingIds);
    showError('عناصر ناقصة في index.html', missingIds.join('، '));
    return;
  }

  /* ========================================================================
     2. الإعدادات
     ======================================================================== */
  const BODIES = DATA.bodies;          // [0] الشمس ثم 8 كواكب
  const MOONS = DATA.moons;
  const EX = {};
  DATA.extras.forEach(function (e) { EX[e.id] = e; });

  const IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    Math.min(window.screen.width, window.screen.height) < 600;
  const SPHERE_SEG = IS_MOBILE ? 40 : 72;
  const LANDING_STARS = IS_MOBILE ? 1800 : 3500;
  const SOLAR_STARS = IS_MOBILE ? 3000 : 6500;
  const BELT_COUNT = IS_MOBILE ? 450 : 1000;
  const GALAXY_STARS = IS_MOBILE ? 3500 : 7500;
  const MAX_PIXEL_RATIO = IS_MOBILE ? 1.5 : 2;
  const ENABLE_SHADOWS = !IS_MOBILE;
  const TAU = Math.PI * 2;
  /* ---- المقياس الفلكي الفيزيائي الموحد ----
     وحدة المشهد الواحدة = 6371 كم (نصف قطر الأرض). المسافات والأحجام بالمقياس نفسه تماماً:
       المسافة (وحدة) = a(و.ف) × K      ،      نصف القطر (وحدة) = (القطر كم ÷ 2) ÷ KM_PER_UNIT */
  const Astro = window.CodeVerseAstro;
  const KM_PER_UNIT = 6371;
  const K = Astro.AU_KM / KM_PER_UNIT;                        // ≈ 23481 وحدة لكل و.ف
  const SUN_R = Astro.PHYSICAL.sun.diameterKm / 2 / KM_PER_UNIT;   // ≈ 109.3 وحدة
  const EARTH_DEF = BODIES.filter(function (b) { return b.id === 'earth'; })[0];
  const OLD_EARTH_ORBIT = (EARTH_DEF && EARTH_DEF.orbit) || 1;
  const COMET_F = K / OLD_EARTH_ORBIT;     // نسبة تكبير المقياس القديم (للمذنب فقط)
  const DEEP_F = K * 6.4;                  // الفضاء العميق (سدم، أندروميدا، ثقوب سوداء) يُكبَّر مع المقياس فيبقى بعيداً جداً خلف المجموعة
  BODIES.forEach(function (b) {
    const el = Astro.ELEMENTS[b.id], ph = Astro.PHYSICAL[b.id];
    if (el) { b.au = el.a; b.orbit = el.a * K; }
    // الشبكة والأقمار والحلقات مبنية بوحدات قديمة، فنُكبّر مجموعة الكوكب كلها بمعامل واحد = الحجم الحقيقي ÷ القديم
    if (ph) { b.realRadius = ph.diameterKm / 2 / KM_PER_UNIT; b.f = b.realRadius / b.radius; }
  });
  EX.belt.inner = 2.2 * K; EX.belt.outer = 3.2 * K; EX.belt.thickness = 0.25 * K;   // الحزام الرئيسي 2.2–3.2 و.ف
  EX.comet.orbitA *= COMET_F; EX.comet.tailLength *= Math.sqrt(COMET_F); EX.comet.radius = 0.05;   // نواة المذنب الحقيقية ~5 كم؛ مكبّرة قليلاً كي تُرى عند الاقتراب
  const OVERVIEW_R = 32.5 * K;         // نبتون (30.1 و.ف + الانحراف) يتسع في العرض الشامل
  const P_TMP = { x: 0, y: 0, z: 0 };
  const BG_FOLLOW = 0.06;

  /* ========================================================================
     3. دوال مساعدة وحالة التطبيق
     ======================================================================== */
  const clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  const rand = function (a, b) { return a + Math.random() * (b - a); };
  const lerp = function (a, b, t) { return a + (b - a) * t; };
  const smooth = function (a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const easeInOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  const deg = THREE.MathUtils.degToRad;

  const state = {
    mode: 'landing',       // 'hub' | 'landing' | 'solar'
    busy: false,           // أثناء الانتقال بين الصفحتين
    contextLost: false,
    selectedId: null,
    speed: 1,
    simDays: Astro.daysNow(),      // الزمن المحاكى: أيام منذ J2000 (يبدأ من التاريخ الحقيقي)
    planetDays: Astro.daysNow()    // الزمن الذي تُحسب به مواضع الكواكب (يتجمد في سرعة «مجري»)
  };

  const landing = {
    canvas: $('landing-canvas'), renderer: null, scene: null, camera: null,
    w: 1, h: 1, active: true, ready: false,
    root: null, earth: null, clouds: null, atmos: null, stars: null, meteors: [],
    sunDir: new THREE.Vector3(0.85, 0.32, 0.55).normalize(),
    radius: 1.6, zoom: 0, zoomTarget: 0, intro: 0,
    dragging: false, lastX: 0, lastY: 0, spinVel: 0
  };

  const solar = {
    canvas: $('solar-canvas'), renderer: null, scene: null, camera: null, controls: null,
    w: 1, h: 1, active: false, ready: false,
    root: null, sky: null, stars: null, sunLight: null, sunGlow: [],
    pickables: [], orbitLines: [], moonLines: [], sats: [], meteors: [],
    comet: null, belt: null, galaxy: null,
    labelsOn: true, orbitsOn: true, labels: []
  };

  const ENT = {};        // id -> كيان قابل للتحديد (شمس، كوكب، قمر، مذنب...)
  const ENT_LIST = [];

  // كائنات مؤقتة تُعاد استخدامها (لا نُنشئ كائنات جديدة داخل حلقة الرسم)
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const V1 = new THREE.Vector3();
  const V2 = new THREE.Vector3();
  const V3 = new THREE.Vector3();
  const V4 = new THREE.Vector3();

  const clock = new THREE.Clock();
  const moonTexCache = {};
  const proceduralCache = {};
  let maxAniso = 4;

  // موارد مشتركة تُنشأ مرة واحدة
  let SPHERE_GEO = null;
  let SPHERE_LOW = null;
  let SPHERE_MID = null;
  let CIRCLE_GEO = null;
  let GLOW_TEX = null;
  let DOT_TEX = null;
  let BLACK_TEX = null;

  /* ========================================================================
     4. الخامات (التحميل في assets.js؛ هنا الاستعمال والبدائل البرمجية)
     ======================================================================== */
  function updateLoader(done, total, def) {
    $('loader-bar').style.width = Math.round((done / total) * 90) + '%';
    if (def) setText('loader-text', 'جارٍ تحميل الخامات ' + done + '/' + total + ' — ' + def.key);
  }

  function canvasToTexture(canvas, srgb) {
    const t = new THREE.CanvasTexture(canvas);
    if (srgb) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = Math.min(4, maxAniso);
    return t;
  }

  /** يرجع الخامة المحمّلة من textures/، وإلا بديلاً برمجياً معلَناً في التقرير، وإلا null. */
  function getTex(key) {
    const loaded = Assets.get(key);
    if (loaded) return loaded;
    if (proceduralCache[key] !== undefined) return proceduralCache[key];
    const make = PROC[key];
    const canvas = make ? make() : null;
    const tex = canvas ? canvasToTexture(canvas, Assets.isColor(key)) : null;
    proceduralCache[key] = tex;
    if (tex) Assets.markProcedural(key);
    return tex;
  }

  /** ينبّه المستخدم إلى الأصول المطلوبة التي لم تُحمَّل. */
  function showTextureNotice() {
    const s = Assets.summary();
    if (!s.problems.length) return;
    const names = s.problems.map(function (r) { return r.key; }).join('، ');
    setText('texture-notice-text',
      'تعذّر تحميل ' + s.problems.length + ' من ملفات textures/ (' + names + '). ' +
      'استُخدمت بدائل برمجية بدل الصور. اضغط «التفاصيل» لمعرفة السبب الحقيقي لكل ملف.');
    $('texture-notice').hidden = false;
  }

  /* ========================================================================
     5. الخامات البرمجية البديلة (تُستخدم فقط إن غاب ملف الخامة)
     ======================================================================== */
  function hash3(ix, iy, iz) {
    let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(iz, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function vnoise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    return lerp(
      lerp(lerp(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), lerp(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
      lerp(lerp(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), lerp(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v),
      w
    );
  }

  function fbm(x, y, z, oct) {
    let a = 0.5, s = 0, f = 1;
    for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f, z * f); f *= 2.03; a *= 0.5; }
    return s;
  }

  function hexRGB(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mixRGB(a, b, t, out) {
    out[0] = lerp(a[0], b[0], t); out[1] = lerp(a[1], b[1], t); out[2] = lerp(a[2], b[2], t);
  }

  /** يرسم خريطة كروية (equirectangular)؛ الدالة تستلم نقطة على كرة الوحدة. */
  function paintSphere(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    const img = g.createImageData(w, h);
    const d = img.data;
    const rgb = [0, 0, 0];
    for (let y = 0; y < h; y++) {
      const lat = (0.5 - (y + 0.5) / h) * Math.PI;
      const cl = Math.cos(lat), sl = Math.sin(lat);
      for (let x = 0; x < w; x++) {
        const lon = ((x + 0.5) / w) * TAU;
        fn(cl * Math.cos(lon), sl, cl * Math.sin(lon), lat, rgb);
        const i = (y * w + x) * 4;
        d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function addCraters(canvas, count, rMin, rMax) {
    const g = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    for (let i = 0; i < count; i++) {
      const x = Math.random() * w;
      const y = h * 0.12 + Math.random() * h * 0.76;
      const r = rMin + Math.pow(Math.random(), 2.2) * (rMax - rMin);
      const gr = g.createRadialGradient(x, y, r * 0.1, x, y, r);
      gr.addColorStop(0, 'rgba(0,0,0,0.30)');
      gr.addColorStop(0.72, 'rgba(0,0,0,0.12)');
      gr.addColorStop(0.88, 'rgba(255,255,255,0.20)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
  }

  const PROC = {
    sun: function () {
      const a = [190, 60, 0], b = [255, 150, 20], c2 = [255, 232, 140];
      return paintSphere(512, 256, function (x, y, z, lat, o) {
        const n = fbm(x * 3.2 + 4, y * 3.2, z * 3.2, 5), m = fbm(x * 9 + 2, y * 9, z * 9, 3);
        const t = clamp(n * 1.25 + m * 0.35, 0, 1);
        if (t < 0.55) mixRGB(a, b, t / 0.55, o); else mixRGB(b, c2, (t - 0.55) / 0.45, o);
      });
    },
    mercury: function () {
      const c = paintSphere(512, 256, function (x, y, z, lat, o) {
        const v = 95 + fbm(x * 3 + 2, y * 3, z * 3 + 5, 5) * 110;
        o[0] = v; o[1] = v * 0.97; o[2] = v * 0.93;
      });
      addCraters(c, 140, 2, 14);
      return c;
    },
    venusSurface: function () {
      return paintSphere(512, 256, function (x, y, z, lat, o) {
        mixRGB([150, 100, 50], [205, 150, 80], fbm(x * 3 + 1, y * 3, z * 3, 5), o);
      });
    },
    venusAtmosphere: function () {
      return paintSphere(512, 256, function (x, y, z, lat, o) {
        const w = fbm(x * 2 + 7, y * 4, z * 2, 3);
        const n = fbm(x * 2.5 + w * 2.2, y * 6 + w * 1.5, z * 2.5 + w * 2.2, 5);
        mixRGB([226, 190, 120], [252, 236, 190], clamp(n * 1.3 - 0.15, 0, 1), o);
      });
    },
    earthDay: function () {
      const deep = [10, 38, 92], shallow = [34, 112, 170], green = [58, 118, 56], olive = [118, 126, 64];
      const tan = [176, 154, 104], rock = [150, 140, 128], snow = [238, 244, 250], ice = [210, 225, 240];
      return paintSphere(1024, 512, function (x, y, z, lat, o) {
        const n = fbm(x * 1.7 + 3.1, y * 1.7 + 1.3, z * 1.7 + 7.7, 6);
        const absLat = Math.abs(lat) / (Math.PI / 2);
        const iceEdge = 0.9 + (fbm(x * 7, y * 7, z * 7, 2) - 0.4) * 0.12;
        if (absLat > iceEdge) { mixRGB(snow, ice, fbm(x * 9, y * 9, z * 9, 2), o); return; }
        if (n > 0.54) {
          const h = clamp((n - 0.54) / 0.22, 0, 1);
          const dry = smooth(0.18, 0.32, absLat) * (1 - smooth(0.45, 0.6, absLat)) * smooth(0.4, 0.6, fbm(x * 3 + 11, y * 3, z * 3, 3));
          mixRGB(green, olive, clamp(h * 1.2 + absLat * 0.6, 0, 1), o);
          mixRGB(o, tan, dry, o);
          mixRGB(o, rock, smooth(0.6, 0.9, h), o);
          if (absLat > 0.8) mixRGB(o, snow, smooth(0.8, 0.9, absLat), o);
        } else {
          mixRGB(shallow, deep, clamp((0.54 - n) / 0.2, 0, 1), o);
        }
      });
    },
    earthClouds: function () {
      return paintSphere(1024, 512, function (x, y, z, lat, o) {
        const w = fbm(x * 2 + 30, y * 2, z * 2, 3);
        const n = fbm(x * 2.6 + w * 1.4, y * 3.4 + w, z * 2.6 + w * 1.4, 6);
        const absLat = Math.abs(lat) / (Math.PI / 2);
        const v = 255 * clamp(smooth(0.46, 0.66, n) * (0.85 + 0.3 * smooth(0.55, 0.85, absLat)), 0, 1);
        o[0] = v; o[1] = v; o[2] = v;
      });
    },
    moon: function () {
      const c = paintSphere(512, 256, function (x, y, z, lat, o) {
        const n = fbm(x * 1.5 + 1, y * 1.5, z * 1.5 + 6, 5);
        mixRGB([172, 170, 166], [88, 88, 94], smooth(0.5, 0.58, n) * 0.9, o);
        const v = 0.9 + fbm(x * 8, y * 8, z * 8, 3) * 0.2;
        o[0] *= v; o[1] *= v; o[2] *= v;
      });
      addCraters(c, 200, 2, 12);
      return c;
    },
    mars: function () {
      const c = paintSphere(512, 256, function (x, y, z, lat, o) {
        const n = fbm(x * 2.2 + 8, y * 2.2, z * 2.2, 5);
        const dark = smooth(0.5, 0.62, fbm(x * 1.6 + 3, y * 1.6, z * 1.6, 4));
        mixRGB([188, 104, 60], [212, 140, 84], n, o);
        mixRGB(o, [92, 50, 40], dark * 0.75, o);
        const absLat = Math.abs(lat) / (Math.PI / 2);
        if (absLat > 0.9) mixRGB(o, [240, 242, 246], smooth(0.9, 0.95, absLat), o);
      });
      addCraters(c, 40, 2, 9);
      return c;
    },
    jupiter: function () {
      const c = paintSphere(512, 256, function (x, y, z, lat, o) {
        const turb = fbm(x * 3.5, y * 14, z * 3.5, 4);
        const band = Math.sin(lat * 13 + turb * 3.0) + Math.sin(lat * 31 + turb * 5) * 0.35;
        const t = clamp(0.5 + 0.4 * band, 0, 1);
        if (t < 0.5) mixRGB([138, 88, 58], [214, 170, 128], t * 2, o);
        else mixRGB([214, 170, 128], [240, 226, 198], (t - 0.5) * 2, o);
      });
      const g = c.getContext('2d');
      g.fillStyle = 'rgba(176,72,44,0.9)';
      g.beginPath(); g.ellipse(c.width * 0.68, c.height * 0.6, 22, 12, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(236,200,170,0.5)'; g.lineWidth = 3; g.stroke();
      return c;
    },
    saturn: function () {
      return paintSphere(512, 256, function (x, y, z, lat, o) {
        const turb = fbm(x * 3, y * 10, z * 3, 3);
        const t = clamp(0.5 + 0.32 * (Math.sin(lat * 11 + turb * 1.6) + Math.sin(lat * 27 + turb * 3) * 0.3), 0, 1);
        if (t < 0.5) mixRGB([200, 170, 118], [222, 200, 150], t * 2, o);
        else mixRGB([222, 200, 150], [238, 222, 184], (t - 0.5) * 2, o);
      });
    },
    saturnRing: function () {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 8;
      const g = c.getContext('2d');
      for (let x = 0; x < 512; x++) {
        const t = x / 512;
        let a = 0.55 + 0.35 * Math.sin(t * 95) * Math.cos(t * 31);
        if (t > 0.58 && t < 0.63) a = 0.04;
        if (t < 0.1) a *= (t / 0.1) * 0.6;
        if (t > 0.94) a *= (1 - t) / 0.06;
        g.fillStyle = 'rgba(226,208,170,' + clamp(a, 0, 1).toFixed(3) + ')';
        g.fillRect(x, 0, 1, 8);
      }
      return c;
    },
    uranus: function () {
      return paintSphere(512, 256, function (x, y, z, lat, o) {
        const t = clamp(0.5 + 0.35 * Math.sin(lat * 8 + fbm(x * 2, y * 6, z * 2, 3) * 2), 0, 1);
        mixRGB([104, 190, 198], [150, 226, 228], t, o);
      });
    },
    neptune: function () {
      const c = paintSphere(512, 256, function (x, y, z, lat, o) {
        const turb = fbm(x * 3, y * 8, z * 3, 4);
        const t = clamp(0.5 + 0.4 * Math.sin(lat * 9 + turb * 3), 0, 1);
        mixRGB([36, 64, 176], [70, 110, 224], t, o);
      });
      const g = c.getContext('2d');
      g.fillStyle = 'rgba(14,24,90,0.7)';
      g.beginPath(); g.ellipse(c.width * 0.4, c.height * 0.62, 18, 10, 0, 0, TAU); g.fill();
      return c;
    }
    // earthNight, earthSpecular, stars, milkyWay: لا بديل برمجي عمداً
  };

  /** خامة برمجية صغيرة لقمر، تُبنى من الحقل tex في data.js. */
  function makeMoonTexture(def) {
    if (moonTexCache[def.id]) return moonTexCache[def.id];
    const t = def.tex || { mode: 'rock', base: '#888888', alt: '#aaaaaa', craters: 20 };
    const A = hexRGB(t.base), B = hexRGB(t.alt || t.base), sc = t.scale || 2.4;
    const crack = [150, 104, 72], dark = [58, 40, 30], orange = [222, 128, 40];
    const c = paintSphere(256, 128, function (x, y, z, lat, o) {
      const n = fbm(x * sc + 5, y * sc + 2, z * sc + 9, 5);
      let k = smooth(0.34, 0.66, n);
      if (t.mode === 'twotone') k = smooth(-0.15, 0.15, x + (n - 0.5) * 0.35);
      mixRGB(A, B, k, o);
      if (t.mode === 'volcanic') {
        mixRGB(o, orange, smooth(0.5, 0.7, fbm(x * 7 + 1, y * 7, z * 7, 3)) * 0.7, o);
        mixRGB(o, dark, smooth(0.72, 0.8, fbm(x * 11 + 4, y * 11, z * 11, 2)), o);
      } else if (t.mode === 'cracks') {
        const r = 1 - Math.abs(2 * fbm(x * 4 + 2, y * 4, z * 4 + 8, 4) - 1);
        mixRGB(o, crack, smooth(0.9, 0.97, r) * 0.9, o);
      } else if (t.mode === 'haze') {
        const f = 0.94 + fbm(x * 3, y * 3, z * 3, 3) * 0.1;
        o[0] *= f; o[1] *= f; o[2] *= f;
      }
    });
    if (t.craters) addCraters(c, t.craters, 1.5, 6);
    const tex = canvasToTexture(c, true);
    moonTexCache[def.id] = tex;
    return tex;
  }

  /* ========================================================================
     6. الشيدرز والموارد المشتركة
     ======================================================================== */
  const OVERVIEW_DIR = new THREE.Vector3(0, Math.sin(deg(30)), Math.cos(deg(30)));
  const OVERVIEW_DIR_DEFAULT = OVERVIEW_DIR.clone();
  const INTRO_POS = new THREE.Vector3(0, SUN_R * 1.1, SUN_R * 3.4);
  const SAT = { mat: null, geo: null };
  const HIT_MAT = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const ORBIT_MAT = new THREE.LineBasicMaterial({ color: 0x7fa0ff, transparent: true, opacity: 0.26, depthWrite: false });
  const MOON_ORBIT_MAT = new THREE.LineBasicMaterial({ color: 0xa7b8ff, transparent: true, opacity: 0.16, depthWrite: false });

  function gauss() { return (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 0.9; }

  const EARTH_VERT = [
    'varying vec2 vUv;',
    'varying vec3 vNormalW;',
    'varying vec3 vWorldPos;',
    'void main() {',
    '  vUv = uv;',
    '  vNormalW = normalize(mat3(modelMatrix) * normal);',
    '  vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');

  // uHasSpec = 1 عند وجود خريطة لمعان حقيقية؛ وإلا يُستنتج المحيط من لون النهار.
  const EARTH_FRAG = [
    'uniform sampler2D uDay;',
    'uniform sampler2D uNight;',
    'uniform sampler2D uSpec;',
    'uniform vec3 uSunDir;',
    'uniform float uHasNight;',
    'uniform float uHasSpec;',
    'varying vec2 vUv;',
    'varying vec3 vNormalW;',
    'varying vec3 vWorldPos;',
    'void main() {',
    '  vec3 n = normalize(vNormalW);',
    '  vec3 L = normalize(uSunDir);',
    '  float d = dot(n, L);',
    '  float dayAmt = smoothstep(-0.10, 0.25, d);',
    '  vec3 day = texture2D(uDay, vUv).rgb;',
    '  vec3 night = texture2D(uNight, vUv).rgb;',
    '  vec3 lit = day * (0.05 + 1.05 * max(d, 0.0));',
    '  float twi = smoothstep(0.0, 0.18, d) * (1.0 - smoothstep(0.18, 0.45, d));',
    '  lit += vec3(0.22, 0.09, 0.02) * twi * 0.5;',
    '  float oceanGuess = clamp((day.b - max(day.r, day.g)) * 3.0, 0.0, 1.0);',
    '  float oceanMap = texture2D(uSpec, vUv).r;',
    '  float ocean = mix(oceanGuess, oceanMap, uHasSpec);',
    '  vec3 V = normalize(cameraPosition - vWorldPos);',
    '  vec3 H = normalize(L + V);',
    '  float spec = pow(max(dot(n, H), 0.0), 70.0) * ocean * 0.6;',
    '  lit += vec3(1.0, 0.95, 0.85) * spec * smoothstep(0.0, 0.2, d);',
    '  vec3 dark = day * 0.035 + night * vec3(1.0, 0.82, 0.5) * 1.35 * uHasNight;',
    '  gl_FragColor = vec4(mix(dark, lit, dayAmt), 1.0);',
    '}'
  ].join('\n');

  const ATMOS_VERT = [
    'varying vec3 vN;',
    'void main() {',
    '  vN = normalize(normalMatrix * normal);',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');

  const ATMOS_FRAG = [
    'uniform vec3 uColor;',
    'uniform float uC;',
    'uniform float uP;',
    'uniform float uI;',
    'varying vec3 vN;',
    'void main() {',
    '  float inten = pow(max(uC - dot(vN, vec3(0.0, 0.0, 1.0)), 0.0), uP) * uI;',
    '  gl_FragColor = vec4(uColor * min(inten, 1.0), 1.0);',
    '}'
  ].join('\n');

  function createEarthMaterial(sunDirVec) {
    const night = getTex('earthNight');
    const spec = getTex('earthSpecular');
    return new THREE.ShaderMaterial({
      uniforms: {
        uDay: { value: getTex('earthDay') },
        uNight: { value: night || BLACK_TEX },
        uSpec: { value: spec || BLACK_TEX },
        uSunDir: { value: sunDirVec.clone() },
        uHasNight: { value: night ? 1.0 : 0.0 },
        uHasSpec: { value: spec ? 1.0 : 0.0 }
      },
      vertexShader: EARTH_VERT,
      fragmentShader: EARTH_FRAG
    });
  }

  function createAtmosphereMaterial(color, intensity) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uC: { value: 0.55 }, uP: { value: 4.0 }, uI: { value: intensity }
      },
      vertexShader: ATMOS_VERT,
      fragmentShader: ATMOS_FRAG,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    });
  }

  /** دائرة وحدة في المستوى XZ، تُستخدم للمدارات بعد تكبيرها. */
  function createCircleGeometry(segments) {
    const pts = new Float32Array(segments * 3);
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * TAU;
      pts[i * 3] = Math.cos(a);
      pts[i * 3 + 1] = 0;
      pts[i * 3 + 2] = -Math.sin(a);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    return g;
  }

  function createStars(count, rMin, rMax, size) {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * TAU;
      const s = Math.sqrt(1 - u * u);
      const r = rand(rMin, rMax);
      pos[i * 3] = r * s * Math.cos(th);
      pos[i * 3 + 1] = r * u;
      pos[i * 3 + 2] = r * s * Math.sin(th);
      const k = Math.random();
      const b = rand(0.55, 1);
      if (k < 0.6) c.setRGB(b * 0.85, b * 0.92, b);
      else if (k < 0.85) c.setRGB(b, b, b * 0.92);
      else c.setRGB(b, b * 0.8, b * 0.6);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size: size, map: DOT_TEX, vertexColors: true, transparent: true,
      depthWrite: false, sizeAttenuation: true, alphaTest: 0.01
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    return pts;
  }

  /* ========================================================================
     أجواء الصفحة الرئيسية: قبة سديمية خافتة (تُرسم مرة واحدة) + حقل نجوم بعيدة متدرّج الحجم والسطوع + هالة زرقاء خلف الأرض.
     كلها رسمتان ثابتتان وسبرايتان فقط، لا جسيمات متحركة، وتظهر تدريجياً مع حركة الدخول.
     ======================================================================== */
  function createDistantStars(count) {
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), size = new Float32Array(count);
    const tint = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * TAU, sq = Math.sqrt(1 - u * u), r = 400;
      pos[i * 3] = r * sq * Math.cos(th); pos[i * 3 + 1] = r * u; pos[i * 3 + 2] = r * sq * Math.sin(th);
      const m = Math.pow(Math.random(), 6);                       // نجوم لامعة قليلة جداً، وخافتة كثيرة
      size[i] = 0.9 + m * 2.3;
      const br = 0.16 + Math.pow(Math.random(), 2.6) * 0.5 + m * 0.4;
      const k2 = Math.random();
      if (k2 < 0.55) tint.setRGB(0.82, 0.9, 1); else if (k2 < 0.88) tint.setRGB(1, 1, 1); else tint.setRGB(1, 0.88, 0.72);
      col[i * 3] = tint.r * br; col[i * 3 + 1] = tint.g * br; col[i * 3 + 2] = tint.b * br;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uPx: { value: Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO) }, uOp: { value: 0 } },
      vertexShader: 'attribute vec3 aCol; attribute float aSize; uniform float uPx; varying vec3 vC; void main(){ vC = aCol; gl_PointSize = aSize * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uOp; varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.05, d); gl_FragColor = vec4(vC, a * uOp); }',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    pts.renderOrder = -999;
    return pts;
  }

  /** سديم الجبار من أصول تجربة الاستكشاف نفسها (nebula1: صورة textures/ إن وُجدت وإلا البديل البرمجي المعتمد هناك). سديم واحد فقط. */
  function createLandingNebula() {
    let tex = getTex('nebula1');
    if (!tex) {
      tex = canvasToTexture(makeNebulaCanvas(0xff6f91, 0x6a5cff, 3), true);
      Assets.markProcedural('nebula1');
    }
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, rotation: 0.35 });
    const sp = new THREE.Sprite(mat);
    sp.position.set(-165, 88, -400);                // بعيد في أعلى اليسار، بعيداً عن العنوان يميناً وعن الأرض
    sp.scale.set(270, 270, 1);
    sp.renderOrder = -998;
    sp.userData.base = 0.55;
    return sp;
  }

  /** شهب رفيعة ونادرة في الخلفية البعيدة (خط بتدرج من رأس خافت إلى ذيل يتلاشى). */
  function createLandingMeteors(scene, count) {
    const list = [];
    for (let i = 0; i < count; i++) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(6), 3));
      const m = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const line = new THREE.Line(g, m);
      line.frustumCulled = false;
      line.renderOrder = -997;
      scene.add(line);
      list.push({ line: line, vel: new THREE.Vector3(), life: 0, max: 1, delay: rand(5, 11) + i * 6 });
    }
    return list;
  }

  function updateLandingMeteors(list, dt, fade) {
    for (let i = 0; i < list.length; i++) {
      const mt = list[i];
      if (mt.delay > 0) {
        mt.delay -= dt;
        mt.line.material.opacity = 0;
        if (mt.delay > 0) continue;
        const dir = Math.random() < 0.5 ? -1 : 1;
        mt.line.position.set(rand(-210, 210), rand(10, 125), -380);
        mt.vel.set(dir * rand(0.55, 1), -rand(0.12, 0.7), 0).normalize().multiplyScalar(rand(120, 190));
        const len = rand(22, 40), a = mt.line.geometry.attributes.position, c = mt.line.geometry.attributes.color;
        V4.copy(mt.vel).normalize().multiplyScalar(-len);
        a.setXYZ(0, 0, 0, 0); a.setXYZ(1, V4.x, V4.y, V4.z); a.needsUpdate = true;
        c.setXYZ(0, 0.82, 0.9, 1); c.setXYZ(1, 0, 0, 0); c.needsUpdate = true;
        mt.life = 0; mt.max = rand(0.9, 1.5);
      }
      mt.life += dt;
      const k = mt.life / mt.max;
      if (k >= 1) { mt.delay = rand(18, 36); mt.line.material.opacity = 0; continue; }
      mt.line.position.addScaledVector(mt.vel, dt);
      mt.line.material.opacity = Math.sin(k * Math.PI) * 0.5 * fade;
    }
  }

  function createGlowSprite(color, scale, opacity) {
    const mat = new THREE.SpriteMaterial({
      map: GLOW_TEX, color: color, transparent: true, opacity: opacity,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const s = new THREE.Sprite(mat);
    s.scale.set(scale, scale, 1);
    return s;
  }

  function makeGlowTexture(stops) {
    const s = 256;
    const c = document.createElement('canvas');
    c.width = c.height = s;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    stops.forEach(function (st) { gr.addColorStop(st[0], st[1]); });
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  /** حلقة بإحداثيات UV شعاعية ليعمل معها شريط خامة أحادي البعد. */
  function createRingGeometry(inner, outer, vertical) {
    const geo = new THREE.RingGeometry(inner, outer, 128, 1);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      const t = (Math.sqrt(x * x + y * y) - inner) / (outer - inner);
      if (vertical) uv.setXY(i, 0.5, t); else uv.setXY(i, t, 0.5);
    }
    uv.needsUpdate = true;
    return geo;
  }

  function initSharedAssets() {
    SPHERE_GEO = new THREE.SphereGeometry(1, SPHERE_SEG, Math.round(SPHERE_SEG * 0.75));
    SPHERE_MID = new THREE.SphereGeometry(1, 32, 24);
    SPHERE_LOW = new THREE.SphereGeometry(1, 16, 12);
    CIRCLE_GEO = createCircleGeometry(192);
    GLOW_TEX = makeGlowTexture([[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,0.65)'], [0.45, 'rgba(255,255,255,0.18)'], [1, 'rgba(255,255,255,0)']]);
    DOT_TEX = makeGlowTexture([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [1, 'rgba(255,255,255,0)']]);
    BLACK_TEX = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
    BLACK_TEX.needsUpdate = true;
    buildSatelliteAssets();
  }

  function createRenderer(canvas) {
    const r = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    r.setClearColor(0x02030a, 1);
    r.outputEncoding = THREE.sRGBEncoding;
    return r;
  }

  function watchContext(canvas) {
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      state.contextLost = true;
      setText('texture-notice-text', 'توقف عرض WebGL مؤقتاً، وتجري محاولة استعادته...');
      $('texture-notice').hidden = false;
    });
    canvas.addEventListener('webglcontextrestored', function () {
      state.contextLost = false;
      $('texture-notice').hidden = true;
    });
  }

  /* ---------- الشهب ---------- */
  function createMeteors(scene, count) {
    const list = [];
    for (let i = 0; i < count; i++) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      const m = new THREE.LineBasicMaterial({ color: 0xcfe3ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const line = new THREE.Line(g, m);
      line.frustumCulled = false;
      scene.add(line);
      list.push({ line: line, vel: new THREE.Vector3(), life: 0, max: 1, delay: rand(0.5, 5) });
    }
    return list;
  }

  function resetMeteor(mt, range, speed, len) {
    mt.line.position.set(rand(-range, range), rand(range * 0.1, range * 0.8), rand(-range, range * 0.3));
    mt.vel.set(-rand(0.7, 1), -rand(0.15, 0.5), rand(-0.2, 0.2)).normalize().multiplyScalar(speed);
    const a = mt.line.geometry.attributes.position;
    V4.copy(mt.vel).normalize().multiplyScalar(-len);
    a.setXYZ(0, 0, 0, 0);
    a.setXYZ(1, V4.x, V4.y, V4.z);
    a.needsUpdate = true;
    mt.life = 0;
    mt.max = rand(0.8, 1.5);
  }

  function updateMeteors(list, dt, range, speed, len) {
    for (let i = 0; i < list.length; i++) {
      const mt = list[i];
      if (mt.delay > 0) {
        mt.delay -= dt;
        mt.line.material.opacity = 0;
        if (mt.delay > 0) continue;
        resetMeteor(mt, range, speed, len);
      }
      mt.life += dt;
      const k = mt.life / mt.max;
      if (k >= 1) { mt.delay = rand(2, 8); mt.line.material.opacity = 0; continue; }
      mt.line.position.addScaledVector(mt.vel, dt);
      mt.line.material.opacity = Math.sin(k * Math.PI) * 0.9;
    }
  }

  /* ========================================================================
     7. الأقمار الصناعية (مفصّلة، لا مكعبات)
     ======================================================================== */
  const SAT_ORBITS = [
    { r: 2.55, incX: 0.0,  incZ: 0.0,  speed: 1.15, phase: 0.0, variant: 0, scale: 0.26 },
    { r: 2.85, incX: 0.9,  incZ: 0.3,  speed: 0.95, phase: 2.1, variant: 1, scale: 0.25 },
    { r: 3.15, incX: -0.7, incZ: -0.4, speed: 0.78, phase: 4.0, variant: 2, scale: 0.23 },
    { r: 2.7,  incX: 1.45, incZ: 0.1,  speed: 1.05, phase: 1.0, variant: 1, scale: 0.25 },
    { r: 3.0,  incX: 0.35, incZ: -1.0, speed: 0.85, phase: 5.2, variant: 0, scale: 0.26 },
    { r: 3.35, incX: -1.2, incZ: 0.6,  speed: 0.70, phase: 3.1, variant: 2, scale: 0.22 }
  ];

  function buildSatelliteAssets() {
    SAT.mat = {
      body:  new THREE.MeshStandardMaterial({ color: 0xcfd5e0, metalness: 0.45, roughness: 0.4 }),
      foil:  new THREE.MeshStandardMaterial({ color: 0xd4a53c, metalness: 0.55, roughness: 0.32 }),
      panel: new THREE.MeshStandardMaterial({ color: 0x16347f, metalness: 0.35, roughness: 0.3, emissive: 0x081a4d, emissiveIntensity: 0.55 }),
      frame: new THREE.MeshStandardMaterial({ color: 0x9aa3b5, metalness: 0.5, roughness: 0.45 }),
      dark:  new THREE.MeshStandardMaterial({ color: 0x23272f, metalness: 0.3, roughness: 0.6 }),
      white: new THREE.MeshStandardMaterial({ color: 0xf0f3f8, metalness: 0.2, roughness: 0.5, side: THREE.DoubleSide }),
      lens:  new THREE.MeshStandardMaterial({ color: 0x0a1118, metalness: 0.8, roughness: 0.15, emissive: 0x0b2a44, emissiveIntensity: 0.6 })
    };
    SAT.geo = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
      cone: new THREE.ConeGeometry(1, 1, 12),
      dish: new THREE.SphereGeometry(1, 20, 8, 0, TAU, 0, 0.95)
    };
  }

  function part(parent, geo, mat, px, py, pz, sx, sy, sz, rx, ry, rz) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(px, py, pz);
    m.scale.set(sx, sy, sz);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  /** جناح ألواح شمسية مقسّم إلى مقاطع، على محور X. */
  function panelWing(parent, side, segs, len, wid, startX) {
    const segLen = len / segs;
    part(parent, SAT.geo.cyl, SAT.mat.frame, side * (startX + len / 2), 0, 0, 0.02, len + 0.04, 0.02, 0, 0, Math.PI / 2);
    for (let i = 0; i < segs; i++) {
      const cx = side * (startX + (i + 0.5) * segLen);
      part(parent, SAT.geo.box, SAT.mat.frame, cx, 0, 0, segLen - 0.012, 0.014, wid + 0.05);
      part(parent, SAT.geo.box, SAT.mat.panel, cx, 0.004, 0, segLen - 0.045, 0.016, wid - 0.02);
    }
  }

  function createSatellite(variant, scale) {
    const g = new THREE.Group();
    if (variant === 0) {
      // قمر اتصالات: جسم معدني + شريط ذهبي + جناحان + صحن + هوائيات
      part(g, SAT.geo.box, SAT.mat.body, 0, 0, 0, 0.5, 0.42, 0.62);
      part(g, SAT.geo.box, SAT.mat.foil, 0, -0.05, 0, 0.52, 0.2, 0.64);
      panelWing(g, 1, 4, 1.2, 0.62, 0.25);
      panelWing(g, -1, 4, 1.2, 0.62, 0.25);
      part(g, SAT.geo.cyl, SAT.mat.frame, 0, 0.3, 0.1, 0.018, 0.28, 0.018);
      part(g, SAT.geo.dish, SAT.mat.white, 0, 0.5, 0.1, 0.2, 0.2, 0.2, Math.PI - 0.5, 0, 0);
      part(g, SAT.geo.cyl, SAT.mat.frame, 0, 0.58, 0.14, 0.01, 0.14, 0.01);
      part(g, SAT.geo.cyl, SAT.mat.frame, -0.15, 0.4, -0.1, 0.006, 0.55, 0.006);
      part(g, SAT.geo.box, SAT.mat.dark, 0.15, 0.23, 0.1, 0.16, 0.05, 0.2);
      part(g, SAT.geo.box, SAT.mat.white, -0.12, -0.24, 0.1, 0.18, 0.05, 0.14);
      part(g, SAT.geo.cone, SAT.mat.dark, 0.12, 0, -0.36, 0.06, 0.1, 0.06, -Math.PI / 2, 0, 0);
      part(g, SAT.geo.cone, SAT.mat.dark, -0.12, 0, -0.36, 0.06, 0.1, 0.06, -Math.PI / 2, 0, 0);
      part(g, SAT.geo.cyl, SAT.mat.lens, 0, 0, 0.33, 0.07, 0.06, 0.07, Math.PI / 2, 0, 0);
    } else if (variant === 1) {
      // قمر رصد: جسم أسطواني + عدسة + ظلة + جناحان
      part(g, SAT.geo.cyl, SAT.mat.foil, 0, 0, 0, 0.23, 0.9, 0.23, Math.PI / 2, 0, 0);
      part(g, SAT.geo.cyl, SAT.mat.dark, 0, 0, -0.46, 0.25, 0.05, 0.25, Math.PI / 2, 0, 0);
      part(g, SAT.geo.cyl, SAT.mat.lens, 0, 0, 0.46, 0.17, 0.04, 0.17, Math.PI / 2, 0, 0);
      part(g, SAT.geo.cyl, SAT.mat.white, 0, 0, 0.58, 0.21, 0.2, 0.21, Math.PI / 2, 0, 0);
      panelWing(g, 1, 5, 1.0, 0.5, 0.22);
      panelWing(g, -1, 5, 1.0, 0.5, 0.22);
      part(g, SAT.geo.cyl, SAT.mat.frame, 0, 0.3, -0.35, 0.012, 0.5, 0.012);
      part(g, SAT.geo.box, SAT.mat.dark, 0, 0.57, -0.35, 0.1, 0.06, 0.1);
      part(g, SAT.geo.box, SAT.mat.white, 0, -0.2, -0.1, 0.16, 0.08, 0.2);
      part(g, SAT.geo.cone, SAT.mat.dark, 0, 0, -0.52, 0.07, 0.12, 0.07, -Math.PI / 2, 0, 0);
    } else {
      // قمر/محطة: جسر مركزي + وحدات + أجنحة مزدوجة + مشعّات
      part(g, SAT.geo.box, SAT.mat.frame, 0, 0, 0, 1.7, 0.08, 0.08);
      part(g, SAT.geo.cyl, SAT.mat.white, 0, 0, 0, 0.17, 0.6, 0.17, Math.PI / 2, 0, 0);
      part(g, SAT.geo.cyl, SAT.mat.white, 0.32, 0, 0, 0.13, 0.4, 0.13);
      part(g, SAT.geo.cyl, SAT.mat.body, -0.32, 0, 0, 0.12, 0.34, 0.12);
      part(g, SAT.geo.box, SAT.mat.dark, 0, 0.12, 0.32, 0.18, 0.1, 0.12);
      part(g, SAT.geo.box, SAT.mat.white, 0, 0.36, 0, 0.5, 0.012, 0.25);
      const w1 = new THREE.Group(); w1.position.z = 0.4; g.add(w1);
      const w2 = new THREE.Group(); w2.position.z = -0.4; g.add(w2);
      panelWing(w1, 1, 3, 0.7, 0.42, 0.5);
      panelWing(w1, -1, 3, 0.7, 0.42, 0.5);
      panelWing(w2, 1, 3, 0.7, 0.42, 0.5);
      panelWing(w2, -1, 3, 0.7, 0.42, 0.5);
      part(g, SAT.geo.cyl, SAT.mat.frame, 0.25, 0.3, 0, 0.008, 0.5, 0.008);
      part(g, SAT.geo.dish, SAT.mat.white, 0.25, 0.58, 0, 0.12, 0.12, 0.12, Math.PI - 0.4, 0, 0);
    }
    g.scale.setScalar(scale);
    return g;
  }

  /* ========================================================================
     8. مشهد الأرض (صفحة الهبوط)
     ======================================================================== */
  function buildLanding() {
    const L = landing, R = L.radius;
    L.scene = new THREE.Scene();
    L.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 800);
    L.root = new THREE.Group();
    L.scene.add(L.root);
    L.tilt = new THREE.Group();
    L.tilt.rotation.z = deg(23.4);
    L.root.add(L.tilt);
    L.spin = 2.2; L.cloudOff = 0; L.enter = 0; L.dist = 9; L.offX = 0; L.offY = 0; L.lastT = 0;

    const sun = new THREE.DirectionalLight(0xfff1dd, 1.6);
    sun.position.copy(L.sunDir).multiplyScalar(50);
    L.scene.add(sun);
    L.scene.add(new THREE.AmbientLight(0x18233f, 0.7));

    L.earth = new THREE.Mesh(SPHERE_GEO, createEarthMaterial(L.sunDir));
    L.earth.scale.setScalar(R);
    L.tilt.add(L.earth);

    L.clouds = new THREE.Mesh(SPHERE_GEO, new THREE.MeshLambertMaterial({
      color: 0xffffff, alphaMap: getTex('earthClouds'), transparent: true, opacity: 0.9, depthWrite: false
    }));
    L.clouds.scale.setScalar(R * 1.012);
    L.tilt.add(L.clouds);

    L.atmos = new THREE.Mesh(SPHERE_GEO, createAtmosphereMaterial(0x4a90e8, 0.95));
    L.atmos.scale.setScalar(R * 1.15);
    L.root.add(L.atmos);

    L.stars = createStars(LANDING_STARS, 120, 320, 0.35);
    L.scene.add(L.stars);

    // خلفية سوداء عميقة + نجوم بعيدة ثابتة + سديم واحد من أصول التجربة + شهب نادرة رفيعة
    L.scene.background = new THREE.Color(0x010102);
    L.far = createDistantStars(IS_MOBILE ? 4500 : 9000);
    L.scene.add(L.far);
    L.stars.visible = false;                       // نجوم الصفحة القديمة (أسطع وأكثر تجانساً) مستبدلة بالحقل أعلاه
    L.nebula = createLandingNebula();
    L.scene.add(L.nebula);
    L.meteors = createLandingMeteors(L.scene, IS_MOBILE ? 1 : 2);
    watchContext(L.canvas);
    bindLandingEvents();
    resizeLanding();
  }


  /* ========================================================================
     أرض التحميل عالية الجودة: تُرسم مرة واحدة 36 لقطة من أرض الصفحة الرئيسية نفسها (نهار/ليل، غيوم، غلاف جوي)
     في شريط صور، ثم يُحرَّك الشريط بـ CSS (steps) فتدور الأرض بسلاسة حتى لو انشغل المتصفح بالبناء الثقيل.
     ======================================================================== */
  function buildTransitEarth() {
    const host = $('transit-earth');
    if (!host || !landing.sunDir) return Promise.resolve(false);
    const N = IS_MOBILE ? 30 : 36, F = IS_MOBILE ? 192 : 256;
    const cv = document.createElement('canvas');
    cv.width = cv.height = F;
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1);
    r.setSize(F, F, false);
    r.setClearColor(0x000000, 0);
    r.outputEncoding = THREE.sRGBEncoding;
    const sc = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 4.5);
    const sun = new THREE.DirectionalLight(0xfff1dd, 1.6);
    sun.position.copy(landing.sunDir).multiplyScalar(20);
    sc.add(sun);
    sc.add(new THREE.AmbientLight(0x18233f, 0.7));
    const tilt = new THREE.Group();
    tilt.rotation.z = deg(23.4);
    sc.add(tilt);
    const earth = new THREE.Mesh(SPHERE_GEO, createEarthMaterial(landing.sunDir));
    tilt.add(earth);
    const clouds = new THREE.Mesh(SPHERE_GEO, new THREE.MeshLambertMaterial({ color: 0xffffff, alphaMap: getTex('earthClouds'), transparent: true, opacity: 0.9, depthWrite: false }));
    clouds.scale.setScalar(1.012);
    tilt.add(clouds);
    const atm = new THREE.Mesh(SPHERE_GEO, createAtmosphereMaterial(0x4f9bff, 1.35));
    atm.scale.setScalar(1.15);
    sc.add(atm);

    const strip = document.createElement('canvas');
    strip.width = F * N; strip.height = F;
    const g = strip.getContext('2d');
    for (let i = 0; i < N; i++) {
      const a = i / N * TAU;
      earth.rotation.y = a;
      clouds.rotation.y = a;
      r.render(sc, camera);
      g.drawImage(cv, i * F, 0);
    }
    r.dispose();
    try { r.forceContextLoss(); } catch (e) { /* تجاهل */ }

    return new Promise(function (resolve) {
      strip.toBlob(function (blob) {
        if (!blob) { resolve(false); return; }
        const url = URL.createObjectURL(blob);
        const el = document.createElement('div');
        el.className = 'cv-strip';
        el.style.width = (132 * N) + 'px';
        el.style.backgroundImage = 'url(' + url + ')';
        host.textContent = '';
        host.appendChild(el);
        host.classList.add('is-hq');
        if (window.CVSpin) window.CVSpin(el, 132 * N, 9000, N);
        resolve(true);
      }, 'image/png');
    });
  }

  function resizeLanding() {
    const L = landing;
    if (!L.renderer || !L.camera) return;
    L.w = Math.max(1, L.canvas.clientWidth);
    L.h = Math.max(1, L.canvas.clientHeight);
    L.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    L.renderer.setSize(L.w, L.h, false);
    L.camera.aspect = L.w / L.h;
    L.camera.updateProjectionMatrix();
    layoutLanding();
  }

  /** يحدد بعد الكاميرا وموضع الأرض: وسط الشاشة على الشاشات العريضة (القائمة يساراً والتعريف يميناً)، وأعلاها على الجوال.
   *  شرط العرض الواسع يجب أن يطابق media query في home-layout.css (عرض ≥ 1180px ونسبة > 1.1). */
  function layoutLanding() {
    const L = landing;
    if (!L.camera) return;
    const aspect = L.w / L.h;
    const tanV = Math.tan(deg(L.camera.fov / 2));
    const R = L.radius;
    const wide = aspect > 1.1 && L.w >= 1180;
    let halfH;
    if (wide) {
      // نصف قطر الأرض بالبكسل: 35.5% من الارتفاع، ولا يتجاوز 20% من العرض كي يبقى مكان للتعريف يميناً
      const rpx = Math.min(0.355 * L.h, 0.2 * L.w);
      halfH = R * (L.h / 2) / rpx;
    } else {
      halfH = Math.max(R / 0.33, (R / 0.82) / aspect);
    }
    L.dist = halfH / tanV;
    L.offX = 0;
    L.offY = wide ? 0 : 0.38 * halfH;
  }

  function applyLandingCamera() {
    const L = landing, e = L.enter;
    const introE = 1 - Math.pow(1 - L.intro, 3);
    const z = L.dist * lerp(1.5, 1, introE) * lerp(1, 0.74, L.zoom) * lerp(1, 0.45, e);
    L.camera.position.set(0, 0, z);
    L.root.position.set(L.offX * (1 - e), L.offY * (1 - e), 0);
  }

  function updateLanding(dt) {
    const L = landing;
    L.intro = Math.min(1, L.intro + dt / 3.4);
    L.zoom += (L.zoomTarget - L.zoom) * Math.min(1, dt * 4);
    if (!L.dragging) {
      L.spinVel += (0.06 - L.spinVel) * Math.min(1, dt * 1.2);
      L.spin += L.spinVel * dt;
    }
    L.cloudOff += dt * 0.014;
    L.earth.rotation.y = L.spin;
    L.clouds.rotation.y = L.spin + L.cloudOff;
    // الخلفية ثابتة تماماً؛ تظهر تدريجياً مع حركة الدخول وتتلاشى عند الدخول إلى التجربة
    const fade = (1 - Math.pow(1 - L.intro, 3)) * (1 - L.enter);
    L.far.material.uniforms.uOp.value = fade;
    L.nebula.material.opacity = L.nebula.userData.base * fade;
    updateLandingMeteors(L.meteors, dt, fade);
    applyLandingCamera();
  }

  function bindLandingEvents() {
    const L = landing, c = L.canvas, pts = new Map();
    let pinch = 0;

    function pinchDist() {
      const a = Array.from(pts.values());
      return a.length < 2 ? 0 : Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
    }

    c.addEventListener('pointerdown', function (e) {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { c.setPointerCapture(e.pointerId); } catch (err) { /* تجاهل */ }
      if (pts.size === 1) {
        L.dragging = true; L.lastX = e.clientX; L.lastY = e.clientY; L.lastT = performance.now();
      } else if (pts.size === 2) {
        L.dragging = false; pinch = pinchDist();
      }
    });

    c.addEventListener('pointermove', function (e) {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const d = pinchDist();
        L.zoomTarget = clamp(L.zoomTarget + (d - pinch) * 0.004, 0, 1);
        pinch = d;
        return;
      }
      if (!L.dragging) return;
      const dx = e.clientX - L.lastX, dy = e.clientY - L.lastY;
      const now = performance.now();
      const dtm = Math.max(8, now - L.lastT) / 1000;
      L.lastX = e.clientX; L.lastY = e.clientY; L.lastT = now;
      const dr = dx * 0.0055;
      L.spin += dr;
      L.spinVel = clamp(dr / dtm, -4, 4);
      L.tilt.rotation.x = clamp(L.tilt.rotation.x + dy * 0.0035, -0.5, 0.5);
    });

    function up(e) {
      pts.delete(e.pointerId);
      if (pts.size === 0) {
        L.dragging = false;
      } else if (pts.size === 1) {
        const p = Array.from(pts.values())[0];
        L.lastX = p.x; L.lastY = p.y; L.lastT = performance.now(); L.dragging = true;
      }
    }
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);

    c.addEventListener('wheel', function (e) {
      e.preventDefault();
      L.zoomTarget = clamp(L.zoomTarget - e.deltaY * 0.0007, 0, 1);
    }, { passive: false });
  }

  /* ========================================================================
     9. مشهد المجموعة الشمسية
     ======================================================================== */
  function buildSolar() {
    const S = solar;
    S.renderer = createRenderer(S.canvas);
    S.renderer.autoClear = false;        // رسم على ثلاث مراحل بنفس الكاميرا (لكل مرحلة near/far خاص)
    raycaster.layers.enable(1); raycaster.layers.enable(3);
    if (ENABLE_SHADOWS) {
      S.renderer.shadowMap.enabled = true;
      S.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    watchContext(S.canvas);

    S.scene = new THREE.Scene();
    S.camera = new THREE.PerspectiveCamera(45, 1, 0.01, 1e8);
    S.root = new THREE.Group();
    S.scene.add(S.root);
    S.planetEnts = []; S.moonEnts = []; S.solids = [];
    S.shiftX = 0; S.shiftY = 0; S.targetShiftX = 0; S.targetShiftY = 0; S.viewOffsetOn = false;
    S.pulse = 0;

    S.scene.add(new THREE.AmbientLight(0x2a3555, 0.55));
    S.sunLight = new THREE.PointLight(0xfff0d8, 1.7, 0, 1);
    if (ENABLE_SHADOWS) {
      S.sunLight.castShadow = true;
      S.sunLight.shadow.mapSize.set(1024, 1024);
      S.sunLight.shadow.camera.near = 1;
      S.sunLight.shadow.camera.far = 33 * K;
      S.sunLight.castShadow = false;   // بالمقياس الحقيقي لا تكفي دقة خريطة الظل لأجرام زاويتها ~0.00004 راد
      S.sunLight.shadow.bias = -0.0006;
    }
    S.root.add(S.sunLight);

    // الخلفية: مجرة درب التبانة إن وُجدت، وإلا قبة النجوم، وإلا النجوم النقطية فقط
    const skyTex = getTex('milkyWay') || getTex('stars');
    if (skyTex) {
      S.sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 32),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false, color: IS_MOBILE ? 0xd2daf2 : 0x9aa4c4 }));   // الهاتف: خلفية أوضح (كانت باهتة)
      S.sky.renderOrder = -10;
      S.scene.add(S.sky);
    }
    S.stars = createStars(SOLAR_STARS, 900, 1700, IS_MOBILE ? 4.0 : 3.2);
    S.scene.add(S.stars);

    BODIES.forEach(buildBodyEntity);
    MOONS.forEach(buildMoonEntity);
    buildComet();
    buildBelt();
    buildGalaxy();
    buildDeepSpace();
    S.meteors = createMeteors(S.scene, 4);
    buildJourney();
    [S.sky, S.stars, S.stars2].forEach(function (o) { if (o) o.layers.set(2); });   // طبقة السماء والنجوم (خلفية ثابتة)
    S.bgCam = new THREE.PerspectiveCamera(45, 1, 1, 1e11);                            // كاميرا الخلفية: عند الأصل وباتجاه ثابت
    S.bgCam.updateMatrixWorld(true);
    S.frozenCam = new THREE.PerspectiveCamera(45, 1, 1, 1e11);   // كاميرا مجمّدة للأجرام العميقة غير المحددة
    S.deepFocusId = null;
    S.deepRoot.traverse(function (o) { o.layers.set(1); });                         // طبقة الفضاء العميق
    S.galaxy.group.traverse(function (o) { o.layers.set(1); });

    buildLabels();
    buildNav();
    setupControls();
    resizeSolar();
    S.camera.position.copy(INTRO_POS);
    S.controls.target.set(0, 0, 0);
    S.camera.lookAt(0, 0, 0);
  }

  function buildBodyEntity(b) {
    const S = solar;
    const isStar = b.kind === 'star';
    const pivot = new THREE.Group();
    pivot.scale.setScalar(b.f || 1);
    const tiltG = new THREE.Group();
    tiltG.rotation.z = deg(b.tilt || 0);
    pivot.add(tiltG);

    let mat, earthMat = null;
    if (isStar) {
      mat = new THREE.MeshBasicMaterial({ map: getTex(b.tex) });
    } else if (b.special === 'earth') {
      earthMat = createEarthMaterial(V3.set(1, 0, 0));
      mat = earthMat;
    } else {
      mat = new THREE.MeshStandardMaterial({ map: getTex(b.tex), roughness: 0.95, metalness: 0 });
    }
    const mesh = new THREE.Mesh(SPHERE_GEO, mat);
    mesh.scale.setScalar(b.radius);
    mesh.castShadow = ENABLE_SHADOWS && !isStar;
    tiltG.add(mesh);
    S.solids.push(mesh);

    // طبقة غيوم (الأرض) أو غلاف سميك (الزهرة)
    let layerMesh = null;
    if (b.layer) {
      const lm = b.layer.tex === 'earthClouds'
        ? new THREE.MeshLambertMaterial({ color: 0xffffff, alphaMap: getTex('earthClouds'), transparent: true, opacity: b.layer.opacity, depthWrite: false })
        : new THREE.MeshLambertMaterial({ map: getTex(b.layer.tex), transparent: true, opacity: b.layer.opacity, depthWrite: false });
      layerMesh = new THREE.Mesh(SPHERE_GEO, lm);
      layerMesh.scale.setScalar(b.radius * b.layer.scale);
      tiltG.add(layerMesh);
    }

    // توهج جوي
    if (b.atmos) {
      const am = new THREE.Mesh(SPHERE_GEO, createAtmosphereMaterial(b.atmos.color, b.atmos.intensity));
      am.scale.setScalar(b.radius * 1.16);
      pivot.add(am);
    }

    // حلقات (زحل وأورانوس)
    if (b.ring) {
      const rt = b.ring.tex ? getTex(b.ring.tex) : null;
      let rmat;
      if (rt) {
        rmat = new THREE.MeshStandardMaterial({ map: rt, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1, metalness: 0 });
      } else {
        rmat = new THREE.MeshBasicMaterial({ color: b.ring.color, transparent: true, opacity: b.ring.opacity, side: THREE.DoubleSide, depthWrite: false });
      }
      const vertical = !!(rt && rt.image && rt.image.height > rt.image.width);
      const ring = new THREE.Mesh(createRingGeometry(b.ring.inner, b.ring.outer, vertical), rmat);
      ring.rotation.x = -Math.PI / 2;
      ring.receiveShadow = ENABLE_SHADOWS && !!rt;
      tiltG.add(ring);
    }

    // توهج الشمس
    if (isStar) {
      S.sunGlow = [];
      [[0xffd27a, b.radius * 6, 0.55], [0xff8a2a, b.radius * 11, 0.22], [0xffb060, b.radius * 18, 0.08]].forEach(function (g) {
        const sp = createGlowSprite(g[0], g[1], g[2]);
        pivot.add(sp);
        S.sunGlow.push({ sp: sp, base: g[1], op: g[2] });
      });
    }

    // أقمار صناعية حول الأرض
    const sats = [];
    if (b.satellites) {
      SAT_ORBITS.forEach(function (def) {
        const pg = new THREE.Group();
        pg.rotation.set(def.incX, 0, def.incZ);
        const line = new THREE.LineLoop(CIRCLE_GEO, MOON_ORBIT_MAT);
        line.scale.set(def.r, 1, def.r);
        pg.add(line);
        S.moonLines.push(line);
        const obj = createSatellite(def.variant, def.scale);
        pg.add(obj);
        pivot.add(pg);
        sats.push({ def: def, obj: obj, a: def.phase });
      });
    }

    // منطقة النقر
    const hitR = Math.max(b.radius * 1.25, b.ring ? b.ring.outer * 0.9 : 0);
    const hit = new THREE.Mesh(SPHERE_LOW, HIT_MAT);
    hit.scale.setScalar(hitR);
    hit.userData.id = b.id;
    pivot.add(hit);
    S.pickables.push(hit);

    const angle = b.phase || 0;
    if (b.au) {
      Astro.planetPosition(b.id, state.simDays, P_TMP);
      pivot.position.set(P_TMP.x * K, P_TMP.y * K, P_TMP.z * K);
    } else {
      pivot.position.set(Math.cos(angle) * b.orbit, 0, -Math.sin(angle) * b.orbit);
    }
    S.root.add(pivot);

    // علامة ثابتة الحجم على الشاشة: عند المقياس الحقيقي يصبح الكوكب أصغر من بكسل في العرض الشامل
    const marker = new THREE.Sprite(new THREE.SpriteMaterial({
      map: DOT_TEX, color: b.color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    marker.visible = false;
    marker.renderOrder = 6;
    pivot.add(marker);

    if (b.orbit > 0) {
      let line;
      if (b.au) {
        const pts = Astro.orbitPoints(b.id, 256);
        for (let q = 0; q < pts.length; q++) pts[q] *= K;
        const og = new THREE.BufferGeometry();
        og.setAttribute('position', new THREE.BufferAttribute(pts, 3));
        line = new THREE.LineLoop(og, ORBIT_MAT);
        line.frustumCulled = false;
      } else {
        line = new THREE.LineLoop(CIRCLE_GEO, ORBIT_MAT);
        line.scale.set(b.orbit, 1, b.orbit);
      }
      S.root.add(line);
      S.orbitLines.push(line);
    }

    const extent = Math.max(b.radius, b.ring ? b.ring.outer : 0, b.satellites ? 3.6 : 0);
    const ent = {
      id: b.id, kind: b.kind, data: b, color: b.color, radius: b.realRadius || b.radius, f: b.f || 1,
      node: pivot, pivot: pivot, mesh: mesh, layer: layerMesh, layerSpeed: b.layer ? b.layer.speed : 0,
      earthMat: earthMat, marker: marker, angle: angle, hit: hit, hitBase: hitR, hitPx: 14, moons: [], sats: sats,
      focusDist: (isStar ? b.radius * 3.4 : Math.max(extent * 3.0, 6)) * (b.f || 1),
      minDist: b.radius * (isStar ? 1.3 : 1.5) * (b.f || 1)
    };
    ENT[b.id] = ent;
    ENT_LIST.push(ent);
    S.planetEnts.push(ent);
  }

  function buildMoonEntity(m) {
    const S = solar;
    const parent = ENT[m.parent];
    if (!parent) { console.warn('[CodeVerse] قمر بلا كوكب أم:', m.id); return; }
    const pb = parent.data;

    const og = new THREE.Group();
    og.rotation.z = deg(m.parent === 'earth' ? 0 : (pb.tilt || 0));
    const inner = new THREE.Group();
    inner.rotation.x = deg(m.parent === 'uranus' ? 0 : (m.incl || 0));
    og.add(inner);
    parent.pivot.add(og);

    const line = new THREE.LineLoop(CIRCLE_GEO, MOON_ORBIT_MAT);
    line.scale.set(m.orbit, 1, m.orbit);
    inner.add(line);
    S.moonLines.push(line);

    const node = new THREE.Group();
    inner.add(node);
    const tex = (m.texKey && getTex(m.texKey)) || makeMoonTexture(m);
    const mesh = new THREE.Mesh(SPHERE_MID, new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 }));
    mesh.scale.setScalar(m.radius);
    mesh.receiveShadow = ENABLE_SHADOWS;
    node.add(mesh);
    S.solids.push(mesh);

    const hitR = Math.max(m.radius * 2.2, 0.45);
    const hit = new THREE.Mesh(SPHERE_LOW, HIT_MAT);
    hit.scale.setScalar(hitR);
    hit.userData.id = m.id;
    node.add(hit);
    S.pickables.push(hit);

    const ent = {
      id: m.id, kind: 'moon', data: m, color: m.color, radius: m.radius * parent.f, f: parent.f,
      node: node, mesh: mesh, angle: m.phase || 0, orbit: m.orbit, speed: Math.abs(m.speed) * 0.7,
      hit: hit, hitBase: hitR, hitPx: 11, moons: [], sats: [],
      focusDist: Math.max(m.radius * 5, 2.2) * parent.f, minDist: Math.max(m.radius * 1.8, 0.8) * parent.f
    };
    ENT[m.id] = ent;
    ENT_LIST.push(ent);
    S.moonEnts.push(ent);
    parent.moons.push(ent);
  }

  function buildComet() {
    const S = solar, d = EX.comet;
    const a = d.orbitA, e = d.orbitE, b = a * Math.sqrt(1 - e * e);
    const og = new THREE.Group();
    og.rotation.set(deg(d.incl), deg(d.argPeri), 0);
    S.root.add(og);

    const N = 200, pts = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const E = (i / N) * TAU;
      pts[i * 3] = a * (Math.cos(E) - e); pts[i * 3 + 1] = 0; pts[i * 3 + 2] = b * Math.sin(E);
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    const line = new THREE.LineLoop(lg, new THREE.LineBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.22, depthWrite: false }));
    og.add(line);
    S.orbitLines.push(line);

    const node = new THREE.Group();
    og.add(node);
    const nucleus = new THREE.Mesh(SPHERE_LOW, new THREE.MeshStandardMaterial({ color: 0x8d8f96, roughness: 1 }));
    nucleus.scale.set(d.radius, d.radius * 0.8, d.radius * 0.9);
    node.add(nucleus);
    node.add(createGlowSprite(0x9fd8ff, 1.2, 0.9));
    const cmarker = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT_TEX, color: 0x9fd8ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    cmarker.visible = false; cmarker.renderOrder = 6;
    node.add(cmarker);

    // ذيل من جسيمات (أيوني أزرق + غباري دافئ) يمتد على المحور Z المحلي
    const tail = new THREE.Group();
    S.root.add(tail);
    const TN = IS_MOBILE ? 600 : 1100, L = K;   // الذيل يُبنى بطول 1 و.ف ثم يُقاس كل إطار حسب بعد المذنب عن الشمس (انظر الأسفل)
    const tp = new Float32Array(TN * 3), tc = new Float32Array(TN * 3);
    for (let i = 0; i < TN; i++) {
      const z = L * Math.pow(Math.random(), 1.6);
      const dust = Math.random() < 0.35;
      const spread = 0.12 + z * (dust ? 0.11 : 0.06);
      tp[i * 3] = gauss() * spread + (dust ? z * 0.12 : 0);
      tp[i * 3 + 1] = gauss() * spread * 0.6;
      tp[i * 3 + 2] = z;
      const f = 1 - (z / L) * 0.85;
      if (dust) { tc[i * 3] = 1 * f; tc[i * 3 + 1] = 0.82 * f; tc[i * 3 + 2] = 0.55 * f; }
      else { tc[i * 3] = 0.7 * f; tc[i * 3 + 1] = 0.9 * f; tc[i * 3 + 2] = 1 * f; }
    }
    const tg = new THREE.BufferGeometry();
    tg.setAttribute('position', new THREE.BufferAttribute(tp, 3));
    tg.setAttribute('color', new THREE.BufferAttribute(tc, 3));
    const tailMat = new THREE.PointsMaterial({
      size: 2, map: DOT_TEX, vertexColors: true, transparent: true, opacity: 1,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false
    });
    const tailPts = new THREE.Points(tg, tailMat);
    tailPts.frustumCulled = false;
    tail.add(tailPts);


    const hit = new THREE.Mesh(SPHERE_LOW, HIT_MAT);
    hit.scale.setScalar(0.3);
    hit.userData.id = 'comet';
    node.add(hit);
    S.pickables.push(hit);

    S.comet = { a: a, e: e, b: b, M: d.phase || 0, speed: d.speed, node: node, tail: tail, tailMat: tailMat };
    const ent = {
      id: 'comet', kind: 'comet', data: d, color: d.color, radius: d.radius, node: node,
      marker: cmarker, hit: hit, hitBase: 0.3, hitPx: 14, moons: [], sats: [], focusDist: 4, minDist: 0.3
    };
    ENT.comet = ent;
    ENT_LIST.push(ent);
  }

  function buildBelt() {
    const S = solar, d = EX.belt;
    const group = new THREE.Group();
    S.root.add(group);
    const inst = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }),
      BELT_COUNT
    );
    inst.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const mid = (d.inner + d.outer) / 2, half = (d.outer - d.inner) / 2;
    for (let i = 0; i < BELT_COUNT; i++) {
      const ang = Math.random() * TAU;
      const r = clamp(mid + gauss() * half * 0.55, d.inner, d.outer);
      const s = rand(0.05, 0.2) * 3 * (Math.random() < 0.04 ? 2.2 : 1);
      dummy.position.set(Math.cos(ang) * r, gauss() * d.thickness * 0.5, -Math.sin(ang) * r);
      dummy.scale.set(s, s * rand(0.6, 1), s * rand(0.7, 1));
      dummy.rotation.set(rand(0, TAU), rand(0, TAU), rand(0, TAU));
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      if (inst.setColorAt) inst.setColorAt(i, col.setHSL(0.08, 0.15, rand(0.28, 0.55)));
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    group.add(inst);
    // الكويكبات الحقيقية أصغر بكثير من بكسل؛ نقاط ثابتة الحجم على الشاشة تمثّل كثافتها (ليست بمقياس حجمها)
    const bp = new Float32Array(BELT_COUNT * 3);
    for (let i = 0; i < BELT_COUNT; i++) { inst.getMatrixAt(i, dummy.matrix); bp[i * 3] = dummy.matrix.elements[12]; bp[i * 3 + 1] = dummy.matrix.elements[13]; bp[i * 3 + 2] = dummy.matrix.elements[14]; }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
    const bpts = new THREE.Points(bg, new THREE.PointsMaterial({ size: 2.8, sizeAttenuation: false, color: 0xe6d5b4, map: DOT_TEX, transparent: true, opacity: 0.95, depthWrite: false }));
    bpts.frustumCulled = false;
    group.add(bpts);
    // نقاط إضافية أصغر تزيد كثافة الحزام ووضوحه (للعرض فقط)
    const EXTRA = IS_MOBILE ? 900 : 2600, ep = new Float32Array(EXTRA * 3);
    for (let i = 0; i < EXTRA; i++) { const ang = Math.random() * TAU, r = clamp(mid + gauss() * half * 0.5, d.inner, d.outer); ep[i * 3] = Math.cos(ang) * r; ep[i * 3 + 1] = gauss() * d.thickness * 0.4; ep[i * 3 + 2] = -Math.sin(ang) * r; }
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3));
    const epts = new THREE.Points(eg, new THREE.PointsMaterial({ size: 1.9, sizeAttenuation: false, color: 0xcdbb98, map: DOT_TEX, transparent: true, opacity: 0.85, depthWrite: false }));
    epts.frustumCulled = false; group.add(epts);

    const node = new THREE.Object3D();
    node.position.set(mid, 0, 0);
    group.add(node);

    // منطقة نقر على شكل حلقة (Torus) غير مرئية
    const hit = new THREE.Mesh(new THREE.TorusGeometry(mid, half * 0.5, 8, 48), HIT_MAT);
    hit.rotation.x = Math.PI / 2;
    hit.userData.id = 'belt';
    group.add(hit);
    S.pickables.push(hit);

    S.belt = { group: group };
    const ent = {
      id: 'belt', kind: 'belt', data: d, color: d.color, radius: 8, node: node,
      moons: [], sats: [], focusDist: 1.4 * K, minDist: 8
    };
    ENT.belt = ent;
    ENT_LIST.push(ent);
  }

  function buildGalaxy() {
    const S = solar, d = EX.andromeda, N = GALAXY_STARS, size = d.size;
    const group = new THREE.Group();
    group.position.set(d.position[0] * DEEP_F, d.position[1] * DEEP_F, d.position[2] * DEEP_F);
    group.scale.setScalar(DEEP_F);
    const tiltG = new THREE.Group();
    tiltG.rotation.set(deg(d.tiltX), 0, deg(d.tiltZ));
    group.add(tiltG);
    const spinG = new THREE.Group();
    tiltG.add(spinG);

    const pos = new Float32Array(N * 3), colArr = new Float32Array(N * 3);
    const cCore = new THREE.Color(d.coreColor), cArm = new THREE.Color(d.armColor), c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      let x, y, z, t;
      const bulge = i < N * 0.22;
      if (bulge) {
        const r = Math.abs(gauss()) * size * 0.14;
        const th = rand(0, TAU), ph = Math.acos(rand(-1, 1));
        x = r * Math.sin(ph) * Math.cos(th); y = r * Math.cos(ph) * 0.55; z = r * Math.sin(ph) * Math.sin(th); t = 0;
      } else {
        const k = i % d.arms;
        const rn = Math.pow(Math.random(), 0.62);
        const r = rn * size;
        const th = rn * 5.2 + k * (TAU / d.arms) + gauss() * 0.22 * (0.4 + rn);
        x = Math.cos(th) * r + gauss() * size * 0.025;
        z = Math.sin(th) * r + gauss() * size * 0.025;
        y = gauss() * size * 0.012 * (1.2 - rn);
        t = rn;
      }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      c.copy(cCore).lerp(cArm, clamp(t * 1.6, 0, 1));
      c.multiplyScalar(bulge ? rand(0.7, 1) : rand(0.35, 1) * (1 - t * 0.35));
      colArr[i * 3] = c.r; colArr[i * 3 + 1] = c.g; colArr[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 2.6 * DEEP_F, map: DOT_TEX, vertexColors: true, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, sizeAttenuation: true
    }));
    pts.frustumCulled = false;
    spinG.add(pts);
    group.add(createGlowSprite(d.coreColor, size * 0.85, 0.75));
    group.add(createGlowSprite(d.armColor, size * 2.4, 0.10));

    const hit = new THREE.Mesh(SPHERE_LOW, HIT_MAT);
    hit.scale.setScalar(size * 0.5);
    hit.userData.id = 'andromeda';
    group.add(hit);
    S.pickables.push(hit);
    S.root.add(group);

    S.galaxy = { group: group, spinG: spinG };
    const ent = {
      id: 'andromeda', kind: 'galaxy', data: d, color: d.color, deep: true, radius: size * 0.5 * DEEP_F, node: group,
      moons: [], sats: [], focusDist: size * 2.8 * DEEP_F, minDist: size * 0.4 * DEEP_F
    };
    ENT.andromeda = ent;
    ENT_LIST.push(ent);
  }

  /* ========================================================================
     الفضاء العميق: سدم ومجرات وكويكبات وحزام كايبر ونجوم لامعة.
     يستخدم صور textures/ إن وُجدت (nebula1-4, asteroid) وإلا يولّد بديلاً برمجياً معلناً في تقرير التشخيص.
     ======================================================================== */

  /* ========================================================================
     بيانات الأجرام الإضافية (سدم، ثقوب سوداء، حزام كايبر) ومعلومات المسافات بين الكواكب.
     ======================================================================== */
  const INFO_ORION = {
    id: 'orion', kind: 'nebula', name: 'سديم الجبار', en: 'Orion Nebula (M42)', color: '#ff7aa8', type: 'سديم انبعاثي — مهد نجوم',
    desc: 'سحابة هائلة من الغاز والغبار في «سيف» كوكبة الجبار، وهي من أقرب مناطق ولادة النجوم الضخمة إلينا ويمكن رؤيتها بالعين المجردة كنقطة ضبابية.',
    stats: [['المسافة', 'نحو 1,344 سنة ضوئية'], ['القطر', 'نحو 24 سنة ضوئية'], ['الكتلة', 'نحو 2,000 كتلة شمسية'], ['النوع', 'سديم انبعاثي']],
    facts: [
      'كيف نشأ؟ بدأ من سحابة جزيئية باردة انهارت أجزاء منها بفعل الجاذبية، فتكثّف الغاز وتشكّلت نجوم جديدة داخلها.',
      'يتوهج لأن نجوم «ذات شبه المنحرف» (Trapezium) الحارة جداً تُؤيّن الهيدروجين المحيط بها بأشعتها فوق البنفسجية فيشع باللون الوردي.',
      'تُرصد داخله مئات الأقراص الغبارية حول نجوم حديثة الولادة، وهي مواقع لتشكل كواكب مستقبلية.',
      'عمر نجومه الفتية بضعة ملايين سنة فقط، وهي لحظة قصيرة مقارنة بعمر الشمس (4.6 مليار سنة).'
    ]
  };
  const INFO_CARINA = {
    id: 'carina', kind: 'nebula', name: 'سديم القارينة', en: 'Carina Nebula (NGC 3372)', color: '#ffa347', type: 'سديم انبعاثي ضخم',
    desc: 'واحد من أكبر وأسطع السدم في سماء الجنوب، تتجاور فيه نجوم عملاقة وأعمدة غبار هائلة تتشكل فيها نجوم جديدة.',
    stats: [['المسافة', 'نحو 7,500 سنة ضوئية'], ['العرض', 'أكثر من 300 سنة ضوئية'], ['أشهر نجومه', 'إيتا القارينة'], ['النوع', 'سديم انبعاثي']],
    facts: [
      'كيف نشأ؟ من سحابة غاز عملاقة تكتّلت فيها نجوم ضخمة شديدة الحرارة؛ إشعاعها ورياحها النجمية تنحت الغاز المحيط وتصنع الأعمدة والتجاويف.',
      'يضم النجم إيتا القارينة، نظام نجمي ضخم لفظ كمية هائلة من المادة في ثوران عظيم في أربعينيات القرن التاسع عشر.',
      'كان ضمن أولى الصور التي نشرها تلسكوب جيمس ويب عام 2022 (منطقة «الجرف الكوني»).',
      'أكبر وأكثر نشاطاً في تكوين النجوم من سديم الجبار.'
    ]
  };
  const INFO_CRAB = {
    id: 'crab', kind: 'nebula', name: 'سديم السرطان', en: 'Crab Nebula (M1)', color: '#5fd0ff', type: 'بقايا مستعر أعظم',
    desc: 'ما تبقى من انفجار نجم ضخم رصده فلكيون صينيون وعرب ويابانيون عام 1054م، وفي مركزه نجم نابض يدور بسرعة مذهلة.',
    stats: [['المسافة', 'نحو 6,500 سنة ضوئية'], ['القطر', 'نحو 11 سنة ضوئية'], ['سرعة التمدد', 'نحو 1,500 كم/ثانية'], ['النجم المركزي', 'نجم نابض يدور ~30 مرة/ثانية']],
    facts: [
      'كيف نشأ؟ استنفد نجم ضخم وقوده النووي فانهار لبّه وانفجر طبقاته الخارجية في مستعر أعظم، فتناثرت المادة وما زالت تتمدد.',
      'كان الانفجار ساطعاً حتى رُئي نهاراً لنحو 23 يوماً وفي الليل نحو سنتين.',
      'نجمه النابض نجم نيوتروني بحجم مدينة (~20 كم) وكتلته تفوق كتلة الشمس.',
      'يُستخدم كمصدر مرجعي ساطع في معايرة تلسكوبات الأشعة السينية.'
    ]
  };
  const INFO_HELIX = {
    id: 'helix', kind: 'nebula', name: 'سديم الحلزون', en: 'Helix Nebula (NGC 7293)', color: '#6dffb4', type: 'سديم كوكبي',
    desc: 'غلاف غازي لفظه نجم يحتضر يشبه الشمس، يظهر كعين ضخمة لذلك يُلقّب بـ«عين الله».',
    stats: [['المسافة', 'نحو 650 سنة ضوئية'], ['القطر', 'نحو 2.5 سنة ضوئية'], ['النجم المركزي', 'قزم أبيض'], ['عمره', 'نحو 10,600 سنة']],
    facts: [
      'كيف نشأ؟ حين ينفد وقود نجم كالشمس يتضخم إلى عملاق أحمر ثم ينفث طبقاته الخارجية، ويبقى لبّه الساخن قزماً أبيض يُضيء الغاز المحيط.',
      'الاسم «كوكبي» تاريخي فقط؛ فلا علاقة للسديم بالكواكب.',
      'ينتظر الشمس مصير مشابه بعد نحو 5 مليارات سنة.',
      'من أقرب السدم الكوكبية إلى الأرض.'
    ]
  };
  const INFO_KUIPER = {
    id: 'kuiper', kind: 'belt', name: 'حزام كايبر', en: 'Kuiper Belt', color: '#9fc4e8', type: 'منطقة أجرام جليدية خلف نبتون',
    desc: 'قرص هائل من الأجرام الجليدية يمتد خلف مدار نبتون، وهو مخزن مذنبات قصيرة الدور وموطن بلوتو.',
    stats: [['البعد عن الشمس', 'نحو 30 إلى 50 وحدة فلكية'], ['أشهر أجرامه', 'بلوتو، هاوميا، ماكيماكي'], ['الكتلة الكلية', 'أقل بكثير من كتلة الأرض'], ['النوع', 'قرص جليدي']],
    facts: [
      'كيف نشأ؟ هو من بقايا القرص الذي تكوّنت منه الكواكب قبل 4.6 مليار سنة؛ لم تتجمع مادته في كوكب بسبب الجاذبية الضعيفة وتأثير نبتون.',
      'اكتُشف أول جرم فيه عام 1992، بعد أن توقع وجوده فلكيون مثل كايبر وإدجورث.',
      'مسبار نيو هورايزنز مرّ ببلوتو عام 2015 ثم بالجرم أروكوث عام 2019.',
      'أجرامه مكونة من الجليد (ماء وميثان وأمونيا) والصخر.'
    ]
  };
  const INFO_SGRA = {
    id: 'sgra', kind: 'blackhole', name: 'القوس A*', en: 'Sagittarius A*', color: '#ff9a4a', type: 'ثقب أسود فائق الكتلة — قلب مجرتنا',
    desc: 'الثقب الأسود الهائل القابع في مركز مجرة درب التبانة، تدور حوله نجوم بسرعات هائلة. صوّره تلسكوب أفق الحدث ونُشرت صورته في 12 مايو 2022.',
    stats: [['الكتلة', 'نحو 4.3 مليون كتلة شمسية'], ['المسافة', 'نحو 26,000 سنة ضوئية'], ['نصف قطر الأفق', 'نحو 12 مليون كم'], ['النوع', 'ثقب أسود فائق الكتلة']],
    facts: [
      'ثقب أسود: منطقة جاذبيتها شديدة حتى إن ما يتجاوز «أفق الحدث» لا يستطيع الإفلات منها، حتى الضوء.',
      'كيف نشأ؟ لا يُعرف تماماً؛ يُرجَّح أنه نما من «بذرة» ثقب أسود أصغر عبر الاندماجات وابتلاع الغاز على مدى مليارات السنين.',
      'ثبت وجوده من تتبّع مدارات نجوم قريبة (نجوم S) على مدى عقود، ونال رايندهارد غنزل وأندريا غيز جائزة نوبل عام 2020 على ذلك.',
      'رغم ضخامته، هو هادئ نسبياً؛ يبتلع القليل من الغاز فقط.'
    ]
  };
  const INFO_CYG = {
    id: 'cygx1', kind: 'blackhole', name: 'العوّاء X-1', en: 'Cygnus X-1', color: '#7fb4ff', type: 'ثقب أسود نجمي الكتلة',
    desc: 'من أوائل الأجرام التي أُجمع على أنها ثقب أسود، يلتهم الغاز من نجم عملاق أزرق مرافق فيُطلق أشعة سينية قوية.',
    stats: [['الكتلة', 'نحو 21 كتلة شمسية'], ['المسافة', 'نحو 7,200 سنة ضوئية'], ['النجم المرافق', 'HDE 226868 (عملاق أزرق)'], ['النوع', 'ثقب أسود نجمي']],
    facts: [
      'كيف نشأ؟ من لبّ نجم هائل الكتلة انهار على نفسه في نهاية حياته بعد انفجار مستعر أعظم.',
      'اكتُشف كمصدر أشعة سينية عام 1964، وحُدّد أنه ثقب أسود مرشح عام 1971.',
      'ارتبط باسمه رهان شهير بين ستيفن هوكينغ وكيب ثورن عام 1974؛ وأقرّ هوكينغ بالخسارة عام 1990.',
      'يدور هو والنجم المرافق حول مركز كتلتهما كل نحو 5.6 أيام.'
    ]
  };
  const INFO_M87 = {
    id: 'm87', kind: 'blackhole', name: 'M87*', en: 'Messier 87*', color: '#ffbd7a', type: 'ثقب أسود فائق الكتلة',
    desc: 'أول ثقب أسود في التاريخ يُصوَّر مباشرة؛ نشر تلسكوب أفق الحدث صورته في 10 أبريل 2019. يقع في قلب المجرة العملاقة M87.',
    stats: [['الكتلة', 'نحو 6.5 مليار كتلة شمسية'], ['المسافة', 'نحو 55 مليون سنة ضوئية'], ['عرض ظله', 'يفوق المجموعة الشمسية'], ['النوع', 'ثقب أسود فائق الكتلة']],
    facts: [
      'كيف نشأ؟ تكوّن على الأرجح عبر اندماج ثقوب سوداء أصغر وتغذية مستمرة بالغاز في قلب المجرة عبر مليارات السنين.',
      'يطلق نفاثاً نسبياً من الجسيمات بطول آلاف السنين الضوئية يمتد عبر المجرة.',
      'الحلقة المضيئة في الصورة هي غاز ساخن يدور حول الثقب، والبقعة المظلمة وسطها «ظل» الأفق.',
      'يعادل حجم أفقه تقريباً حجم مجموعتنا الشمسية بأكملها.'
    ]
  };
  const BH_LIST = [
    { info: INFO_SGRA, pos: [640, -110, -960], r: 34, tilt: 0.28, roll: 0.15 },
    { info: INFO_M87, pos: [-760, 260, 880], r: 56, tilt: 0.38, roll: -0.2 },
    { info: INFO_CYG, pos: [-1000, -120, -420], r: 18, tilt: 0.22, roll: 0.3 }
  ];

  const BH_VERT = 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const BH_FRAG = [
    'varying vec2 vP; uniform float uTime; uniform float uIn; uniform float uOut;',
    'void main(){',
    '  float r = length(vP); float t = clamp((r - uIn) / (uOut - uIn), 0.0, 1.0);',
    '  float a = atan(vP.y, vP.x);',
    '  float s1 = sin(a * 6.0 - uTime * 2.2 / (0.4 + t) + t * 14.0) * 0.5 + 0.5;',
    '  float s2 = sin(a * 17.0 - uTime * 3.1 / (0.4 + t) - t * 30.0) * 0.5 + 0.5;',
    '  float dens = mix(s1, s2, 0.5);',
    '  float fall = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.55, 1.0, t));',
    '  vec3 col = mix(vec3(1.0, 0.93, 0.78), vec3(1.0, 0.55, 0.16), smoothstep(0.0, 0.35, t));',
    '  col = mix(col, vec3(0.45, 0.12, 0.04), smoothstep(0.3, 1.0, t));',
    '  float dop = 0.55 + 0.45 * cos(a - 0.6);',
    '  float I = (0.55 + 0.6 * dens) * fall * dop * (1.6 - t);',
    '  gl_FragColor = vec4(col * I, I);',
    '}'
  ].join('\n');

  let PHOTON_TEX = null;
  function getPhotonRingTex() {
    if (PHOTON_TEX) return PHOTON_TEX;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(0.34, 'rgba(0,0,0,0)');
    gr.addColorStop(0.39, 'rgba(255,214,160,0.95)');
    gr.addColorStop(0.43, 'rgba(255,150,70,0.45)');
    gr.addColorStop(0.6, 'rgba(255,120,40,0.08)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    PHOTON_TEX = canvasToTexture(c, true);
    return PHOTON_TEX;
  }

  /** يسجّل جرماً إضافياً (سديم/ثقب أسود/حزام) كيانّاً قابلاً للتحديد مع لوحة معلومات. */
  function registerInfoEntity(def, node, o) {
    const S = solar;
    const hit = new THREE.Mesh(SPHERE_LOW, HIT_MAT);
    hit.scale.setScalar(o.hitR);
    hit.userData.id = def.id;
    node.add(hit);
    S.pickables.push(hit);
    const ent = {
      id: def.id, kind: def.kind, data: def, color: def.color, deep: !!o.k, radius: o.radius * (o.k || 1), node: node,
      moons: [], sats: [], focusDist: o.focusDist * (o.k || 1), minDist: o.minDist * (o.k || 1)
    };
    ENT[def.id] = ent;
    ENT_LIST.push(ent);
    return ent;
  }

  /* المسافات بين مدارات الكواكب (وحدة فلكية) لحساب أقرب جار */
  const PLANET_AU = {};
  Object.keys(Astro.ELEMENTS).forEach(function (k) { PLANET_AU[k] = Astro.ELEMENTS[k].a; });
  const AU_MKM = 149.598;
  function fmtMkm(v) { return v >= 1000 ? (v / 1000).toFixed(2) + ' مليار كم' : v.toFixed(1) + ' مليون كم'; }
  function fmtLight(mkm) {
    const sec = mkm * 1e6 / 299792.458;
    return sec < 3600 ? (sec / 60).toFixed(1) + ' دقيقة' : (sec / 3600).toFixed(1) + ' ساعة';
  }
  function neighborInfo(id) {
    if (!(id in PLANET_AU)) return null;
    const ids = Object.keys(PLANET_AU).sort(function (a, b) { return PLANET_AU[a] - PLANET_AU[b]; });
    const i = ids.indexOf(id), a = PLANET_AU[id];
    const name = function (k) { return ENT[k] ? ENT[k].data.name : k; };
    const inner = i > 0 ? ids[i - 1] : null, outer = i < ids.length - 1 ? ids[i + 1] : null;
    const dIn = inner ? (a - PLANET_AU[inner]) * AU_MKM : Infinity;
    const dOut = outer ? (PLANET_AU[outer] - a) * AU_MKM : Infinity;
    const near = dIn <= dOut ? inner : outer, dNear = Math.min(dIn, dOut);
    const el = Astro.ELEMENTS[id];
    const ph = Astro.PHYSICAL[id];
    const rotH = Math.abs(ph.rotationHours);
    const stats = [
      ['القطر الفيزيائي', Astro.fmtNum(ph.diameterKm, 0) + ' كم (' + (ph.diameterKm / Astro.PHYSICAL.earth.diameterKm).toFixed(2) + ' × الأرض)'],
      ['دوران حول محوره', (rotH < 72 ? rotH.toFixed(2) + ' ساعة' : (rotH / 24).toFixed(2) + ' يوماً') + (ph.rotationHours < 0 ? ' (رجعي)' : '')],
      ['متوسط البعد عن الشمس', el.a.toFixed(2) + ' و.ف (' + fmtMkm(el.a * AU_MKM) + ')'],
      ['الانحراف المركزي', el.e.toFixed(4)],
      ['ميل المدار عن مسير الشمس', Math.abs(el.I).toFixed(2) + '°'],
      ['الدورة المدارية', el.periodYears < 2 ? (el.periodYears * 365.25).toFixed(0) + ' يوماً' : el.periodYears.toFixed(1) + ' سنة'],
      ['أقرب كوكب (مداراً)', name(near) + ' — ' + fmtMkm(dNear)]
    ];
    const facts = [];
    if (inner) facts.push('أقرب مسافة تفصل مداره عن مدار ' + name(inner) + ' (الأقرب للشمس): نحو ' + fmtMkm(dIn) + '، أي مسافة يقطعها الضوء في نحو ' + fmtLight(dIn) + '.');
    if (outer) facts.push('أقرب مسافة تفصل مداره عن مدار ' + name(outer) + ' (الأبعد عن الشمس): نحو ' + fmtMkm(dOut) + '، أي مسافة يقطعها الضوء في نحو ' + fmtLight(dOut) + '.');
    facts.push('هذه أقل مسافة ممكنة تقريباً بين المدارين؛ تتغير المسافة الفعلية دائماً لأن الكواكب تدور بسرعات مختلفة، وقد تصبح أكبر بكثير حين يقع كوكبان على جانبين متقابلين من الشمس.');
    return { stats: stats, facts: facts };
  }

  function valueNoise(seed) {
    const perm = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) perm[i] = Math.random();
    function h(ix, iy) { return perm[((ix * 73 + iy * 151 + seed * 37) & 1023 + 1024) & 1023]; }
    function sm(t) { return t * t * (3 - 2 * t); }
    function n2(x, y) {
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = sm(x - x0), fy = sm(y - y0);
      const a = h(x0, y0), b = h(x0 + 1, y0), c = h(x0, y0 + 1), d = h(x0 + 1, y0 + 1);
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
    }
    return function fbm(x, y) {
      let v = 0, amp = 0.5, f = 1;
      for (let o = 0; o < 5; o++) { v += amp * n2(x * f, y * f); amp *= 0.5; f *= 2.03; }
      return v;
    };
  }

  function makeNebulaCanvas(colA, colB, seed) {
    const S = IS_MOBILE ? 192 : 256;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    const img = g.createImageData(S, S);
    const fbm = valueNoise(seed), fbm2 = valueNoise(seed + 11);
    const A = new THREE.Color(colA), B = new THREE.Color(colB);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const nx = x / S * 2 - 1, ny = y / S * 2 - 1;
        const d = Math.sqrt(nx * nx + ny * ny);
        const fall = Math.pow(clamp(1 - d, 0, 1), 1.25);
        const wx = nx + (fbm2(x * 0.02, y * 0.02) - 0.5) * 0.5, wy = ny + (fbm2(x * 0.02 + 7, y * 0.02) - 0.5) * 0.5;
        const n = fbm(wx * 2.6 + 3, wy * 2.6 + 3);
        const v = clamp((n - 0.36) * 2.4, 0, 1) * fall;
        const k = clamp(fbm2(wx * 3 + 1, wy * 3) * 1.4, 0, 1);
        const knot = Math.pow(clamp((fbm(wx * 7, wy * 7) - 0.6) * 4, 0, 1), 2) * fall;
        const p = (y * S + x) * 4;
        const L = v + knot * 0.6;
        img.data[p] = clamp((A.r + (B.r - A.r) * k) * 255 * (0.6 + knot), 0, 255);
        img.data[p + 1] = clamp((A.g + (B.g - A.g) * k) * 255 * (0.6 + knot), 0, 255);
        img.data[p + 2] = clamp((A.b + (B.b - A.b) * k) * 255 * (0.6 + knot), 0, 255);
        img.data[p + 3] = clamp(L * 255, 0, 255);
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function buildDeepSpace() {
    const S = solar;
    const root = new THREE.Group();
    root.scale.setScalar(DEEP_F);        // السدم والثقوب السوداء تبقى بعيدة بنفس نسبتها السابقة إلى المجموعة
    S.scene.add(root);
    S.deepRoot = root; S.deepOn = true;
    const spinners = [], rocks = [], bhMats = [];

    // نجوم لامعة إضافية (طبقة ثانية أكبر حجماً وأقل عدداً)
    S.stars2 = createStars(IS_MOBILE ? 260 : 700, 1000, 1650, 7.5);
    S.scene.add(S.stars2);               // طبقة النجوم تتبع الكاميرا (لا نهائية البعد)

    // السدم: صور المستخدم إن وُجدت وإلا بديل برمجي
    const NEB = [
      { key: 'nebula1', dir: [0.8, 0.25, -0.55], size: 760, cols: [0xff6f91, 0x6a5cff], op: 0.8, seed: 3, info: INFO_ORION },
      { key: 'nebula2', dir: [-0.7, 0.35, -0.6], size: 900, cols: [0xffa347, 0xd8332a], op: 0.75, seed: 9, info: INFO_CARINA },
      { key: 'nebula3', dir: [-0.2, -0.45, 0.88], size: 820, cols: [0x5fd0ff, 0xff7a3a], op: 0.7, seed: 17, info: INFO_CRAB },
      { key: 'nebula4', dir: [0.45, 0.6, 0.65], size: 700, cols: [0x6dffb4, 0x1d8aa8], op: 0.7, seed: 23, info: INFO_HELIX }
    ];
    NEB.forEach(function (n) {
      let tex = getTex(n.key);
      if (!tex) {
        tex = canvasToTexture(makeNebulaCanvas(n.cols[0], n.cols[1], n.seed), true);
        Assets.markProcedural(n.key);
      }
      const grp = new THREE.Group();
      V1.set(n.dir[0], n.dir[1], n.dir[2]).normalize().multiplyScalar(1350);
      grp.position.copy(V1);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: n.op, depthWrite: false, blending: THREE.AdditiveBlending, rotation: rand(0, TAU) });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(n.size, n.size, 1);
      sp.renderOrder = -5;
      grp.add(sp);
      root.add(grp);
      registerInfoEntity(n.info, grp, { radius: n.size * 0.35, hitR: n.size * 0.28, focusDist: n.size * 0.95, minDist: n.size * 0.15, k: DEEP_F });
    });

    // ثقوب سوداء: قرص تراكم دوّار + حلقة فوتونية + أفق مظلم
    BH_LIST.forEach(function (b) {
      const grp = new THREE.Group();
      grp.position.set(b.pos[0], b.pos[1], b.pos[2]);
      const r = b.r;
      grp.add(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.MeshBasicMaterial({ color: 0x000000 })));
      const tilt = new THREE.Group();
      tilt.rotation.set(b.tilt, 0, b.roll);
      const diskMat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uIn: { value: r * 1.9 }, uOut: { value: r * 5.4 } },
        vertexShader: BH_VERT, fragmentShader: BH_FRAG,
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
      });
      const disk = new THREE.Mesh(new THREE.RingGeometry(r * 1.9, r * 5.4, 96, 1), diskMat);
      disk.rotation.x = -Math.PI / 2;
      tilt.add(disk);
      grp.add(tilt);
      bhMats.push(diskMat);
      const ringSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: getPhotonRingTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.95 }));
      ringSp.scale.set(r * 7.6, r * 7.6, 1);
      grp.add(ringSp);
      grp.add(createGlowSprite(0xff9a4a, r * 11, 0.22));
      root.add(grp);
      registerInfoEntity(b.info, grp, { radius: r * 3, hitR: r * 2.6, focusDist: r * 9.5, minDist: r * 3.2, k: DEEP_F });
    });

    // حزام كايبر خلف نبتون: نقاط جليدية خافتة
    let maxOrbit = 0;
    BODIES.forEach(function (b) { if (b.orbit > maxOrbit) maxOrbit = b.orbit; });
    if (maxOrbit > 0) {
      const N = IS_MOBILE ? 1000 : 2200;
      const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
      const c = new THREE.Color();
      for (let i = 0; i < N; i++) {
        const a = Math.random() * TAU, r = maxOrbit * (1.03 + Math.pow(Math.random(), 1.4) * 0.65);   // 30–50 و.ف
        const inc = gauss() * (Math.random() < 0.4 ? 2 : 11) * Math.PI / 180;   // ميول مدارية: عدد أقل بميل صغير وأكثرية بميل أكبر، فالحزام قرص سميك كالكعكة وليس شريحة رفيعة
        pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.sin(inc) * r; pos[i * 3 + 2] = -Math.sin(a) * r;
        c.setHSL(0.57, 0.35, rand(0.62, 0.92));
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const kuiper = new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.6, map: DOT_TEX, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: false }));
      kuiper.frustumCulled = false;
      S.root.add(kuiper);
      spinners.push({ rotation: kuiper.rotation, k: 0.02 });
      const kn = new THREE.Group();
      kn.position.set(maxOrbit * 1.45, 0, 0);
      S.root.add(kn);
      registerInfoEntity(INFO_KUIPER, kn, { radius: maxOrbit * 0.25, hitR: maxOrbit * 0.2, focusDist: maxOrbit * 0.55, minDist: maxOrbit * 0.1 });
    }

    // كويكبات كبيرة غير منتظمة تدور في الحزام الرئيسي
    const belt = EX.belt;
    const rockTex = getTex('asteroid');
    const rockMat = new THREE.MeshStandardMaterial({ color: rockTex ? 0xffffff : 0x8a8176, map: rockTex || null, roughness: 1, metalness: 0, flatShading: !rockTex });
    for (let i = 0; i < (IS_MOBILE ? 8 : 16); i++) {
      const geo = new THREE.IcosahedronGeometry(1, 2);
      const p = geo.attributes.position, v = new THREE.Vector3();
      const nf = valueNoise(40 + i);
      for (let k = 0; k < p.count; k++) {
        v.fromBufferAttribute(p, k).normalize();
        const m = 0.72 + nf(v.x * 2.2 + 5, v.y * 2.2 + v.z * 1.7) * 0.7;
        v.multiplyScalar(m);
        p.setXYZ(k, v.x, v.y * 0.8, v.z);
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, rockMat);
      const sc = rand(0.35, 1.1) * 3;
      m.scale.setScalar(sc);
      const rr = rand(belt.inner, belt.outer), a0 = rand(0, TAU);
      m.position.set(Math.cos(a0) * rr, gauss() * belt.thickness * 0.3, -Math.sin(a0) * rr);
      S.root.add(m);
      rocks.push({ m: m, r: rr, a: a0, sp: belt.speed * rand(0.8, 1.2) * 0.6, spin: new THREE.Vector3(rand(-0.4, 0.4), rand(-0.4, 0.4), rand(-0.4, 0.4)) });
    }

    S.deep = {
      update: function (t) {
        for (let i = 0; i < bhMats.length; i++) bhMats[i].uniforms.uTime.value += t;
        for (let i = 0; i < spinners.length; i++) {
          const sp = spinners[i];
          sp.rotation.y += (sp.k || 0.012) * t;
        }
        for (let i = 0; i < rocks.length; i++) {
          const r = rocks[i];
          r.a -= r.sp * t * 0.1;
          r.m.position.x = Math.cos(r.a) * r.r;
          r.m.position.z = -Math.sin(r.a) * r.r;
          r.m.rotation.x += r.spin.x * t * 0.2; r.m.rotation.y += r.spin.y * t * 0.2; r.m.rotation.z += r.spin.z * t * 0.2;
        }
      }
    };
  }

  /* ---------- التسميات وقائمة الأجرام ---------- */
  function buildLabels() {
    const layer = $('labels-layer');
    layer.textContent = '';
    solar.labels = [];
    ENT_LIST.forEach(function (ent) {
      const elm = document.createElement('div');
      elm.className = 'body-label' + (ent.kind === 'moon' ? ' is-moon' : '');
      elm.textContent = ent.data.name;
      elm.style.display = 'none';
      elm.addEventListener('click', function (e) { e.stopPropagation(); selectEntity(ent.id); });
      layer.appendChild(elm);
      solar.labels.push({ ent: ent, el: elm, visible: false });
    });
  }

  function buildNav() {
    const nav = $('planet-nav');
    nav.textContent = '';
    ENT_LIST.forEach(function (ent) {
      if (ent.kind === 'moon') return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-btn';
      btn.dataset.id = ent.id;
      const dot = document.createElement('span');
      dot.className = 'nav-btn__dot';
      dot.style.setProperty('--c', ent.color);
      const txt = document.createElement('span');
      txt.textContent = ent.data.name;
      btn.appendChild(dot);
      btn.appendChild(txt);
      btn.addEventListener('click', function () { selectEntity(ent.id); });
      nav.appendChild(btn);
    });
  }

  function setNavActive(id) {
    const list = $('planet-nav').querySelectorAll('.nav-btn');
    for (let i = 0; i < list.length; i++) list[i].classList.toggle('is-active', list[i].dataset.id === id);
    const act = $('planet-nav').querySelector('.nav-btn.is-active');
    if (act && act.scrollIntoView) { try { act.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) { /* تجاهل */ } }
  }

  function refreshLabelSelection() {
    solar.labels.forEach(function (l) { l.el.classList.toggle('is-selected', l.ent.id === state.selectedId); });
  }

  /* ========================================================================
     10. نظام الكاميرا
     ======================================================================== */
  const cam = {
    ent: null, flying: false, follow: false, atOverview: false, t: 0, dur: 2.4, dist: 20, arc: 0,
    fromPos: new THREE.Vector3(), fromTarget: new THREE.Vector3(), dir: new THREE.Vector3(),
    toPos: new THREE.Vector3(), toTarget: new THREE.Vector3(), last: new THREE.Vector3(),
    u0: new THREE.Vector3(), u1: new THREE.Vector3(), d0: 1
  };

  function setupControls() {
    const c = new THREE.OrbitControls(solar.camera, solar.canvas);
    c.enableDamping = true;
    c.dampingFactor = 0.07;
    c.rotateSpeed = 0.55;
    c.zoomSpeed = 1.5;
    c.enablePan = false;
    c.minDistance = SUN_R * 1.3;
    c.maxDistance = OVERVIEW_R * 9;
    c.addEventListener('start', function () { cam.atOverview = false; hideHint(); });
    solar.controls = c;
  }

  function overviewDistance() {
    const S = solar;
    const tanV = Math.tan(deg(S.camera.fov / 2));
    return OVERVIEW_R / (tanV * Math.min(1, S.w / S.h)) * 1.06;
  }

  function getOverviewPos(out) { return out.copy(OVERVIEW_DIR).multiplyScalar(overviewDistance()); }

  function entityPos(ent, out) { return ent.node.getWorldPosition(out); }

  function startFlight(ent, dur) {
    const S = solar;
    cam.ent = ent; cam.flying = true; cam.follow = false; cam.t = 0; cam.dur = dur;
    cam.atOverview = false;
    cam.fromPos.copy(S.camera.position);
    cam.fromTarget.copy(S.controls.target);
    S.controls.enabled = false;
    if (ent) {
      entityPos(ent, V1);
      cam.dir.copy(S.camera.position).sub(V1);
      if (cam.dir.lengthSq() < 1e-4) cam.dir.set(0, 0.4, 1);
      cam.dir.normalize();
      cam.dir.y = clamp(cam.dir.y, -0.6, 0.85);
      cam.dir.normalize();
      cam.dist = ent.focusDist;
      /* شاشة طولية (هاتف): العرض المرئي أضيق من الارتفاع فتخرج الكواكب الكبيرة (المشتري، زحل بحلقاته) عن الشاشة.
         نبعد الكاميرا بالقدر الذي يجعل عرض الجرم ≤ نحو 84% من عرض الشاشة. الحاسوب (شاشة عريضة) لا يتأثر. */
      if (!ent.deep && ['comet', 'belt', 'galaxy', 'nebula', 'blackhole'].indexOf(ent.kind) < 0 && ent.data && ent.data.radius > 0) {
        const asp = S.w / Math.max(1, S.h);
        if (asp < 0.95) {
          const Rv = ent.radius * (ent.data.ring ? ent.data.ring.outer / ent.data.radius : 1);
          const need = Rv / (0.42 * Math.tan(S.camera.fov * Math.PI / 360) * asp);
          if (isFinite(need) && need > cam.dist) cam.dist = need;
        }
      }
      V2.copy(cam.dir).multiplyScalar(cam.dist).add(V1);
    } else {
      cam.dist = 0;
      getOverviewPos(V2);
    }
    cam.arc = 0;
    // رحلة لوغاريتمية: المسافة عن الهدف تتغير بنسبة ثابتة (كما تُدرَك العين) مع ابتعاد تلقائي في الرحلات الطويلة ثم اقتراب
    cam.d0 = Math.max(cam.fromPos.distanceTo(cam.fromTarget), 1e-3);
    cam.u0.copy(cam.fromPos).sub(cam.fromTarget).divideScalar(cam.d0);
    const tgt = ent ? V1 : V3.set(0, 0, 0);
    const travel = tgt.distanceTo(cam.fromTarget);
    const d1 = ent ? cam.dist : V2.length();
    cam.dur = Math.min(dur * (1 + 0.35 * Math.log10(1 + travel / (cam.d0 + d1))), 8);
  }

  function flyToOverview(dur) { startFlight(null, dur || 2.6); }

  function updateCamera(dt) {
    const S = solar, c = S.camera;
    if (cam.flying) {
      cam.t += dt / cam.dur;
      const k = Math.min(1, cam.t), e = easeInOut(k);
      if (cam.ent) {
        entityPos(cam.ent, cam.toTarget);
        cam.toPos.copy(cam.dir).multiplyScalar(cam.dist).add(cam.toTarget);
      } else {
        cam.toTarget.set(0, 0, 0);
        getOverviewPos(cam.toPos);
      }
      S.controls.target.lerpVectors(cam.fromTarget, cam.toTarget, e);
      // الاتجاه: استيفاء كروي تقريبي، المسافة: لوغاريتمية مع ابتعاد أقصاه نصف طول الرحلة
      const rel = V3.copy(cam.toPos).sub(cam.toTarget);
      const d1 = Math.max(rel.length(), 1e-3);
      cam.u1.copy(rel).divideScalar(d1);
      if (cam.u0.dot(cam.u1) < -0.98) cam.u1.add(V4.set(0.05, 0.1, 0.02)).normalize();
      const u = V4.copy(cam.u0).lerp(cam.u1, e).normalize();
      const travel = cam.toTarget.distanceTo(cam.fromTarget);
      const l0 = Math.log(cam.d0), l1 = Math.log(d1);
      const peak = Math.max(cam.d0, d1, 0.5 * travel);
      const bump = Math.log(peak / Math.max(cam.d0, d1));   // ابتعاد إضافي فقط حين تكون الرحلة أطول من المسافتين
      const D = Math.exp(l0 + (l1 - l0) * e + bump * Math.sin(Math.PI * e));
      c.position.copy(u).multiplyScalar(D).add(S.controls.target);
      c.lookAt(S.controls.target);
      if (k >= 1) {
        cam.flying = false;
        cam.follow = !!cam.ent;
        cam.atOverview = !cam.ent;
        cam.last.copy(cam.toTarget);
        S.controls.enabled = true;
        if (cam.ent && cam.ent.deep) assignDeepLayers(cam.ent.id);   // تثبيت بقية الأجرام العميقة بعد الوصول فقط
        S.controls.minDistance = cam.ent ? cam.ent.minDist : SUN_R * 1.3;
        S.controls.maxDistance = cam.ent ? Math.max(OVERVIEW_R * 9, cam.ent.focusDist * 3) : OVERVIEW_R * 9;   // كي لا تُدفع الكاميرا إلى داخل السديم/المجرة البعيدة
        S.controls.update();
      }
    } else {
      if (cam.follow && cam.ent) {
        entityPos(cam.ent, V1);
        V2.copy(V1).sub(cam.last);
        c.position.add(V2);
        S.controls.target.add(V2);
        cam.last.copy(V1);
      }
      S.controls.update();
    }
  }

  /** يزيح الصورة جانباً كي لا تغطي لوحة المعلومات الجرم المحدد. */
  function computeShift(open) {
    const S = solar;
    S.targetShiftX = 0; S.targetShiftY = 0;
    if (!open || panelCollapsed) return;
    const panel = $('info-panel');
    if (window.innerWidth <= 820) S.targetShiftY = Math.min(panel.offsetHeight, S.h * 0.6) / 2;
    else S.targetShiftX = (panel.offsetWidth + 32) / 2;
  }

  function updateViewOffset(dt) {
    const S = solar, k = Math.min(1, dt * 6);
    S.shiftX += (S.targetShiftX - S.shiftX) * k;
    S.shiftY += (S.targetShiftY - S.shiftY) * k;
    if (S.targetShiftX === 0 && S.targetShiftY === 0 && Math.abs(S.shiftX) < 0.3 && Math.abs(S.shiftY) < 0.3) {
      if (S.viewOffsetOn) { S.camera.clearViewOffset(); S.viewOffsetOn = false; }
      S.shiftX = 0; S.shiftY = 0;
    } else {
      S.camera.setViewOffset(S.w, S.h, -S.shiftX, S.shiftY, S.w, S.h);
      S.viewOffsetOn = true;
    }
  }

  /** يكبّر مناطق النقر عن بُعد لتسهّل اختيار الأجرام الصغيرة. */
  function updateHitScales() {
    const S = solar, pxK = Math.tan(deg(S.camera.fov / 2)) / (S.h / 2);
    for (let i = 0; i < ENT_LIST.length; i++) {
      const ent = ENT_LIST[i];
      if (!ent.hit || !ent.hitPx) continue;
      ent.hit.getWorldPosition(V1);
      const d = S.camera.position.distanceTo(V1);
      ent.hit.scale.setScalar(Math.max(ent.hitBase, d * pxK * ent.hitPx / (ent.f || 1)));
    }
  }

  function updateLabels() {
    const S = solar, tanV = Math.tan(deg(S.camera.fov / 2));
    for (let i = 0; i < S.labels.length; i++) {
      const lb = S.labels[i], ent = lb.ent;
      const cm = (ent.deep && S.deepFocusId && ent.id !== S.deepFocusId) ? S.frozenCam : S.camera;
      let show = S.labelsOn && !(ent.deep && !S.deepOn);
      let sx = 0, sy = 0;
      if (show && ent.kind === 'moon' && state.selectedId !== ent.id && state.selectedId !== ent.data.parent) {
        entityPos(ent, V1);
        if (cm.position.distanceTo(V1) > 22 * (ent.f || 1)) show = false;
      }
      if (show) {
        entityPos(ent, V1);
        const dist = cm.position.distanceTo(V1);
        V3.copy(V1).applyMatrix4(cm.matrixWorldInverse);
        V2.copy(V1).project(cm);
        if (V3.z > 0) {
          show = false;
        } else {
          sx = (V2.x * 0.5 + 0.5) * S.w;
          sy = (-V2.y * 0.5 + 0.5) * S.h;
          if (sx < -60 || sx > S.w + 60 || sy < -40 || sy > S.h + 40) {
            show = false;
          } else {
            sy -= clamp(ent.radius / (dist * tanV) * (S.h / 2), 0, S.h * 0.4) + 10;
          }
        }
      }
      if (show !== lb.visible) { lb.visible = show; lb.el.style.display = show ? '' : 'none'; }
      if (show) lb.el.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) translate(-50%,-100%)';
    }
  }

  /** near/far للمجموعة تُحسبان كل إطار من أقرب سطح، لأن النسبة بين أصغر وأكبر مسافة تتجاوز 10^11. */
  function updateClipPlanes() {
    const S = solar, cp = S.camera.position;
    let dmin = Infinity;
    for (let i = 0; i < S.planetEnts.length; i++) {
      const e = S.planetEnts[i];
      const d = cp.distanceTo(e.pivot.position) - e.radius * (e.data.ring ? e.data.ring.outer / e.data.radius : 1.02);
      if (d < dmin) dmin = d;
    }
    for (let i = 0; i < S.moonEnts.length; i++) {
      const e = S.moonEnts[i];
      e.node.getWorldPosition(V1);
      const d = cp.distanceTo(V1) - e.radius * 1.05;
      if (d < dmin) dmin = d;
    }
    if (ENT.comet) { ENT.comet.node.getWorldPosition(V1); const dc = cp.distanceTo(V1) - ENT.comet.radius; if (dc < dmin) dmin = dc; }
    if (cam.ent && !cam.ent.deep && cam.ent.node) { cam.ent.node.getWorldPosition(V1); const dc = cp.distanceTo(V1) - cam.ent.radius; if (dc < dmin) dmin = dc; }
    const jr = !!(S.journey && S.journey.isActive());
    S.near = clamp(dmin * 0.1, 1e-5, 1e7);
    S.far = cp.length() + (jr ? 200 : 60) * K;
  }

  /** ثلاث مراحل بنفس الكاميرا (دون تغيير اتجاهها): (1) السماء والنجوم، (2) الفضاء العميق، (3) المجموعة الشمسية. */
  function renderSolar() {
    const S = solar, r = S.renderer, c = S.camera;
    updateClipPlanes();
    r.clear();
    c.near = 10; c.far = 1e11; c.updateProjectionMatrix();
    // الخلفية (السماء والنجوم): بكاميرا لا تدور ولا تتحرك، فلا تتحرك على الشاشة أبداً
    const bg = S.bgCam;
    // السماء البعيدة تتبع دوران الكاميرا بنسبة صغيرة جداً: شبه ثابتة، لكن بإحساس البعد (لا تبدو طبقة أمام الكواكب). 0 = ثابتة تماماً، 1 = سماء حقيقية
    bg.quaternion.identity().slerp(c.quaternion, BG_FOLLOW);
    bg.updateMatrixWorld(true);
    bg.projectionMatrix.copy(c.projectionMatrix);
    bg.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    bg.layers.set(2);
    r.render(S.scene, bg);
    r.clearDepth();
    // أجرام عميقة غير محددة (أثناء التركيز على جرم عميق): من اللقطة المجمّدة فلا تتحرك مع الدوران
    if (S.deepFocusId) {
      const fz = S.frozenCam;
      let d3 = Infinity;
      for (let i = 0; i < ENT_LIST.length; i++) {
        const e = ENT_LIST[i];
        if (!e.deep || e.id === S.deepFocusId) continue;
        e.node.getWorldPosition(V1);
        const d = fz.position.distanceTo(V1) - e.radius;
        if (d < d3) d3 = d;
      }
      c.near = clamp(d3 * 0.05, 10, 1e9); c.far = 1e11; c.updateProjectionMatrix();
      fz.projectionMatrix.copy(c.projectionMatrix);
      fz.projectionMatrixInverse.copy(c.projectionMatrixInverse);
      fz.layers.set(3);
      r.render(S.scene, fz);
      r.clearDepth();
    }
    let dd = Infinity;
    for (let i = 0; i < ENT_LIST.length; i++) {
      const e = ENT_LIST[i];
      if (!e.deep || (S.deepFocusId && e.id !== S.deepFocusId)) continue;
      e.node.getWorldPosition(V1);
      const d = c.position.distanceTo(V1) - e.radius;
      if (d < dd) dd = d;
    }
    c.near = clamp(dd * 0.05, 10, 1e9); c.far = 1e11; c.updateProjectionMatrix();
    c.layers.set(1);
    r.render(S.scene, c);
    r.clearDepth();
    c.near = S.near; c.far = S.far; c.updateProjectionMatrix();
    c.layers.set(0);
    r.render(S.scene, c);
  }

  /** علامات الكواكب: تظهر فقط حين يكون الجرم أصغر من نقطة على الشاشة. */
  function updateMarkers() {
    const S = solar, pxW = 2 * Math.tan(deg(S.camera.fov / 2)) / S.h;
    const mlist = ENT.comet ? S.planetEnts.concat([ENT.comet]) : S.planetEnts;
    for (let i = 0; i < mlist.length; i++) {
      const ent = mlist[i];
      if (!ent.marker) continue;
      (ent.pivot || ent.node).getWorldPosition(V1);
      const d = S.camera.position.distanceTo(V1) * pxW;       // حجم البكسل بوحدات المشهد
      const bodyPx = (ent.radius * 2) / d;
      const on = bodyPx < 8;
      if (on !== ent.marker.visible) ent.marker.visible = on;
      if (on) ent.marker.scale.setScalar(d * (ent.kind === 'star' ? 14 : 9) / (ent.f || 1));
    }
  }

  /** مدى خريطة الظل يتبع الكوكب المحدد (المقياس الحقيقي يجعل المدى الكامل خشناً جداً). */
  let lastShadowFar = 0;
  function updateShadowRange() {
    const S = solar;
    if (!ENABLE_SHADOWS || !S.sunLight.shadow) return;
    const ent = state.selectedId ? ENT[state.selectedId] : null;
    let far = 33 * K, near = 1;
    if (ent && ent.node && ent.kind !== 'star') {
      ent.node.getWorldPosition(V1);
      let dS = V1.length();
      if (ent.kind === 'moon' && ENT[ent.data.parent]) { ENT[ent.data.parent].node.getWorldPosition(V1); dS = V1.length(); }
      far = dS + 40; near = Math.max(1, dS - 40);
    }
    if (Math.abs(far - lastShadowFar) > 2) {
      lastShadowFar = far;
      S.sunLight.shadow.camera.near = near;
      S.sunLight.shadow.camera.far = far;
      S.sunLight.shadow.camera.updateProjectionMatrix();
    }
  }

  /* ========================================================================
     الرحلة المجرية: وحدة journey.js ترسم المسارات والواجهة فوق المشهد نفسه (لا مشهد ثانٍ).
     ======================================================================== */
  function buildJourney() {
    const S = solar;
    S.journey = null;
    if (!window.CodeVerseJourney) { console.warn('[CodeVerse] journey.js غير محمّل: زر الرحلة المجرية معطّل.'); return; }
    S.journey = window.CodeVerseJourney.create({
      THREE: THREE, scene: S.scene, camera: S.camera, Astro: Astro, K: K,
      planets: S.planetEnts.filter(function (e) { return e.kind !== 'star'; }).map(function (e) { return { id: e.id, color: e.color }; }),
      getEpochDays: Astro.daysNow, isMobile: IS_MOBILE, createGlowSprite: createGlowSprite,
      onExit: function () { leaveJourney(true); }
    });
  }

  /** عند التركيز على جرم عميق (سديم/ثقب أسود/مجرة) يتحرك هذا الجرم وحده مع الكاميرا،
      وبقية الأجرام العميقة تُرسم من لقطة مجمّدة لوضع الكاميرا لحظة الاختيار فتبقى ثابتة على الشاشة.
      بلا تركيز على جرم عميق: كلها حية وتتحرك طبيعياً. */
  function assignDeepLayers(focusId) {
    const S = solar;
    if (!S.frozenCam) return;
    S.deepFocusId = focusId;
    if (focusId) {
      S.frozenCam.position.copy(S.camera.position);
      S.frozenCam.quaternion.copy(S.camera.quaternion);
      S.frozenCam.updateMatrixWorld(true);
    }
    for (let i = 0; i < ENT_LIST.length; i++) {
      const e = ENT_LIST[i];
      if (!e.deep) continue;
      const L = (!focusId || e.id === focusId) ? 1 : 3;
      e.node.traverse(function (o) { o.layers.set(L); });
    }
  }

  /** في الرحلة المجرية تبقى المجموعة الشمسية وحدها؛ عند الخروج يعود الفضاء العميق كما كان. */
  function setDeepVisible(v) {
    const S = solar;
    S.deepOn = v;
    if (S.deepRoot) S.deepRoot.visible = v;
    if (S.galaxy) S.galaxy.group.visible = v;
    const btns = $('planet-nav').querySelectorAll('.nav-btn');
    for (let i = 0; i < btns.length; i++) {
      const e = ENT[btns[i].dataset.id];
      btns[i].style.display = (e && e.deep && !v) ? 'none' : '';
    }
  }

  function setJourneyButton(on) {
    const b = $('journey-btn'), sl = $('speed-slider');
    if (b) { b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    if (sl) sl.disabled = on;            // في الرحلة يتحكم زمن اللوحة بالسرعة
  }

  function enterJourney() {
    const J = solar.journey;
    if (!J || J.isActive() || state.mode !== 'solar' || state.busy) return;
    state.selectedId = null;
    assignDeepLayers(null);
    closePanel(); setNavActive(null); refreshLabelSelection();
    J.enter(state.simDays);
    setDeepVisible(false);
    OVERVIEW_DIR.copy(J.viewDirection(V3));
    setJourneyButton(true);
    startFlight(null, 3.2);
  }

  function leaveJourney(fly) {
    const J = solar.journey;
    if (!J || !J.isActive()) return;
    J.exit();
    setDeepVisible(true);
    OVERVIEW_DIR.copy(OVERVIEW_DIR_DEFAULT);
    setJourneyButton(false);
    if (fly) { state.selectedId = null; setNavActive(null); refreshLabelSelection(); flyToOverview(2.8); }
  }

  function updateSolar(dt) {
    const S = solar, J = S.journey;
    const jr = !!(J && J.isActive());
    const galactic = jr && J.isGalacticRate();
    const simRate = jr ? J.getRate() : 10 * state.speed;            // أيام محاكاة لكل ثانية حقيقية
    const t = galactic ? 0 : (jr ? dt * clamp(simRate / 10, 0, 8) : dt * state.speed);   // دوران الكواكب والأقمار حول محاورها
    const dDays = dt * simRate;
    state.simDays += dDays;
    if (!galactic) state.planetDays = state.simDays;
    S.pulse += dt;

    for (let i = 0; i < S.planetEnts.length; i++) {
      const ent = S.planetEnts[i], b = ent.data;
      if (b.au) {
        Astro.planetPosition(b.id, state.planetDays, P_TMP);
        ent.pivot.position.set(P_TMP.x * K, P_TMP.y * K, P_TMP.z * K);
      }
      ent.mesh.rotation.y += b.spin * t;
      if (ent.layer) ent.layer.rotation.y += ent.layerSpeed * t;
      if (ent.earthMat) {
        V1.copy(ent.pivot.position).negate().normalize();
        ent.earthMat.uniforms.uSunDir.value.copy(V1);
      }
      for (let j = 0; j < ent.sats.length; j++) {
        const s = ent.sats[j];
        s.a += s.def.speed * t;
        s.obj.position.set(Math.cos(s.a) * s.def.r, 0, -Math.sin(s.a) * s.def.r);
        s.obj.rotation.set(0, s.a, Math.PI / 2);
      }
    }

    for (let i = 0; i < S.moonEnts.length; i++) {
      const m = S.moonEnts[i];
      m.angle += m.speed * t;
      m.node.position.set(Math.cos(m.angle) * m.orbit, 0, -Math.sin(m.angle) * m.orbit);
      m.mesh.rotation.y = m.angle;
    }

    // المذنب: حل معادلة كبلر ثم توجيه الذيل بعيداً عن الشمس
    const C = S.comet;
    C.M += C.speed * t;
    let E = C.M;
    for (let k = 0; k < 6; k++) E -= (E - C.e * Math.sin(E) - C.M) / (1 - C.e * Math.cos(E));
    C.node.position.set(C.a * (Math.cos(E) - C.e), 0, C.b * Math.sin(E));
    C.node.getWorldPosition(V1);
    C.tail.position.copy(V1);
    V2.copy(V1).multiplyScalar(2);
    C.tail.lookAt(V2);
    const dSun = V1.length();
    /* ذيل المذنب حقيقي: يتكوّن حين يقترب من الشمس فيتسامى جليده، ويشير دائماً بعيداً عنها (ضغط الإشعاع والرياح الشمسية)،
       ويضعف ويختفي كلما ابتعد. الطول هنا محاكاة تقريبية: حتى ~0.45 و.ف قرب الشمس، ويتلاشى عند ~5 و.ف. */
    const dAU = dSun / K, act = clamp((5 - dAU) / 4.4, 0, 1);
    C.tail.visible = act > 0.02;
    C.tail.scale.set(1, 1, Math.max(0.45 * act, 0.001));
    C.tailMat.opacity = 0.3 + 0.7 * act;

    if (!galactic) S.belt.group.rotation.y += (TAU / (4.4 * Astro.YEAR_DAYS)) * dDays;   // دورة الحزام ≈ 4.4 سنة (قانون كبلر عند ~2.7 و.ف)
    S.galaxy.spinG.rotation.y += EX.andromeda.spin * t;
    if (S.deep) S.deep.update(t);

    for (let i = 0; i < S.sunGlow.length; i++) {
      const g = S.sunGlow[i], p = 1 + Math.sin(S.pulse * (0.8 + i * 0.35)) * 0.03;
      g.sp.scale.set(g.base * p, g.base * p, 1);
    }

    updateMeteors(S.meteors, dt, 260, 140, 24);
    if (jr) J.update(dt, state.simDays, S.h);
    updateCamera(dt);
    updateMarkers();
    updateViewOffset(dt);
    updateHitScales();
    updateLabels();
  }

  function resizeSolar() {
    const S = solar;
    if (!S.renderer) return;
    S.w = Math.max(1, S.canvas.clientWidth);
    S.h = Math.max(1, S.canvas.clientHeight);
    S.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    S.renderer.setSize(S.w, S.h, false);
    S.camera.aspect = S.w / S.h;
    S.camera.updateProjectionMatrix();
    if (cam.atOverview && !cam.flying && !cam.ent) {
      getOverviewPos(S.camera.position);
      S.controls.target.set(0, 0, 0);
      S.camera.lookAt(0, 0, 0);
    }
    if ($('info-panel').classList.contains('is-open')) computeShift(true);
  }

  /* ========================================================================
     11. التحديد ولوحة المعلومات
     ======================================================================== */
  function mk(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function hideHint() { $('solar-hint').classList.add('is-hidden'); }

  function fillPanel(ent) {
    const d = ent.data;
    $('planet-swatch').style.setProperty('--c', d.color);
    setText('planet-name', d.name);
    setText('planet-name-en', d.en);
    const parent = ent.kind === 'moon' ? ENT[d.parent] : null;
    setText('planet-type', parent ? 'قمر طبيعي حول ' + parent.data.name : (d.type || ''));
    setText('planet-description', d.desc);

    const moonSec = $('moon-section'), list = $('moon-list');
    list.textContent = '';
    if (ent.moons && ent.moons.length) {
      setText('moon-title', 'الأقمار (' + ent.moons.length + ')');
      ent.moons.forEach(function (m) {
        const li = mk('li');
        const btn = mk('button', 'moon-item');
        btn.type = 'button';
        btn.dataset.id = m.id;
        const dot = mk('span', 'moon-item__dot');
        dot.style.setProperty('--c', m.color);
        const box = mk('span', 'moon-item__text');
        box.appendChild(mk('span', 'moon-item__name', m.data.name));
        box.appendChild(mk('span', 'moon-item__desc', m.data.desc));
        btn.appendChild(dot);
        btn.appendChild(box);
        li.appendChild(btn);
        list.appendChild(li);
      });
      moonSec.hidden = false;
    } else {
      moonSec.hidden = true;
    }

    const nb = ent.kind === 'moon' ? null : neighborInfo(ent.id);
    const stats = $('planet-stats');
    stats.textContent = '';
    (d.stats || []).concat(nb ? nb.stats : []).forEach(function (s) {
      const row = mk('div', 'stat-item');
      row.appendChild(mk('dt', '', s[0]));
      row.appendChild(mk('dd', '', s[1]));
      stats.appendChild(row);
    });

    const facts = $('planet-facts');
    facts.textContent = '';
    (d.facts || []).concat(nb ? nb.facts : []).forEach(function (f) { facts.appendChild(mk('li', '', f)); });

    // رابط الموسوعة (يظهر فقط للأجرام التي لها مدخل موثّق)
    const ENC_MAP = { sun:'sun', mercury:'mercury', venus:'venus', earth:'earth', mars:'mars', jupiter:'jupiter', saturn:'saturn', uranus:'uranus', neptune:'neptune', moon:'moon', orion:'orion-nebula', andromeda:'andromeda', sgra:'sgra' };
    const encLink = $('encyclopedia-link');
    if (encLink) {
      const eid = ENC_MAP[ent.id];
      encLink.hidden = !eid;
      if (eid) encLink.href = 'encyclopedia.html#/entry/' + eid;
    }

    const sc = document.querySelector('.info-panel__scroll');
    if (sc) sc.scrollTop = 0;
  }

  /* ---------- إخفاء/إظهار لوحة المعلومات لرؤية الكوكب كاملاً (مفيد خاصة في الهاتف) ---------- */
  let panelCollapsed = false;

  function panelSide() {
    const p = $('info-panel');
    return (p.offsetLeft + p.offsetWidth / 2) < window.innerWidth / 2 ? 'left' : 'right';
  }

  function placePanelToggle() {
    const t = document.getElementById('panel-toggle'), p = $('info-panel');
    if (!t) return;
    const mobile = window.innerWidth <= 820, side = panelSide();
    t.style.left = t.style.right = t.style.top = t.style.bottom = '';
    t.style.transform = ''; t.classList.remove('panel-toggle--pill');
    if (mobile) {
      t.style.left = '50%'; t.style.transform = 'translateX(-50%)';
      /* عند الإخفاء: زر واضح بنص فوق شريط الكواكب (كان خلفه فلا يُرى ولا يُضغط) */
      t.style.bottom = panelCollapsed ? 'calc(78px + env(safe-area-inset-bottom, 0px))' : (window.innerHeight - p.offsetTop + 8) + 'px';
      t.textContent = panelCollapsed ? 'إظهار المعلومات' : '\u02C5';
      t.classList.toggle('panel-toggle--pill', panelCollapsed);
    } else {
      t.style.top = '50%'; t.style.transform = 'translateY(-50%)';
      const edge = panelCollapsed ? 10 : (side === 'left' ? p.offsetLeft + p.offsetWidth + 8 : window.innerWidth - p.offsetLeft + 8);
      t.style[side] = edge + 'px';
      const out = side === 'left' ? '\u2039' : '\u203A', inn = side === 'left' ? '\u203A' : '\u2039';
      t.textContent = panelCollapsed ? inn : out;
    }
    const lab = panelCollapsed ? 'إظهار المعلومات' : 'إخفاء المعلومات لرؤية الكوكب كاملاً';
    t.setAttribute('aria-label', lab); t.title = lab; t.setAttribute('aria-expanded', panelCollapsed ? 'false' : 'true');
  }

  function setPanelCollapsed(c) {
    const p = $('info-panel');
    if (!p.classList.contains('is-open')) return;
    const mobile = window.innerWidth <= 820, side = panelSide();
    const dx = mobile ? 0 : (side === 'left' ? -(p.offsetLeft + p.offsetWidth + 40) : (window.innerWidth - p.offsetLeft + 40));
    const dy = mobile ? (window.innerHeight - p.offsetTop + 40) : 0;
    panelCollapsed = c;
    const from = c ? '0px 0px' : dx + 'px ' + dy + 'px', to = c ? dx + 'px ' + dy + 'px' : '0px 0px';
    p.classList.toggle('is-collapsed', c);
    p.style.setProperty('--cv-dx', dx + 'px'); p.style.setProperty('--cv-dy', dy + 'px');
    if (p.animate) { try { p.animate([{ translate: from, opacity: c ? 1 : 0 }, { translate: to, opacity: c ? 0 : 1 }], { duration: 420, easing: 'cubic-bezier(.4,0,.2,1)' }); } catch (e) { /* تجاهل */ } }
    placePanelToggle();
    computeShift(true);                    // إن أُخفيت اللوحة يتمركز الكوكب
  }

  function openPanel() {
    const p = $('info-panel');
    p.classList.add('is-open');
    p.setAttribute('aria-hidden', 'false');
    const t = document.getElementById('panel-toggle'); if (t) t.hidden = false;
    placePanelToggle();
    computeShift(true);
    if (solar.journey) solar.journey.setCompact(true);
  }

  function closePanel() {
    const p = $('info-panel');
    p.classList.remove('is-open', 'is-collapsed');
    p.setAttribute('aria-hidden', 'true');
    panelCollapsed = false;
    const t = document.getElementById('panel-toggle'); if (t) t.hidden = true;
    if (solar.ready) computeShift(false);
    if (solar.journey) solar.journey.setCompact(false);
  }

  function selectEntity(id) {
    const ent = ENT[id];
    if (!ent || state.mode !== 'solar' || state.busy || (ent.deep && !solar.deepOn)) return;
    state.selectedId = id;
    assignDeepLayers(null);   // أثناء الرحلة كل الأجرام حية؛ التثبيت يتم عند الوصول
    if (!(solar.journey && solar.journey.isActive())) { fillPanel(ent); openPanel(); }   // في الرحلة المجرية: تنقّل بلا لوحة معلومات
    setNavActive(ent.kind === 'moon' ? ent.data.parent : id);
    refreshLabelSelection();
    hideHint();
    startFlight(ent, 2.6);
  }

  function deselect() {
    state.selectedId = null;
    assignDeepLayers(null);
    closePanel();
    setNavActive(null);
    refreshLabelSelection();
    if (state.mode === 'solar') flyToOverview(2.6);
  }

  /** يحدد الجرم تحت المؤشر (الأقمار لها أولوية إن لم يحجبها جرم أمامها). */
  function pick(clientX, clientY) {
    const S = solar, r = S.canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    const live = [], stat = [];
    for (let i = 0; i < S.pickables.length; i++) {
      const o = S.pickables[i], e = ENT[o.userData.id];
      if (e && e.deep) {
        if (!S.deepOn) continue;
        if (S.deepFocusId && e.id !== S.deepFocusId) { stat.push(o); continue; }   // مرسوم من الكاميرا المجمّدة
      }
      live.push(o);
    }
    raycaster.setFromCamera(ndc, S.camera);
    let hits = raycaster.intersectObjects(live, false);
    if (!hits.length && stat.length) {
      raycaster.setFromCamera(ndc, S.frozenCam);
      hits = raycaster.intersectObjects(stat, false);
    }
    if (!hits.length) return null;
    let blockers = null;
    for (let i = 0; i < hits.length; i++) {
      const ent = ENT[hits[i].object.userData.id];
      if (ent && ent.kind === 'moon') {
        if (!blockers) blockers = raycaster.intersectObjects(S.solids, false);
        if (!blockers.length || blockers[0].distance > hits[i].distance) return ent.id;
      }
    }
    return hits[0].object.userData.id;
  }

  function bindSolarEvents() {
    const S = solar;
    let down = null, lastHover = 0;

    S.canvas.addEventListener('pointerdown', function (e) {
      down = { x: e.clientX, y: e.clientY, t: performance.now(), ok: e.isPrimary && (e.button === 0 || e.pointerType === 'touch') };
    });

    window.addEventListener('pointerup', function (e) {
      if (!down) return;
      const d = down;
      down = null;
      if (!d.ok || !solar.active) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7 && performance.now() - d.t < 700) {
        const id = pick(e.clientX, e.clientY);
        if (id) selectEntity(id);
      }
    });

    S.canvas.addEventListener('pointermove', function (e) {
      if (down || e.pointerType === 'touch' || !solar.active) return;
      const now = performance.now();
      if (now - lastHover < 90) return;
      lastHover = now;
      S.canvas.style.cursor = pick(e.clientX, e.clientY) ? 'pointer' : '';
    });

    S.canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  /* ========================================================================
     12. الموسيقى (ملف صوتي، أو موسيقى هادئة مولّدة بالكود)
     ======================================================================== */
  const MUSIC_FILE = (window.CVMusic && window.CVMusic.FILE) || 'audio/space-alexgrohl.mp3';   // مقطع واحد لكل الموقع (نفس موسيقى الموسوعة) عبر cv-music-core.js
  const mplayer = window.CVMusic ? window.CVMusic.create(MUSIC_FILE) : null;
  const MUSIC_KEY = 'cv-music';                              // تفضيل مشترك بين الصفحات: { on, vol }
  const music = { on: false, ctx: null, master: null, bus: null, shimmerTimer: 0, usingFile: false, fileFailed: false, vol: 0.65, pending: false, fadeTimer: 0, duck: 1, want: true, level: 0, env: 1, loopTimer: 0 };
  let musicChan = null;
  try { if (window.BroadcastChannel) musicChan = new BroadcastChannel('cv-music'); } catch (e) { musicChan = null; }

  function saveMusicPref() {
    try { localStorage.setItem(MUSIC_KEY, JSON.stringify({ v: 3, on: music.want, vol: music.vol, t: Date.now() })); } catch (e) { /* تجاهل */ }
  }

  function syncMusicUI() {
    $('music-btn').setAttribute('aria-pressed', music.on ? 'true' : 'false');
    $('solar-music-btn').setAttribute('aria-pressed', music.on ? 'true' : 'false');
    $('hub-music-btn').setAttribute('aria-pressed', music.on ? 'true' : 'false');
    setText('music-btn-label', music.on ? 'إيقاف الموسيقى' : 'الموسيقى');
    $('music-tip').classList.add('is-hidden');
  }

  function fadeAudioTo(target, ms, done) { if (mplayer) mplayer.fadeTo(target, ms, done); else if (done) done(); }

  function buildAmbient(AC) {
    const ctx = music.ctx = new AC();
    const master = music.master = ctx.createGain();
    master.gain.value = 0;
    const bus = music.bus = ctx.createGain();
    const delay = ctx.createDelay(2);
    delay.delayTime.value = 0.55;
    const fb = ctx.createGain();
    fb.gain.value = 0.42;
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 1800;
    bus.connect(master);
    bus.connect(delay);
    delay.connect(damp);
    damp.connect(fb);
    fb.connect(delay);
    damp.connect(master);
    master.connect(ctx.destination);

    // وسادة صوتية هادئة: وتر لا ثانوي مع إزاحة طفيفة في التردد وتموّج بطيء
    [[110, 0.20], [164.81, 0.14], [220, 0.12], [261.63, 0.08], [329.63, 0.05]].forEach(function (n, i) {
      [-6, 6].forEach(function (det) {
        const o = ctx.createOscillator();
        o.type = i < 2 ? 'sine' : 'triangle';
        o.frequency.value = n[0];
        o.detune.value = det;
        const g = ctx.createGain();
        g.gain.value = n[1] * 0.5;
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 700 + i * 180;
        f.Q.value = 0.4;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.04 + i * 0.017 + (det > 0 ? 0.01 : 0);
        const lg = ctx.createGain();
        lg.gain.value = n[1] * 0.28;
        lfo.connect(lg);
        lg.connect(g.gain);
        o.connect(f);
        f.connect(g);
        g.connect(bus);
        o.start();
        lfo.start();
      });
    });
  }

  function scheduleShimmer() {
    clearTimeout(music.shimmerTimer);
    if (!music.on || music.usingFile || !music.ctx) return;
    const ctx = music.ctx, notes = [440, 523.25, 659.25, 783.99, 880, 987.77];
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = 'sine';
    o.frequency.value = notes[Math.floor(Math.random() * notes.length)];
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 1.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 5.5);
    o.connect(g);
    g.connect(music.bus);
    o.start(t);
    o.stop(t + 6);
    music.shimmerTimer = setTimeout(scheduleShimmer, rand(3500, 8000));
  }

  function startGenerated() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { music.on = false; syncMusicUI(); return; }
    music.usingFile = false;
    try {
      if (!music.ctx) buildAmbient(AC);
      music.ctx.resume();
      music.master.gain.cancelScheduledValues(music.ctx.currentTime);
      music.master.gain.setTargetAtTime(music.vol * 0.55, music.ctx.currentTime, 0.8);
      scheduleShimmer();
    } catch (err) {
      console.warn('[CodeVerse] تعذّر تشغيل الصوت المولّد:', err);
      music.on = false;
      syncMusicUI();
    }
  }

  /* لا صوت مولَّد بديل: الموقع كله يستخدم مقطعاً واحداً. عند فشل الملف يُعطَّل الزر بصمت ويُسجَّل السبب في الـConsole. */
  function fileFallback(err) {
    if (err && err.name === 'NotAllowedError') { music.on = music.want; music.pending = music.want; syncMusicUI(); return; }   // المتصفح يمنع الصوت قبل أول نقرة: يبقى زر «إيقاف الموسيقى» ظاهراً وتبدأ الأغنية عند أول تفاعل
    console.warn('[CodeVerse] تعذّر تحميل أو تشغيل ' + MUSIC_FILE + ' — تأكد أنه داخل مجلد audio بجانب index.html.', err || '');
    if (mplayer) mplayer.stopNow();
    music.fileFailed = true; music.usingFile = false; music.on = false; music.pending = false;
    syncMusicUI();
  }

  function startMusic(silent) {
    if (silent && music.on && !music.pending) return;
    if (!mplayer || music.fileFailed) { fileFallback({ name: 'Missing', message: 'cv-music-core.js غير محمّل أو الملف فاشل' }); return; }
    music.on = true; music.want = true; saveMusicPref();
    syncMusicUI();
    mplayer.play().then(function () {
      if (!music.on) { mplayer.stopNow(); return; }
      music.pending = false;
      if (musicChan) { try { musicChan.postMessage('playing'); } catch (e) { /* تجاهل */ } }
      music.usingFile = true;
      fadeAudioTo(music.vol * music.duck, 600);
    }).catch(fileFallback);
  }

  /** keepWant=true: نوقف الصوت فقط (مثلاً حين تبدأ الموسيقى في تبويب آخر) دون تغيير تفضيل المستخدم. */
  function stopMusic(keepWant) {
    music.on = false; music.pending = false;
    if (keepWant !== true) { music.want = false; saveMusicPref(); }
    syncMusicUI();
    if (mplayer) fadeAudioTo(0, 1200, function () { if (!music.on) mplayer.stopNow(); });
  }

  function toggleMusic() { if (music.on) stopMusic(); else startMusic(); }

  function syncVolumeUI() {
    ['volume-slider', 'landing-volume'].forEach(function (id) { const el = document.getElementById(id); if (el) el.value = String(music.vol); });
  }

  function setVolume(v) {
    music.vol = clamp(v, 0, 1);
    saveMusicPref(); syncVolumeUI();
    if (!music.on) return;
    const lv = music.vol * music.duck;
    if (mplayer) mplayer.setLevel(lv);
  }

  /* ========================================================================
     13. الانتقال بين الصفحات وأزرار الواجهة
     ======================================================================== */
  function tween(duration, onUpdate) {
    return new Promise(function (resolve) {
      const t0 = performance.now();
      (function step(now) {
        const k = Math.min(1, (now - t0) / duration);
        onUpdate(k);
        if (k < 1) requestAnimationFrame(step); else resolve();
      })(t0);
    });
  }

  async function enterSolar() {
    if (state.busy || state.mode !== 'landing') return;
    state.busy = true;
    const btn = $('enter-btn'), overlay = $('transition-overlay');
    btn.disabled = true;
    try {
      const zoomP = tween(1300, function (k) { landing.enter = easeInOut(k); });
      await wait(750);
      overlay.classList.add('is-on');
      await Promise.all([zoomP, wait(750)]);

      // نبني المجموعة الشمسية ونتأكد أنها ترسم إطاراً قبل إخفاء صفحة الهبوط
      if (!solar.ready) buildSolar();
      resizeSolar();
      renderSolar();
      if (solar.renderer.getContext().isContextLost()) throw new Error('فُقد سياق WebGL أثناء التجهيز.');

      solar.camera.position.copy(INTRO_POS);
      solar.controls.target.set(0, 0, 0);
      solar.camera.lookAt(0, 0, 0);
      cam.ent = null; cam.follow = false; cam.flying = false; cam.atOverview = false;
      state.selectedId = null;
      closePanel(); setNavActive(null); refreshLabelSelection();

      solar.ready = true;
      solar.active = true;
      state.mode = 'solar';
      landing.active = false;
      $('landing-page').classList.remove('is-active');
      $('solar-page').classList.add('is-active');
      $('solar-page').setAttribute('aria-hidden', 'false');
      $('solar-hint').classList.remove('is-hidden');

      await wait(120);
      overlay.classList.remove('is-on');
      startFlight(null, 4.4);
      state.busy = false;
    } catch (err) {
      console.error('[CodeVerse]', err);
      overlay.classList.remove('is-on');
      landing.enter = 0;
      solar.active = false;
      state.mode = 'landing';
      landing.active = true;
      btn.disabled = false;
      state.busy = false;
      showError('تعذّر فتح المجموعة الشمسية', (err && err.message ? err.message : String(err)) + '\nافتح F12 ثم Console لرؤية التفاصيل.');
    }
  }

  async function goHome() {
    if (state.busy || state.mode !== 'solar') return;
    state.busy = true;
    const overlay = $('transition-overlay');
    overlay.classList.add('is-on');
    await wait(750);
    if (solar.journey && solar.journey.isActive()) leaveJourney(false);
    assignDeepLayers(null);
    closePanel();
    state.selectedId = null;
    setNavActive(null);
    refreshLabelSelection();
    cam.follow = false; cam.flying = false; cam.ent = null;
    solar.controls.enabled = true;
    landing.enter = 0; landing.zoom = 0; landing.zoomTarget = 0; landing.intro = 0.5;
    landing.active = true;
    solar.active = false;
    state.mode = 'landing';
    $('solar-page').classList.remove('is-active');
    $('solar-page').setAttribute('aria-hidden', 'true');
    $('landing-page').classList.add('is-active');
    $('enter-btn').disabled = false;
    await wait(150);
    overlay.classList.remove('is-on');
    state.busy = false;
  }

  /* ========================================================================
     13ب. قاعة المحطة (منظور الشخص الأول) والجولة السينمائية — المرحلة ب
     المسار عند أول زيارة: القاعة ← البوابة ← الجولة ← الصفحة الرئيسية (الأرض).
     الزائر العائد يبدأ من الصفحة الرئيسية، ويستطيع دخول القاعة أو إعادة الجولة بالأزرار.
     ======================================================================== */
  let hub = null;
  const INTRO_KEY = 'codeverse.introSeen';

  function introSeen() {
    try { return window.localStorage.getItem(INTRO_KEY) === '1'; } catch (e) { return false; }
  }

  function markIntroSeen() {
    try { window.localStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* تجاهل */ }
  }

  function createHub() {
    return HubLib.create({
      canvas: $('hub-canvas'),
      isMobile: IS_MOBILE,
      maxAniso: maxAniso,
      maxPixelRatio: MAX_PIXEL_RATIO,
      createRenderer: createRenderer,
      getTex: getTex,
      createEarthMaterial: createEarthMaterial,
      createAtmosphereMaterial: createAtmosphereMaterial,
      createStars: createStars,
      createGlowSprite: createGlowSprite,
      onGate: function () { enterSpaceFromGate(); }
    });
  }

  /** يعرض الصفحة الرئيسية (الأرض) ويُعيد ضبط حالتها. */
  function showLanding() {
    landing.enter = 0; landing.zoom = 0; landing.zoomTarget = 0; landing.intro = 0.5;
    landing.active = true;
    solar.active = false;
    state.mode = 'landing';
    ['solar-page', 'hub-page'].forEach(function (id) {
      $(id).classList.remove('is-active');
      $(id).setAttribute('aria-hidden', 'true');
    });
    $('landing-page').classList.add('is-active');
    $('enter-btn').disabled = false;
  }

  /** يفتح القاعة فوراً (يُستدعى من الإقلاع الأول ومن زر «دخول المحطة»). */
  function activateHub() {
    if (!hub) hub = createHub();
    hub.resize();
    hub.start();
    hub.render();
    landing.active = false;
    solar.active = false;
    state.mode = 'hub';
    $('landing-page').classList.remove('is-active');
    $('solar-page').classList.remove('is-active');
    $('hub-page').classList.add('is-active');
    $('hub-page').setAttribute('aria-hidden', 'false');
  }

  async function enterHub() {
    if (state.busy || state.mode !== 'landing') return;
    state.busy = true;
    const overlay = $('transition-overlay');
    try {
      overlay.classList.add('is-on');
      await wait(700);
      activateHub();
      await wait(150);
    } catch (err) {
      console.error('[CodeVerse]', err);
      if (hub) hub.stop();
      state.mode = 'landing';
      landing.active = true;
      $('hub-page').classList.remove('is-active');
      $('landing-page').classList.add('is-active');
      showError('تعذّر فتح قاعة المحطة', (err && err.message ? err.message : String(err)) + '\nافتح F12 ثم Console لرؤية التفاصيل.');
    }
    overlay.classList.remove('is-on');
    state.busy = false;
  }

  /** زر «تخطي إلى الأرض» داخل القاعة. */
  async function leaveHub() {
    if (state.busy || state.mode !== 'hub') return;
    state.busy = true;
    const overlay = $('transition-overlay');
    overlay.classList.add('is-on');
    await wait(700);
    if (hub) hub.stop();
    markIntroSeen();
    showLanding();
    await wait(150);
    overlay.classList.remove('is-on');
    state.busy = false;
  }

  /** عبور البوابة: دخول مباشر إلى الفضاء (المجموعة الشمسية) دون جولة، ثم التنقل الحر بين الكواكب. */
  async function enterSpaceFromGate() {
    if (state.busy || state.mode !== 'hub') return;
    state.busy = true;
    const overlay = $('transition-overlay');
    try {
      overlay.classList.add('is-on');
      await wait(750);
      if (hub) hub.stop();

      if (!solar.ready) buildSolar();
      resizeSolar();
      renderSolar();
      if (solar.renderer.getContext().isContextLost()) throw new Error('فُقد سياق WebGL أثناء التجهيز.');

      closePanel();
      state.selectedId = null;
      setNavActive(null);
      refreshLabelSelection();
      cam.ent = null; cam.follow = false; cam.flying = false; cam.atOverview = false;
      solar.camera.position.copy(INTRO_POS);
      solar.controls.target.set(0, 0, 0);
      solar.controls.enabled = true;
      solar.camera.lookAt(0, 0, 0);

      solar.ready = true;
      solar.active = true;
      landing.active = false;
      landing.enter = 0;
      state.mode = 'solar';
      ['landing-page', 'hub-page'].forEach(function (id) {
        $(id).classList.remove('is-active');
        $(id).setAttribute('aria-hidden', 'true');
      });
      $('solar-page').classList.add('is-active');
      $('solar-page').setAttribute('aria-hidden', 'false');
      $('solar-hint').classList.remove('is-hidden');
      markIntroSeen();

      await wait(150);
      overlay.classList.remove('is-on');
      startFlight(null, 4.4);
      state.busy = false;
    } catch (err) {
      console.error('[CodeVerse]', err);
      overlay.classList.remove('is-on');
      solar.active = false;
      showLanding();
      state.busy = false;
      showError('تعذّر الدخول إلى الفضاء', (err && err.message ? err.message : String(err)) + '\nافتح F12 ثم Console لرؤية التفاصيل.');
    }
  }

  function toggleFullscreen() {
    const d = document, el = d.documentElement;
    const isFs = d.fullscreenElement || d.webkitFullscreenElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    const exit = d.exitFullscreen || d.webkitExitFullscreen;
    if (!req) {
      setText('texture-notice-text', 'ملء الشاشة غير مدعوم في هذا المتصفح.');
      $('texture-notice').hidden = false;
      setTimeout(function () { $('texture-notice').hidden = true; }, 3500);
      return;
    }
    try {
      const r = isFs ? exit.call(d) : req.call(el);
      if (r && r.catch) r.catch(function () { /* تجاهل */ });
    } catch (e) { /* تجاهل */ }
  }

  function selectByOffset(delta) {
    const list = ENT_LIST.filter(function (e) { return e.kind !== 'moon' && !(e.deep && !solar.deepOn); });
    let idx = -1;
    for (let i = 0; i < list.length; i++) if (list[i].id === state.selectedId) idx = i;
    const next = idx < 0 ? (delta > 0 ? 0 : list.length - 1) : (idx + delta + list.length) % list.length;
    selectEntity(list[next].id);
  }

  /* تفضيل الموسيقى: يُقرأ من التخزين، ولا يبدأ التشغيل إلا بعد أول تفاعل (سياسة المتصفح) */
  function initMusicPref() {
    let pref = {};
    try { pref = JSON.parse(localStorage.getItem(MUSIC_KEY) || '{}') || {}; } catch (e) { pref = {}; }
    if (pref.v >= 3 && typeof pref.vol === 'number' && isFinite(pref.vol)) music.vol = clamp(pref.vol, 0, 1);
    music.want = pref.on !== false;
    syncVolumeUI();
    if (mplayer) mplayer.onerror = function (err) { if (music.on || !music.fileFailed) fileFallback(err); };
    if (musicChan) musicChan.onmessage = function (ev) { if (ev && ev.data === 'playing' && music.on) stopMusic(true); };
    window.addEventListener('cv:leaving', function () { if (music.on && !music.pending && mplayer) fadeAudioTo(0, 300); });
    if (!music.want) return;
    const evs = ['pointerdown', 'pointerup', 'mousedown', 'click', 'keydown', 'touchend'];
    function disarm() { evs.forEach(function (n) { document.removeEventListener(n, arm, true); }); }
    function arm(e) {
      if (!music.want || (music.on && !music.pending) || music.fileFailed) { disarm(); return; }
      if (e.type === 'keydown' && (e.code === 'Space' || e.key === 'Tab')) return;
      if (e.target && e.target.closest && e.target.closest('#music-btn,#solar-music-btn,#hub-music-btn,#volume-slider,#landing-volume')) { disarm(); return; }
      startMusic(true);
    }
    evs.forEach(function (n) { document.addEventListener(n, arm, true); });
    startMusic(true);   // محاولة فورية للمتابعة بعد التنقل بين الصفحات؛ إن منعها المتصفح ننتظر أول تفاعل
  }

  function bindUI() {
    $('enter-btn').addEventListener('click', enterSolar);
    $('hub-enter-btn').addEventListener('click', enterHub);
    $('hub-skip-btn').addEventListener('click', leaveHub);
    $('hub-music-btn').addEventListener('click', toggleMusic);
    $('home-btn').addEventListener('click', goHome);
    $('reset-btn').addEventListener('click', deselect);
    $('close-panel-btn').addEventListener('click', deselect);
    const ptog = document.getElementById('panel-toggle');
    if (ptog) ptog.addEventListener('click', function () { setPanelCollapsed(!panelCollapsed); });
    window.addEventListener('resize', function () { if ($('info-panel').classList.contains('is-open')) { placePanelToggle(); if (!panelCollapsed) computeShift(true); } });
    $('panel-reset-btn').addEventListener('click', deselect);
    $('focus-btn').addEventListener('click', function () {
      const ent = ENT[state.selectedId];
      if (ent) startFlight(ent, 2.2);
    });

    $('orbits-btn').addEventListener('click', function () {
      solar.orbitsOn = !solar.orbitsOn;
      solar.orbitLines.forEach(function (l) { l.visible = solar.orbitsOn; });
      solar.moonLines.forEach(function (l) { l.visible = solar.orbitsOn; });
      this.classList.toggle('is-on', solar.orbitsOn);
      this.setAttribute('aria-pressed', solar.orbitsOn ? 'true' : 'false');
    });

    $('journey-btn').addEventListener('click', function () {
      if (solar.journey && solar.journey.isActive()) leaveJourney(true); else enterJourney();
    });

    $('labels-btn').addEventListener('click', function () {
      solar.labelsOn = !solar.labelsOn;
      this.classList.toggle('is-on', solar.labelsOn);
      this.setAttribute('aria-pressed', solar.labelsOn ? 'true' : 'false');
    });

    $('fullscreen-btn').addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', function () {
      $('fullscreen-btn').classList.toggle('is-on', !!document.fullscreenElement);
    });

    $('music-btn').addEventListener('click', toggleMusic);
    $('solar-music-btn').addEventListener('click', toggleMusic);
    $('volume-slider').addEventListener('input', function () { setVolume(parseFloat(this.value)); });
    const lv = document.getElementById('landing-volume');
    if (lv) lv.addEventListener('input', function () { setVolume(parseFloat(this.value)); });
    initMusicPref();

    $('speed-slider').addEventListener('input', function () {
      state.speed = parseFloat(this.value);
      setText('speed-value', state.speed.toFixed(1) + 'x');
    });

    $('moon-list').addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('.moon-item') : null;
      if (b) selectEntity(b.dataset.id);
    });

    $('texture-notice-close').addEventListener('click', function () { $('texture-notice').hidden = true; });

    bindSolarEvents();
    solar.orbitsOn = true;

    window.addEventListener('keydown', function (e) {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (state.mode === 'hub') return;                       // القاعة تتولى مفاتيحها (W A S D / Space / E)
      if (e.code === 'Space' && tag !== 'BUTTON') { e.preventDefault(); toggleMusic(); return; }
      if (state.mode !== 'solar' || state.busy) return;
      if (e.key === 'Escape') { deselect(); }
      else if (e.key === 'r' || e.key === 'R') { deselect(); }
      else if (e.key === 'ArrowRight') { selectByOffset(1); }
      else if (e.key === 'ArrowLeft') { selectByOffset(-1); }
      else if (e.key >= '0' && e.key <= '8') {
        const b = BODIES[parseInt(e.key, 10)];
        if (b) selectEntity(b.id);
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (!music.on) return;
      if (document.hidden) {
        if (mplayer) mplayer.pause();
      } else {
        if (mplayer) mplayer.resume();
      }
    });

    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', function () { setTimeout(onResize, 250); });
  }

  function onResize() {
    resizeLanding();
    resizeSolar();
    if (hub) hub.resize();
  }

  /* ========================================================================
     14. حلقة الرسم
     ======================================================================== */
  let frameErrors = 0;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (state.contextLost) return;
    try {
      if (hub && hub.isActive()) {
        hub.update(dt);
        hub.render();
      }
      if (landing.active && landing.ready) {
        updateLanding(dt);
        landing.renderer.render(landing.scene, landing.camera);
      }
      if (solar.active && solar.ready) {
        updateSolar(dt);
        renderSolar();
      }
      frameErrors = 0;
    } catch (err) {
      console.error('[CodeVerse] خطأ أثناء الرسم:', err);
      if (++frameErrors === 5) {
        showError('توقف الرسم بسبب خطأ', (err && err.message ? err.message : String(err)) + '\nافتح F12 ثم Console وأرسل لي أول خطأ أحمر.');
      }
    }
  }

  /* ========================================================================
     15. بدء التشغيل
     ======================================================================== */
  async function init() {
    try {
      Assets.initDebugUI();
      setText('loader-text', 'جارٍ تجهيز المشهد...');
      landing.renderer = createRenderer(landing.canvas);
      maxAniso = Math.min(8, landing.renderer.capabilities.getMaxAnisotropy());
      Assets.configure({
        maxAniso: maxAniso,
        maxSize: IS_MOBILE ? 2048 : Math.min(4096, landing.renderer.capabilities.maxTextureSize)
      });
      initSharedAssets();

      await Assets.loadAll(updateLoader);

      setText('loader-text', 'جارٍ بناء الأرض...');
      buildLanding();
      try { await buildTransitEarth(); } catch (e) { console.warn('[CodeVerse] أرض التحميل عالية الجودة غير متاحة، يُستخدم البديل:', e); }
      bindUI();
      showTextureNotice();

      // أول زيارة: ابدأ من قاعة المحطة. (?skipintro يتخطاها، و?intro يفرضها)
      const forceIntro = /[?&]intro\b/.test(window.location.search);
      const skipIntro = /[?&]skipintro\b/.test(window.location.search);
      if (!skipIntro && (forceIntro || !introSeen())) {
        try {
          activateHub();
        } catch (err) {
          console.warn('[CodeVerse] تعذّر فتح القاعة، ستُعرض الصفحة الرئيسية:', err);
          if (hub) hub.stop();
          state.mode = 'landing';
          landing.active = true;
          $('hub-page').classList.remove('is-active');
          $('landing-page').classList.add('is-active');
        }
      }

      $('loader-bar').style.width = '100%';
      await wait(350);
      landing.ready = true;
      document.body.classList.remove('is-loading');
      $('loader').classList.add('is-done');
      clock.start();
      animate();
    } catch (err) {
      console.error('[CodeVerse]', err);
      const msg = err && err.message ? err.message : String(err);
      const noGL = /webgl/i.test(msg);
      showError(
        noGL ? 'المتصفح لا يدعم WebGL' : 'تعذّر تشغيل التجربة',
        noGL ? 'فعّل تسريع العتاد (Hardware Acceleration) في المتصفح أو جرّب متصفحاً آخر.' : msg + '\nافتح F12 ثم Console لرؤية التفاصيل.'
      );
    }
  }

  init();

})();