/* ==========================================================================
   CodeVerse — journey.js
   «الرحلة المجرية»: عرض حركة المجموعة الشمسية حول مركز المجرة فوق نفس المشهد والنموذج الفلكي (astro.js).
   لا مشهد ثانٍ ولا حلقة رسم ثانية؛ يعمل داخل مشهد المجموعة الشمسية الحالي ويُضيف:
     • مسارات الكواكب اللولبية (الشمس تتحرك ~47 و.ف/سنة والكواكب تدور حولها) بمقياس المسافات الحقيقي نفسه.
     • جسيمات غبار ساكنة في إطار المجرة تتدفق عكس اتجاه الحركة لإظهار السرعة.
     • سهم اتجاه حركة الشمس، سهم اتجاه مركز المجرة، وحلقات مستوى المجرة (للاتجاه فقط).
     • لوحة: التحكم بالزمن، الإحصاءات، وخريطة مجرة تخطيطية يتحرك عليها موضع الشمس.

   الواجهة: deps = { THREE, scene, camera, Astro, K (وحدات المشهد لكل و.ف), planets:[{id,color}],
                     getSimDays(), getEpochDays(), onExit(), createGlowSprite }
   ========================================================================== */
(function () {
  'use strict';

  var RATES = [
    { id: 'pause', label: 'إيقاف', days: 0, note: 'الزمن متوقف.' },
    { id: 'slow', label: 'بطيء', days: 1, note: 'ثانية واحدة = يوم واحد.' },
    { id: 'normal', label: 'عادي', days: 10, note: 'ثانية واحدة = 10 أيام (الأرض تكمل دورة كل ~37 ثانية).' },
    { id: 'medium', label: 'متوسط', days: 60, note: 'ثانية واحدة = شهران تقريباً؛ ترى الشمس والكواكب تنطلق بوضوح عبر الغبار.' },
    { id: 'fast', label: 'سريع', days: 365.25, note: 'ثانية واحدة = سنة؛ الكواكب الداخلية تدور بسرعة كبيرة.' },
    { id: 'galactic', label: 'مجري', days: 365.25e6, note: 'ثانية واحدة = مليون سنة. دوران الكواكب حول الشمس يصبح ملايين اللفات في الثانية فلا يمكن عرضه، فيُجمَّد. سرعة اندفاع الغبار في المشهد رمزية ثابتة؛ الأرقام والخريطة هي الحقيقية.' }
  ];

  function create(deps) {
    var THREE = deps.THREE, Astro = deps.Astro, K = deps.K, scene = deps.scene, camera = deps.camera;
    var panelHidden = false, reopenBtn = null, active = false, rateIdx = 3, built = false, compact = false;
    var group = null, trails = [], sunTrail = null, particles = null, panel = null, els = {};
    var heading = new THREE.Vector3(Astro.DIRECTIONS.heading.x, Astro.DIRECTIONS.heading.y, Astro.DIRECTIONS.heading.z).normalize();
    var gcDir = new THREE.Vector3(Astro.DIRECTIONS.galacticCenter.x, Astro.DIRECTIONS.galacticCenter.y, Astro.DIRECTIONS.galacticCenter.z).normalize();
    var ngp = new THREE.Vector3(Astro.DIRECTIONS.galacticNorth.x, Astro.DIRECTIONS.galacticNorth.y, Astro.DIRECTIONS.galacticNorth.z).normalize();
    var unitsPerDay = Astro.GAL.auPerYear / Astro.YEAR_DAYS * K;          // سرعة الشمس بوحدات المشهد لكل يوم
    var WINDOW_DAYS = 730;                                                  // طول المسار المعروض (سنتان)
    var CAP = 720;
    var KS = K / 40, BOX = 3200 * KS, travel = 0;   // الثوابت البصرية مضبوطة بنسبة المقياس
    var mobile = !!deps.isMobile;
    var lastSample = null, histT = new Float64Array(CAP), histRel = [], head = 0, count = 0;
    var panelTimer = 0, mapTimer = 0, tmp = { x: 0, y: 0, z: 0 }, simStart = 0;

    function isGalactic() { return RATES[rateIdx].id === 'galactic'; }
    function planetCount() { return deps.planets.length; }

    /* ---------- بناء العناصر ثلاثية الأبعاد (مرة واحدة) ---------- */
    var labelSprites = [];
    function curLang() { return (window.CV_LANG && CV_LANG.get()) === 'en' ? 'en' : 'ar'; }
    /* النص يُرسم بعرض يتسع له كاملاً (لا يُقصّ أبداً)، والحجم الفعلي للحرف في المشهد ثابت */
    function paintLabel(sp) {
      var o = sp.userData.lbl, en = curLang() === 'en';
      var text = typeof o.text === 'string' ? o.text : (en ? o.text.en : o.text.ar);
      var h = o.h, px = Math.round(h * 0.42), font = '700 ' + px + 'px ' + (en ? 'Orbitron, Cairo, Arial, sans-serif' : 'Cairo, Tahoma, sans-serif');
      var m = document.createElement('canvas').getContext('2d'); m.font = font;
      var tw = Math.ceil(m.measureText(text).width) + 48;
      var w = Math.max(o.w, tw);
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var g = c.getContext('2d');
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = en ? 'ltr' : 'rtl';
      g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 8;
      g.fillStyle = o.color; g.fillText(text, w / 2, h / 2);
      var t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter;
      if (sp.material.map) sp.material.map.dispose();
      sp.material.map = t; sp.material.needsUpdate = true;
      var ws = o.worldW * w / o.w;
      sp.scale.set(ws, ws * h / w, 1);
    }
    function textSprite(text, color, w, h, worldW) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false }));
      sp.userData.lbl = { text: text, color: color, w: w, h: h, worldW: worldW };
      sp.renderOrder = 20;
      paintLabel(sp); labelSprites.push(sp);
      return sp;
    }
    if (window.CV_LANG) CV_LANG.onChange(function () { labelSprites.forEach(paintLabel); });

    function arrow(dir, len, color, label, labelColor) {
      var g = new THREE.Group();
      var pts = new Float32Array([0, 0, 0, dir.x * len, dir.y * len, dir.z * len]);
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      g.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.55, depthWrite: false })));
      var cone = new THREE.Mesh(new THREE.ConeGeometry(len * 0.022, len * 0.09, 18), new THREE.MeshBasicMaterial({ color: color }));
      cone.position.copy(dir).multiplyScalar(len);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      g.add(cone);
      var sp = textSprite(label, labelColor, 640, 120, len * 0.52);
      sp.position.copy(dir).multiplyScalar(len * 1.1);
      g.add(sp);
      return g;
    }

    function build() {
      if (built) return;
      built = true;
      group = new THREE.Group();
      group.visible = false;
      scene.add(group);

      var L = K * 30 * 1.25;
      group.add(arrow(heading, L, 0x7fd0ff, { ar: 'اتجاه حركة الشمس حول المجرة', en: 'Direction of the Sun’s motion around the galaxy' }, '#bfe6ff'));
      group.add(arrow(gcDir, L, 0xffa347, { ar: 'اتجاه مركز المجرة (≈26,000 سنة ضوئية)', en: 'Direction of the galactic center (≈26,000 light-years)' }, '#ffd2a0'));

      // حلقات مستوى المجرة: للاتجاه فقط
      var u = new THREE.Vector3(0, 0, 1).cross(ngp);
      if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
      u.normalize();
      var v = new THREE.Vector3().crossVectors(ngp, u).normalize();
      [0.8, 1.6, 2.4].forEach(function (f, i) {
        var N = 160, arr = new Float32Array(N * 3);
        for (var k = 0; k < N; k++) {
          var a = k / N * Math.PI * 2;
          arr[k * 3] = (u.x * Math.cos(a) + v.x * Math.sin(a)) * L * f;
          arr[k * 3 + 1] = (u.y * Math.cos(a) + v.y * Math.sin(a)) * L * f;
          arr[k * 3 + 2] = (u.z * Math.cos(a) + v.z * Math.sin(a)) * L * f;
        }
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        group.add(new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: 0x6f86c8, transparent: true, opacity: 0.2 - i * 0.04, depthWrite: false })));
      });
      var gl = textSprite({ ar: 'مستوى مجرة درب التبانة (للتوجيه فقط)', en: 'Plane of the Milky Way (for orientation only)' }, '#9db2f0', 640, 120, L * 0.5);
      gl.position.copy(u).multiplyScalar(L * 1.6);
      group.add(gl);

      // مسارات الكواكب
      for (var i = 0; i < planetCount(); i++) {
        histRel.push(new Float32Array(CAP * 3));
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((CAP + 1) * 3), 3));
        geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array((CAP + 1) * 3), 3));
        geo.setDrawRange(0, 0);
        var ln = new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        ln.frustumCulled = false;
        group.add(ln);
        trails.push({ line: ln, color: new THREE.Color(deps.planets[i].color) });
      }
      // مسار الشمس
      var sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      sg.setAttribute('color', new THREE.BufferAttribute(new Float32Array([1, 0.85, 0.5, 0, 0, 0]), 3));
      sunTrail = new THREE.Line(sg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      sunTrail.frustumCulled = false;
      group.add(sunTrail);

      // غبار مجري ساكن في إطار المجرة: يتدفق عكس اتجاه حركة الشمس على شكل خطوط سرعة
      var NP = mobile ? 250 : 520, pa = new Float32Array(NP * 2 * 3), pe = new Float32Array(NP * 2);
      for (var p = 0; p < NP; p++) {
        var x = (Math.random() * 2 - 1) * BOX, y = (Math.random() * 2 - 1) * BOX, z = (Math.random() * 2 - 1) * BOX;
        for (var e = 0; e < 2; e++) { pa[(p * 2 + e) * 3] = x; pa[(p * 2 + e) * 3 + 1] = y; pa[(p * 2 + e) * 3 + 2] = z; pe[p * 2 + e] = e; }
      }
      var pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.BufferAttribute(pa, 3));
      pg.setAttribute('aEnd', new THREE.BufferAttribute(pe, 1));
      particles = new THREE.LineSegments(pg, new THREE.ShaderMaterial({
        uniforms: { uTravel: { value: new THREE.Vector3() }, uBox: { value: BOX }, uStreak: { value: 20 }, uDir: { value: heading.clone() } },
        vertexShader: [
          'attribute float aEnd; uniform vec3 uTravel; uniform float uBox; uniform float uStreak; uniform vec3 uDir; varying float vA;',
          'void main(){',
          '  vec3 p = mod(position - uTravel + vec3(uBox), vec3(2.0 * uBox)) - vec3(uBox);',
          '  vec3 q = p + uDir * uStreak * aEnd;',
          '  gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0);',
          '  vA = (1.0 - aEnd) * (1.0 - smoothstep(uBox * 0.6, uBox, length(p)));',
          '}'
        ].join('\n'),
        fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(0.7, 0.85, 1.0, vA * 0.22); }',
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      particles.frustumCulled = false;
      group.add(particles);

      // مسار الشمس إلى الأمام (للتوجيه) ولمعان بعيد باتجاه مركز المجرة
      var fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, heading.x * K * 120, heading.y * K * 120, heading.z * K * 120]), 3));
      group.add(new THREE.Line(fg, new THREE.LineBasicMaterial({ color: 0x7fd0ff, transparent: true, opacity: 0.25, depthWrite: false })));
      if (deps.createGlowSprite) {
        var core = deps.createGlowSprite(0xffc27a, K * 20, 0.55);
        core.position.copy(gcDir).multiplyScalar(K * 150);
        group.add(core);
        var cl = textSprite({ ar: 'مركز المجرة', en: 'Galactic center' }, '#ffd9a0', 640, 120, K * 12);
        cl.position.copy(gcDir).multiplyScalar(K * 150);
        group.add(cl);
      }

      buildPanel();
    }

    /* ---------- اللوحة ---------- */
    function el(tag, cls, txt) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (txt !== undefined) n.textContent = txt;
      return n;
    }

    function buildPanel() {
      var st = document.createElement('style');
      st.textContent =
        '#journey-panel{position:fixed;z-index:35;right:14px;top:76px;width:min(330px,calc(100vw - 28px));max-height:calc(100vh - 150px);overflow:auto;' +
        'background:rgba(5,8,22,.9);border:1px solid rgba(120,150,255,.28);border-inline-start:3px solid #7fd0ff;padding:.75rem .85rem;color:#e9eeff;' +
        'font-family:Cairo,sans-serif;direction:rtl;display:none}' +
        '#journey-panel.is-on{display:block}' +
        '#journey-panel h2{font-size:1rem;margin:0 0 .15rem;color:#bfe6ff;font-weight:700}' +
        '#journey-panel .gj-sub{font-size:.72rem;color:#9aa8d6;margin:0 0 .55rem}' +
        '#journey-panel .gj-clock{font-family:Orbitron,Cairo,sans-serif;font-size:1.05rem;color:#fff;margin:0}' +
        '#journey-panel .gj-badge{display:inline-block;font-size:.66rem;border:1px solid rgba(255,200,120,.5);color:#ffd9a0;padding:.05rem .4rem;margin:.25rem 0 .5rem}' +
        '#journey-panel .gj-rates{display:flex;flex-wrap:wrap;gap:.3rem;margin:.2rem 0 .3rem}' +
        '#journey-panel button{background:transparent;border:1px solid rgba(143,180,255,.45);color:#e9eeff;padding:.18rem .55rem;font:inherit;font-size:.78rem;cursor:pointer}' +
        '#journey-panel button[aria-pressed="true"]{background:rgba(127,208,255,.25);border-color:#7fd0ff}' +
        '#journey-panel .gj-note{font-size:.7rem;color:#9aa8d6;margin:.1rem 0 .55rem;min-height:2.2em;line-height:1.5}' +
        '#journey-panel dl{margin:0 0 .5rem;display:grid;grid-template-columns:auto 1fr;gap:.15rem .6rem;font-size:.76rem}' +
        '#journey-panel dt{color:#9aa8d6}#journey-panel dd{margin:0;text-align:left;direction:ltr;color:#fff}' +
        '#journey-panel canvas{display:block;width:100%;aspect-ratio:1/1;background:#02030a;border:1px solid rgba(120,150,255,.2);margin:.2rem 0 .5rem}' +
        '#journey-panel details{font-size:.72rem;line-height:1.6;color:#c9d3f5;margin:.3rem 0}' +
        '#journey-panel summary{cursor:pointer;color:#bfe6ff}' +
        '#journey-panel .gj-row{display:flex;gap:.4rem;margin-top:.4rem}' +
        '#journey-panel.is-compact canvas,#journey-panel.is-compact details,#journey-panel.is-compact dl{display:none}' +
        '#journey-panel .gj-hide{position:absolute;top:.35rem;left:.45rem;padding:.05rem .45rem;font-size:.72rem}' +
        '#journey-reopen{position:fixed;z-index:35;right:14px;top:76px;display:none;background:rgba(5,8,22,.9);color:#bfe6ff;border:1px solid rgba(127,208,255,.5);padding:.3rem .8rem;font:inherit;font-family:Cairo,sans-serif;font-size:.78rem;cursor:pointer;direction:rtl}' +
        '#journey-reopen.is-on{display:block}' +
        '@media (max-width:820px){#journey-panel{top:auto;bottom:74px;right:8px;left:8px;width:auto;max-height:46vh}}';
      document.head.appendChild(st);

      panel = el('aside', '');
      panel.id = 'journey-panel';
      panel.setAttribute('aria-label', 'الرحلة المجرية');
      var hideBtn = el('button', 'gj-hide', 'إخفاء ✕');
      hideBtn.type = 'button';
      hideBtn.title = 'إخفاء شريط المعلومات (يمكنك إرجاعه)';
      hideBtn.addEventListener('click', function () { setPanelHidden(true); });
      panel.appendChild(hideBtn);
      reopenBtn = el('button', '', 'إظهار معلومات الرحلة');
      reopenBtn.id = 'journey-reopen';
      reopenBtn.type = 'button';
      reopenBtn.addEventListener('click', function () { setPanelHidden(false); });
      document.body.appendChild(reopenBtn);
      panel.appendChild(el('h2', '', 'الرحلة المجرية'));
      panel.appendChild(el('p', 'gj-sub', 'الشمس وكواكبها تسير معاً حول مركز مجرة درب التبانة'));
      els.clock = el('p', 'gj-clock', '');
      panel.appendChild(els.clock);
      els.date = el('p', 'gj-sub', '');
      panel.appendChild(els.date);
      panel.appendChild(el('span', 'gj-badge', 'زمن محاكى — ليس زمناً حقيقياً'));

      var rates = el('div', 'gj-rates');
      els.rateBtns = RATES.map(function (r, i) {
        var b = el('button', '', r.label);
        b.type = 'button';
        b.setAttribute('aria-pressed', i === rateIdx ? 'true' : 'false');
        b.addEventListener('click', function () { setRate(i); });
        rates.appendChild(b);
        return b;
      });
      panel.appendChild(rates);
      els.note = el('p', 'gj-note', '');
      panel.appendChild(els.note);

      var dl = el('dl');
      var defs = [['sp', 'سرعة الشمس'], ['dist', 'المسافة المقطوعة'], ['orbit', 'من الدورة المجرية'], ['R', 'البعد عن المركز'], ['z', 'الارتفاع عن المستوى']];
      defs.forEach(function (d) {
        dl.appendChild(el('dt', '', d[1]));
        els[d[0]] = el('dd', '', '');
        dl.appendChild(els[d[0]]);
      });
      panel.appendChild(dl);

      els.map = document.createElement('canvas');
      els.map.width = 300; els.map.height = 300;
      els.map.setAttribute('aria-label', 'خريطة تخطيطية لمجرة درب التبانة وموضع الشمس');
      panel.appendChild(els.map);

      var det = el('details');
      det.appendChild(el('summary', '', 'ما الدقيق علمياً وما المبسّط؟'));
      var t = el('div');
      t.innerHTML =
        '<b>دقيق:</b> المسافات المدارية (وحدات فلكية) والانحراف والميل والفترات المدارية للكواكب، ومواضعها اليوم؛ سرعة الشمس ≈225 كم/ث ودورتها حول المجرة ≈227 مليون سنة؛ واتجاه حركتها (اتجاه دوران المجرة) يميل نحو 60° على مستوى مدارات الكواكب، ولذلك تبدو مساراتها لولبية.<br>' +
        '<b>أحجام الكواكب والشمس:</b> حقيقية بنفس مقياس المسافات (وحدة = 6371 كم)، لذلك تظهر نقاطاً صغيرة في العرض الشامل.<br><b>مبسّط:</b> مدارات الأقمار وأحجامها مكبّرة مع كوكبها؛ الغبار والأسهم والحلقات للاتجاه لا للمقياس؛ مدار الشمس المجري تقريب (دائرة مع اهتزازات شعاعية ورأسية) لا تكامل لجهد المجرة؛ أذرع الخريطة تخطيطية؛ الزمن مُسرَّع. يُعرض من المسار آخر سنتين فقط.';
      det.appendChild(t);
      panel.appendChild(det);

      var row = el('div', 'gj-row');
      var back = el('button', '', 'العودة إلى الاستكشاف');
      back.type = 'button';
      back.addEventListener('click', function () { if (deps.onExit) deps.onExit(); });
      row.appendChild(back);
      panel.appendChild(row);
      document.body.appendChild(panel);
      refreshRateUI();
    }

    function setPanelHidden(h) {
      panelHidden = h;
      if (!panel) return;
      panel.classList.toggle('is-on', active && !h);
      if (reopenBtn) reopenBtn.classList.toggle('is-on', active && h);
    }

    function setRate(i) {
      rateIdx = i;
      lastSample = null; count = 0; head = 0;
      refreshRateUI();
    }

    function refreshRateUI() {
      if (!els.rateBtns) return;
      els.rateBtns.forEach(function (b, i) { b.setAttribute('aria-pressed', i === rateIdx ? 'true' : 'false'); });
      els.note.textContent = RATES[rateIdx].note;
      var gal = isGalactic();
      if (trails.length) trails.forEach(function (t) { t.line.visible = !gal; });
      if (sunTrail) sunTrail.visible = !gal;
    }

    /* ---------- خريطة المجرة (تخطيطية) ---------- */
    function drawMap(sg) {
      var c = els.map, g = c.getContext('2d'), S = c.width, cx = S / 2, cy = S / 2, sc = (S / 2 - 10) / 15.5;
      g.clearRect(0, 0, S, S);
      g.fillStyle = '#02030a'; g.fillRect(0, 0, S, S);
      var gr = g.createRadialGradient(cx, cy, 0, cx, cy, S * 0.46);
      gr.addColorStop(0, 'rgba(255,226,170,0.95)'); gr.addColorStop(0.1, 'rgba(255,190,110,0.55)');
      gr.addColorStop(0.35, 'rgba(110,130,220,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, S, S);
      // أذرع لولبية تخطيطية (ميل ≈12.5°)
      g.lineWidth = 3;
      for (var k = 0; k < 4; k++) {
        g.strokeStyle = k % 2 ? 'rgba(130,160,255,0.22)' : 'rgba(170,190,255,0.32)';
        g.beginPath();
        for (var th = 0; th < 6.2; th += 0.08) {
          var r = 2.6 * Math.exp(0.222 * th);
          if (r > 14.5) break;
          var a = -th + k * Math.PI / 2;      // اتجاه الدوران مع عقارب الساعة
          var x = cx + Math.cos(a) * r * sc, y = cy - Math.sin(a) * r * sc;
          if (th === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      }
      // مدار الشمس
      g.setLineDash([4, 4]); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1;
      g.beginPath(); g.arc(cx, cy, Astro.GAL.R0_kpc * sc, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      // القوس المقطوع منذ بدء المحاكاة
      var s0 = Astro.sunGalacticState(0);
      if (Math.abs(sg.orbitFraction) > 0.002) {
        g.strokeStyle = '#7fd0ff'; g.lineWidth = 2.5;
        g.beginPath(); g.arc(cx, cy, Astro.GAL.R0_kpc * sc, -s0.phi, -sg.phi, true); g.stroke();
      }
      // الشمس وسهم الحركة
      var sx = cx + sg.x_kpc * sc, sy = cy - sg.y_kpc * sc;
      var tx = Math.sin(sg.phi), ty = -Math.cos(sg.phi);        // مماس الحركة (مع عقارب الساعة)
      g.strokeStyle = '#ffd27a'; g.fillStyle = '#ffd27a'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + tx * 26, sy - ty * 26); g.stroke();
      g.beginPath(); g.arc(sx, sy, 4.5, 0, Math.PI * 2); g.fill();
      g.shadowColor = '#ffb040'; g.shadowBlur = 10; g.beginPath(); g.arc(sx, sy, 3, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
      // نصوص
      g.font = '600 15px Cairo, sans-serif'; g.fillStyle = '#e9eeff'; g.textAlign = 'center'; g.direction = 'rtl';
      g.fillText('مركز المجرة', cx, cy + 22);
      g.fillStyle = '#ffd27a'; g.fillText('الشمس', sx, sy - 12);
      g.fillStyle = '#9aa8d6'; g.font = '600 11px Cairo, sans-serif'; g.textAlign = 'right';
      g.fillText('رسم تخطيطي · اتجاه الدوران مع عقارب الساعة', S - 8, S - 8);
    }

    function updatePanel(simDays) {
      var tYears = (simDays - simStart) / Astro.YEAR_DAYS;
      var sg = Astro.sunGalacticState(tYears + (simStart - deps.getEpochDays()) / Astro.YEAR_DAYS);
      els.clock.textContent = '+ ' + Astro.formatElapsed(tYears);
      var d = Astro.formatDate(simDays);
      els.date.textContent = d ? 'التاريخ المحاكى: ' + d : 'خارج نطاق التقويم المعتاد';
      els.sp.textContent = Astro.GAL.v_kms + ' km/s ≈ ' + Astro.fmtNum(Astro.GAL.auPerYear, 1) + ' AU/yr';
      els.dist.textContent = Astro.formatDistance(Math.abs(Astro.GAL.kmPerYear * tYears));
      els.orbit.textContent = (Math.abs(sg.orbitFraction) * 100).toFixed(sg.orbitFraction > 0.01 ? 2 : 5) + ' %  (الدورة ≈ ' + Astro.fmtNum(Astro.GAL.periodMyr, 0) + ' Myr)';
      els.R.textContent = sg.R_kpc.toFixed(3) + ' kpc';
      els.z.textContent = (sg.z_pc >= 0 ? '+' : '') + sg.z_pc.toFixed(1) + ' pc';
      return sg;
    }

    /* ---------- التحديث ---------- */
    function pushSample(t) {
      var idx = (head + count) % CAP;
      if (count === CAP) { head = (head + 1) % CAP; idx = (head + count - 1) % CAP; } else count++;
      histT[idx] = t;
      for (var i = 0; i < planetCount(); i++) {
        Astro.planetPosition(deps.planets[i].id, t, tmp);
        var a = histRel[i];
        a[idx * 3] = tmp.x * K; a[idx * 3 + 1] = tmp.y * K; a[idx * 3 + 2] = tmp.z * K;
      }
    }

    function updateTrails(simDays) {
      var rate = RATES[rateIdx].days;
      var sampleDt = Math.max(1.2, rate / 60);
      if (lastSample === null || simDays < lastSample - 1e-6 || simDays - lastSample > 80) {
        count = 0; head = 0; lastSample = simDays; pushSample(simDays);
      }
      var guard = 0;
      while (simDays - lastSample >= sampleDt && guard++ < 500) { lastSample += sampleDt; pushSample(lastSample); }
      while (count > 1 && simDays - histT[head % CAP] > WINDOW_DAYS) { head = (head + 1) % CAP; count--; }

      for (var i = 0; i < trails.length; i++) {
        var geo = trails[i].line.geometry, pos = geo.attributes.position.array, col = geo.attributes.color.array, a = histRel[i], c = trails[i].color;
        for (var k = 0; k < count; k++) {
          var idx = (head + k) % CAP, off = (histT[idx] - simDays) * unitsPerDay;
          pos[k * 3] = a[idx * 3] + heading.x * off;
          pos[k * 3 + 1] = a[idx * 3 + 1] + heading.y * off;
          pos[k * 3 + 2] = a[idx * 3 + 2] + heading.z * off;
          var f = 0.12 + 0.88 * Math.pow(k / Math.max(1, count), 1.4);
          col[k * 3] = c.r * f; col[k * 3 + 1] = c.g * f; col[k * 3 + 2] = c.b * f;
        }
        // النقطة الأخيرة = الموضع الحالي
        Astro.planetPosition(deps.planets[i].id, simDays, tmp);
        pos[count * 3] = tmp.x * K; pos[count * 3 + 1] = tmp.y * K; pos[count * 3 + 2] = tmp.z * K;
        col[count * 3] = c.r; col[count * 3 + 1] = c.g; col[count * 3 + 2] = c.b;
        geo.setDrawRange(0, count + 1);
        geo.attributes.position.needsUpdate = true;
        geo.attributes.color.needsUpdate = true;
      }
      var sp = sunTrail.geometry.attributes.position.array, L = WINDOW_DAYS * unitsPerDay;
      sp[3] = -heading.x * L; sp[4] = -heading.y * L; sp[5] = -heading.z * L;
      sunTrail.geometry.attributes.position.needsUpdate = true;
    }

    function update(dt, simDays, canvasH) {
      if (!active) return;
      var gal = isGalactic();
      if (!gal) {
        updateTrails(simDays);
      }
      // الغبار: سرعة حقيقية (47 و.ف/سنة) إلا في «مجري» حيث تكون السرعة المعروضة رمزية ثابتة
      var u = particles.material.uniforms, m = 2 * BOX, rate = RATES[rateIdx].days;
      travel += gal ? 700 * KS * dt : unitsPerDay * rate * dt;
      travel %= m;
      u.uTravel.value.set(heading.x * travel, heading.y * travel, heading.z * travel);
      u.uStreak.value = gal ? 160 * KS : Math.min(200 * KS, Math.max((rate > 0 ? 8 : 3) * KS, unitsPerDay * rate * 0.1));
      panelTimer -= dt; mapTimer -= dt;
      if (panelTimer <= 0) {
        panelTimer = gal ? 0.03 : 0.12;
        var sg = updatePanel(simDays);
        if (!compact || gal) { if (mapTimer <= 0 || gal) { drawMap(sg); mapTimer = 0.1; } }
      }
    }

    /* ---------- الدخول والخروج ---------- */
    function enter(simDays) {
      build();
      active = true;
      simStart = simDays;
      lastSample = null; count = 0; head = 0;
      group.visible = true;
      setPanelHidden(false);
      refreshRateUI();
      updatePanel(simDays);
      drawMap(Astro.sunGalacticState((simDays - deps.getEpochDays()) / Astro.YEAR_DAYS));
    }
    function exit() {
      active = false;
      if (group) group.visible = false;
      if (panel) panel.classList.remove('is-on');
      if (reopenBtn) reopenBtn.classList.remove('is-on');
    }

    /** اتجاه الكاميرا الابتدائي: عمودي على اتجاه الحركة مع ارتفاع طفيف، فتبدو المسارات اللولبية من الجانب. */
    function viewDirection(out) {
      var side = new THREE.Vector3().crossVectors(heading, new THREE.Vector3(0, 0, 1));
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
      side.normalize();
      var up = new THREE.Vector3().crossVectors(side, heading).normalize();
      return out.copy(side).add(up.multiplyScalar(0.45)).normalize();
    }

    return {
      enter: enter, exit: exit, update: update, viewDirection: viewDirection,
      isActive: function () { return active; },
      isGalacticRate: function () { return active && isGalactic(); },
      /** عدد الأيام المحاكاة لكل ثانية حقيقية أثناء الرحلة. */
      getRate: function () { return RATES[rateIdx].days; },
      setCompact: function (c) { compact = !!c; if (panel) panel.classList.toggle('is-compact', compact); },
      heading: heading
    };
  }

  window.CodeVerseJourney = { create: create };
})();