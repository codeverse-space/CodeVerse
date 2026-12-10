/* ==========================================================================
   CodeVerse — assets.js  (المرحلة أ)
   محمّل الأصول + سجل التشخيص + لوحة التشخيص.

   - يحمّل الخامات من مجلد textures/ فقط (لا روابط خارجية).
   - يجرّب أسماءً بديلة لكل خامة (مثل 2k_venus.jpg بدل 2k_venus_surface.jpg).
   - يسجّل لكل ملف: محمّل / بديل برمجي / غير موجود، مع السبب الحقيقي.
   - لا يستبدل خامة ناقصة بصورة عشوائية: البديل برمجي ومعلَن في التقرير.
   - يصغّر الخامات الأكبر من حد الجهاز لتوفير الذاكرة.
   يُفتح التقرير بإضافة ?debug إلى الرابط، أو بالضغط على الزر ` (يسار رقم 1).
   ========================================================================== */
(function () {
  'use strict';

  if (typeof THREE === 'undefined') {
    console.error('[CodeVerse/assets] Three.js غير محمّل.');
    return;
  }

  var BASE = 'textures/';
  var EXT_ALL = ['jpg', 'png', 'jpeg', 'webp'];
  var EXT_PNG = ['png', 'webp', 'jpg', 'jpeg'];

  /* ----- جرد الأصول المتوقعة -----
     stems: أسماء الملف بلا امتداد، الأول هو الاسم القياسي.
     color: هل الخامة ملوّنة (تحتاج sRGB)؟  optional: ملف اختياري غيابه ليس خطأ. */
  var MANIFEST = [
    { key: 'sun',             category: 'نجم',        usage: 'سطح الشمس',                 stems: ['2k_sun', 'sun'], color: true },
    { key: 'mercury',         category: 'كوكب',       usage: 'سطح عطارد',                 stems: ['2k_mercury', 'mercury'], color: true },
    { key: 'venusSurface',    category: 'كوكب',       usage: 'سطح الزهرة',                stems: ['2k_venus_surface', '2k_venus', 'venus_surface', 'venus'], color: true },
    { key: 'venusAtmosphere', category: 'غلاف جوي',   usage: 'سحب الزهرة',                stems: ['2k_venus_atmosphere', 'venus_atmosphere', 'venus_clouds'], color: true },
    { key: 'earthDay',        category: 'كوكب',       usage: 'خريطة نهار الأرض',          stems: ['2k_earth_daymap', '2k_earth_day', 'earth_daymap', 'earth_day', '2k_earth', 'earth'], color: false },
    { key: 'earthClouds',     category: 'غلاف جوي',   usage: 'غيوم الأرض',                stems: ['2k_earth_clouds', 'earth_clouds', 'clouds'], color: false },
    { key: 'earthNight',      category: 'كوكب',       usage: 'أضواء مدن الأرض ليلاً',     stems: ['2k_earth_nightmap', '2k_earth_night', 'earth_nightmap', 'earth_night'], color: false },
    { key: 'earthSpecular',   category: 'كوكب',       usage: 'لمعان المحيطات (اختياري)',   stems: ['2k_earth_specular_map', '2k_earth_specular'], exts: ['jpg', 'png'], color: false, optional: true },
    { key: 'moon',            category: 'قمر',        usage: 'سطح القمر',                 stems: ['2k_moon', 'moon'], color: true },
    { key: 'mars',            category: 'كوكب',       usage: 'سطح المريخ',                stems: ['2k_mars', 'mars'], color: true },
    { key: 'jupiter',         category: 'كوكب',       usage: 'أحزمة المشتري',             stems: ['2k_jupiter', 'jupiter'], color: true },
    { key: 'saturn',          category: 'كوكب',       usage: 'سطح زحل',                   stems: ['2k_saturn', 'saturn'], color: true },
    { key: 'saturnRing',      category: 'حلقات',      usage: 'حلقات زحل (شفافة)',          stems: ['2k_saturn_ring_alpha', 'saturn_ring_alpha', '2k_saturn_ring', 'saturn_ring'], exts: EXT_PNG, color: true, post: 'ringAlpha' },
    { key: 'uranus',          category: 'كوكب',       usage: 'سطح أورانوس',               stems: ['2k_uranus', 'uranus'], color: true },
    { key: 'neptune',         category: 'كوكب',       usage: 'سطح نبتون',                 stems: ['2k_neptune', 'neptune'], color: true },
    { key: 'stars',           category: 'خلفية',      usage: 'قبة النجوم',                stems: ['2k_stars', 'stars'], color: true },
    { key: 'milkyWay',        category: 'خلفية',      usage: 'مجرة درب التبانة (اختياري)', stems: ['2k_stars_milky_way'], exts: ['jpg', 'png'], color: true, optional: true },
    { key: 'nebula1',         category: 'سديم',       usage: 'سديم 1 (اختياري)', stems: ['nebula1', 'nebula_1', 'nebula', '2k_nebula', 'orion_nebula'], color: true, optional: true },
    { key: 'nebula2',         category: 'سديم',       usage: 'سديم 2 (اختياري)', stems: ['nebula2', 'nebula_2', 'carina_nebula', 'eagle_nebula'], color: true, optional: true },
    { key: 'nebula3',         category: 'سديم',       usage: 'سديم 3 (اختياري)', stems: ['nebula3', 'nebula_3', 'horsehead_nebula', 'crab_nebula'], color: true, optional: true },
    { key: 'nebula4',         category: 'سديم',       usage: 'سديم 4 (اختياري)', stems: ['nebula4', 'nebula_4', 'helix_nebula', 'ring_nebula'], color: true, optional: true },
    { key: 'galaxy1',         category: 'مجرة',       usage: 'مجرة 1 (اختياري)', stems: ['galaxy1', 'galaxy_1', 'galaxy', '2k_galaxy'], color: true, optional: true },
    { key: 'galaxy2',         category: 'مجرة',       usage: 'مجرة 2 (اختياري)', stems: ['galaxy2', 'galaxy_2', 'andromeda'], color: true, optional: true },
    { key: 'galaxy3',         category: 'مجرة',       usage: 'مجرة 3 (اختياري)', stems: ['galaxy3', 'galaxy_3', 'whirlpool', 'sombrero'], color: true, optional: true },
    { key: 'asteroid',        category: 'كويكب',      usage: 'سطح الكويكبات (اختياري)', stems: ['asteroid', '2k_asteroid', 'ceres', '2k_ceres', 'vesta'], color: true, optional: true }
  ];

  var STATUS_LABEL = {
    loaded: 'محمّل',
    procedural: 'بديل برمجي',
    missing: 'فشل',
    blocked: 'محجوب',
    absent: 'غير موجود (اختياري)',
    pending: 'قيد التحميل'
  };

  var log = {};        // key -> سجل التشخيص
  var cache = {};      // key -> THREE.Texture
  var cfg = { maxAniso: 4, maxSize: 2048 };
  var loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');

  var defByKey = {};
  MANIFEST.forEach(function (d) {
    defByKey[d.key] = d;
    log[d.key] = {
      key: d.key, category: d.category, usage: d.usage, optional: !!d.optional,
      status: 'pending', file: '', w: 0, h: 0, note: '', tried: []
    };
  });

  /* raw=true: كل الأسماء الممكنة. وإلا: الموجود منها فعلاً في textures/ حسب cv-tex.js (فلا تُطلب ملفات غير موجودة) */
  function candidates(def, raw) {
    var exts = def.exts || EXT_ALL, out = [];
    def.stems.forEach(function (s) { exts.forEach(function (e) { out.push(s + '.' + e); }); });
    return (!raw && window.CV_TEX) ? window.CV_TEX.filter(out) : out;
  }

  /* إن كانت صورة الحلقات بلا شفافية حقيقية، نحوّل سطوعها إلى شفافية. */
  function ensureRingAlpha(tex) {
    try {
      var img = tex.image;
      var w = Math.min(img.width, 2048), h = Math.min(img.height, 2048);
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var g = c.getContext('2d');
      g.drawImage(img, 0, 0, w, h);
      var data = g.getImageData(0, 0, w, h), d = data.data, minA = 255, i;
      for (i = 3; i < d.length; i += 4) { if (d[i] < minA) minA = d[i]; }
      if (minA < 250) return tex;
      for (i = 0; i < d.length; i += 4) {
        d[i + 3] = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        d[i] = 226; d[i + 1] = 208; d[i + 2] = 170;
      }
      g.putImageData(data, 0, 0);
      var t2 = new THREE.CanvasTexture(c);
      tex.dispose();
      return t2;
    } catch (e) {
      return tex;
    }
  }

  /* تصغير الصور الأكبر من حد الجهاز (يوفّر ذاكرة الجوال). */
  function limitSize(tex) {
    var img = tex.image;
    if (!img || !img.width || (img.width <= cfg.maxSize && img.height <= cfg.maxSize)) return tex;
    var k = cfg.maxSize / Math.max(img.width, img.height);
    var c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * k));
    c.height = Math.max(1, Math.round(img.height * k));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    var t = new THREE.CanvasTexture(c);
    tex.dispose();
    return t;
  }

  function prepare(tex, def) {
    var w = tex.image ? tex.image.width : 0, h = tex.image ? tex.image.height : 0;
    var out = tex;
    if (def.post === 'ringAlpha') out = ensureRingAlpha(out);
    out = limitSize(out);
    if (def.color) out.encoding = THREE.sRGBEncoding;
    out.anisotropy = cfg.maxAniso;
    out.needsUpdate = true;
    return { tex: out, w: w, h: h };
  }

  /* يحمّل رابطاً واحداً؛ يرجع {tex,w,h} أو null، ولا يرفض أبداً. */
  function loadImage(url, def) {
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () { if (!settled) { settled = true; resolve(null); } }, 20000);
      try {
        loader.load(
          url,
          function (tex) {
            if (settled) { tex.dispose(); return; }
            settled = true; clearTimeout(timer);
            try { resolve(prepare(tex, def)); } catch (e) { resolve(null); }
          },
          undefined,
          function () { if (settled) return; settled = true; clearTimeout(timer); resolve(null); }
        );
      } catch (e) {
        settled = true; clearTimeout(timer); resolve(null);
      }
    });
  }

  /* يحدد السبب الحقيقي لفشل الملف القياسي. */
  async function probe(url) {
    try {
      var r = await fetch(url, { method: 'HEAD', cache: 'no-store' });
      if (r.status === 404) {
        return 'الملف غير موجود (404) بهذا الاسم. تحقق من الاسم وحالة الأحرف (Mercury ≠ mercury على GitHub Pages) ومن أن مجلد textures بجانب index.html.';
      }
      if (!r.ok) return 'ردّ الخادم بالحالة ' + r.status + '.';
      return 'الملف موجود لكن المتصفح لم يستطع قراءته كصورة (تالف، أو امتداده لا يطابق محتواه، أو حجمه كبير جداً).';
    } catch (e) {
      return 'تعذّر الاتصال بالملف: ' + (e && e.message ? e.message : e);
    }
  }

  async function loadOne(def) {
    var rec = log[def.key];
    var list = candidates(def), all = candidates(def, true);

    for (var i = 0; i < list.length; i++) {
      var r = await loadImage(BASE + list[i], def);
      if (r) {
        cache[def.key] = r.tex;
        rec.status = 'loaded';
        rec.file = list[i];
        rec.w = r.w; rec.h = r.h;
        rec.note = i === 0 ? '' : 'حُمّل باسم بديل. الاسم القياسي المتوقع: ' + all[0];
        return;
      }
      rec.tried.push(list[i]);
    }

    if (def.optional) {
      rec.status = 'absent';
      rec.note = 'ملف اختياري غير موجود، يعمل الموقع بدونه.' + (window.CV_TEX && window.CV_TEX.active() ? ' (إن أضفته فشغّل: node tools/make-texture-manifest.js)' : '');
    } else {
      rec.status = 'missing';
      rec.note = await probe(BASE + all[0]);
    }
  }

  /* progress(done,total,def) */
  async function loadAll(progress) {
    var total = MANIFEST.length, done = 0;

    if (location.protocol === 'file:') {
      MANIFEST.forEach(function (d) {
        log[d.key].status = 'blocked';
        log[d.key].note = 'الصفحة مفتوحة عبر file:// والمتصفح يمنع استخدام الصور في WebGL. شغّل الموقع بـ Live Server أو python -m http.server.';
        done++;
        if (progress) progress(done, total, d);
      });
      renderDebug();
      return;
    }

    await Promise.all(MANIFEST.map(async function (def) {
      await loadOne(def);
      done++;
      if (progress) progress(done, total, def);
    }));
    renderDebug();
  }

  function get(key) { return cache[key] || null; }
  function isColor(key) { return !!(defByKey[key] && defByKey[key].color); }

  /* يُستدعى حين يبني script.js بديلاً برمجياً لخامة لم تُحمَّل (ويُعلَن في التقرير). */
  function markProcedural(key) {
    var rec = log[key];
    if (rec && rec.status !== 'loaded') {
      rec.status = 'procedural';
      rec.note = (rec.note ? rec.note + ' — ' : '') + 'استُخدم بديل برمجي مرسوم بالكود بدل الصورة.';
      renderDebug();
    }
  }

  function summary() {
    var s = { total: MANIFEST.length, loaded: 0, procedural: 0, missing: 0, blocked: 0, absent: 0, problems: [] };
    MANIFEST.forEach(function (d) {
      var r = log[d.key];
      if (s[r.status] !== undefined) s[r.status]++;
      if (!d.optional && r.status !== 'loaded' && r.status !== 'pending') s.problems.push(r);
    });
    return s;
  }

  function report() {
    var lines = ['تقرير أصول CodeVerse', location.href, new Date().toISOString(), ''];
    MANIFEST.forEach(function (d) {
      var r = log[d.key];
      lines.push([
        r.key, r.category, STATUS_LABEL[r.status] || r.status,
        r.file || '-', r.w ? r.w + 'x' + r.h : '-', r.note || ''
      ].join(' | '));
    });
    return lines.join('\n');
  }

  /* ----- لوحة التشخيص ----- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function renderDebug() {
    var body = document.getElementById('debug-body');
    var sum = document.getElementById('debug-summary');
    if (!body || !sum) return;
    var s = summary();
    sum.textContent = 'الإجمالي ' + s.total + ' | محمّل ' + s.loaded + ' | بديل برمجي ' + s.procedural +
      ' | فشل ' + (s.missing + s.blocked) + ' | اختياري غير موجود ' + s.absent;
    body.textContent = '';
    MANIFEST.forEach(function (d) {
      var r = log[d.key];
      var tr = el('tr', 'is-' + r.status);
      tr.appendChild(el('td', 'c-key', r.key));
      tr.appendChild(el('td', '', r.category + ' — ' + r.usage));
      tr.appendChild(el('td', 'c-status', STATUS_LABEL[r.status] || r.status));
      tr.appendChild(el('td', 'c-file', r.file ? r.file + (r.w ? ' (' + r.w + '×' + r.h + ')' : '') : '-'));
      tr.appendChild(el('td', 'c-note', r.note));
      body.appendChild(tr);
    });
  }

  function openDebug() {
    var p = document.getElementById('debug-panel');
    if (!p) return;
    renderDebug();
    p.hidden = false;
  }
  function closeDebug() {
    var p = document.getElementById('debug-panel');
    if (p) p.hidden = true;
  }

  function copyReport() {
    var text = report();
    var btn = document.getElementById('debug-copy');
    function done(ok) {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = ok ? 'تم النسخ' : 'تعذّر النسخ';
      setTimeout(function () { btn.textContent = old; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      return;
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      done(ok);
    } catch (e) { done(false); }
  }

  function initDebugUI() {
    var close = document.getElementById('debug-close');
    var copy = document.getElementById('debug-copy');
    var details = document.getElementById('texture-notice-details');
    if (close) close.addEventListener('click', closeDebug);
    if (copy) copy.addEventListener('click', copyReport);
    if (details) details.addEventListener('click', openDebug);
    window.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      /* زر ` (Backquote): لا يتعارض مع WASD داخل القاعة */
      if (e.code === 'Backquote') {
        var p = document.getElementById('debug-panel');
        if (p && p.hidden) openDebug(); else closeDebug();
      } else if (e.key === 'Escape') {
        closeDebug();
      }
    });
    if (/[?&]debug\b/.test(location.search)) openDebug();
  }

  function configure(options) {
    if (options.maxAniso) cfg.maxAniso = options.maxAniso;
    if (options.maxSize) cfg.maxSize = options.maxSize;
  }

  window.CodeVerseAssets = {
    manifest: MANIFEST,
    configure: configure,
    loadAll: loadAll,
    get: get,
    isColor: isColor,
    markProcedural: markProcedural,
    summary: summary,
    report: report,
    initDebugUI: initDebugUI,
    openDebug: openDebug
  };
})();