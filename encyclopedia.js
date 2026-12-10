/* ==========================================================================
   CodeVerse — encyclopedia.js : واجهة الموسوعة (عرض فقط؛ البيانات في encyclopedia-data.js)
   المسارات (hash):  #/  الأجرام (حزام أفقي) | #/missions  الرحلات الفضائية | #/entry/<id>  مدخل
   ========================================================================== */
(function () {
  'use strict';
  var DB = window.CODEVERSE_ENCYCLOPEDIA;
  if (!DB) return;
  var $ = function (id) { return document.getElementById(id); };

  var BODY_ORDER = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'phobos', 'deimos', 'jupiter', 'io', 'europa', 'ganymede', 'callisto', 'saturn', 'mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus', 'uranus', 'miranda', 'ariel', 'umbriel', 'titania', 'oberon', 'neptune', 'triton', 'proteus', 'pluto', 'charon', 'orion-nebula', 'carina-nebula', 'crab-nebula', 'helix-nebula', 'andromeda', 'sgra', 'm87', 'cygnus-x1'];
  var REPRESENTATION = { 'orion-nebula': 'art', 'carina-nebula': 'art', 'crab-nebula': 'art', 'helix-nebula': 'art', andromeda: 'art', sgra: 'art', m87: 'art', 'cygnus-x1': 'art' };   // تمثيل فني رمزي، لا صورة حقيقية

  var state = { lang: 'ar', level: 'simple', q: '', cat: 'solar', par: 'all', mq: '', mode: 'missions', prog: 'all', kind: 'all' };
  try { var sl = window.CV_LANG ? CV_LANG.get() : localStorage.getItem('cv-enc-lang'); if (sl === 'en' || sl === 'ar') state.lang = sl; } catch (e) {}

  var UNAVAIL = {
    ar: 'المعلومة الموثوقة غير متاحة حالياً لهذا الحقل.',
    en: 'Reliable information is currently unavailable for this field.'
  };
  var T = {
    ar: {
      tabObjects: 'الأجرام والكواكب', tabMissions: 'الرحلات الفضائية', home: 'الرئيسية', back: 'رجوع إلى الأجرام', backM: 'رجوع إلى الرحلات', tabCraft: 'المركبات الفضائية', tabProbes: 'المركبات والأجهزة الفضائية', backP: 'رجوع إلى المركبات والأجهزة', allKinds: 'كل الأنواع', heroP: 'المركبات والأجهزة الفضائية — موسوعة علمية موثّقة من وكالات الفضاء', coverP: 'المركبات المأهولة (ميركوري وجيميني وأبولو والمكوك وسيوز وكرو دراغون وأوريون) وتلسكوبات ومحطة ومركبات جوّالة ومسبارات هابطة ومدارية وعابرة. كل معلومة منسوبة إلى صفحة رسمية (NASA وJPL وESA وAPL) مع تاريخ تحديثها؛ وما لم يُتحقَّق منه لم يُدرج.', backC: 'رجوع إلى المركبات', story: 'قصة الرحلة', schem: 'رسم تخطيطي توضيحي مبسّط — وليس صورة حقيقية ولا بمقياس رسم.', heroC: 'المركبات التي سافر بها البشر — بيانات موثّقة فقط', cover: 'التغطية الحالية: ميركوري (6) • جيميني (10) • أبولو (11) • سكاي لاب (3) • أبولو–سيوز • مكوك الفضاء (135) • فوستوك 1 • أرتميس 2 • المحطة الدولية. لم تُضف بعد (لا مصدر رسمي مُتحقَّق منه حتى الآن): فوستوك 2–6، فوسخود، رحلات سيوز، ساليوت/مير، شنتشو/تيانغونغ، رحلات كرو دراغون، ستارلاينر، بعثات ISS.', coverC: 'المركبات الموثّقة: ميركوري، جيميني، أبولو، المكوك، سيوز، كرو دراغون، أوريون. لم تُضف: فوستوك/فوسخود، ستارلاينر، مركبات شنتشو (لا مصدر رسمي مُتحقَّق منه).', allProg: 'الكل',
      heroO: 'اختر جرماً لتراه بالأبعاد الثلاثة وتقرأ مصادره', heroM: 'رحلات قام بها البشر — موثّقة من وكالات الفضاء',
      intro: 'موسوعة صغيرة موثّقة: كل رقم مرتبط بمصدره مع تاريخ التحقق. الأفضل قلّة موثوقة من كثرة غير مؤكدة.',
      search: 'ابحث بالعربية أو الإنجليزية…', all: 'الكل', results: 'نتيجة', none: 'لا توجد نتائج. لا نعرض مداخل غير موثّقة، وقد لا يكون ما تبحث عنه قد أُضيف بعد.',
      planned: 'قريباً', hint: 'اسحب الحزام يميناً ويساراً، أو استخدم الأسهم، ثم اضغط على الجرم',
      simple: 'مبسّط', advanced: 'متقدّم', explain: 'الشرح', sheet: 'الجدول الفيزيائي', facts: 'حقائق ومعطيات', derived: 'قيم محسوبة هنا',
      unavailable: 'معلومات غير متاحة بعد', keyNums: 'أهم الأرقام', moreData: 'كل المعطيات', inDepth: 'تفاصيل أوسع', compare: 'مقارنة بالحجم والمقياس',
      spOn: 'دوّره بسرعته الحقيقية', spOff: 'إظهار المعلومات', backInfo: 'رجوع إلى المعلومات', spReal: 'مدة الدوران الحقيقية', spDays: 'يوم أرضي', spHours: 'ساعة', spHere: 'بهذا المقياس يتم دورة كاملة كل', spSec: 'ثانية', spScale: 'المقياس:',
      spSun: 'الشمس كرة غازية لا تدور كجسم صلب؛ القيمة المعروضة معتمدة عند خط عرض 16° بحسب NASA.',
      spRetro: 'دوران رجعي: عكس اتجاه دوران معظم الكواكب.',
      spNone: 'لا تتوفر سرعة دوران موثّقة لهذا الجرم في هذا الإصدار، فالدوران المعروض عرضي فقط وليس سرعته الحقيقية.',
      imgSchem: 'سطح الجرم في المجسّم تخطيطي (بقع وحفر مولّدة) وليس صورة حقيقية.', related: 'ذات صلة', refs: 'المراجع', meta: 'بيانات المدخل', image: 'الصور والتمثيل',
      noimg: 'لا توجد صورة فوتوغرافية في هذا المدخل: لم يُوثَّق ترخيص أي صورة بعد (المصدر، الحقوق، الترخيص).',
      imgBody: 'المجسّم ثلاثي الأبعاد مرسوم بخامات سطحية من ملفات الموقع (textures)؛ مصدر هذه الخامات وترخيصها غير موثّقين في هذا الإصدار.',
      imgArt: 'تمثيل فني رمزي ثلاثي الأبعاد وليس صورة فلكية حقيقية.',
      field: 'الحقل', value: 'القيمة', unit: 'الوحدة', conflict: 'تعارض بين المصادر', fv: 'تاريخ التحقق', ver: 'نسخة المحتوى',
      status: 'حالة التحقق', cat: 'الفئة', accessed: 'تاريخ الاطلاع', updated: 'تحديث المصدر',
      kinds: { measured: 'قياس', estimate: 'تقدير', derived: 'محسوب هنا', statement: 'وصف من المصدر' },
      legend: 'دليل الشارات', enNote: '(نص عربي — لا ترجمة إنجليزية لهذا الوصف بعد)',
      statusVal: 'مُتحقَّق جزئياً من المصدر', footer: 'CODEVERSE · محتوى علمي بإسناد صريح للمصادر. تحقّق من المراجع قبل الاعتماد على أي رقم.',
      notFound: 'المدخل غير موجود.', drag: 'اسحب لتدوير الجرم · العجلة للتقريب', prev: 'السابق', next: 'التالي'
    },
    en: {
      tabObjects: 'Bodies & Planets', tabMissions: 'Human Spaceflight', home: 'Home', back: 'Back to bodies', backM: 'Back to missions', tabCraft: 'Crewed Spacecraft', tabProbes: 'Spacecraft & Space Hardware', backP: 'Back to spacecraft & hardware', allKinds: 'All types', heroP: 'Spacecraft & Space Hardware — an encyclopedia documented from space agencies', coverP: 'Crewed spacecraft (Mercury, Gemini, Apollo, Shuttle, Soyuz, Crew Dragon, Orion), telescopes, a station, rovers, landers, orbiters and flyby probes. Every fact is attributed to an official page (NASA, JPL, ESA, APL) with its update date; anything unverified is left out.', backC: 'Back to spacecraft', story: 'The flight', schem: 'Simplified schematic drawing — not a real photograph and not to scale.', heroC: 'Spacecraft flown by humans — verified data only', cover: 'Current coverage: Mercury (6), Gemini (10), Apollo (11), Skylab (3), Apollo–Soyuz, Space Shuttle (135), Vostok 1, Artemis II, ISS. Not added yet (no verified official source so far): Vostok 2–6, Voskhod, Soyuz flights, Salyut/Mir, Shenzhou/Tiangong, Crew Dragon flights, Starliner, ISS expeditions.', coverC: 'Documented: Mercury, Gemini, Apollo, Shuttle, Soyuz, Crew Dragon, Orion. Not added: Vostok/Voskhod, Starliner, Shenzhou (no verified official source).', allProg: 'All',
      heroO: 'Pick a body to view it in 3D and read its sources', heroM: 'Missions flown by humans — documented from space agencies',
      intro: 'A small, source-backed encyclopedia: every figure links to its source with a verification date. A few verified entries beat many unverified ones.',
      search: 'Search in Arabic or English…', all: 'All', results: 'results', none: 'No results. Unverified entries are not shown; what you want may not have been added yet.',
      planned: 'Planned', hint: 'Drag the belt sideways or use the arrows, then tap a body',
      simple: 'Simple', advanced: 'Advanced', explain: 'Explanation', sheet: 'Physical data sheet', facts: 'Facts & data', derived: 'Values computed here',
      unavailable: 'Information not yet available', keyNums: 'Key figures', moreData: 'All data', inDepth: 'In depth', compare: 'Scale and comparison',
      spOn: 'Spin at real speed', spOff: 'Show information', backInfo: 'Back to information', spReal: 'Real rotation period', spDays: 'Earth days', spHours: 'hours', spHere: 'At this scale one full turn takes', spSec: 'seconds', spScale: 'Scale:',
      spSun: 'The Sun is a gas ball and does not rotate rigidly; the value is the adopted one at 16° latitude (NASA).',
      spRetro: 'Retrograde rotation: opposite to most planets.',
      spNone: 'No documented rotation speed is available for this body in this release, so the spin shown is decorative only, not its real speed.',
      imgSchem: 'The surface in the 3D model is schematic (generated blotches and craters), not a real image.', related: 'Related', refs: 'References', meta: 'Entry metadata', image: 'Images & representation',
      noimg: 'No photograph in this entry: no image licence has been verified yet (source, credit, licence).',
      imgBody: 'The 3D model uses surface textures from the site\'s textures folder; their source and licence are not documented in this release.',
      imgArt: 'An artistic, symbolic 3D representation — not a real astronomical image.',
      field: 'Field', value: 'Value', unit: 'Unit', conflict: 'Source conflict', fv: 'Last verified', ver: 'Content version',
      status: 'Verification status', cat: 'Category', accessed: 'Accessed', updated: 'Source updated',
      kinds: { measured: 'Measured', estimate: 'Estimate', derived: 'Computed here', statement: 'Source statement' },
      legend: 'Badge legend', enNote: '(Arabic text — no English translation of this statement yet)',
      statusVal: 'Partially verified against sources', footer: 'CODEVERSE · Scientific content with explicit source attribution. Check references before relying on any figure.',
      notFound: 'Entry not found.', drag: 'Drag to rotate · wheel to zoom', prev: 'Previous', next: 'Next'
    }
  };

  /* ---------- أدوات ---------- */
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^؀-ۿa-z0-9* ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function t() { return T[state.lang]; }
  function L(o) { return o ? (o[state.lang] || o.ar || '') : ''; }
  function nm(e) { return state.lang === 'ar' ? e.name.ar : e.name.en; }
  function entryById(id) { for (var i = 0; i < DB.entries.length; i++) if (DB.entries[i].id === id) return DB.entries[i]; return null; }
  function catById(id) { for (var i = 0; i < DB.categories.length; i++) if (DB.categories[i].id === id) return DB.categories[i]; return null; }
  function isMission(e) { return e.category === 'missions' || e.category === 'spacecraft' || e.category === 'probes'; }
  function bodies() {
    var list = [];
    BODY_ORDER.forEach(function (id) { var e = entryById(id); if (e && !isMission(e)) list.push(e); });
    DB.entries.forEach(function (e) { if (!isMission(e) && list.indexOf(e) === -1) list.push(e); });
    return list;
  }
  function missions() { return DB.entries.filter(function (e) { return e.category === 'missions'; }).sort(function (a, b) { return (a.sort || '') < (b.sort || '') ? -1 : 1; }); }
  function kindOf(e) { return e.kind || (e.category === 'spacecraft' ? 'crewed' : ''); }
  function probes() { return DB.entries.filter(function (e) { return e.category === 'probes' || e.category === 'spacecraft' || (e.collections && e.collections.indexOf('probes') >= 0); }); }
  function craft() { return DB.entries.filter(function (e) { return e.category === 'spacecraft'; }); }
  function haystack(e) {
    var c = catById(e.category) || {};
    return norm([e.name.ar, e.name.en, (e.aliases || []).join(' '), e.type.ar, e.type.en, c.ar, c.en, e.id].join(' '));
  }
  function search(q, cat, pool) {
    var nq = norm(q);
    return (pool || DB.entries).filter(function (e) {
      if (cat && cat !== 'all' && e.category !== cat) return false;
      if (!nq) return true;
      var h = haystack(e);
      return nq.split(' ').every(function (w) { return h.indexOf(w) !== -1; });
    });
  }
  function obliquity(id) { var v = DB.sheet.values[id]; var n = v ? parseFloat(v.obliq) : 0; return isNaN(n) ? 0 : n; }

  /* ---------- صور الكواكب المصغّرة: نفس خامات textures/ التي تستعملها تجربة الاستكشاف (نفس أسماء الملفات البديلة في assets.js) ---------- */
  var STEMS = {
    sun: ['2k_sun', 'sun'], mercury: ['2k_mercury', 'mercury'],
    venus: ['2k_venus_surface', '2k_venus', 'venus_surface', 'venus'],
    earth: ['2k_earth_daymap', '2k_earth_day', 'earth_daymap', 'earth_day', '2k_earth', 'earth'],
    moon: ['2k_moon', 'moon'], mars: ['2k_mars', 'mars'], jupiter: ['2k_jupiter', 'jupiter'], saturn: ['2k_saturn', 'saturn'],
    uranus: ['2k_uranus', 'uranus'], neptune: ['2k_neptune', 'neptune'],
    'orion-nebula': ['nebula1', 'nebula_1', 'orion_nebula', 'orion', 'nebula', '2k_nebula'],
    'carina-nebula': ['nebula2', 'nebula_2', 'carina'], 'crab-nebula': ['nebula3', 'nebula_3', 'crab'], 'helix-nebula': ['nebula4', 'nebula_4', 'helix']
  };
  var IMG_EXTS = ['jpg', 'png', 'jpeg', 'webp'], imgCache = {};
  function findImage(id, cb) {
    if (imgCache[id] !== undefined) { cb(imgCache[id]); return; }
    var st = STEMS[id];
    if (!st) { imgCache[id] = null; cb(null); return; }
    var list = [], i = 0;
    st.forEach(function (s) { IMG_EXTS.forEach(function (x) { list.push('textures/' + s + '.' + x); }); });
    if (window.CV_TEX) list = window.CV_TEX.filter(list);   // لا نطلب إلا الموجود فعلاً
    (function next() {
      if (i >= list.length) { imgCache[id] = null; cb(null); return; }
      var im = new Image(), url = list[i++];
      im.onload = function () { imgCache[id] = url; cb(url); };
      im.onerror = next;
      im.src = url;
    })();
  }
  function thumb(e, cls) {
    var s = el('span', 'pimg ' + (cls || ''));
    s.style.setProperty('--c', e.color || '#4aa8ff');
    s.setAttribute('aria-hidden', 'true');
    if (e.glyph === 'ringed') s.appendChild(el('i', 'ring'));
    if (STEMS[e.id]) {
      findImage(e.id, function (u) {
        if (!u) { s.classList.add('glyph-' + (e.glyph || 'x')); return; }
        s.style.backgroundImage = 'url("' + u + '")';
        s.classList.add(e.category === 'nebulae' ? 'is-nebula' : 'has-img');
      });
    } else s.classList.add('glyph-' + (e.glyph || 'x'));
    return s;
  }
  /* عرض بديل عند تعذّر WebGL: كرة بصورة الكوكب تدور وتُسحب باليد */
  var globe = null, globeRAF = 0, globePos = 0, globeDrag = null;
  function globeRate() {                           // بكسل/ثانية؛ في وضع الدوران يتبع السرعة المحاكية
    if (!spin.on) return 14;
    var d = (globe && globe.offsetWidth) || 300;
    return spinRate() / (2 * Math.PI) * 2 * d;
  }
  function globeSpin() { /* السرعة تُقرأ كل إطار من globeRate() */ }
  function showGlobe(e) {
    hideGlobe();
    var zone = $('focusZone');
    globe = thumb(e, 'globe');
    zone.appendChild(globe);
    var last = performance.now();
    function loop(now) {
      if (!globe) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!globeDrag) globePos -= dt * globeRate();
      globe.style.backgroundPositionX = globePos + 'px';
      globeRAF = requestAnimationFrame(loop);
    }
    if (e.id !== 'orion-nebula') globeRAF = requestAnimationFrame(loop);
  }
  function hideGlobe() {
    if (globeRAF) cancelAnimationFrame(globeRAF);
    globeRAF = 0;
    if (globe && globe.parentNode) globe.parentNode.removeChild(globe);
    globe = null;
  }
  (function bindGlobeDrag() {
    var z = $('focusZone');
    z.addEventListener('pointerdown', function (ev) { if (!stage && globe) globeDrag = { x: ev.clientX }; });
    window.addEventListener('pointermove', function (ev) { if (globeDrag && globe) { globePos += (ev.clientX - globeDrag.x) * 1.4; globeDrag.x = ev.clientX; } });
    window.addEventListener('pointerup', function () { globeDrag = null; });
  })();

  /* ---------- المشهد ثلاثي الأبعاد ---------- */
  var stage = null, stageReady = false, stageErr = null;
  function initStage() {
    if (stage || !window.CodeVerse3D) return;
    stage = window.CodeVerse3D.create($('stage'), {
      obliquity: obliquity,
      onSelect: function (id) { location.hash = '#/entry/' + id; }
    });
    if (!stage) return;
    stage.setItems(bodies(), $('beltLabels'));
    document.body.classList.add('has-stage');
    syncBelt();
    var z = $('beltZone');
    function rect() { return { left: 0, top: 0, el: z }; }   // اللوحة ثابتة عند (0,0) فإحداثيات الأجرام بإحداثيات النافذة
    z.addEventListener('pointerdown', function (ev) { stage.pointerDown(ev, 'belt'); });
    z.addEventListener('pointermove', function (ev) { stage.pointerMove(ev, rect()); });
    z.addEventListener('pointerup', function (ev) { stage.pointerUp(ev, rect()); });
    z.addEventListener('pointercancel', function () { stage.pointerUp({ clientX: -9999, clientY: -9999 }, rect()); });
    z.addEventListener('wheel', function (ev) { stage.wheel(ev, 'belt'); }, { passive: false });
    var fz = $('focusZone');
    var fr = function () { return { left: 0, top: 0 }; };
    fz.addEventListener('pointerdown', function (ev) { stage.pointerDown(ev, 'focus'); });
    fz.addEventListener('pointermove', function (ev) { stage.pointerMove(ev, fr()); });
    fz.addEventListener('pointerup', function (ev) { stage.pointerUp(ev, fr()); });
    fz.addEventListener('pointercancel', function (ev) { stage.pointerUp(ev, fr()); });
    fz.addEventListener('wheel', function (ev) { stage.wheel(ev, 'focus'); }, { passive: false });
    $('belt-prev').addEventListener('click', function () { stage.nudge(-1); });
    $('belt-next').addEventListener('click', function () { stage.nudge(1); });
    if (window.ResizeObserver) {
      var roBody = new ResizeObserver(function () { stage.resize(); syncBelt(); }); roBody.observe(document.body);
      /* ارتفاع ما فوق الحزام يتغيّر (صفوف أزرار التصفية، تحميل الخط) دون أن يتغيّر مقاس body، فكان الحزام يبقى في موضعه القديم ويتداخل */
      var roView = new ResizeObserver(function () { syncBelt(); }); roView.observe($('view-objects')); roView.observe($('beltZone'));
    }
    window.addEventListener('load', syncBelt);
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncBelt); } catch (e) {}
    window.addEventListener('resize', function () { stage.resize(); syncBelt(); });
    stage.resize(); syncBelt();
    stageReady = true;
  }
  function syncBelt() {
    if (!stage) return;
    var r = $('beltZone').getBoundingClientRect();
    stage.setBeltRect(r.top, r.height);
  }

  /* ---------- مكونات ---------- */
  function orb(e) { var o = el('span', 'orb ' + (e.glyph || '')); o.style.setProperty('--c', e.color || '#4aa8ff'); o.setAttribute('aria-hidden', 'true'); return o; }

  /* ---------- صور المركبات: صورة حقيقية إن وُضعت في craft/<id>.jpg، وإلا رسم تخطيطي ---------- */
  var CB = '#d5dbe8', CD = '#8c97ad', CH = '#c0703a', CS = '#3a5a9a';
  var CRAFT_SVG = {
    'mercury-capsule': '<rect x="111" y="12" width="18" height="16" rx="3" fill="' + CD + '"/><polygon points="111,28 129,28 152,100 88,100" fill="' + CB + '"/><rect x="84" y="100" width="72" height="9" rx="4" fill="' + CH + '"/><circle cx="120" cy="62" r="6" fill="#16202e"/>',
    'gemini-spacecraft': '<polygon points="111,12 129,12 150,68 90,68" fill="' + CB + '"/><rect x="90" y="68" width="60" height="26" fill="' + CH + '"/><rect x="84" y="94" width="72" height="24" fill="' + CD + '"/><circle cx="110" cy="44" r="5" fill="#16202e"/><circle cx="130" cy="44" r="5" fill="#16202e"/>',
    'apollo-spacecraft': '<polygon points="172,46 172,88 214,67" fill="' + CB + '"/><rect x="92" y="46" width="80" height="42" fill="' + CD + '"/><polygon points="92,56 74,48 74,86 92,78" fill="#5a6378"/><rect x="40" y="96" width="70" height="26" fill="#d9b24a"/><polygon points="52,96 98,96 92,82 58,82" fill="#e8d28a"/><line x1="44" y1="122" x2="30" y2="134" stroke="' + CD + '" stroke-width="3"/><line x1="106" y1="122" x2="120" y2="134" stroke="' + CD + '" stroke-width="3"/>',
    'space-shuttle': '<polygon points="46,56 26,22 58,30 74,56" fill="' + CD + '"/><path d="M24 72 Q30 56 70 54 L170 52 Q214 56 224 70 Q214 84 170 86 L70 88 Q30 88 24 72Z" fill="' + CB + '"/><polygon points="100,80 196,112 70,96" fill="' + CD + '"/><rect x="26" y="66" width="12" height="12" fill="#5a6378"/><path d="M190 60 Q214 62 218 70 L186 70Z" fill="#16202e"/>',
    soyuz: '<circle cx="46" cy="70" r="24" fill="' + CB + '"/><polygon points="74,50 74,90 112,96 112,44" fill="' + CH + '"/><rect x="112" y="46" width="60" height="48" fill="' + CD + '"/><rect x="124" y="12" width="48" height="26" fill="' + CS + '"/><rect x="124" y="102" width="48" height="26" fill="' + CS + '"/><polygon points="172,58 190,52 190,88 172,82" fill="#5a6378"/>',
    'crew-dragon': '<polygon points="22,70 86,44 86,96" fill="' + CB + '"/><rect x="86" y="44" width="76" height="52" fill="' + CD + '"/><rect x="104" y="20" width="46" height="24" fill="' + CS + '"/><polygon points="162,60 184,54 184,86 162,80" fill="#5a6378"/><circle cx="56" cy="70" r="6" fill="#16202e"/>',
    orion: '<polygon points="22,70 80,48 80,92" fill="' + CB + '"/><rect x="80" y="50" width="54" height="40" fill="' + CD + '"/><rect x="88" y="8" width="44" height="34" fill="' + CS + '"/><rect x="88" y="98" width="44" height="34" fill="' + CS + '"/><polygon points="134,62 156,56 156,84 134,78" fill="#5a6378"/>'
  };
  var craftUrl = {};                                  // نتيجة البحث عن صورة حقيقية تُخزَّن مرة واحدة لكل مركبة
  function craftFig(e, big) {
    var f = el('figure', 'craft-fig' + (big ? ' big' : '')), holder = el('div', 'craft-art'), cap = big ? el('figcaption', '', t().schem) : null;
    var useImg = function (url) { var im = new Image(); im.decoding = 'async'; im.alt = nm(e); im.src = url; holder.textContent = ''; holder.appendChild(im); if (cap) cap.hidden = true; };
    if (craftUrl[e.id]) { useImg(craftUrl[e.id]); }
    else {
      holder.innerHTML = '<svg viewBox="0 0 240 140" role="img" aria-label="' + nm(e) + '" xmlns="http://www.w3.org/2000/svg">' + (CRAFT_SVG[e.id] || '') + '</svg>';
      if (craftUrl[e.id] === undefined) {
        craftUrl[e.id] = null; var exts = ['jpg', 'png', 'webp'], i = 0;
        (function tryNext() {
          if (i >= exts.length) return;
          var u = 'craft/' + e.id + '.' + exts[i++], im = new Image();
          im.onload = function () { craftUrl[e.id] = u; useImg(u); };
          im.onerror = tryNext; im.src = u;
        })();
      }
    }
    f.appendChild(holder); if (cap) f.appendChild(cap);
    return f;
  }
  /* ---------- صور مجموعة «المركبات والأجهزة»: الملفات الأصلية في models/ ---------- */
  function probeImg(file, alt) {
    var holder = el('div', 'craft-art'), im = new Image();
    im.decoding = 'async'; im.loading = 'lazy'; im.alt = alt; im.src = 'models/' + file;
    im.onerror = function () { holder.textContent = ''; holder.appendChild(el('span', 'img-missing', alt)); };
    holder.appendChild(im); return holder;
  }
  function probeFig(e, big) {
    var files = e.images || [];
    if (!big) { var f = el('figure', 'craft-fig probe'); if (files.length) f.appendChild(probeImg(files[0], nm(e))); return f; }
    var g = el('div', 'probe-gallery');
    files.forEach(function (file) { var f = el('figure', 'craft-fig big'); f.appendChild(probeImg(file, nm(e))); g.appendChild(f); });
    return g;
  }
  function card(e) {
    var a = el('a', 'card'); a.href = '#/entry/' + e.id;
    var top = el('div', 'card-top'); top.appendChild(e.category === 'spacecraft' ? craftFig(e, false) : (e.images && (e.category === 'probes' || state.mode === 'probes')) ? probeFig(e, false) : isMission(e) ? orb(e) : thumb(e)); if (e.year) top.appendChild(el('span', 'year', e.year)); a.appendChild(top);
    a.appendChild(el('h3', '', nm(e)));
    if (state.lang === 'ar') a.appendChild(el('span', 'en-text', e.name.en));   // بالإنجليزية: الاسم الإنجليزي وحده، واضحاً
    a.appendChild(el('span', 'type', L(e.type)));
    a.appendChild(el('p', '', L(e.introSimple)));
    return a;
  }
  function srcIndex(entry) {
    var ids = [];
    function add(id) { if (id && ids.indexOf(id) === -1) ids.push(id); }
    if (entry.useSheet) add(DB.sheet.source);
    (entry.facts || []).forEach(function (f) { add(f.src); });
    (entry.storySrc || []).forEach(add);
    return ids;
  }
  function srcRef(entry, id) {
    var n = srcIndex(entry).indexOf(id) + 1, s = el('sup', 'srcref'), a = el('a', '', '[' + n + ']');
    a.href = '#ref-' + id;
    a.addEventListener('click', function (ev) { ev.preventDefault(); var g = document.getElementById('ref-' + id); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    s.appendChild(a); return s;
  }
  function badge(kind) { return el('span', 'badge ' + kind, t().kinds[kind]); }
  function unavailCell() { return el('span', 'unavail', UNAVAIL[state.lang]); }
  function section(num, title) {
    var s = el('section', 'box'), h = el('h2');
    h.appendChild(el('span', 'num', num)); h.appendChild(document.createTextNode(title));
    s.appendChild(h); return s;
  }

  /* ---------- الصفحة الرئيسية: الأدوات ---------- */
  function buildTools(host, scope) {
    host.textContent = '';
    var inp = el('input', 'search'); inp.type = 'search'; inp.placeholder = t().search; inp.setAttribute('aria-label', t().search);
    inp.value = scope === 'objects' ? state.q : state.mq;
    host.appendChild(inp);
    var fl = el('div', 'filters');
    if (scope === 'objects') {
      var cats = DB.categories.filter(function (c) { return c.id !== 'missions' && c.id !== 'spacecraft' && c.id !== 'probes'; });
      var fl2 = el('div', 'filters sub');
      var draw = function () {
        fl.textContent = '';
        cats.forEach(function (c) {
          var b = el('button', 'chip' + (state.cat === c.id ? ' is-on' : ''), state.lang === 'ar' ? c.ar : c.en); b.type = 'button';
          b.addEventListener('click', function () { state.cat = c.id; state.par = 'all'; draw(); applyObjectFilter(); }); fl.appendChild(b);
        });
        fl2.textContent = ''; fl2.hidden = state.cat !== 'moons';
        if (state.cat === 'moons') {
          var seen = {}, mk2 = function (id, label) {
            var b = el('button', 'chip small' + (state.par === id ? ' is-on' : ''), label); b.type = 'button';
            b.addEventListener('click', function () { state.par = id; draw(); applyObjectFilter(); }); fl2.appendChild(b);
          };
          mk2('all', t().all);
          bodies().forEach(function (e) { if (e.category === 'moons' && e.parent && !seen[e.parent]) { seen[e.parent] = 1; var p = entryById(e.parent); mk2(e.parent, (state.lang === 'ar' ? 'أقمار ' : 'Moons of ') + (p ? nm(p) : e.parent)); } });
        }
      };
      draw(); host.appendChild(fl); host.appendChild(fl2);
      inp.addEventListener('input', function () { state.q = inp.value; applyObjectFilter(); });
    } else {
      if (state.mode === 'probes' && DB.probeKinds) {
        var kf = el('div', 'filters sub'), drawK = function () {
          kf.textContent = '';
          [{ id: 'all', ar: t().allKinds, en: t().allKinds }].concat(DB.probeKinds).forEach(function (k) {
            var b = el('button', 'chip small' + (state.kind === k.id ? ' is-on' : ''), state.lang === 'ar' ? k.ar : k.en); b.type = 'button';
            b.addEventListener('click', function () { state.kind = k.id; drawK(); drawMissions(); }); kf.appendChild(b);
          });
        };
        drawK(); host.appendChild(kf);
      }
      if (state.mode === 'missions' && DB.programs) {
        var pf = el('div', 'filters sub'), drawP = function () {
          pf.textContent = '';
          [{ id: 'all', ar: t().allProg, en: t().allProg }].concat(DB.programs).forEach(function (p) {
            var b = el('button', 'chip small' + (state.prog === p.id ? ' is-on' : ''), state.lang === 'ar' ? p.ar : p.en); b.type = 'button';
            b.addEventListener('click', function () { state.prog = p.id; drawP(); drawMissions(); }); pf.appendChild(b);
          });
        };
        drawP(); host.appendChild(pf);
      }
      inp.addEventListener('input', function () { state.mq = inp.value; drawMissions(); });
    }
  }
  function applyObjectFilter() {
    lastSig.cat = catSig();
    var list = search(state.q, state.q ? 'all' : state.cat, bodies());       // البحث يشمل كل الفئات
    if (!state.q && state.cat === 'moons' && state.par !== 'all') list = list.filter(function (e) { return e.parent === state.par; });
    $('objCount').textContent = list.length + ' ' + t().results;
    if (stage) stage.setFilter(list.map(function (e) { return e.id; }));
    var g = $('gridFallback');
    if (!stage) {
      g.textContent = '';
      if (!list.length) g.appendChild(el('p', 'empty', t().none));
      list.forEach(function (e) { g.appendChild(card(e)); });
    } else if (!list.length) {
      $('beltEmpty').textContent = t().none; $('beltEmpty').hidden = false;
    } else $('beltEmpty').hidden = true;
  }
  var drawTok = 0;
  function drawMissions() {
    var craftMode = state.mode === 'craft', probeMode = state.mode === 'probes';
    var sig = [state.mode, state.prog, state.kind, state.mq, state.lang].join('|');
    $('heroM').textContent = probeMode ? t().heroP : craftMode ? t().heroC : t().heroM;
    $('introM').textContent = probeMode ? t().coverP : craftMode ? t().coverC : t().cover;
    if (sig === lastSig.grid && $('missionGrid').children.length) return;     // لا إعادة بناء بلا داعٍ
    lastSig.grid = sig;
    var host = $('missionGrid'); host.textContent = '';
    var list = search(state.mq, 'all', probeMode ? probes() : craftMode ? craft() : missions());
    if (probeMode && state.kind !== 'all' && !state.mq) list = list.filter(function (e) { return kindOf(e) === state.kind; });
    if (!craftMode && !probeMode && state.prog !== 'all' && !state.mq) list = list.filter(function (e) { return e.program === state.prog; });
    $('missCount').textContent = list.length + ' ' + t().results;
    if (!list.length) { host.appendChild(el('p', 'empty', t().none)); return; }
    var tok = ++drawTok, i = 0;
    (function chunk() {                                                          // دفعات صغيرة كي لا يتجمّد المتصفح
      if (tok !== drawTok) return;
      var fr = document.createDocumentFragment(), end = Math.min(list.length, i + 24);
      for (; i < end; i++) fr.appendChild(card(list[i]));
      host.appendChild(fr);
      if (i < list.length) requestAnimationFrame(chunk);
    })();
  }

  /* ---------- المدخل: قراءة سلسة (بطاقات أرقام كبيرة + فقرات) بدل الجداول ---------- */
  var UPD_EN = [['كما تعرضه الصفحة','as shown on the page'],['لا تعرض الصفحة تاريخ تحديث','The page shows no update date'],['أحدث مرجع فيها','latest reference on it'],['حقبة العناصر','elements epoch'],['إصدار هابل','Hubble release'],['تاريخ الوثيقة غير مذكور في الصفحة','document date not stated on the page'],['الصفحات المقابلة لبقية الرحلات','pages for the other missions'],['تاريخ الوثيقة','document date'],['تاريخ النشر غير مذكور في النص','publication date not stated in the text'],['تاريخ النشر غير مذكور','publication date not stated'],['تاريخ التحديث غير مذكور','update date not stated'],['لا يوجد تاريخ تحديث على الصفحة','No update date on the page'],['لا يوجد تاريخ على الوثيقة','No date on the document'],['تسبق ختام البرنامج','precedes the end of the program'],['الأرقام معنونة بتاريخ','figures labeled with the date'],['لا تاريخ موثوقاً ظاهراً','No reliable date visible'],['لا تاريخ ظاهراً','No date visible'],['طبعة الكتاب','book edition'],['وحُدّثت','and updated'],['حُدّثت','Updated'],['نُشرت','Published'],['نُشر','Published'],['بعد','after'],['يوليو','July'],['؛',';']];
  function updEn(sr) { if (sr.updatedEn) return sr.updatedEn; var u = sr.updated; UPD_EN.forEach(function (p) { u = u.split(p[0]).join(p[1]); }); return u; }
  var NUM_EN = [['نحو ','About '],['أقل من ','Less than '],['أكثر من ','More than '],['حتى ','Up to '],['سبعة','Seven']];
  function numEn(v) { v = String(v); NUM_EN.forEach(function (p) { if (v.indexOf(p[0]) === 0) v = p[1] + v.slice(p[0].length); }); return v; }
  function isEn() { return state.lang === 'en'; }
  function fNote(f) { return isEn() && f.noteEn ? f.noteEn : f.note; }
  function fConf(f) { return isEn() && f.conflictEn ? f.conflictEn : f.conflict; }
  function fForm(f) { return isEn() && f.formulaEn ? f.formulaEn : f.formula; }
  function needsEnNote(f) { return isEn() && !(f.unit !== '' && f.unit != null) && f.valueEn == null && /[\u0600-\u06FF]/.test(f.value || ''); }
  function valueNode(f, e) {
    var wrap = el('span', 'v');
    var hasUnit = f.unit !== '' && f.unit != null;
    if (hasUnit) {
      wrap.appendChild(el('span', 'num', isEn() ? (f.valueEn != null ? f.valueEn : numEn(f.value)) : f.value));
      wrap.appendChild(el('span', 'u', ' ' + (state.lang === 'ar' ? f.unit : (f.unitEn || f.unit))));
    } else wrap.appendChild(el('span', 'txt', isEn() && f.valueEn != null ? f.valueEn : f.value));
    if (f.src) wrap.appendChild(srcRef(e, f.src));
    return wrap;
  }
  function tile(e, f) {
    var d = el('div', 'tile k-' + f.kind + ((f.value || '').length > 22 ? ' long' : ''));
    d.appendChild(el('span', 'tl', state.lang === 'ar' ? f.ar : f.en));
    d.appendChild(valueNode(f, e));
    if (fNote(f)) d.appendChild(el('span', 'tn', fNote(f)));
    if (fConf(f)) d.appendChild(el('span', 'tw', t().conflict + ': ' + fConf(f)));
    return d;
  }
  function factItem(e, f) {
    var d = el('div', 'fact k-' + f.kind);
    var h = el('div', 'fl', state.lang === 'ar' ? f.ar : f.en); h.appendChild(badge(f.kind)); d.appendChild(h);
    d.appendChild(valueNode(f, e));
    if (needsEnNote(f)) d.appendChild(el('span', 'tn', t().enNote));
    if (fForm(f)) d.appendChild(el('span', 'tn', fForm(f)));
    if (fNote(f)) d.appendChild(el('span', 'tn', fNote(f)));
    if (fConf(f)) d.appendChild(el('span', 'tw', t().conflict + ': ' + fConf(f)));
    return d;
  }
  function sheetFacts(e) {                        // قيم جدول NASA الموحّد → حقائق بنفس الشكل
    var vals = DB.sheet.values[e.useSheet] || {}, out = [];
    DB.sheetFields.forEach(function (f) {
      var v = vals[f.key];
      out.push({ ar: f.ar, en: f.en, value: v == null ? null : v, unit: f.unit, unitEn: f.unitEn, src: DB.sheet.source, kind: 'measured', main: !!f.main, note: f.note, missing: v == null });
    });
    return out;
  }
  function details(title) {                       // لم تعد قابلة للطيّ: كل المعلومات ظاهرة في مكان واحد
    var d = el('section', 'blk'); d.appendChild(el('h2', '', title)); return d;
  }
  function block(title) { var b = el('section', 'blk'); if (title) b.appendChild(el('h2', '', title)); return b; }

  /* مقارنات تلقائية (محسوبة من جدول NASA الموحّد) للكواكب والشمس والأقمار ذات نصف القطر */
  function numOf(v) { var x = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(x) ? x : null; }
  function fmt(x) { return x >= 100 ? Math.round(x).toLocaleString('en-US') : (x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace(/\.?0+$/, ''); }
  function autoCompare(e) {
    var V = DB.sheet.values, E = V.earth, out = [], en = state.lang === 'en';
    var eD = numOf(E.diameter), eM = numOf(E.mass), eDist = numOf(E.dist);
    function ratioWords(r, what, whatAr) {
      if (r >= 1.05) return en ? 'about ' + fmt(r) + ' times ' + what : 'نحو ' + fmt(r) + ' ضعف ' + whatAr;
      if (r < 0.1) return en ? 'about 1/' + fmt(1 / r) + ' of ' + what : 'نحو 1/' + fmt(1 / r) + ' من ' + whatAr;
      return en ? 'about ' + fmt(r * 100) + '% of ' + what : 'نحو ' + fmt(r * 100) + '% من ' + whatAr;
    }
    if (e.useSheet && V[e.useSheet] && e.id !== 'earth' && e.id !== 'moon') {
      var v = V[e.useSheet], d = numOf(v.diameter), m = numOf(v.mass), ds = numOf(v.dist);
      if (d) out.push(en ? 'Diameter: ' + ratioWords(d / eD, 'Earth\u2019s diameter', '') : 'القطر: ' + ratioWords(d / eD, '', 'قطر الأرض'));
      if (m) out.push(en ? 'Mass: ' + ratioWords(m / eM, 'Earth\u2019s mass', '') : 'الكتلة: ' + ratioWords(m / eM, '', 'كتلة الأرض'));
      if (ds) out.push(en ? 'Distance from the Sun: ' + ratioWords(ds / eDist, 'Earth\u2019s distance', '') : 'البعد عن الشمس: ' + ratioWords(ds / eDist, '', 'بعد الأرض عن الشمس'));
    } else if (e.id === 'sun' && V.sun) {
      /* الشمس: نصف القطر 695,700 كم من جدول NASA */
    }
    if (e.id === 'sun') {
      var sd = 2 * 695700, sm = 1988400;
      out.push(en ? 'Diameter: about ' + fmt(sd / eD) + ' times Earth\u2019s diameter.' : 'القطر: نحو ' + fmt(sd / eD) + ' ضعف قطر الأرض.');
      out.push(en ? 'Mass: about ' + fmt(sm / eM) + ' times Earth\u2019s mass.' : 'الكتلة: نحو ' + fmt(sm / eM) + ' ضعف كتلة الأرض.');
    }
    if (e.category === 'moons' && e.id !== 'moon') {
      var rf = (e.facts || []).filter(function (f) { return /^نصف القطر/.test(f.ar) && numOf(f.value); })[0];
      if (rf) { var r = numOf(rf.value), er = eD / 2; out.push(en ? 'Radius: ' + ratioWords(r / er, 'Earth\u2019s radius', '') : 'نصف القطر: ' + ratioWords(r / er, '', 'نصف قطر الأرض')); }
    }
    if (e.id === 'earth') {
      var me = entryById('moon'), mrf = me && (me.facts || []).filter(function (f) { return f.ar === 'نصف القطر'; })[0];
      if (mrf) out.push(en ? 'Earth\u2019s diameter is about ' + fmt((eD / 2) / numOf(mrf.value)) + ' times the Moon\u2019s.' : 'قطر الأرض نحو ' + fmt((eD / 2) / numOf(mrf.value)) + ' أضعاف قطر القمر.');
      out.push(en ? 'The Sun\u2019s diameter is about ' + fmt(2 * 695700 / eD) + ' times Earth\u2019s.' : 'قطر الشمس نحو ' + fmt(2 * 695700 / eD) + ' ضعف قطر الأرض.');
    }
    if (e.id === 'moon') {
      var mr = numOf((e.facts || []).filter(function (f) { return f.ar === 'نصف القطر'; })[0].value);
      out.push(en ? 'Radius: about ' + fmt(mr / (eD / 2) * 100) + '% of Earth\u2019s radius.' : 'نصف القطر: نحو ' + fmt(mr / (eD / 2) * 100) + '% من نصف قطر الأرض.');
    }
    return out.map(function (x) { return x.replace(/\.$/, '') + '.'; });
  }
  function renderEntry(e, host) {
    host.textContent = '';
    var cat = catById(e.category);
    var head = el('header', 'entry-head');
    head.appendChild(el('p', 'eyebrow', (state.lang === 'ar' ? cat.ar : cat.en) + (e.year ? '  ·  ' + e.year : '')));
    head.appendChild(el('h1', '', nm(e)));
    if (state.lang === 'ar') head.appendChild(el('div', 'en-text', e.name.en));
    head.appendChild(el('div', 'type', L(e.type)));
    host.appendChild(head);
    if (e.typeNote && state.lang === 'ar') host.appendChild(el('p', 'warnbox', e.typeNote));
    else if (e.typeNoteEn && state.lang === 'en') host.appendChild(el('p', 'warnbox', e.typeNoteEn));
    if (e.category === 'spacecraft') host.appendChild(craftFig(e, true));
    if (e.images && e.images.length) host.appendChild(probeFig(e, true));

    /* 1) الشرح */
    var box = block(e.story ? (e.category === 'probes' ? (state.lang === 'ar' ? 'قصة المهمة' : 'The mission') : t().story) : t().explain), lv = el('div', 'levels'), txt = el('div', 'lead');
    var drawLevel = function () {
      lv.textContent = '';
      if (e.story) {
        txt.textContent = '';
        String(L(e.story)).split('\n').forEach(function (para) { if (para.trim()) txt.appendChild(el('p', 'story-p', para)); });
        return;
      }
      ['simple', 'advanced'].forEach(function (k) {
        var bt = el('button', 'chip' + (state.level === k ? ' is-on' : ''), t()[k]); bt.type = 'button';
        bt.addEventListener('click', function () { state.level = k; drawLevel(); }); lv.appendChild(bt);
      });
      txt.textContent = L(state.level === 'simple' ? e.introSimple : e.introAdvanced);
    };
    drawLevel(); box.appendChild(lv); box.appendChild(txt);
    if (state.lang === 'en' && !e.story) box.appendChild(el('p', 'note', 'English summaries are condensed; the Arabic text is the complete version.'));
    host.appendChild(box);

    /* 1-ب) تفاصيل أوسع (أقسام موثّقة بمصادر NASA) */
    if (e.more && e.more.length) {
      var mb = block(t().inDepth);
      e.more.forEach(function (m) {
        var sec = el('div', 'more-sec');
        sec.appendChild(el('h3', '', L(m.h)));
        sec.appendChild(el('p', '', L(m.p)));
        mb.appendChild(sec);
      });
      host.appendChild(mb);
    }

    /* 1-ج) مقارنة بالحجم والمقياس (لتتضح الأبعاد للقارئ) */
    var cmp = [];
    if (e.compare && e.compare.length) cmp = e.compare.map(function (c) { return L(c); });
    else { try { cmp = autoCompare(e); } catch (err) { cmp = []; } }
    if (cmp.length) {
      var cb = block(t().compare), cl = el('ul', 'ulist cmp');
      cmp.forEach(function (c) { cl.appendChild(el('li', '', c)); });
      cb.appendChild(cl);
      var cn = e.compareNote ? L(e.compareNote) : (state.lang === 'ar' ? 'مقارنات محسوبة هنا من جدول NASA (مقارنة بالأرض)؛ وليست أرقاماً منقولة حرفياً.' : 'Comparisons computed here from the NASA fact sheet (relative to Earth); not copied verbatim.');
      cb.appendChild(el('p', 'note', cn));
      host.appendChild(cb);
    }

    /* 2) أهم الأرقام + باقي المعطيات */
    var all = (e.useSheet ? sheetFacts(e) : []).concat(e.facts || []);
    var mains = all.filter(function (f) { return f.main && !f.missing; }).slice(0, 6);
    var rest = all.filter(function (f) { return mains.indexOf(f) === -1; });
    if (mains.length) {
      var kb = block(t().keyNums), tg = el('div', 'tiles');
      mains.forEach(function (f) { tg.appendChild(tile(e, f)); });
      kb.appendChild(tg); host.appendChild(kb);
    }
    if (rest.length) {
      var shown = rest.filter(function (f) { return !f.missing; }).length;
      var dm = details(t().moreData, shown, !mains.length), fl = el('div', 'facts');
      rest.forEach(function (f) { if (!f.missing) fl.appendChild(factItem(e, f)); });
      dm.appendChild(fl);
      if (e.useSheet) dm.appendChild(el('p', 'note', state.lang === 'ar'
        ? 'القيم منقولة كما هي من جدول NASA. علامة * تعني ملاحظة خاصة في المصدر لم نراجعها.'
        : 'Values copied as published in the NASA fact sheet. A * marks a source footnote we did not review.'));
      var lg = el('div', 'legend'); lg.appendChild(el('span', '', t().legend + ':'));
      ['measured', 'estimate', 'statement', 'derived'].forEach(function (k) { lg.appendChild(badge(k)); });
      dm.appendChild(lg); host.appendChild(dm);
    }
    if (e.derived && e.derived.length) {
      var dd = details(t().derived, e.derived.length, false), dl = el('div', 'facts');
      e.derived.forEach(function (f) { dl.appendChild(factItem(e, f)); });
      dd.appendChild(dl); host.appendChild(dd);
    }

    /* 3) ملاحظة التمثيل */
    if (!isMission(e)) {
      var rep = e.moonTex || e.id === 'pluto' ? t().imgSchem : (REPRESENTATION[e.id] ? t().imgArt : t().imgBody);
      host.appendChild(el('p', 'note rep', rep + ' ' + t().noimg));
    }

    /* 4) غير المتاح */
    var un = [];                                   // قسم «معلومات غير متاحة» أُزيل: ما لا يوجد مصدر له لا يُعرض
    if (un.length) {
      var ud = details(t().unavailable, un.length, false), ul = el('ul', 'ulist');
      un.forEach(function (u) { var li = el('li'); li.appendChild(document.createTextNode(u + ' — ')); li.appendChild(unavailCell()); ul.appendChild(li); });
      ud.appendChild(ul); host.appendChild(ud);
    }

    /* 5) ذات صلة */
    var rel = (e.related || []).map(entryById).filter(Boolean);
    if (rel.length) {
      var rb = block(t().related), rr = el('div', 'rel');
      rel.forEach(function (r) { var a = el('a', 'chip', nm(r)); a.href = '#/entry/' + r.id; rr.appendChild(a); });
      rb.appendChild(rr); host.appendChild(rb);
    }

    /* 6) المراجع + بيانات المدخل */
    var ids = srcIndex(e), refd = details(t().refs, ids.length, false), ol = el('ol', 'refs');
    ids.forEach(function (id) {
      var sr = DB.sources[id], li = el('li'); li.id = 'ref-' + id;
      li.appendChild(document.createTextNode(sr.org + ' — '));
      var a = el('a', '', sr.title); a.href = sr.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.appendChild(a);
      var m = el('span', 'meta'); m.textContent = sr.url + '  |  ' + t().updated + ': ' + (isEn() ? updEn(sr) : sr.updated) + '  |  ' + t().accessed + ': ' + sr.accessed;
      li.appendChild(m); ol.appendChild(li);
    });
    refd.appendChild(ol);
    var mg = el('div', 'meta-grid');
    [['ID', e.id], [t().cat, state.lang === 'ar' ? cat.ar : cat.en], [t().fv, DB.meta.builtOn], [t().ver, String(DB.meta.version)], [t().status, t().statusVal]].forEach(function (pr) {
      var d = el('div'); d.appendChild(el('span', '', pr[0] + ': ')); d.appendChild(el('b', '', pr[1])); mg.appendChild(d);
    });
    refd.appendChild(mg); refd.appendChild(el('p', 'note', isEn() && DB.meta.noteEn ? DB.meta.noteEn : DB.meta.note));
    host.appendChild(refd);
    host.appendChild(el('p', 'footer', t().footer));
  }

  /* ---------- النصوص الثابتة وتبديل اللغة ---------- */
  var itemsBuilt = false, lastSig = { grid: '', lang: '', cat: '', tools: '' };
  function catSig() { return state.cat + '|' + state.par + '|' + state.q; }
  function applyStatic() {
    var tt = t();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = 'CODEVERSE ENCYCLOPEDIA' + (state.lang === 'ar' ? ' — الموسوعة' : '');
        $('nav-home').textContent = tt.home;
        if ($('nav-lb')) $('nav-lb').textContent = (window.CV_LANG && CV_LANG.get() === 'en') ? 'Leaderboard' : 'الترتيب';
    $('tab-objects').textContent = tt.tabObjects; $('tab-missions').textContent = tt.tabMissions;
    $('heroO').textContent = tt.heroO; $('heroM').textContent = tt.heroM;
    $('introO').textContent = tt.intro; $('introM').textContent = tt.intro;
    $('beltHint').textContent = tt.hint;
    $('belt-prev').setAttribute('aria-label', tt.prev); $('belt-next').setAttribute('aria-label', tt.next);
    $('footO').textContent = tt.footer; $('footM').textContent = tt.footer;
    $('dragHint').textContent = tt.drag;
    buildTools($('toolsO'), 'objects'); buildTools($('toolsM'), 'missions'); $('tab-probes').textContent = tt.tabProbes;
    bodies().forEach(function (e) { if (e.parent) { var p = entryById(e.parent); e.parentLabel = p ? (state.lang === 'ar' ? 'قمر ' : 'Moon of ') + nm(p) : ''; } });
    if (stage && !itemsBuilt) { stage.setItems(bodies(), $('beltLabels')); itemsBuilt = true; }
    lastSig.grid = ''; lastSig.lang = state.lang; lastSig.cat = catSig(); lastSig.tools = state.mode;
    applyObjectFilter(); drawMissions(); syncBelt();
  }

  /* ---------- وضع الدوران: الجرم في المنتصف يدور بسرعة محاكية لسرعته الحقيقية ---------- */
  var spin = { on: false, scale: 1, info: null, e: null };
  var SCALES = [1, 10, 100, 1000];
  function num(v) { return parseFloat(String(v).replace(/[,*\s]/g, '')); }
  /* مدة الدوران بالساعات من مصدر موثّق فقط (جدول NASA أو حقل في المدخل)؛ وإلا null */
  function rotationInfo(e) {
    var v = e.useSheet && DB.sheet.values[e.useSheet], h = v && v.rotation != null ? num(v.rotation) : NaN;
    if (!isNaN(h) && h !== 0) return { hours: h, src: DB.sheet.source };
    var res = null;
    (e.facts || []).forEach(function (f) {
      if (res || f.kind !== 'measured' || !f.src) return;
      var n = num(f.value);
      if (isNaN(n) || n === 0) return;
      if (f.en === 'Sidereal rotation' || f.en.indexOf('Sidereal rotation') === 0) res = { hours: n, src: f.src };
      else if (f.en === 'Rotation period') res = { hours: n * (f.unitEn === 'Earth days' ? 24 : 1), src: f.src };
    });
    return res;
  }
  function autoScale(h) { for (var i = 0; i < SCALES.length; i++) if (Math.abs(h) / SCALES[i] <= 60) return SCALES[i]; return SCALES[SCALES.length - 1]; }
  function spinRate() {                       // راديان/ثانية حقيقية على الشاشة
    if (!spin.info) return 0.35;              // عرضي فقط: لا سرعة موثّقة
    return (spin.info.hours < 0 ? -1 : 1) * 2 * Math.PI * spin.scale / Math.abs(spin.info.hours);
  }
  function scaleLabel(sc) { return state.lang === 'ar' ? (sc + ' ساعة') : (sc === 1 ? '1 hour' : sc + ' hours'); }
  function fmtSec(x) { return x >= 100 ? String(Math.round(x)) : x.toFixed(1); }
  function drawSpinHud() {
    var hud = $('spinHud'); hud.textContent = '';
    var e = spin.e, tt = t();
    hud.appendChild(el('div', 'sh-title', nm(e)));
    if (spin.info) {
      var h = Math.abs(spin.info.hours), days = h / 24;
      hud.appendChild(el('div', 'sh-line', tt.spReal + ': ' + (h >= 100 ? days.toFixed(2) + ' ' + tt.spDays + ' (' + h.toFixed(1) + ' ' + tt.spHours + ')' : h.toFixed(2) + ' ' + tt.spHours)));
      var rl = el('div', 'sh-line');
      rl.appendChild(document.createTextNode(tt.spHere + ': ' + fmtSec(h / spin.scale) + ' ' + tt.spSec));
      rl.appendChild(srcRef(e, spin.info.src)); hud.appendChild(rl);
      if (spin.info.hours < 0) hud.appendChild(el('div', 'sh-note', tt.spRetro));
      if (e.id === 'sun') hud.appendChild(el('div', 'sh-note', tt.spSun));
      var row = el('div', 'sh-scales'); row.appendChild(el('span', 'sh-lbl', tt.spScale));
      SCALES.forEach(function (sc) {
        var b = el('button', 'chip' + (sc === spin.scale ? ' is-on' : ''), '1 ' + (state.lang === 'ar' ? 'ث' : 's') + ' = ' + scaleLabel(sc)); b.type = 'button';
        b.addEventListener('click', function () { spin.scale = sc; applySpin(); }); row.appendChild(b);
      });
      hud.appendChild(row);
    } else {
      hud.appendChild(el('div', 'sh-note warn', tt.spNone));
    }
  }
  function applySpin() {
    if (stage) stage.setSpin(spinRate());
    drawSpinHud();
  }
  function setSpinUI(on) {
    document.body.setAttribute('data-spin', on ? '1' : '0');
    var tt = t(), b = $('spinBtn');
    b.querySelector('span').textContent = on ? tt.spOff : tt.spOn;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    $('panel').hidden = on || document.body.getAttribute('data-view') !== 'objects-focus';
    $('spinHud').hidden = !on;
    $('dragHint').hidden = document.body.getAttribute('data-view') !== 'objects-focus';
    if (document.body.getAttribute('data-view') === 'objects-focus') $('backBtn').querySelector('span').textContent = on ? tt.backInfo : tt.back;
  }
  function enterSpin() {
    var m = /^#\/entry\/([a-z0-9-]+)$/.exec(location.hash || ''), e = m && entryById(m[1]);
    if (!e || isMission(e)) return;
    spin.e = e; spin.info = rotationInfo(e); spin.scale = spin.info ? autoScale(spin.info.hours) : 1; spin.on = true;
    if (stage) stage.setCenter(true);
    setSpinUI(true); applySpin(); globeSpin();
  }
  function exitSpin() {
    if (!spin.on) return;
    spin.on = false; spin.e = null; spin.info = null;
    if (stage) { stage.setCenter(false); stage.setSpin(null); }
    setSpinUI(false); globeSpin();
  }
  $('spinBtn').addEventListener('click', function () { if (spin.on) exitSpin(); else enterSpin(); });

  /* ---------- التوجيه ---------- */
  function setView(v) {
    document.body.setAttribute('data-view', v);
    var obj = v === 'objects' || v === 'objects-focus';
    $('view-objects').hidden = v !== 'objects';
    $('view-missions').hidden = !(v === 'missions' || v === 'craft' || v === 'probes');
    $('panel').hidden = !(v === 'objects-focus' || v === 'mission-detail');
    $('focusZone').hidden = v !== 'objects-focus';
    $('backBtn').hidden = !(v === 'objects-focus' || v === 'mission-detail');
    $('dragHint').hidden = v !== 'objects-focus';
    $('spinBtn').hidden = v !== 'objects-focus'; $('spinHud').hidden = true;
    document.body.setAttribute('data-spin', '0'); $('spinBtn').querySelector('span').textContent = t().spOn;
    $('tab-objects').classList.toggle('is-on', v === 'objects' || v === 'objects-focus');
    var detC = v === 'mission-detail' && state.mode === 'craft', detP = v === 'mission-detail' && state.mode === 'probes';
    $('tab-missions').classList.toggle('is-on', v === 'missions' || (v === 'mission-detail' && !detC && !detP));
    $('tab-probes').classList.toggle('is-on', v === 'probes' || detP);
    try { var onTab = document.querySelector('.tabs .tab.is-on'); if (onTab && onTab.scrollIntoView) onTab.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    if (stage) stage.setActive(obj);
  }
  function route() {
    if (spin.on) { spin.on = false; spin.e = null; spin.info = null; if (stage) { stage.setCenter(false); stage.setSpin(null); } }
    var h = location.hash || '#/';
    var m = /^#\/entry\/([a-z0-9-]+)$/.exec(h);
    var pe = m && entryById(m[1]);
    if (pe && !isMission(pe) && !state.q) { state.cat = pe.category; state.par = pe.category === 'moons' && pe.parent ? pe.parent : 'all'; }
    if (lastSig.lang !== state.lang) applyStatic();
    else if (lastSig.cat !== catSig()) { lastSig.cat = catSig(); buildTools($('toolsO'), 'objects'); applyObjectFilter(); }
    var panel = $('panel');
    if (m) {
      var e = entryById(m[1]);
      if (!e) { setView('objects'); if (stage) stage.unfocus(); return; }
      renderEntry(e, panel); panel.scrollTop = 0; window.scrollTo(0, 0);
      if (isMission(e)) {
        var isC = false, isP = e.category === 'probes' || e.category === 'spacecraft' || (e.collections && e.collections.indexOf('probes') >= 0 && state.mode === 'probes');
        state.mode = isP ? 'probes' : 'missions';
        hideGlobe(); setView('mission-detail'); if (stage) stage.unfocus();
        $('backBtn').querySelector('span').textContent = isP ? t().backP : isC ? t().backC : t().backM; $('backBtn').setAttribute('data-to', isP ? '#/probes' : isC ? '#/craft' : '#/missions');
      } else {
        setView('objects-focus');
        $('backBtn').querySelector('span').textContent = t().back; $('backBtn').setAttribute('data-to', '#/');
        if (stage) { stage.setActive(true); stage.resize(); syncBelt(); stage.focus(e.id, !prevFocused()); }
        else showGlobe(e);
      }
      return;
    }
    hideGlobe();
    if (h === '#/missions' || h === '#/craft' || h === '#/probes') { state.mode = (h === '#/craft' || h === '#/probes') ? 'probes' : 'missions'; if (lastSig.tools !== state.mode) { lastSig.tools = state.mode; buildTools($('toolsM'), 'missions'); } drawMissions(); setView(state.mode); if (stage) stage.unfocus(); return; }
    setView('objects');
    if (stage) { stage.unfocus(); requestAnimationFrame(syncBelt); }
  }
  var wasFocused = false;
  function prevFocused() { var v = wasFocused; wasFocused = true; return v; }

  /* ---------- بدء التشغيل ---------- */
  /* اللغة تُضبط من الواجهة الرئيسية (cv-lang.js) وتنطبق على الموقع كله */
  if (window.CV_LANG) CV_LANG.onChange(function (l) { state.lang = l; route(); });
  $('backBtn').addEventListener('click', function () { if (spin.on) { exitSpin(); return; } location.hash = $('backBtn').getAttribute('data-to') || '#/'; });
  window.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && spin.on) { exitSpin(); }
    else if (ev.key === 'Escape' && !$('backBtn').hidden) { location.hash = $('backBtn').getAttribute('data-to') || '#/'; }
    else if (document.body.getAttribute('data-view') === 'objects' && stage && document.activeElement && document.activeElement.tagName !== 'INPUT') {
      if (ev.key === 'ArrowLeft') stage.nudge(-1); else if (ev.key === 'ArrowRight') stage.nudge(1);
    }
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', syncBelt, { passive: true });
  /* ---------- خلفية نجوم سوداء (مثل الصفحة الرئيسية): ثابتة، تُرسم مرة واحدة ---------- */
  /* مقاس ثابت للخلفية: على الجوال يظهر شريط المتصفح ويختفي أثناء التمرير فيتغيّر innerHeight، فكانت النجوم تُعاد رسمها وتقفز.
     نستعمل أكبر ارتفاع (ارتفاع الشاشة) على أجهزة اللمس، ولا نعيد الرسم إلا إن تغيّر المقاس فعلاً. */
  function starSize() {
    var w = window.innerWidth, h = window.innerHeight;
    try { if (window.matchMedia('(pointer:coarse)').matches) h = Math.min(Math.max(h, window.screen.height || 0), Math.round(h * 1.5)); } catch (e) {}
    return { w: w, h: h };
  }
  function drawStars() {
    var cv = $('stars'); if (!cv || !cv.getContext) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), sz = starSize(), w = sz.w, h = sz.h;
    var key = w + 'x' + h + '@' + dpr; if (drawStars.key === key) return; drawStars.key = key;
    cv.style.height = h + 'px';
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var g = cv.getContext('2d'); if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    var seed = 20260101;
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var n = Math.round(w * h / 2600), tints = ['#ffffff', '#ffffff', '#dfe9ff', '#ffe9cf', '#cfe0ff'];
    for (var i = 0; i < n; i++) {
      var x = rnd() * w, y = rnd() * h, m = rnd(), r = m > 0.985 ? 1.5 : (m > 0.9 ? 1.0 : 0.6), a = 0.35 + rnd() * 0.65;
      g.globalAlpha = a; g.fillStyle = tints[(rnd() * tints.length) | 0];
      g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    }
    g.globalAlpha = 1;
  }
  drawStars();

  /* ---------- نجوم متلألئة وشهب عابرة (طبقة خفيفة فوق الخلفية الثابتة) ---------- */
  (function starFx() {
    var base = $('stars'); if (!base || !base.parentNode) return;
    var reduce = false; try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    /* المستخدم طلب خلفية متحركة صراحةً، فلا نعطّلها بإعداد «تقليل الحركة» (الحركة هنا لطيفة وبطيئة) */
    var cv = document.createElement('canvas'); cv.id = 'stars-fx'; cv.setAttribute('aria-hidden', 'true');
    base.parentNode.insertBefore(cv, base.nextSibling);
    var g = cv.getContext('2d'); if (!g) return;
    var w = 0, h = 0, dpr = 1, tw = [], shoots = [], nextShoot = 0, raf = 0, last = 0;
    var tints = ['255,255,255', '220,233,255', '255,236,210', '200,220,255'];
    function setup() {
      var sz = starSize(), d2 = Math.min(window.devicePixelRatio || 1, 2), key = sz.w + 'x' + sz.h + '@' + d2;
      if (setup.key === key) return; setup.key = key;
      dpr = d2; w = sz.w; h = sz.h; cv.style.height = h + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      var n = Math.max(50, Math.min(170, Math.round(w * h / 9000)));
      tw = [];
      for (var i = 0; i < n; i++) {
        tw.push({ x: Math.random() * w, y: Math.random() * h, r: 0.9 + Math.random() * 1.5, sp: 0.8 + Math.random() * 2.2,
          ph: Math.random() * 6.283, c: tints[(Math.random() * tints.length) | 0], spark: Math.random() < 0.2 });
      }
    }
    function shoot(t) {
      var ang = (20 + Math.random() * 25) * Math.PI / 180, dir = Math.random() < 0.5 ? 1 : -1;
      shoots.push({ x: dir > 0 ? Math.random() * w * 0.7 : w * 0.3 + Math.random() * w * 0.7, y: Math.random() * h * 0.45,
        vx: Math.cos(ang) * dir * (700 + Math.random() * 500), vy: Math.sin(ang) * (700 + Math.random() * 500), life: 0, max: 0.8 + Math.random() * 0.6 });
      nextShoot = t + 2000 + Math.random() * 3500;
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return; var dt = Math.min(0.1, (now - last) / 1000); last = now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      var t = now / 1000;
      for (var i = 0; i < tw.length; i++) {
        var s = tw[i], k = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph), a = 0.12 + 0.88 * k;
        g.fillStyle = 'rgba(' + s.c + ',' + a.toFixed(3) + ')';
        g.beginPath(); g.arc(s.x, s.y, s.r * (0.8 + 0.5 * k), 0, 6.2832); g.fill();
        if (s.spark && k > 0.55) {                    // وميض بأربعة رؤوس للنجوم اللامعة
          var L = 3 + 7 * k; g.strokeStyle = 'rgba(' + s.c + ',' + (a * 0.55).toFixed(3) + ')'; g.lineWidth = 0.7;
          g.beginPath(); g.moveTo(s.x - L, s.y); g.lineTo(s.x + L, s.y); g.moveTo(s.x, s.y - L); g.lineTo(s.x, s.y + L); g.stroke();
        }
      }
      if (now > nextShoot) shoot(now);
      for (var j = shoots.length - 1; j >= 0; j--) {
        var m = shoots[j]; m.life += dt; m.x += m.vx * dt; m.y += m.vy * dt;
        var u = m.life / m.max; if (u >= 1) { shoots.splice(j, 1); continue; }
        var fade = u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85, sp = Math.sqrt(m.vx * m.vx + m.vy * m.vy), tl = 0.22;
        var tx = m.x - m.vx * tl, ty = m.y - m.vy * tl, gr = g.createLinearGradient(m.x, m.y, tx, ty);
        gr.addColorStop(0, 'rgba(255,255,255,' + (0.95 * fade).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(160,190,255,0)');
        g.strokeStyle = gr; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(tx, ty); g.stroke();
      }
    }
    function run() { if (!raf && !document.hidden) { last = 0; nextShoot = performance.now() + 700; raf = requestAnimationFrame(frame); } }
    function halt() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    setup(); run();
    document.addEventListener('visibilitychange', function () { if (document.hidden) halt(); else run(); });
    window.addEventListener('resize', function () { clearTimeout(starFx.t); starFx.t = setTimeout(setup, 200); });
  })();
  window.addEventListener('resize', function () { clearTimeout(drawStars.t); drawStars.t = setTimeout(drawStars, 150); });
  try { initStage(); } catch (err) { stage = null; stageErr = err; if (window.console) console.error('[Encyclopedia] تعذّر تشغيل المشهد ثلاثي الأبعاد:', err); }
  if (!stage) {
    document.body.classList.add('no-stage');
    var note = el('p', 'warnbox stage-note', '');
    var paintNote = function () {
      var en = state.lang === 'en';
      var why = !window.THREE ? (en ? 'Three.js did not load (check your internet connection or add libs/three.min.js)' : 'لم يُحمَّل Three.js (تحقق من الاتصال بالإنترنت أو ضع libs/three.min.js)')
        : (stageErr ? String(stageErr.message || stageErr) : (en ? 'WebGL is not available in this browser' : 'WebGL غير متاح في هذا المتصفح'));
      note.textContent = en ? '3D view is not available right now — planet images are shown instead. Reason: ' + why
                            : 'العرض ثلاثي الأبعاد غير متاح الآن — تُعرض صور الكواكب بديلاً. السبب: ' + why;
    };
    paintNote();
    if (window.CV_LANG) CV_LANG.onChange(paintNote);
    $('beltHint').parentNode.insertBefore(note, $('beltHint'));
  }
  route();

  window.CodeVerseEncyclopedia = { search: search, norm: norm, entryById: entryById, bodies: bodies, missions: missions, renderEntry: renderEntry, route: route, state: state };
})();