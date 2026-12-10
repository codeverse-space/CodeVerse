/* ==========================================================================
   CodeVerse — encyclopedia-3d.js
   مشهد ثلاثي الأبعاد واحد للموسوعة: حزام أفقي من الأجرام، وعند اختيار جرم يكبر ويستقر في نصف الشاشة
   ويمكن تدويره بالسحب. يستخدم خامات مجلد textures/ نفسها المستعملة في تجربة CodeVerse.
   الأجرام التي لا خامة حقيقية لها (سديم، مجرة، ثقب أسود) تُرسم برمزية فنية وتُوسَم بذلك في الواجهة.
   ========================================================================== */
(function () {
  'use strict';

  var EXTS = ['jpg', 'png', 'jpeg', 'webp'];
  var TEX = {
    sun: ['2k_sun', 'sun'], mercury: ['2k_mercury', 'mercury'],
    venus: ['2k_venus_surface', '2k_venus', 'venus_surface', 'venus'],
    venusAtmos: ['2k_venus_atmosphere', 'venus_atmosphere', 'venus_clouds'],
    earth: ['2k_earth_daymap', '2k_earth_day', 'earth_daymap', 'earth_day', '2k_earth', 'earth'],
    earthClouds: ['2k_earth_clouds', 'earth_clouds', 'clouds'],
    moon: ['2k_moon', 'moon'], mars: ['2k_mars', 'mars'], jupiter: ['2k_jupiter', 'jupiter'],
    saturn: ['2k_saturn', 'saturn'], saturnRing: ['2k_saturn_ring_alpha', 'saturn_ring_alpha', '2k_saturn_ring', 'saturn_ring'],
    uranus: ['2k_uranus', 'uranus'], neptune: ['2k_neptune', 'neptune'],
    nebula1: ['nebula1', 'nebula_1', 'orion_nebula'], nebula2: ['nebula2', 'nebula_2', 'carina'],
    nebula3: ['nebula3', 'nebula_3', 'crab'], nebula4: ['nebula4', 'nebula_4', 'helix']
  };
  /* حجم نسبي للعرض فقط (ليس مقياساً علمياً) */
  var SIZE = { sun: 1.2, mercury: 0.5, venus: 0.78, earth: 0.8, moon: 0.45, mars: 0.62, jupiter: 1.12, saturn: 0.92, uranus: 0.78, neptune: 0.76,
    'orion-nebula': 1.05, andromeda: 1.15, sgra: 0.95, 'carina-nebula': 1.1, 'crab-nebula': 1.0, 'helix-nebula': 1.1, m87: 0.95, 'cygnus-x1': 0.9, pluto: 0.55 };
  var SPIN = { sun: 0.05, mercury: 0.08, venus: -0.04, earth: 0.22, moon: 0.06, mars: 0.2, jupiter: 0.35, saturn: 0.3, uranus: -0.2, neptune: 0.22,
    'orion-nebula': 0.05, andromeda: 0.06, sgra: 0.1, 'carina-nebula': 0.05, 'crab-nebula': 0.05, 'helix-nebula': 0.05, m87: 0.1, 'cygnus-x1': 0.12, pluto: 0.1 };

  function create(canvas, opts) {
    if (typeof THREE === 'undefined') return null;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) { return null; }
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);
    var maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);

    var scene = new THREE.Scene();
    var cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -3000, 3000);
    cam.position.z = 1500;
    var sun = new THREE.DirectionalLight(0xfff1dd, 1.75);
    sun.position.set(-0.7, 0.55, 0.9);
    scene.add(sun);
    scene.add(new THREE.AmbientLight(0x3a4a78, 0.8));

    var SPH = new THREE.SphereGeometry(1, 96, 64);
    var glowCache = {};
    function glowTex(hex, soft) {
      var key = hex + (soft ? 's' : '');
      if (glowCache[key]) return glowCache[key];
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, hex); r.addColorStop(soft ? 0.18 : 0.35, hex + (soft ? '99' : 'cc')); r.addColorStop(1, hex + '00');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
      var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
      glowCache[key] = t; return t;
    }
    function sprite(hex, size, op, soft) {
      var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(hex, soft), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
      s.scale.set(size, size, 1); return s;
    }
    function loadTex(key, srgb, cb) {
      var stems = TEX[key] || [], list = [], i = 0;
      stems.forEach(function (s) { EXTS.forEach(function (e) { list.push('textures/' + s + '.' + e); }); });
      if (window.CV_TEX) list = window.CV_TEX.filter(list);   // لا نطلب إلا الموجود فعلاً
      (function next() {
        if (i >= list.length) { cb(null); return; }
        new THREE.TextureLoader().load(list[i++], function (t) {
          if (srgb) t.encoding = THREE.sRGBEncoding;
          t.anisotropy = maxAniso; cb(t);
        }, undefined, next);
      })();
    }
    function atmosphere(hex, scale, power) {
      var m = new THREE.Mesh(SPH, new THREE.ShaderMaterial({
        uniforms: { c: { value: new THREE.Color(hex) }, p: { value: power || 3.0 } },
        vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 c; uniform float p; varying vec3 vN; void main(){ float i = pow(max(0.0, 0.72 - dot(vN, vec3(0.0,0.0,1.0))), p); gl_FragColor = vec4(c, 1.0) * i * 1.9; }',
        side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
      }));
      m.scale.setScalar(scale); return m;
    }

    /* ---------- بناء الأجرام ---------- */

    /* حجم نسبي للأقمار للعرض فقط (يعتمد لوغاريتم نصف القطر المنشور، وليس مقياساً علمياً) */
    function moonK(e) {
      var f = (e.facts || []).filter(function (x) { return x.en === 'Mean radius' || x.en === 'Radius'; })[0];
      var R = f ? parseFloat(String(f.value).replace(/,/g, '')) : 500;
      return Math.max(0.4, Math.min(0.85, 0.36 + 0.17 * (Math.log(R) / Math.LN10 - 0.8)));
    }
    /* خامة سطح تخطيطية (حفر وبقع) لأجرام لا نملك لها صورة موثّقة؛ ليست صورة حقيقية للسطح */
    /* ---- نفس خوارزمية خامات الأقمار في «اكتشف التجربة» (script.js: makeMoonTexture) ---- */
    function hash3(ix, iy, iz) {
      var h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(iz, 1274126177);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
    function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
    function vnoise(x, y, z) {
      var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
      var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
      return lerp(
        lerp(lerp(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u), lerp(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
        lerp(lerp(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u), lerp(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v), w);
    }
    function fbm3(x, y, z, oct) { var a = 0.5, sm = 0, f = 1; for (var i = 0; i < oct; i++) { sm += a * vnoise(x * f, y * f, z * f); f *= 2.03; a *= 0.5; } return sm; }
    function hexRGB(hex) { var n = parseInt(String(hex).replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    function mixRGB(a, b, t, o) { o[0] = lerp(a[0], b[0], t); o[1] = lerp(a[1], b[1], t); o[2] = lerp(a[2], b[2], t); }
    function paintSphere(w, h, fn) {
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data, rgb = [0, 0, 0];
      for (var y = 0; y < h; y++) {
        var lat = (0.5 - (y + 0.5) / h) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
        for (var x = 0; x < w; x++) {
          var lon = ((x + 0.5) / w) * 6.283185307;
          fn(cl * Math.cos(lon), sl, cl * Math.sin(lon), lat, rgb);
          var i = (y * w + x) * 4; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0); return c;
    }
    function addCraters(canvas, count, rMin, rMax) {
      var g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
      for (var i = 0; i < count; i++) {
        var x = Math.random() * w, y = h * 0.12 + Math.random() * h * 0.76, r = rMin + Math.pow(Math.random(), 2.2) * (rMax - rMin);
        var gr = g.createRadialGradient(x, y, r * 0.1, x, y, r);
        gr.addColorStop(0, 'rgba(0,0,0,0.30)'); gr.addColorStop(0.72, 'rgba(0,0,0,0.12)'); gr.addColorStop(0.88, 'rgba(255,255,255,0.20)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283185307); g.fill();
      }
    }
    /* وصف الخامة لكل قمر: إن وُجد data.js للموقع نأخذ حقل tex منه (فيطابق «اكتشف التجربة» تماماً)، وإلا وصف افتراضي */
    var MOON_TEX = {
      phobos: { mode: 'rock', base: '#6f6760', alt: '#8e857b', scale: 3.2, craters: 34 },
      deimos: { mode: 'rock', base: '#7d756c', alt: '#9a9187', scale: 3.0, craters: 18 },
      io: { mode: 'volcanic', base: '#d9c46a', alt: '#c79a3c', scale: 2.4, craters: 0 },
      europa: { mode: 'cracks', base: '#d8cfc0', alt: '#b9a58a', scale: 2.2, craters: 4 },
      ganymede: { mode: 'twotone', base: '#8b8378', alt: '#b4aa9b', scale: 2.6, craters: 40 },
      callisto: { mode: 'rock', base: '#5f574f', alt: '#8a7f72', scale: 3.0, craters: 90 },
      mimas: { mode: 'rock', base: '#a9a7a3', alt: '#c3c1bc', scale: 2.8, craters: 40 },
      enceladus: { mode: 'cracks', base: '#eef2f6', alt: '#cfd8e2', scale: 2.0, craters: 6 },
      tethys: { mode: 'rock', base: '#c4c3c0', alt: '#dddcd9', scale: 2.4, craters: 30 },
      dione: { mode: 'twotone', base: '#b2b1ae', alt: '#d2d0cb', scale: 2.4, craters: 24 },
      rhea: { mode: 'rock', base: '#aaa8a3', alt: '#c9c6c0', scale: 2.6, craters: 46 },
      titan: { mode: 'haze', base: '#b8873a', alt: '#d9a95a', scale: 2.2, craters: 0 },
      iapetus: { mode: 'twotone', base: '#3f3a34', alt: '#d9d6cf', scale: 2.0, craters: 24 },
      miranda: { mode: 'cracks', base: '#a9adb1', alt: '#c4c7ca', scale: 2.8, craters: 22 },
      ariel: { mode: 'cracks', base: '#a7abae', alt: '#c8cacc', scale: 2.4, craters: 22 },
      umbriel: { mode: 'rock', base: '#5b5f63', alt: '#7d8185', scale: 2.8, craters: 40 },
      titania: { mode: 'cracks', base: '#9a9a96', alt: '#b9b8b2', scale: 2.4, craters: 36 },
      oberon: { mode: 'rock', base: '#7d7771', alt: '#a39c93', scale: 2.8, craters: 50 },
      triton: { mode: 'twotone', base: '#c7bfb6', alt: '#e1d6cb', scale: 2.2, craters: 8 },
      proteus: { mode: 'rock', base: '#5d5b59', alt: '#807d79', scale: 3.0, craters: 30 },
      charon: { mode: 'twotone', base: '#8c8580', alt: '#b4a89c', scale: 2.4, craters: 22 },
      pluto: { mode: 'twotone', base: '#b89c82', alt: '#e6d8c6', scale: 2.2, craters: 8 }
    };
    function moonTexDef(id, hex) {
      var D = (typeof window !== 'undefined' && window.CODEVERSE_DATA && window.CODEVERSE_DATA.moons) || null, t = null;
      if (D) for (var i = 0; i < D.length; i++) if (D[i].id === id && D[i].tex) t = D[i].tex;
      return t || MOON_TEX[id] || { mode: 'rock', base: hex || '#888888', alt: '#aaaaaa', scale: 2.4, craters: 20 };
    }
    function proceduralTex(id, hex) {
      var t = moonTexDef(id, hex), A = hexRGB(t.base), B = hexRGB(t.alt || t.base), sc = t.scale || 2.4;
      var crack = [150, 104, 72], dark = [58, 40, 30], orange = [222, 128, 40];
      var c = paintSphere(512, 256, function (x, y, z, lat, o) {
        var n = fbm3(x * sc + 5, y * sc + 2, z * sc + 9, 5), k = smooth(0.34, 0.66, n);
        if (t.mode === 'twotone') k = smooth(-0.15, 0.15, x + (n - 0.5) * 0.35);
        mixRGB(A, B, k, o);
        if (t.mode === 'volcanic') {
          mixRGB(o, orange, smooth(0.5, 0.7, fbm3(x * 7 + 1, y * 7, z * 7, 3)) * 0.7, o);
          mixRGB(o, dark, smooth(0.72, 0.8, fbm3(x * 11 + 4, y * 11, z * 11, 2)), o);
        } else if (t.mode === 'cracks') {
          var r = 1 - Math.abs(2 * fbm3(x * 4 + 2, y * 4, z * 4 + 8, 4) - 1);
          mixRGB(o, crack, smooth(0.9, 0.97, r) * 0.9, o);
        } else if (t.mode === 'haze') {
          var f = 0.94 + fbm3(x * 3, y * 3, z * 3, 3) * 0.1; o[0] *= f; o[1] *= f; o[2] *= f;
        }
      });
      if (t.craters) addCraters(c, t.craters * 2, 3, 12);
      var tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = maxAniso; return tx;
    }
    /* سديم بديل برمجي (نفس makeNebulaCanvas في الاستكشاف) إن غابت صور textures/nebulaN */
    function nebulaCanvas(colA, colB, seed) {
      var S = 256, c = document.createElement('canvas'); c.width = c.height = S;
      var g = c.getContext('2d'), img = g.createImageData(S, S), A = new THREE.Color(colA), B = new THREE.Color(colB), x, y;
      function mk(sd) {
        var P = new Float32Array(1024), i; for (i = 0; i < 1024; i++) P[i] = hash3(i, sd, 7);
        function h(ix, iy) { return P[((ix * 73 + iy * 151 + sd * 37) & 1023)]; }
        function sm(t) { return t * t * (3 - 2 * t); }
        function n2(px, py) { var x0 = Math.floor(px), y0 = Math.floor(py), fx = sm(px - x0), fy = sm(py - y0), a = h(x0, y0), b = h(x0 + 1, y0), c2 = h(x0, y0 + 1), d = h(x0 + 1, y0 + 1); return a + (b - a) * fx + (c2 - a) * fy + (a - b - c2 + d) * fx * fy; }
        return function (px, py) { var v = 0, am = 0.5, f = 1; for (var o = 0; o < 5; o++) { v += am * n2(px * f, py * f); am *= 0.5; f *= 2.03; } return v; };
      }
      var f1 = mk(seed), f2 = mk(seed + 11);
      for (y = 0; y < S; y++) for (x = 0; x < S; x++) {
        var nx = x / S * 2 - 1, ny = y / S * 2 - 1, d = Math.sqrt(nx * nx + ny * ny), fall = Math.pow(clamp(1 - d, 0, 1), 1.25);
        var wx = nx + (f2(x * 0.02, y * 0.02) - 0.5) * 0.5, wy = ny + (f2(x * 0.02 + 7, y * 0.02) - 0.5) * 0.5;
        var n = f1(wx * 2.6 + 3, wy * 2.6 + 3), v = clamp((n - 0.36) * 2.4, 0, 1) * fall, k = clamp(f2(wx * 3 + 1, wy * 3) * 1.4, 0, 1);
        var knot = Math.pow(clamp((f1(wx * 7, wy * 7) - 0.6) * 4, 0, 1), 2) * fall, p = (y * S + x) * 4;
        img.data[p] = clamp((A.r + (B.r - A.r) * k) * 255 * (0.6 + knot), 0, 255);
        img.data[p + 1] = clamp((A.g + (B.g - A.g) * k) * 255 * (0.6 + knot), 0, 255);
        img.data[p + 2] = clamp((A.b + (B.b - A.b) * k) * 255 * (0.6 + knot), 0, 255);
        img.data[p + 3] = clamp((v + knot * 0.6) * 255, 0, 255);
      }
      g.putImageData(img, 0, 0); return c;
    }
    var NEB = {
      'orion-nebula': { key: 'nebula1', cols: [0xff6f91, 0x6a5cff], op: 0.8, seed: 3 },
      'carina-nebula': { key: 'nebula2', cols: [0xffa347, 0xd8332a], op: 0.75, seed: 9 },
      'crab-nebula': { key: 'nebula3', cols: [0x5fd0ff, 0xff7a3a], op: 0.7, seed: 17 },
      'helix-nebula': { key: 'nebula4', cols: [0x6dffb4, 0x1d8aa8], op: 0.7, seed: 23 }
    };
    var BH_VERT = 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
    var BH_FRAG = ['varying vec2 vP; uniform float uTime; uniform float uIn; uniform float uOut;', 'void main(){',
      '  float r = length(vP); float t = clamp((r - uIn) / (uOut - uIn), 0.0, 1.0); float a = atan(vP.y, vP.x);',
      '  float s1 = sin(a * 6.0 - uTime * 2.2 / (0.4 + t) + t * 14.0) * 0.5 + 0.5;',
      '  float s2 = sin(a * 17.0 - uTime * 3.1 / (0.4 + t) - t * 30.0) * 0.5 + 0.5;',
      '  float dens = mix(s1, s2, 0.5);', '  float fall = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.55, 1.0, t));',
      '  vec3 col = mix(vec3(1.0, 0.93, 0.78), vec3(1.0, 0.55, 0.16), smoothstep(0.0, 0.35, t));',
      '  col = mix(col, vec3(0.45, 0.12, 0.04), smoothstep(0.3, 1.0, t));', '  float dop = 0.55 + 0.45 * cos(a - 0.6);',
      '  float I = (0.55 + 0.6 * dens) * fall * dop * (1.6 - t);', '  gl_FragColor = vec4(col * I, I);', '}'].join('\n');
    var photonTex = null;
    function photonRing() {
      if (photonTex) return photonTex;
      var c = document.createElement('canvas'); c.width = c.height = 256;
      var g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.34, 'rgba(0,0,0,0)'); gr.addColorStop(0.39, 'rgba(255,214,160,0.95)');
      gr.addColorStop(0.43, 'rgba(255,150,70,0.45)'); gr.addColorStop(0.6, 'rgba(255,120,40,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
      photonTex = new THREE.CanvasTexture(c); photonTex.encoding = THREE.sRGBEncoding; return photonTex;
    }
    function cloudBody(spin, palette, n, spread, flat, bright) {
      for (var q = 0; q < n; q++) {
        var s = sprite(palette[q % palette.length], 0.9 + Math.random() * 1.5, (bright || 0.2) * (0.7 + Math.random() * 0.6), true);
        var a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), rr = Math.pow(Math.random(), 0.6) * spread;
        s.position.set(rr * Math.sin(b) * Math.cos(a) * flat[0], rr * Math.sin(b) * Math.sin(a) * flat[1], rr * Math.cos(b) * flat[2]);
        spin.add(s);
      }
      var st = new THREE.BufferGeometry(), sp = new Float32Array(100 * 3);
      for (var k = 0; k < 100; k++) { var u = Math.random() * 6.283, w = Math.acos(2 * Math.random() - 1), r2 = 0.2 + Math.random() * 1.1; sp[k * 3] = r2 * Math.sin(w) * Math.cos(u); sp[k * 3 + 1] = r2 * Math.sin(w) * Math.sin(u) * 0.8; sp[k * 3 + 2] = r2 * Math.cos(w); }
      st.setAttribute('position', new THREE.BufferAttribute(sp, 3));
      spin.add(new THREE.Points(st, new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, sizeAttenuation: true, transparent: true, opacity: 0.85 })));
    }

    /* رسم خامات الأقمار واحدة واحدة كي لا تتجمّد الصفحة عند التحميل */
    var texQueue = [], pumping = false;
    function pumpQueue() {
      if (pumping || !texQueue.length) return; pumping = true;
      setTimeout(function () { var f = texQueue.shift(); try { f(); } catch (err) {} pumping = false; pumpQueue(); }, 30);
    }
    function build(e, obliq) {
      var root = new THREE.Group();          // موضع + مقياس بالبكسل
      var user = new THREE.Group();          // تدوير المستخدم بالسحب
      var tilt = new THREE.Group();          // ميل المحور
      var spin = new THREE.Group();          // دوران ذاتي
      root.add(user); user.add(tilt); tilt.add(spin);
      tilt.rotation.z = (obliq || 0) * Math.PI / 180;
      var id = e.id, extra = { ringed: false, width: 1 };

      function planet(texKey, opt) {
        opt = opt || {};
        var mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(e.color), roughness: 0.95, metalness: 0 });
        var mesh = new THREE.Mesh(SPH, mat); spin.add(mesh);
        loadTex(texKey, true, function (t) { if (t) { mat.map = t; mat.color.set(0xffffff); mat.needsUpdate = true; } });
        return mesh;
      }
      if (id === 'sun') {
        var sm = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb030') });
        spin.add(new THREE.Mesh(SPH, sm));
        loadTex('sun', true, function (t) { if (t) { sm.map = t; sm.color.set(0xffffff); sm.needsUpdate = true; } });
        var g1 = sprite('#ff9a1a', 3.4, 0.85, true), g2 = sprite('#ffd27a', 2.2, 0.6, true);
        root.add(g1); root.add(g2); g1.position.z = -1; g2.position.z = -0.9;
        extra.width = 1.9;
      } else if (id === 'earth') {
        planet('earth');
        var cm = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false });
        var cl = new THREE.Mesh(SPH, cm); cl.scale.setScalar(1.012); spin.add(cl);
        loadTex('earthClouds', false, function (t) { if (t) { cm.alphaMap = t; cm.needsUpdate = true; } else cl.visible = false; });
        extra.width = 1.0;
      } else if (id === 'venus') {
        var vm = planet('venus');
        loadTex('venusAtmos', true, function (t) { if (t && vm.material) { vm.material.map = t; vm.material.color.set(0xffffff); vm.material.needsUpdate = true; } });
        extra.width = 1.0;
      } else if (id === 'mars') {
        planet('mars'); extra.width = 1.0;
      } else if (id === 'saturn') {
        planet('saturn');
        var inner = 1.28, outer = 2.35;
        var rg = new THREE.RingGeometry(inner, outer, 160, 1);
        var pos = rg.attributes.position, uv = rg.attributes.uv, v = new THREE.Vector3();
        for (var i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5); }
        var rmat = new THREE.MeshBasicMaterial({ color: 0xd9c49a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
        var ring = new THREE.Mesh(rg, rmat); ring.rotation.x = Math.PI / 2; tilt.add(ring);
        loadTex('saturnRing', true, function (t) { if (t) { rmat.map = t; rmat.color.set(0xffffff); rmat.opacity = 1; rmat.needsUpdate = true; } });
        extra.ringed = true; extra.width = outer;
      } else if (TEX[id]) {
        planet(id);
      } else if (e.moonTex || id === 'pluto') {
        var pm = new THREE.MeshStandardMaterial({ color: new THREE.Color(e.color), roughness: 0.96, metalness: 0 });
        texQueue.push(function () { pm.map = proceduralTex(id, e.color); pm.color.set(0xffffff); pm.needsUpdate = true; }); pumpQueue();
        spin.add(new THREE.Mesh(SPH, pm));
      } else if (NEB[id]) {
        var nb = NEB[id];
        var nmat = new THREE.SpriteMaterial({ transparent: true, opacity: nb.op, depthWrite: false, blending: THREE.AdditiveBlending, rotation: 0.4 });
        var nsp = new THREE.Sprite(nmat); nsp.scale.set(3.0, 3.0, 1); spin.add(nsp);
        nmat.map = new THREE.CanvasTexture(nebulaCanvas(nb.cols[0], nb.cols[1], nb.seed)); nmat.map.encoding = THREE.sRGBEncoding; nmat.needsUpdate = true;
        var nstems = TEX[nb.key];
        loadTex(nb.key, true, function (t) { if (t) { nmat.map = t; nmat.needsUpdate = true; } });
        extra.width = 1.5;
      } else if (id === 'andromeda') {
        var N = 5200, gp = new Float32Array(N * 3), gc = new Float32Array(N * 3), col = new THREE.Color();
        for (var j = 0; j < N; j++) {
          var arm = j % 2, t = Math.pow(Math.random(), 0.7), ang = t * 9.5 + arm * Math.PI + (Math.random() - 0.5) * 0.5 * (1 - t * 0.4);
          var rad = 0.08 + t * 1.45, jit = (Math.random() - 0.5) * 0.18 * (0.4 + t);
          gp[j * 3] = Math.cos(ang) * rad + jit; gp[j * 3 + 1] = (Math.random() - 0.5) * 0.06 * (1 - t); gp[j * 3 + 2] = Math.sin(ang) * rad + jit;
          col.setHSL(0.62 - 0.1 * (1 - t), 0.55 + 0.3 * t, 0.55 + 0.25 * (1 - t)); gc[j * 3] = col.r; gc[j * 3 + 1] = col.g; gc[j * 3 + 2] = col.b;
        }
        var gg = new THREE.BufferGeometry();
        gg.setAttribute('position', new THREE.BufferAttribute(gp, 3)); gg.setAttribute('color', new THREE.BufferAttribute(gc, 3));
        var gal = new THREE.Points(gg, new THREE.PointsMaterial({ size: 0.028, vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
        spin.add(gal);
        var core = sprite('#ffe2b0', 1.0, 0.95, true); spin.add(core);
        tilt.rotation.x = 1.15; extra.width = 1.6;
      } else if (id === 'sgra' || id === 'm87' || id === 'cygnus-x1') {
        var br = 0.55;                                   // نصف قطر الأفق؛ القرص 1.9r → 5.4r كما في الاستكشاف
        spin.add(new THREE.Mesh(new THREE.SphereGeometry(br, 48, 32), new THREE.MeshBasicMaterial({ color: 0x000000 })));
        var dmat = new THREE.ShaderMaterial({
          uniforms: { uTime: { value: 0 }, uIn: { value: br * 1.9 }, uOut: { value: br * 5.4 } },
          vertexShader: BH_VERT, fragmentShader: BH_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
        });
        var disk = new THREE.Mesh(new THREE.RingGeometry(br * 1.9, br * 5.4, 96, 1), dmat);
        disk.rotation.x = -Math.PI / 2;
        var dtilt = new THREE.Group(); dtilt.rotation.set(id === 'm87' ? 1.0 : (id === 'cygnus-x1' ? 0.85 : 0.95), 0, id === 'm87' ? -0.2 : 0.15);
        dtilt.add(disk); tilt.add(dtilt);
        var ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: photonRing(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.95 }));
        ring.scale.set(br * 7.6, br * 7.6, 1); root.add(ring);
        var halo = sprite('#ff9a4a', br * 11, 0.22, true); halo.position.z = -1; root.add(halo);
        extra.mats = [dmat]; extra.width = 3.0;
      } else {
        planet(id);
      }
      return { root: root, user: user, spin: spin, extra: extra };
    }

    /* ---------- الحالة ---------- */
    var W = 1, H = 1, items = [], byId = {}, mode = 'belt', focusId = null, f = 0, fTarget = 0;
    var scroll = 0, scrollTarget = 0, vel = 0, active = false, hoverId = null, labelsHost = null;
    var beltRect = { top: 0, h: 300 }, focusZoom = 1, dpr = 1, spinRate = null, cenT = 0, cen = 0;
    var drag = null, lastT = 0, rafId = 0;
    var filterSet = null;

    function setItems(list, host) {
      items.forEach(function (it) { scene.remove(it.body.root); });
      items = []; byId = {}; labelsHost = host || null;
      if (labelsHost) labelsHost.textContent = '';
      list.forEach(function (e, idx) {
        var ob = opts.obliquity ? opts.obliquity(e.id) : 0;
        var body = build(e, ob);
        scene.add(body.root);
        var it = { e: e, body: body, x: 0, y: 0, tx: 0, ty: 0, s: 0, ts: 0, rot: 0, label: null, order: idx };
        if (labelsHost) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'belt-label';
          var n1 = document.createElement('span'); n1.className = 'bl-ar'; n1.textContent = e.name.ar.replace(/\s*\(.*\)\s*$/, '');
          var n2 = document.createElement('span'); n2.className = 'bl-en'; n2.textContent = e.name.en.replace(/\s*\(.*\)\s*$/, '');
          b.appendChild(n1); b.appendChild(n2);
          b.addEventListener('click', function () { if (opts.onSelect) opts.onSelect(e.id); });
          b.addEventListener('mouseenter', function () { hoverId = e.id; });
          b.addEventListener('mouseleave', function () { hoverId = null; });
          if (e.parent) { var n3 = document.createElement('span'); n3.className = 'bl-par'; n3.textContent = e.parentLabel || ''; b.insertBefore(n3, n2); }
          labelsHost.appendChild(b); it.label = b;
        }
        items.push(it); byId[e.id] = it;
      });
      layout();
    }
    function visibleItems() { return items.filter(function (it) { return !filterSet || filterSet[it.e.id]; }); }
    function unitR() { return Math.max(40, Math.min(88, Math.min(W * 0.075, beltRect.h * 0.27))); }
    function wide() { return W >= 860; }

    function layout() {
      var vis = visibleItems(), U = unitR(), total = 0;
      var by = beltRect.top + beltRect.h * 0.56;
      if (!wide()) {   // جوال: أكبر جرم يجب أن يتّسع تحت صف الأسماء داخل منطقة الحزام فلا يتداخل مع أزرار التصفية فوقها
        var km = 0; vis.forEach(function (it) { km = Math.max(km, SIZE[it.e.id] || moonK(it.e)); });
        var cap = beltRect.h * 0.56 - 112; if (km > 0 && U * km > cap) U = Math.max(16, cap / km);
      }
      var gap = U * 0.75, x = U * 0.9 + 12;
      items.forEach(function (it) { it.ts = 0; });
      vis.forEach(function (it, vi) {
        var k = SIZE[it.e.id] || moonK(it.e), r = U * k, w = Math.max(2 * r, 2 * r * (it.body.extra.width || 1) * 0.92);
        it.r = r; it.tx = x + w / 2; it.ty = by; it.ts = r; it.bw = w;
        it.row = wide() ? 0 : (vi & 1); it.lw = Math.max(72, 2 * (w + gap) - 8);   // جوال: الأسماء على صفّين متناوبين وبعرض محدود فلا تتداخل
        x += w + gap; total = x;
      });
      var mR = 0; vis.forEach(function (it) { mR = Math.max(mR, it.r); });
      layout.rowH = wide() ? 0 : 48;
      layout.labelY = wide() ? Math.max(52, by - mR - 12) : Math.max(beltRect.top + 100, by - mR - 12);   // صف أسماء ثابت فوق الحزام (جوال: داخل منطقة الحزام دائماً)
      layout.total = total;
      var maxScroll = Math.max(0, total - W + 40);
      scrollTarget = Math.max(0, Math.min(maxScroll, scrollTarget));
    }

    function focusPose(it) {
      var rr, cx, cy, ringK = it.body.extra.ringed ? 2.15 : (it.body.extra.width > 1.5 ? it.body.extra.width : 1.2);
      if (wide()) { cx = W * 0.27; cy = H * 0.55; rr = Math.min(W * 0.46 * 0.5, H * 0.74 * 0.5) / ringK * (it.body.extra.ringed ? 1.02 : 1.15); }
      else { cx = W * 0.5; cy = H * 0.245; rr = Math.min(W * 0.3, H * 0.16) / ringK * 0.85; }   // جوال: يبقى الجرم بين زر الرجوع وزر التدوير بلا تداخل
      if (cen > 0.001) {                               // وضع المنتصف: الجرم في وسط الشاشة وأكبر قليلاً
        var c2x = W * 0.5, c2y = wide() ? H * 0.42 : H * 0.33;
        var r2 = wide() ? Math.min(rr * 1.08, H * 0.34, W * 0.5 - Math.min(W * 0.27, 340) - 40) : Math.min(W * 0.36, H * 0.24) / ringK * (it.body.extra.ringed ? 0.95 : 0.98);
        cx += (c2x - cx) * cen; cy += (c2y - cy) * cen; rr += (r2 - rr) * cen;
      }
      return { x: cx, y: cy, r: rr * focusZoom };
    }

    function resize() {
      // اللوحة ثابتة بمقاس النافذة (position: fixed; inset: 0)، فنأخذ مقاسها هي لا مقاس عنصر أبيها
      W = Math.max(1, canvas.clientWidth || window.innerWidth); H = Math.max(1, canvas.clientHeight || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
      cam.left = -W / 2; cam.right = W / 2; cam.top = H / 2; cam.bottom = -H / 2; cam.updateProjectionMatrix();
      layout();
    }
    function setBeltRect(top, h) {
      var moved = beltRect.top !== top || beltRect.h !== Math.max(160, h);
      beltRect.top = top; beltRect.h = Math.max(160, h); layout();
      /* عند تمرير الصفحة أو تغيّر ارتفاع ما فوق الحزام: نثبّت الأجرام فوراً مع أسمائها (دون تهدئة) كي لا تتأخر عن الصفحة وتتداخل */
      if (moved && mode === 'belt' && f === 0) items.forEach(function (it) { it.y = it.ty; });
    }

    function setFilter(ids) { filterSet = ids ? ids.reduce(function (m, k) { m[k] = 1; return m; }, {}) : null; scrollTarget = 0; layout(); }
    function focus(id, instant) {
      if (!byId[id]) return false;
      focusId = id; mode = 'focus'; fTarget = 1; if (instant) f = 1;
      focusZoom = 1; spinRate = null; cenT = 0; var it = byId[id]; it.body.user.rotation.set(0, 0, 0); vel = 0;
      if (labelsHost) labelsHost.classList.add('is-off');
      return true;
    }
    function unfocus() {
      fTarget = 0; mode = 'belt'; if (labelsHost) labelsHost.classList.remove('is-off');
      if (focusId && byId[focusId]) { var it = byId[focusId]; scrollTarget = Math.max(0, it.tx - W / 2); layout(); }
    }
    function setActive(v) { active = !!v; canvas.style.display = active ? 'block' : 'none'; if (active && !rafId) { lastT = performance.now(); rafId = requestAnimationFrame(frame); } }

    /* ---------- التفاعل ---------- */
    function hit(px, py) {
      var best = null, bd = 1e9;
      visibleItems().forEach(function (it) {
        var dx = px - it.x, dy = py - it.y, d = Math.sqrt(dx * dx + dy * dy), lim = it.r * Math.max(1, Math.min(1.5, (it.body.extra.width || 1) * 0.6)) * 1.1;
        if (d < lim && d < bd) { bd = d; best = it; }
      });
      return best;
    }
    function pointerDown(ev, zone) {
      drag = { x: ev.clientX, y: ev.clientY, moved: 0, zone: zone, sx: scrollTarget };
      try { ev.target.setPointerCapture(ev.pointerId); } catch (e) {}
      vel = 0;
    }
    function pointerMove(ev, rect) {
      if (!drag) {
        if (mode === 'belt') { var h = hit(ev.clientX - rect.left, ev.clientY - rect.top); hoverId = h ? h.e.id : null; rect.el && (rect.el.style.cursor = h ? 'pointer' : 'grab'); }
        return;
      }
      var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
      if (drag.zone === 'belt') {
        scrollTarget = drag.sx - dx; scroll = scrollTarget; layout();
        var maxS = Math.max(0, layout.total - W + 40); scrollTarget = Math.max(0, Math.min(maxS, scrollTarget)); scroll = scrollTarget;
      } else if (focusId && byId[focusId]) {
        var u = byId[focusId].body.user;
        u.rotation.y += (ev.movementX || 0) * 0.009; u.rotation.x = Math.max(-1.2, Math.min(1.2, u.rotation.x + (ev.movementY || 0) * 0.007));
        vel = (ev.movementX || 0) * 0.009;
      }
    }
    function pointerUp(ev, rect) {
      if (!drag) return;
      var wasClick = drag.moved < 6, z = drag.zone; drag = null;
      if (wasClick && z === 'belt') {
        var h = hit(ev.clientX - rect.left, ev.clientY - rect.top);
        if (h && opts.onSelect) opts.onSelect(h.e.id);
      }
    }
    function wheel(ev, zone) {
      if (zone === 'belt' && mode === 'belt') {
        var d = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY;
        if (!ev.shiftKey && Math.abs(ev.deltaY) > Math.abs(ev.deltaX) && !ev.ctrlKey && ev.cancelable) { /* تمرير الصفحة العمودي يبقى طبيعياً إلا فوق الحزام */ }
        scrollTarget += d; layout(); ev.preventDefault();
      } else if (zone === 'focus' && mode === 'focus') {
        focusZoom = Math.max(0.65, Math.min(1.5, focusZoom - ev.deltaY * 0.001)); ev.preventDefault();
      }
    }
    function nudge(dir) { scrollTarget += dir * Math.max(220, W * 0.45); layout(); }

    /* ---------- الرسم ---------- */
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function frame(now) {
      rafId = 0;
      if (!active) return;
      var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      if (document.hidden) { rafId = requestAnimationFrame(frame); return; }
      cen += (cenT - cen) * Math.min(1, dt * 4.5); if (Math.abs(cenT - cen) < 0.001) cen = cenT;
      f += (fTarget - f) * Math.min(1, dt * 5.5);
      if (Math.abs(fTarget - f) < 0.001) f = fTarget;
      var fe = ease(Math.max(0, Math.min(1, f)));
      scroll += (scrollTarget - scroll) * Math.min(1, dt * 9);
      var k = Math.min(1, dt * 10);
      items.forEach(function (it) {
        var vis = !filterSet || filterSet[it.e.id];
        var isF = (it.e.id === focusId);
        var bx = it.tx - scroll, by = it.ty, bs = vis ? it.ts : 0;
        it.x += (bx - it.x) * k; it.y += (by - it.y) * k; it.s += (bs - it.s) * k;
        if (hoverId === it.e.id && mode === 'belt' && vis) it.hs = (it.hs || 0) + (1 - (it.hs || 0)) * k; else it.hs = (it.hs || 0) * (1 - k);
        var x = it.x, y = it.y, s = it.s * (1 + 0.1 * (it.hs || 0));
        if (isF) {
          var p = focusPose(it);
          x = x + (p.x - x) * fe; y = y + (p.y - y) * fe; s = s + (p.r - s) * fe;
        } else {
          s = s * (1 - fe);
        }
        var g = it.body.root;
        g.visible = s > 0.5;
        g.position.set(x - W / 2, H / 2 - y, 0);
        g.scale.setScalar(Math.max(0.0001, s));
        it.cx = x; it.cy = y; it.cs = s;
        // دوران ذاتي + عطالة السحب
        it.body.spin.rotation.y += (isF && spinRate != null ? spinRate : (SPIN[it.e.id] || 0.1) * (isF ? 1.6 : 1)) * dt;
        if (it.body.extra.mats) for (var mi = 0; mi < it.body.extra.mats.length; mi++) it.body.extra.mats[mi].uniforms.uTime.value += dt;
        if (isF && !drag) { it.body.user.rotation.y += vel; vel *= 0.94; }
        if (it.label) {
          var lx = it.x, ly = layout.labelY - (it.row ? layout.rowH : 0);
          if (it.lw && it.label._lw !== it.lw) { it.label._lw = it.lw; it.label.style.maxWidth = Math.round(it.lw) + 'px'; }
          if (!it.lw && it.label._lw) { it.label._lw = 0; it.label.style.maxWidth = ''; }
          it.label.style.transform = 'translate(' + Math.round(lx) + 'px,' + Math.round(ly) + 'px) translate(-50%,-100%)';
          var show = vis && lx > -120 && lx < W + 120;
          it.label.style.opacity = show ? (1 - fe) : 0;
          it.label.style.pointerEvents = (show && fe < 0.2) ? 'auto' : 'none';
          it.label.classList.toggle('is-hover', hoverId === it.e.id);
          it.label.tabIndex = show && fe < 0.2 ? 0 : -1;
        }
      });
      renderer.render(scene, cam);
      rafId = requestAnimationFrame(frame);
    }

    function dispose() { active = false; renderer.dispose(); }
    return {
      setItems: setItems, setFilter: setFilter, focus: focus, unfocus: unfocus, resize: resize, setBeltRect: setBeltRect,
      setActive: setActive, pointerDown: pointerDown, pointerMove: pointerMove, pointerUp: pointerUp, wheel: wheel, nudge: nudge,
      isFocused: function () { return mode === 'focus'; }, dispose: dispose,
      setSpin: function (r) { spinRate = (r == null ? null : r); }, setCenter: function (v) { cenT = v ? 1 : 0; },
      maxScroll: function () { return Math.max(0, layout.total - W + 40); }, getScroll: function () { return scrollTarget; }
    };
  }

  window.CodeVerse3D = { create: create };
})();