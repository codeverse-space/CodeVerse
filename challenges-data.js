/* CodeVerse — challenges-data.js
   مصدر واحد للمعرفة: كل الأرقام تُقرأ وقت التشغيل من بيانات الموسوعة نفسها (window.CODEVERSE_ENCYCLOPEDIA):
   - جدول الكواكب (D.sheet.values) = NASA Planetary Fact Sheet (مصدر nssdc-planets)
   - أنصاف أقطار الأقمار وانتماؤها لكواكبها من مداخل الأقمار في الموسوعة (JPL)
   - الأسئلة المكتوبة يدوياً (الفضاء العميق، المركبات، الشمس) تكرر فقط ما هو مكتوب في مداخل الموسوعة وكل سؤال يشير إلى مدخله.
   لا يُنشأ هنا أي رقم جديد؛ الأجوبة الصحيحة تُحسب من البيانات، والخيارات الخاطئة أرقام حقيقية لأجرام أخرى. */
(function () {
  'use strict';
  var D = window.CODEVERSE_ENCYCLOPEDIA;
  if (!D) { window.CV_CHALLENGES = null; return; }

  /* ---------- أدوات ---------- */
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sample(a, n) { return shuffle(a).slice(0, n); }
  function num(s) { return parseFloat(String(s).replace(/,/g, '')); }
  function fmt(n, d) {
    var s = (d == null ? (Math.abs(n) >= 100 ? 0 : Math.abs(n) >= 10 ? 1 : 2) : d);
    return Number(n).toLocaleString('en-US', { maximumFractionDigits: s, minimumFractionDigits: 0 });
  }
  var byId = {}; D.entries.forEach(function (e) { byId[e.id] = e; });
  function ent(id) { return byId[id]; }
  function nm(id) { var e = byId[id]; return { ar: e.name.ar, en: e.name.en }; }
  var PLANETS = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  function sv(id, f) { return num(D.sheet.values[id][f]); }
  function raw(id, f) { return D.sheet.values[id][f]; }

  /* الحقول المقروءة من جدول NASA — الوحدة والاسم */
  var FIELD = {
    dist: { ar: 'متوسط البعد عن الشمس', en: 'mean distance from the Sun', u: { ar: '× 10⁶ كم', en: '× 10⁶ km' } },
    diameter: { ar: 'القطر', en: 'diameter', u: { ar: 'كم', en: 'km' } },
    period: { ar: 'الدورة المدارية', en: 'orbital period', u: { ar: 'يوم أرضي', en: 'Earth days' } },
    density: { ar: 'الكثافة المتوسطة', en: 'mean density', u: { ar: 'كغ/م³', en: 'kg/m³' } },
    escape: { ar: 'سرعة الإفلات', en: 'escape velocity', u: { ar: 'كم/ث', en: 'km/s' } },
    velocity: { ar: 'متوسط السرعة المدارية', en: 'mean orbital velocity', u: { ar: 'كم/ث', en: 'km/s' } },
    temp: { ar: 'متوسط درجة الحرارة', en: 'mean temperature', u: { ar: '°م', en: '°C' } }
  };
  function vtxt(id, f) { var F = FIELD[f]; var x = raw(id, f); return { ar: x + ' ' + F.u.ar, en: x + ' ' + F.u.en }; }
  function cat2(a, b) { return { ar: a.ar + b.ar, en: a.en + b.en }; }
  function T(ar, en) { return { ar: ar, en: en }; }
  var SRC_SHEET = ['nssdc-planets'];
  var NOTE_SHEET = T('المصدر: جدول NASA لحقائق الكواكب كما هو في الموسوعة.', 'Source: NASA Planetary Fact Sheet as used in the Encyclopedia.');

  function planetsBy(pool, f) { return pool.map(function (id) { return { id: id, v: sv(id, f) }; }); }
  function valuesLine(pool, f) {
    var F = FIELD[f];
    return planetsBy(pool, f).sort(function (a, b) { return a.v - b.v; }).map(function (p) {
      return { ar: nm(p.id).ar + ' ' + raw(p.id, f), en: nm(p.id).en + ' ' + raw(p.id, f) };
    }).reduce(function (acc, x, i) { return { ar: acc.ar + (i ? '، ' : '') + x.ar, en: acc.en + (i ? ', ' : '') + x.en }; }, { ar: '', en: '' });
  }
  function opts(ids) { return ids.map(nm); }
  function placeCorrect(correctVal, wrongVals) {
    var all = shuffle([correctVal].concat(wrongVals)); return { options: all, correct: all.indexOf(correctVal) };
  }

  /* ---------- مولّدات أسئلة الكواكب (كلها محسوبة من الجدول) ---------- */
  var SUP = {
    diameter: { max: [T('أكبر كوكب (بالقطر)؟', 'Which planet has the largest diameter?')], min: [T('أصغر كوكب (بالقطر)؟', 'Which planet has the smallest diameter?')] },
    dist: { max: [T('أبعد كوكب عن الشمس (بمتوسط البعد)؟', 'Which planet is farthest from the Sun on average?')], min: [T('أقرب كوكب إلى الشمس (بمتوسط البعد)؟', 'Which planet is closest to the Sun on average?')] },
    period: { max: [T('أي كوكب تستغرق دورته حول الشمس أطول وقت؟', 'Which planet takes the longest to orbit the Sun?')], min: [T('أي كوكب تستغرق دورته حول الشمس أقصر وقت؟', 'Which planet takes the shortest time to orbit the Sun?')] },
    density: { max: [T('أي كوكب كثافته المتوسطة الأعلى؟', 'Which planet has the highest mean density?')], min: [T('أي كوكب كثافته المتوسطة الأقل؟', 'Which planet has the lowest mean density?')] },
    escape: { max: [T('أي كوكب سرعة الإفلات منه الأكبر؟', 'Which planet has the greatest escape velocity?')], min: [T('أي كوكب سرعة الإفلات منه الأصغر؟', 'Which planet has the smallest escape velocity?')] },
    velocity: { max: [T('أي كوكب سرعته المدارية المتوسطة الأعلى؟', 'Which planet has the highest mean orbital velocity?')], min: [T('أي كوكب سرعته المدارية المتوسطة الأقل؟', 'Which planet has the lowest mean orbital velocity?')] },
    temp: { max: [T('أي كوكب متوسط حرارته الأعلى؟', 'Which planet has the highest mean temperature?')], min: [T('أي كوكب متوسط حرارته الأقل؟', 'Which planet has the lowest mean temperature?')] }
  };
  function qSuperlative(pool, f, mode, nOpt) {
    var sorted = planetsBy(pool, f).sort(function (a, b) { return a.v - b.v; });
    var ans = mode === 'max' ? sorted[sorted.length - 1] : sorted[0];
    var others = sample(pool.filter(function (p) { return p !== ans.id; }), nOpt - 1);
    var ids = shuffle([ans.id].concat(others));
    var q = SUP[f][mode][0];
    return {
      t: 'mc', prompt: q, options: opts(ids), correct: ids.indexOf(ans.id), entry: ans.id, src: SRC_SHEET,
      explain: T('الجواب ' + nm(ans.id).ar + '. القيم (' + FIELD[f].ar + '، ' + FIELD[f].u.ar + '): ' + valuesLine(ids, f).ar + '.',
        'The answer is ' + nm(ans.id).en + '. Values (' + FIELD[f].en + ', ' + FIELD[f].u.en + '): ' + valuesLine(ids, f).en + '.'),
      learn: NOTE_SHEET
    };
  }
  function qValue(pool, f) {
    var id = pool[rnd(pool.length)], others = sample(pool.filter(function (p) { return p !== id; }), 3);
    var cv = raw(id, f), wv = others.map(function (o) { return raw(o, f); });
    var pc = placeCorrect(cv, wv);
    return {
      t: 'mc', entry: id, src: SRC_SHEET,
      prompt: T('ما ' + FIELD[f].ar + ' لـ' + nm(id).ar + ' (' + FIELD[f].u.ar + ')؟', 'What is the ' + FIELD[f].en + ' of ' + nm(id).en + ' (' + FIELD[f].u.en + ')?'),
      options: pc.options, correct: pc.correct,
      explain: T(FIELD[f].ar + ' لـ' + nm(id).ar + ' = ' + cv + ' ' + FIELD[f].u.ar + '. الخيارات الأخرى قيم أجرام أخرى: ' + others.map(function (o) { return nm(o).ar + ' ' + raw(o, f); }).join('، ') + '.',
        FIELD[f].en + ' of ' + nm(id).en + ' = ' + cv + ' ' + FIELD[f].u.en + '. The other options are values of other planets: ' + others.map(function (o) { return nm(o).en + ' ' + raw(o, f); }).join(', ') + '.'),
      learn: NOTE_SHEET
    };
  }
  var EARTH_AU = function () { return sv('earth', 'dist'); };  // 1 AU = متوسط بعد الأرض عن الشمس في الجدول
  function qAU(pool) {
    var id = pool.filter(function (p) { return p !== 'earth'; })[rnd(pool.length - 1)];
    var others = sample(pool.filter(function (p) { return p !== id && p !== 'earth'; }), 3);
    function au(p) { return (sv(p, 'dist') / EARTH_AU()).toFixed(2); }
    var pc = placeCorrect(au(id), others.map(au));
    return {
      t: 'mc', entry: id, src: SRC_SHEET,
      prompt: T('إذا كانت الوحدة الفلكية (AU) هي متوسط بعد الأرض عن الشمس، فكم يساوي متوسط بعد ' + nm(id).ar + ' بالوحدات الفلكية؟', 'If one astronomical unit (AU) is Earth\'s mean distance from the Sun, what is ' + nm(id).en + '\'s mean distance in AU?'),
      options: pc.options, correct: pc.correct,
      explain: T('نقسم بعد ' + nm(id).ar + ' (' + raw(id, 'dist') + ' مليون كم) على بعد الأرض (' + raw('earth', 'dist') + ' مليون كم) فيكون ≈ ' + au(id) + ' AU.',
        'Divide ' + nm(id).en + '\'s distance (' + raw(id, 'dist') + ' million km) by Earth\'s (' + raw('earth', 'dist') + ' million km): ≈ ' + au(id) + ' AU.'),
      learn: T('الوحدة الفلكية مقياس مناسب لمسافات المجموعة الشمسية: الأرض 1 AU بالتعريف الذي استُخدم هنا.', 'The AU is a convenient yardstick inside the Solar System: Earth is 1 AU by the definition used here.')
    };
  }
  function qRatio(pool) {
    var cand = pool.filter(function (p) { return p !== 'earth'; });
    var id = cand[rnd(cand.length)], others = sample(cand.filter(function (p) { return p !== id; }), 3);
    function r(p) { return (sv(p, 'diameter') / sv('earth', 'diameter')).toFixed(2); }
    var pc = placeCorrect(r(id), others.map(r));
    return {
      t: 'mc', entry: id, src: SRC_SHEET,
      prompt: T('كم مرة يساوي قطر ' + nm(id).ar + ' قطر الأرض تقريباً؟', 'Roughly how many Earth diameters is ' + nm(id).en + '\'s diameter?'),
      options: pc.options, correct: pc.correct,
      explain: T('القطر ' + raw(id, 'diameter') + ' كم ÷ قطر الأرض ' + raw('earth', 'diameter') + ' كم ≈ ' + r(id) + '.', 'Diameter ' + raw(id, 'diameter') + ' km ÷ Earth\'s ' + raw('earth', 'diameter') + ' km ≈ ' + r(id) + '.'),
      learn: NOTE_SHEET
    };
  }
  function qYears(pool) {
    var id = pool.filter(function (p) { return p !== 'earth' && p !== 'mercury'; })[rnd(pool.length - 2)];
    var others = sample(pool.filter(function (p) { return p !== id && p !== 'earth' && p !== 'mercury'; }), 3);
    function y(p) { return (sv(p, 'period') / sv('earth', 'period')).toFixed(1); }
    var pc = placeCorrect(y(id), others.map(y));
    return {
      t: 'mc', entry: id, src: SRC_SHEET,
      prompt: T('كم سنة أرضية تقريباً تستغرق دورة ' + nm(id).ar + ' حول الشمس؟', 'Roughly how many Earth years does one orbit of ' + nm(id).en + ' take?'),
      options: pc.options, correct: pc.correct,
      explain: T('الدورة ' + raw(id, 'period') + ' يوماً أرضياً ÷ ' + raw('earth', 'period') + ' (سنة الأرض) ≈ ' + y(id) + ' سنة.', 'Period ' + raw(id, 'period') + ' Earth days ÷ ' + raw('earth', 'period') + ' (Earth year) ≈ ' + y(id) + ' years.'),
      learn: T('كلما ابتعد الكوكب عن الشمس طالت سنته.', 'The farther a planet is from the Sun, the longer its year.')
    };
  }
  function qRings(pool) {
    var ring = pool.filter(function (p) { return raw(p, 'rings') === 'Yes'; }), noring = pool.filter(function (p) { return raw(p, 'rings') === 'No'; });
    if (!ring.length || noring.length < 3) return null;
    var ans = ring[rnd(ring.length)], ids = shuffle([ans].concat(sample(noring, 3)));
    return {
      t: 'mc', entry: ans, src: SRC_SHEET, prompt: T('أي هذه الكواكب له حلقات بحسب جدول NASA؟', 'Which of these planets has rings, per the NASA table?'),
      options: opts(ids), correct: ids.indexOf(ans),
      explain: T('جدول NASA يسجّل حلقات لـ' + nm(ans).ar + ' ولا يسجّلها للباقي: ' + ids.filter(function (i) { return i !== ans; }).map(function (i) { return nm(i).ar; }).join('، ') + '.',
        'NASA\'s table lists rings for ' + nm(ans).en + ' and none for: ' + ids.filter(function (i) { return i !== ans; }).map(function (i) { return nm(i).en; }).join(', ') + '.'),
      learn: T('الكواكب الأربعة الخارجية العملاقة وحدها لها حلقات في الجدول.', 'Only the four outer giants have rings in the table.')
    };
  }
  function qTF_compare(pool, f) {
    var two = sample(pool, 2), a = two[0], b = two[1], bigger = sv(a, f) > sv(b, f), claimMore = Math.random() < 0.5;
    var truth = claimMore ? bigger : !bigger;
    var word = { ar: claimMore ? 'أكبر' : 'أصغر', en: claimMore ? 'greater' : 'smaller' };
    return {
      t: 'tf', entry: a, src: SRC_SHEET,
      prompt: T(FIELD[f].ar + ' لـ' + nm(a).ar + ' ' + word.ar + ' من ' + FIELD[f].ar + ' لـ' + nm(b).ar + '.', 'The ' + FIELD[f].en + ' of ' + nm(a).en + ' is ' + word.en + ' than that of ' + nm(b).en + '.'),
      options: [T('صحيح', 'True'), T('خطأ', 'False')], correct: truth ? 0 : 1,
      explain: T(nm(a).ar + ': ' + raw(a, f) + ' ' + FIELD[f].u.ar + '، ' + nm(b).ar + ': ' + raw(b, f) + ' ' + FIELD[f].u.ar + '.', nm(a).en + ': ' + raw(a, f) + ' ' + FIELD[f].u.en + ', ' + nm(b).en + ': ' + raw(b, f) + ' ' + FIELD[f].u.en + '.'),
      learn: NOTE_SHEET
    };
  }

  /* ---------- الشمس (مصدر nssdc-sun كما في مدخل الشمس) ---------- */
  function sunFact(label) { var f = ent('sun').facts.filter(function (x) { return x.en.indexOf(label) === 0; })[0]; return f; }
  function sunQuestions() {
    var rad = num(sunFact('Volumetric mean radius').value), grav = num(sunFact('Surface gravity').value), teff = sunFact('Effective temperature').value,
      mass = num(sunFact('Mass').value), eDia = sv('earth', 'diameter'), eG = sv('earth', 'gravity'), eMass = sv('earth', 'mass');
    var ratioR = (2 * rad / eDia), ratioG = grav / eG, ratioM = mass / eMass;
    function r0(x) { return Math.round(x); }
    function mcNum(correct, wrongs, prompt, explain, learn) {
      var ca = String(correct), pc = placeCorrect(ca, wrongs.map(String));
      return { t: 'mc', entry: 'sun', src: ['nssdc-sun', 'nssdc-planets'], prompt: prompt, options: pc.options, correct: pc.correct, explain: explain, learn: learn };
    }
    return {
      b: [
        { t: 'tf', entry: 'sun', src: ['nssdc-sun'], prompt: T('الشمس نجم وليست كوكباً.', 'The Sun is a star, not a planet.'), options: [T('صحيح', 'True'), T('خطأ', 'False')], correct: 0, explain: T('مدخل الشمس في الموسوعة يعرّفها بأنها «النجم الذي تدور حوله الأرض وبقية كواكب المجموعة الشمسية».', 'The Encyclopedia entry defines the Sun as the star Earth and the other planets orbit.'), learn: T('الشمس نجم؛ الكواكب تدور حولها.', 'The Sun is a star; planets orbit it.') },
        { t: 'mc', entry: 'sun', src: ['nssdc-sun'], prompt: T('من ماذا تتكون الشمس في معظمها؟', 'What is the Sun mostly made of?'), options: [T('الهيدروجين ثم الهيليوم', 'Hydrogen, then helium'), T('الحديد ثم النيكل', 'Iron, then nickel'), T('الماء والجليد', 'Water and ice'), T('الأكسجين والنيتروجين', 'Oxygen and nitrogen')], correct: 0, explain: T('بحسب مدخل الشمس: أغلب مادتها غاز الهيدروجين ثم الهيليوم.', 'Per the Sun entry: it is mostly hydrogen gas, then helium.'), learn: T('الشمس كرة غازية ضخمة.', 'The Sun is a giant gas sphere.') },
        mcNum(teff, ['1,000', '300', '50,000'], T('ما درجة الحرارة الفعّالة لسطح الشمس تقريباً في جدول NASA (بالكلفن)؟', 'What is the Sun\'s effective temperature in NASA\'s table (kelvin)?'), T('الجدول يسجّل ' + teff + ' كلفن.', 'The table lists ' + teff + ' K.'), T('الحرارة الفعّالة ليست حرارة مركز الشمس بل حرارة سطحها المشعّ.', 'Effective temperature describes the radiating surface, not the core.'))
      ],
      i: [
        mcNum('≈ ' + r0(ratioR), ['≈ 10', '≈ 1', '≈ 1000'], T('كم مرة يساوي قطر الشمس قطر الأرض تقريباً؟', 'Roughly how many Earth diameters across is the Sun?'), T('قطر الشمس = 2 × نصف القطر (' + fmt(rad) + ' كم) = ' + fmt(2 * rad) + ' كم؛ ÷ قطر الأرض ' + fmt(eDia) + ' كم ≈ ' + r0(ratioR) + '.', 'Sun\'s diameter = 2 × radius (' + fmt(rad) + ' km) = ' + fmt(2 * rad) + ' km; ÷ Earth\'s ' + fmt(eDia) + ' km ≈ ' + r0(ratioR) + '.'), T('يتسع أكثر من مئة أرض عرضاً على قطر الشمس.', 'More than a hundred Earths fit across the Sun.')),
        { t: 'tf', entry: 'sun', src: ['nssdc-sun', 'nssdc-planets'], prompt: T('الجاذبية السطحية للشمس أكبر من جاذبية سطح الأرض.', 'The Sun\'s surface gravity is greater than Earth\'s.'), options: [T('صحيح', 'True'), T('خطأ', 'False')], correct: 0, explain: T('الشمس ' + grav + ' م/ث² مقابل الأرض ' + eG + ' م/ث².', 'Sun ' + grav + ' m/s² versus Earth ' + eG + ' m/s².'), learn: T('كتلة الشمس الهائلة تعطيها جاذبية سطحية كبيرة.', 'The Sun\'s enormous mass gives it a large surface gravity.') },
        { t: 'mc', entry: 'sun', src: ['nssdc-sun'], prompt: T('ما متوسط بعد الشمس عن الأرض بحسب جدول NASA؟', 'What is the mean Sun–Earth distance in NASA\'s table?'), options: [T('149.6 مليون كم', '149.6 million km'), T('57.9 مليون كم', '57.9 million km'), T('778.5 مليون كم', '778.5 million km'), T('4,515 مليون كم', '4,515 million km')], correct: 0, explain: T('149.6 × 10⁶ كم؛ والأرقام الأخرى متوسط بعد عطارد والمشتري ونبتون.', '149.6 × 10⁶ km; the others are the mean distances of Mercury, Jupiter and Neptune.'), learn: T('هذه المسافة هي ما نسميه وحدة فلكية واحدة.', 'This distance is what we call one astronomical unit.') }
      ],
      a: [
        mcNum('≈ ' + fmt(ratioG, 0), ['≈ 3', '≈ 280', '≈ 1'], T('كم مرة تقريباً جاذبية سطح الشمس مقارنة بجاذبية سطح الأرض؟', 'About how many times Earth\'s surface gravity is the Sun\'s surface gravity?'), T(grav + ' ÷ ' + eG + ' ≈ ' + fmt(ratioG, 0) + '.', grav + ' ÷ ' + eG + ' ≈ ' + fmt(ratioG, 0) + '.'), T('الجاذبية السطحية تعتمد على الكتلة ونصف القطر معاً.', 'Surface gravity depends on both mass and radius.')),
        mcNum('≈ ' + fmt(ratioM, 0), ['≈ 3,330', '≈ 33', '≈ 33,300,000'], T('كم مرة تقريباً كتلة الشمس مقارنة بكتلة الأرض؟', 'About how many Earth masses is the Sun\'s mass?'), T('كتلة الشمس ' + fmt(mass) + ' × 10²⁴ كغ ÷ كتلة الأرض ' + eMass + ' × 10²⁴ كغ ≈ ' + fmt(ratioM, 0) + '.', 'Sun ' + fmt(mass) + ' × 10²⁴ kg ÷ Earth ' + eMass + ' × 10²⁴ kg ≈ ' + fmt(ratioM, 0) + '.'), T('الشمس تضم الغالبية الساحقة من كتلة المجموعة الشمسية.', 'The Sun holds the vast majority of the Solar System\'s mass.')),
        { t: 'tf', entry: 'sun', src: ['nssdc-sun'], prompt: T('درجة الحرارة الفعّالة لسطح الشمس هي نفسها درجة حرارة مركزها.', 'The Sun\'s effective temperature equals its core temperature.'), options: [T('صحيح', 'True'), T('خطأ', 'False')], correct: 1, explain: T('الجدول يسجّل الحرارة الفعّالة للسطح (' + teff + ' كلفن) وهي لا تصف المركز.', 'The table records the surface effective temperature (' + teff + ' K), which does not describe the core.'), learn: T('احذر الخلط بين حرارة السطح وحرارة المركز.', 'Do not confuse surface and core temperature.') },
        { t: 'mc', entry: 'sun', src: ['nssdc-sun'], prompt: T('نصف القطر المتوسط الحجمي للشمس بحسب الجدول:', 'Sun\'s volumetric mean radius per the table:'), options: ['695,700 km', '69,570 km', '6,957,000 km', '149,600 km'], correct: 0, explain: T('الجدول: 695,700 كم.', 'The table: 695,700 km.'), learn: T('قطر الشمس ضعف هذا الرقم.', 'The diameter is twice this.') }
      ]
    };
  }

  /* ---------- الأقمار ---------- */
  var MOONS = ['moon', 'phobos', 'deimos', 'io', 'europa', 'ganymede', 'callisto', 'mimas', 'enceladus', 'tethys', 'dione', 'rhea', 'titan', 'iapetus', 'miranda', 'ariel', 'umbriel', 'titania', 'oberon', 'triton'];
  var FAMOUS = ['moon', 'phobos', 'io', 'europa', 'ganymede', 'titan', 'triton', 'enceladus'];
  function parentOf(m) { return ent(m).parent; }
  function radiusOf(m) { var f = ent(m).facts.filter(function (x) { return /radius/i.test(x.en); })[0]; return num(f.value); }
  function moonQMatch(moons) {
    var m = moons[rnd(moons.length)], p = parentOf(m);
    var wrong = sample(PLANETS.filter(function (x) { return x !== p; }), 3), ids = shuffle([p].concat(wrong));
    return {
      t: 'mc', entry: m, src: ['jpl-sat-phys'],
      prompt: T('أي كوكب يدور حوله القمر ' + nm(m).ar + '؟', 'Which planet does the moon ' + nm(m).en + ' orbit?'),
      options: opts(ids), correct: ids.indexOf(p),
      explain: T(nm(m).ar + ' قمر ' + nm(p).ar + ' كما في مدخله بالموسوعة.', nm(m).en + ' is a moon of ' + nm(p).en + ', as in its Encyclopedia entry.'),
      learn: T('تذكّر: ' + nm(m).ar + ' ↔ ' + nm(p).ar + '.', 'Remember: ' + nm(m).en + ' ↔ ' + nm(p).en + '.')
    };
  }
  function moonQBigger(pool) {
    var two = sample(pool, 2), a = two[0], b = two[1];
    var pc = [a, b]; var ans = radiusOf(a) > radiusOf(b) ? a : b;
    return {
      t: 'mc', entry: ans, src: ['jpl-sat-phys'],
      prompt: T('أيهما أكبر (بنصف القطر المتوسط): ' + nm(a).ar + ' أم ' + nm(b).ar + '؟', 'Which is larger by mean radius: ' + nm(a).en + ' or ' + nm(b).en + '?'),
      options: [nm(a), nm(b)], correct: ans === a ? 0 : 1,
      explain: T(nm(a).ar + ': ' + fmt(radiusOf(a), 2) + ' كم، ' + nm(b).ar + ': ' + fmt(radiusOf(b), 2) + ' كم.', nm(a).en + ': ' + fmt(radiusOf(a), 2) + ' km, ' + nm(b).en + ': ' + fmt(radiusOf(b), 2) + ' km.'),
      learn: T('الأرقام من جداول JPL كما في مدخلي القمرين.', 'Figures from JPL tables as shown in both entries.')
    };
  }
  function moonQLargest(pool) {
    var ids = sample(pool, 4), best = ids.slice().sort(function (a, b) { return radiusOf(b) - radiusOf(a); })[0];
    var line = ids.slice().sort(function (a, b) { return radiusOf(b) - radiusOf(a); });
    return {
      t: 'mc', entry: best, src: ['jpl-sat-phys'], prompt: T('أي هذه الأقمار أكبرها (نصف القطر المتوسط)؟', 'Which of these moons is the largest by mean radius?'),
      options: opts(ids), correct: ids.indexOf(best),
      explain: T(line.map(function (i) { return nm(i).ar + ' ' + fmt(radiusOf(i), 2); }).join('، ') + ' (كم).', line.map(function (i) { return nm(i).en + ' ' + fmt(radiusOf(i), 2); }).join(', ') + ' (km).'),
      learn: T('غانيميد (قمر المشتري) أكبر الأقمار في هذه القائمة الموثّقة.', 'Ganymede (Jupiter) is the largest moon in this documented list.')
    };
  }
  function moonQCount() {
    var t = [['mars', ['phobos', 'deimos']], ['uranus', ['miranda', 'ariel', 'umbriel', 'titania', 'oberon']]];
    return null;
  }

  /* ---------- أسئلة مكتوبة: الفضاء العميق ---------- */
  var YES = [T('صحيح', 'True'), T('خطأ', 'False')];
  function mcQ(entry, src, prompt, opt, correct, explain, learn) { return { t: 'mc', entry: entry, src: src, prompt: prompt, options: opt, correct: correct, explain: explain, learn: learn }; }
  function tfQ(entry, src, prompt, truth, explain, learn) { return { t: 'tf', entry: entry, src: src, prompt: prompt, options: YES, correct: truth ? 0 : 1, explain: explain, learn: learn }; }
  var DEEP = {
    b: [
      mcQ('andromeda', ['nasa-m31'], T('أقرب مجرة كبرى إلى درب التبانة بحسب الموسوعة هي:', 'The nearest large galaxy to the Milky Way, per the Encyclopedia, is:'), [nm('andromeda'), T('مجرة الدوامة', 'Whirlpool Galaxy'), T('سديم الجبار', 'Orion Nebula'), nm('crab-nebula')], 0, T('مدخل أندروميدا: أقرب المجرات الكبرى إلى مجرتنا، تبعد نحو 2.5 مليون سنة ضوئية.', 'The Andromeda entry: the nearest large galaxy, about 2.5 million light-years away.'), T('أندروميدا (M31) مجرة لولبية.', 'Andromeda (M31) is a spiral galaxy.')),
      tfQ('orion-nebula', ['nasa-m42'], T('سديم الجبار منطقة تتكوّن فيها نجوم جديدة.', 'The Orion Nebula is a region where new stars form.'), true, T('تصفه NASA بأنه أقرب منطقة كبيرة لتشكّل النجوم إلى الأرض.', 'NASA describes it as the nearest large star-forming region to Earth.'), T('السدم قد تكون «حضانات» للنجوم.', 'Nebulae can be stellar nurseries.')),
      mcQ('m87', ['nasa-m87'], T('أول ثقب أسود التُقطت له صورة هو:', 'The first black hole to be imaged is:'), [nm('m87'), nm('sgra'), nm('cygnus-x1'), T('كل الثقوب الثلاثة في اليوم نفسه', 'all three on the same day')], 0, T('أعلن تعاون تلسكوب أفق الحدث صورة M87* في 10 أبريل 2019.', 'The Event Horizon Telescope collaboration announced the M87* image on 10 April 2019.'), T('الصورة تُظهر ظل الثقب وحلقة الغاز المتوهج حوله.', 'The image shows the shadow and the ring of glowing gas.')),
      tfQ('sgra', ['nsf-sgra'], T('القوس A* ثقب أسود فائق الكتلة في مركز مجرة درب التبانة.', 'Sagittarius A* is a supermassive black hole at the centre of the Milky Way.'), true, T('هذا نص مدخله في الموسوعة.', 'This is stated in its Encyclopedia entry.'), T('كتلته نحو 4 ملايين ضعف كتلة الشمس.', 'Its mass is about 4 million solar masses.'))
    ],
    i: [
      mcQ('crab-nebula', ['nasa-crab'], T('ما أصل سديم السرطان؟', 'What is the origin of the Crab Nebula?'), [T('بقايا مستعر أعظم (انفجار نجم)', 'Remnant of a supernova'), T('غلاف نجم يشبه الشمس', 'Shell of a Sun-like star'), T('سحابة ولادة نجوم', 'A star-forming cloud'), T('تصادم مجرتين', 'A galaxy collision')], 0, T('المدخل: بقايا نجم انفجر في كوكبة الثور، سجّل الفلكيون الصينيون الانفجار عام 1054م.', 'The entry: remnant of a star that exploded in Taurus, recorded by Chinese astronomers in 1054.'), T('المستعر الأعظم انفجار نجم.', 'A supernova is a stellar explosion.')),
      mcQ('helix-nebula', ['nasa-helix'], T('سديم الحلزون هو:', 'The Helix Nebula is:'), [T('سديم كوكبي: غلاف غازي لفظه نجم يحتضر', 'A planetary nebula: gas shed by a dying star'), T('مجموعة كواكب', 'A group of planets'), T('ثقب أسود', 'A black hole'), T('مجرة لولبية', 'A spiral galaxy')], 0, T('«سديم كوكبي» اسم تاريخي ولا علاقة له بالكواكب.', '"Planetary nebula" is a historical name unrelated to planets.'), T('الاسم مضلِّل؛ هو غلاف غاز من نجم يشبه الشمس.', 'The name is misleading.')),
      mcQ('cygnus-x1', ['chandra-cygx1'], T('بحسب صفحة Chandra في الموسوعة، كتلة Cygnus X-1 نحو:', 'Per the Chandra page in the Encyclopedia, Cygnus X-1\'s mass is about:'), [T('14.8 ضعف كتلة الشمس', '14.8 solar masses'), T('4 ملايين ضعف كتلة الشمس', '4 million solar masses'), T('6.5 مليار ضعف كتلة الشمس', '6.5 billion solar masses'), T('مثل كتلة الشمس', 'the Sun\'s mass')], 0, T('Cygnus X-1 ثقب أسود نجمي الكتلة؛ أما 4 ملايين فللقوس A* و6.5 مليار لـ M87*.', 'Cygnus X-1 is a stellar-mass black hole; 4 million is Sgr A* and 6.5 billion is M87*.'), T('الثقوب السوداء تتفاوت كتلتها من نجمية إلى فائقة.', 'Black holes range from stellar to supermassive.')),
      mcQ('orion-nebula', ['nasa-m42', 'nasa-carina', 'nasa-crab'], T('رتّب بالأقرب: أي سديم هو الأقرب إلينا بين هذه الثلاثة؟', 'Which of these three nebulae is the closest to us?'), [nm('orion-nebula'), nm('carina-nebula'), nm('crab-nebula'), T('كلها بالبعد نفسه', 'all equal')], 0, T('الجبار نحو 1,500 سنة ضوئية، السرطان نحو 6,500، كارينا نحو 7,500.', 'Orion about 1,500 light-years, Crab about 6,500, Carina about 7,500.'), T('الجبار الأقرب بين الثلاثة.', 'Orion is the closest of the three.'))
    ],
    a: [
      mcQ('m87', ['nasa-m87', 'nsf-sgra'], T('كم مرة تقريباً كتلة M87* أكبر من كتلة القوس A*؟ (بحسب التقديرات في الموسوعة)', 'About how many times more massive is M87* than Sgr A*? (per the Encyclopedia estimates)'), ['≈ 1,600', '≈ 16', '≈ 160,000', '≈ 1'], 0, T('6.5 مليار ÷ 4 ملايين ≈ 1,625.', '6.5 billion ÷ 4 million ≈ 1,625.'), T('كلاهما فائق الكتلة لكن الفرق هائل.', 'Both are supermassive but hugely different.')),
      mcQ('carina-nebula', ['nasa-carina', 'nasa-m42'], T('كم مرة تقريباً يبعد سديم كارينا أكثر من سديم الجبار (بالأرقام التقريبية في الموسوعة)؟', 'Roughly how many times farther is the Carina Nebula than the Orion Nebula (using the Encyclopedia\'s approximate figures)?'), ['≈ 5', '≈ 50', '≈ 0.2', '≈ 500'], 0, T('7,500 ÷ 1,500 = 5.', '7,500 ÷ 1,500 = 5.'), T('الأرقام تقريبية، فالنسبة تقريبية أيضاً.', 'The figures are approximate, so the ratio is too.')),
      tfQ('andromeda', ['nasa-m31', 'nasa-m87'], T('أندروميدا أقرب إلينا من M87.', 'Andromeda is closer to us than M87.'), true, T('أندروميدا نحو 2.5 مليون سنة ضوئية، وM87 نحو 55 مليون سنة ضوئية.', 'Andromeda is about 2.5 million light-years away; M87 about 55 million.'), T('الفارق نحو 22 ضعفاً.', 'About a factor of 22.')),
      mcQ('sgra', ['nsf-sgra', 'nasa-m87', 'chandra-cygx1'], T('رتّب بالكتلة من الأصغر: أي ترتيب صحيح؟', 'Which order is correct from least to most massive?'), [T('Cygnus X-1 ثم القوس A* ثم M87*', 'Cygnus X-1, then Sgr A*, then M87*'), T('القوس A* ثم Cygnus X-1 ثم M87*', 'Sgr A*, Cygnus X-1, M87*'), T('M87* ثم القوس A* ثم Cygnus X-1', 'M87*, Sgr A*, Cygnus X-1'), T('القوس A* ثم M87* ثم Cygnus X-1', 'Sgr A*, M87*, Cygnus X-1')], 0, T('14.8 كتلة شمسية، ثم نحو 4 ملايين، ثم نحو 6.5 مليار.', '14.8 solar masses, then about 4 million, then about 6.5 billion.'), T('الثقوب السوداء النجمية أصغر بكثير من الفائقة الكتلة.', 'Stellar-mass black holes are far smaller than supermassive ones.'))
    ]
  };
  var DWARF = [
    tfQ('pluto', ['nasa-pluto'], T('الاتحاد الفلكي الدولي صنّف بلوتو كوكباً قزماً عام 2006.', 'The IAU classified Pluto as a dwarf planet in 2006.'), true, T('هذا ما يذكره مدخل بلوتو في الموسوعة.', 'As stated in the Pluto entry.'), T('بلوتو كوكب قزم وليس كوكباً من الثمانية.', 'Pluto is a dwarf planet.')),
    mcQ('pluto', ['nasa-pluto'], T('كم قمراً معروفاً لبلوتو بحسب الموسوعة؟', 'How many known moons does Pluto have per the Encyclopedia?'), ['5', '1', '2', '27'], 0, T('خمسة: شارون ونيكس وهيدرا وكربيروس وستيكس.', 'Five: Charon, Nix, Hydra, Kerberos and Styx.'), T('أكبرها شارون.', 'The largest is Charon.')),
    mcQ('pluto', ['nssdc-pluto'], T('نصف القطر الاستوائي لبلوتو في الموسوعة نحو:', 'Pluto\'s equatorial radius in the Encyclopedia is about:'), ['1,188 km', '11,880 km', '188 km', '6,371 km'], 0, T('الجدول: 1,188 كم.', 'The table: 1,188 km.'), T('أصغر من قمرنا (1,738 كم).', 'Smaller than our Moon (1,738 km).')),
    mcQ('pluto', ['nssdc-pluto'], T('تقريباً كم سنة أرضية يستغرق بلوتو ليدور مرة حول الشمس؟', 'About how many Earth years does Pluto take to orbit the Sun once?'), ['≈ 248', '≈ 12', '≈ 84', '≈ 30'], 0, T('90,560 يوماً أرضياً ÷ 365.25 ≈ 248 سنة.', '90,560 Earth days ÷ 365.25 ≈ 248 years.'), T('مدار بلوتو أبعد بكثير من مدار نبتون.', 'Pluto\'s orbit is far larger than Neptune\'s.'))
  ];

  /* ---------- المركبات (من مداخل الموسوعة؛ مصادر NASA/JPL/APL) ---------- */
  var CRAFT = {
    b: [
      mcQ('hubble', ['hst-about'], T('ما نوع المركبة هابل؟', 'What kind of spacecraft is Hubble?'), [T('تلسكوب فضائي يدور حول الأرض', 'A space telescope orbiting Earth'), T('مركبة جوّالة على المريخ', 'A Mars rover'), T('مسبار هابط على القمر', 'A lunar lander'), T('محطة فضائية مأهولة', 'A crewed space station')], 0, T('هابل مرصد فضائي كبير يدور حول الأرض منذ أبريل 1990.', 'Hubble is a large space observatory orbiting Earth since April 1990.'), T('المراصد الفضائية ترى بلا تشويش الغلاف الجوي.', 'Space telescopes see without atmospheric distortion.')),
      mcQ('curiosity', ['msl-nasa'], T('أين تعمل المركبة الجوّالة كيوريوسيتي؟', 'Where does the Curiosity rover operate?'), [T('على المريخ في فوهة غيل', 'On Mars, in Gale Crater'), T('على القمر', 'On the Moon'), T('على الزهرة', 'On Venus'), T('على تيتان', 'On Titan')], 0, T('هبطت في 6 أغسطس 2012 داخل فوهة غيل.', 'It landed on 6 August 2012 in Gale Crater.'), T('كتلتها 899 كغ على الأرض بحسب المدخل.', 'Its mass is 899 kg on Earth per the entry.')),
      tfQ('iss', ['nasa-iss', 'iss-exp1'], T('محطة الفضاء الدولية مأهولة باستمرار منذ نوفمبر 2000.', 'The International Space Station has been continuously crewed since November 2000.'), true, T('وصل طاقم الرحلة الاستكشافية الأولى في 2 نوفمبر 2000.', 'The Expedition 1 crew arrived on 2 November 2000.'), T('عادةً سبعة روّاد على متنها.', 'Typically seven astronauts on board.')),
      mcQ('new-horizons', ['nh-nasa'], T('أي مسبار عبر بلوتو في 14 يوليو 2015؟', 'Which spacecraft flew past Pluto on 14 July 2015?'), [nm('new-horizons'), nm('juno'), nm('messenger'), T('فايكنغ', 'Viking')], 0, T('نيو هورايزونز: المسبار الوحيد الذي زار بلوتو.', 'New Horizons is the only spacecraft to have visited Pluto.'), T('ثم زار جرم أروكوث في 2019.', 'It then visited Arrokoth in 2019.'))
    ],
    i: [
      mcQ('webb', ['webb-fact'], T('أين يوجد تلسكوب جيمس ويب؟', 'Where is the James Webb Space Telescope located?'), [T('قرب النقطة L2 على نحو 1.5 مليون كم من الأرض', 'Near L2, about 1.5 million km from Earth'), T('في مدار قريب حول الأرض مثل هابل', 'In low Earth orbit like Hubble'), T('على سطح القمر', 'On the Moon\'s surface'), T('حول المشتري', 'Around Jupiter')], 0, T('مدخل ويب: يدور قرب النقطة L2 للشمس–الأرض على نحو 1.5 مليون كم من الأرض.', 'The Webb entry: it orbits near the Sun–Earth L2 point, about 1.5 million km from Earth.'), T('بعيد عن حرارة الأرض لتبريد أجهزته.', 'Far from Earth to keep instruments cold.')),
      mcQ('ingenuity', ['ing-nasa'], T('ما إنجاز مروحية إنجينيويتي الأبرز؟', 'What is Ingenuity\'s most notable achievement?'), [T('أول رحلة طيران بمحرك ومتحكَّم بها على كوكب آخر', 'First powered, controlled flight on another planet'), T('أول هبوط على القمر', 'First Moon landing'), T('أول صورة لبلوتو', 'First image of Pluto'), T('أول عينة من المشتري', 'First sample from Jupiter')], 0, T('في 19 أبريل 2021 على المريخ.', 'On 19 April 2021 on Mars.'), T('صُممت لخمس رحلات خلال 30 يوماً فأنجزت 72.', 'Designed for up to five flights in 30 days, it flew 72.')),
      mcQ('juno', ['juno-nasa'], T('ما الكوكب الذي يدور حوله جونو في مدار قطبي؟', 'Which planet does Juno orbit in a polar orbit?'), [nm('jupiter'), nm('saturn'), nm('mars'), nm('mercury')], 0, T('دخل مدار المشتري في 4 يوليو 2016.', 'It entered Jupiter orbit on 4 July 2016.'), T('هدفه فهم أصل المشتري وتطوره.', 'Its aim is Jupiter\'s origin and evolution.')),
      mcQ('messenger', ['mess-nasa'], T('ما الجرم الذي دارت حوله المركبة ميسنجر؟', 'Which body did MESSENGER orbit?'), [nm('mercury'), nm('venus'), nm('mars'), nm('moon')], 0, T('أول مركبة تدور حول عطارد؛ وانتهت بارتطامها به في 30 أبريل 2015.', 'The first spacecraft to orbit Mercury; it ended by impacting it on 30 April 2015.'), T('انتهت المهمة بعد نفاد الوقود.', 'The mission ended after the propellant ran out.')),
      mcQ('phoenix', ['phx-nasa'], T('ما الذي ميّز موقع هبوط فينيكس في 25 مايو 2008؟', 'What distinguished Phoenix\'s landing site on 25 May 2008?'), [T('أبعد شمالاً من أي مهمة سابقة على المريخ', 'Farther north than any previous Mars mission'), T('قمة أعلى جبل في المجموعة الشمسية', 'The top of the Solar System\'s tallest mountain'), T('قطب القمر', 'The Moon\'s pole'), T('قاع محيط على الأرض', 'A seafloor on Earth')], 0, T('سهول فاستيتاس بوريالس الشمالية.', 'The northern plains, Vastitas Borealis.'), T('بحسب المدخل: أكد وجود جليد مائي تحت السطح.', 'Per the entry: it verified subsurface water ice.'))
    ],
    a: [
      mcQ('voyager', ['voy-2'], T('أي مركبة هي الوحيدة التي زارت أورانوس ونبتون؟', 'Which spacecraft is the only one to have visited both Uranus and Neptune?'), [T('فوياجر 2', 'Voyager 2'), T('فوياجر 1', 'Voyager 1'), nm('new-horizons'), nm('juno')], 0, T('زار فوياجر 2 أورانوس في 24 يناير 1986 ونبتون في 25 أغسطس 1989.', 'Voyager 2 visited Uranus on 24 January 1986 and Neptune on 25 August 1989.'), T('كلا فوياجر زار المشتري وزحل.', 'Both Voyagers visited Jupiter and Saturn.')),
      mcQ('insight', ['insight-end'], T('ماذا سجّل مسبار إنسايت على المريخ بمقياس الزلازل؟', 'What did InSight record on Mars with its seismometer?'), [T('1,319 زلزالاً مريخياً', '1,319 marsquakes'), T('خمسة براكين نشطة', 'Five active volcanoes'), T('الصوت البشري', 'Human voices'), T('لا شيء', 'Nothing')], 0, T('مدخل إنسايت في الموسوعة: 1,319 زلزالاً مريخياً مسجّلاً.', 'The InSight entry records 1,319 marsquakes.'), T('كان آخر اتصال به في 15 ديسمبر 2022.', 'Last contact was on 15 December 2022.')),
      mcQ('viking', ['vik-nasa'], T('بحسب NASA، ماذا وجدت تجارب الحياة في فايكنغ؟', 'Per NASA, what did Viking\'s biology experiments find?'), [T('نشاطاً كيميائياً غامضاً لكن بلا دليل قاطع على الحياة', 'Puzzling chemical activity but no definitive evidence of life'), T('دليلاً قاطعاً على الحياة', 'Definitive evidence of life'), T('لم تُجرَ تجارب', 'No experiments were done'), T('كائنات مجهرية حيّة', 'Living microbes')], 0, T('«نشاط كيميائي غير متوقع وغامض في التربة» و«لا دليل قاطع على الحياة في أي من الموقعين».', '"Unexpected and enigmatic chemical activity" and "no definitive evidence of life at either site".'), T('هبط فايكنغ 1 في 20 يوليو 1976 وفايكنغ 2 في 3 سبتمبر 1976.', 'Viking 1 landed 20 July 1976; Viking 2 on 3 September 1976.')),
      mcQ('chandra', ['chandra-nasa', 'chandra-sts93'], T('ما نوع الإشعاع الذي يرصده مرصد تشاندرا؟', 'What kind of radiation does Chandra observe?'), [T('الأشعة السينية', 'X-rays'), T('الأمواج الراديوية', 'Radio waves'), T('الضوء المرئي فقط', 'Visible light only'), T('أشعة تحت حمراء', 'Infrared')], 0, T('أُطلق في 23 يوليو 1999 لرصد الأشعة السينية من مناطق شديدة الحرارة.', 'Launched 23 July 1999 to observe X-rays from very hot regions.'), T('ثالث «المراصد العظمى» لـ NASA.', 'The third of NASA\'s Great Observatories.'))
    ]
  };

  /* ---------- مولّدات متقدمة ---------- */
  function buildPlanetQuiz(level, pool) {
    pool = pool || PLANETS; var qs = [], tmp;
    if (level === 'b') {
      qs = [qSuperlative(pool, 'diameter', 'max', 4), qSuperlative(pool, 'dist', 'min', 4), qRings(pool), qSuperlative(pool, 'temp', 'max', 4), qSuperlative(pool, 'period', 'max', 4)];
    } else if (level === 'i') {
      qs = [qValue(pool, 'dist'), qSuperlative(pool, 'density', 'max', 4), qSuperlative(pool, 'density', 'min', 4), qTF_compare(pool, 'diameter'), qSuperlative(pool, 'escape', 'max', 4)];
    } else {
      qs = [qAU(pool), qRatio(pool), qYears(pool), qSuperlative(pool, 'velocity', 'max', 4), qTF_compare(pool, 'density')];
    }
    return qs.filter(Boolean);
  }
  function buildSun(level) { return sunQuestions()[level].slice(); }
  function buildMoonQuiz(level) {
    var pool = level === 'b' ? FAMOUS : level === 'i' ? MOONS.filter(function (m) { return ['moon', 'phobos', 'deimos', 'io', 'europa', 'ganymede', 'callisto', 'titan', 'enceladus', 'triton', 'rhea', 'miranda'].indexOf(m) >= 0; }) : MOONS;
    var qs = [];
    var used = {};
    for (var i = 0; i < 3 + (level === 'a' ? 1 : 0); i++) { var q; var tries = 0; do { q = moonQMatch(pool); tries++; } while (used[q.entry] && tries < 12); used[q.entry] = 1; qs.push(q); }
    var big = ['ganymede', 'titan', 'callisto', 'io', 'moon', 'europa', 'triton'];
    qs.push(moonQBigger(level === 'b' ? ['moon', 'ganymede', 'io', 'europa'] : big));
    qs.push(moonQLargest(level === 'a' ? MOONS : big));
    return qs;
  }
  function buildMeasure(level) {
    if (level === 'b') return [qAU(['mercury', 'venus', 'earth', 'mars', 'jupiter']), qRatio(['venus', 'earth', 'mars', 'jupiter', 'saturn']), qValue(['mercury', 'venus', 'earth', 'mars'], 'dist'), qTF_compare(PLANETS, 'dist')];
    if (level === 'i') return [qAU(PLANETS), qRatio(PLANETS), qYears(PLANETS), qValue(PLANETS, 'diameter'), qAU(PLANETS)];
    return [qAU(['jupiter', 'saturn', 'uranus', 'neptune', 'mars']), qRatio(['jupiter', 'saturn', 'uranus', 'neptune', 'mars']), qYears(['mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'venus']), qAU(['uranus', 'neptune', 'saturn', 'jupiter', 'mars']), qRatio(['jupiter', 'saturn', 'uranus', 'neptune', 'venus'])];
  }
  function buildDeep(level) { return DEEP[level].slice(); }
  function buildCraft(level) { return CRAFT[level].slice(); }
  function buildDwarf() { return DWARF.slice(); }

  /* ---------- «تعرّف على الكوكب من خصائصه» ---------- */
  function clueSet(pool) {
    var C = [
      { ar: 'له حلقات بحسب جدول NASA', en: 'has rings per NASA\'s table', f: function (p) { return raw(p, 'rings') === 'Yes'; } },
      { ar: 'ليس له حلقات في جدول NASA', en: 'has no rings in NASA\'s table', f: function (p) { return raw(p, 'rings') === 'No'; } },
      { ar: 'قطره أكبر من 100,000 كم', en: 'diameter above 100,000 km', f: function (p) { return sv(p, 'diameter') > 100000; } },
      { ar: 'قطره أقل من 13,000 كم', en: 'diameter below 13,000 km', f: function (p) { return sv(p, 'diameter') < 13000; } },
      { ar: 'متوسط بعده عن الشمس أكبر من 1,000 مليون كم', en: 'mean distance from the Sun above 1,000 million km', f: function (p) { return sv(p, 'dist') > 1000; } },
      { ar: 'متوسط بعده عن الشمس أقل من 200 مليون كم', en: 'mean distance from the Sun below 200 million km', f: function (p) { return sv(p, 'dist') < 200; } },
      { ar: 'كثافته المتوسطة أقل من 1,000 كغ/م³', en: 'mean density below 1,000 kg/m³', f: function (p) { return sv(p, 'density') < 1000; } },
      { ar: 'كثافته المتوسطة أكبر من 5,000 كغ/م³', en: 'mean density above 5,000 kg/m³', f: function (p) { return sv(p, 'density') > 5000; } },
      { ar: 'متوسط حرارته أعلى من 100 °م', en: 'mean temperature above 100 °C', f: function (p) { return sv(p, 'temp') > 100; } },
      { ar: 'متوسط حرارته أقل من −150 °م', en: 'mean temperature below −150 °C', f: function (p) { return sv(p, 'temp') < -150; } },
      { ar: 'سنته أطول من 10,000 يوم أرضي', en: 'its year is longer than 10,000 Earth days', f: function (p) { return sv(p, 'period') > 10000; } },
      { ar: 'سنته أقل من 300 يوم أرضي', en: 'its year is shorter than 300 Earth days', f: function (p) { return sv(p, 'period') < 300; } },
      { ar: 'سرعة الإفلات منه أكبر من 30 كم/ث', en: 'escape velocity above 30 km/s', f: function (p) { return sv(p, 'escape') > 30; } },
      { ar: 'سرعة الإفلات منه أقل من 6 كم/ث', en: 'escape velocity below 6 km/s', f: function (p) { return sv(p, 'escape') < 6; } }
    ];
    return C;
  }
  function qIdentify(pool, minClues) {
    var C = clueSet(pool), target = pool[rnd(pool.length)], good = shuffle(C.filter(function (c) { return c.f(target); })), chosen = [], cand = pool.slice();
    for (var i = 0; i < good.length && (cand.length > 1 || chosen.length < minClues); i++) {
      var c = good[i], next = cand.filter(c.f);
      if (next.length < cand.length || chosen.length < minClues) { chosen.push(c); cand = next; }
    }
    if (cand.length !== 1) return qIdentify(pool, minClues);
    var ids = pool.slice();
    return {
      t: 'mc', entry: target, src: SRC_SHEET,
      prompt: { ar: 'أي كوكب تنطبق عليه كل هذه الخصائص؟\n• ' + chosen.map(function (c) { return c.ar; }).join('\n• '), en: 'Which planet fits all of these clues?\n• ' + chosen.map(function (c) { return c.en; }).join('\n• ') },
      options: opts(ids), correct: ids.indexOf(target),
      explain: T('الجواب ' + nm(target).ar + ': القطر ' + raw(target, 'diameter') + ' كم، البعد ' + raw(target, 'dist') + ' مليون كم، الكثافة ' + raw(target, 'density') + '، الحرارة ' + raw(target, 'temp') + ' °م.', 'The answer is ' + nm(target).en + ': diameter ' + raw(target, 'diameter') + ' km, distance ' + raw(target, 'dist') + ' million km, density ' + raw(target, 'density') + ', temperature ' + raw(target, 'temp') + ' °C.'),
      learn: T('تعرّفنا على الكوكب بالتضييق: كل خاصية تستبعد كواكب.', 'We identified it by elimination: each clue rules out planets.')
    };
  }
  function buildIdentify(level) {
    var n = 4, qs = [];
    var pool = level === 'b' ? ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn'] : PLANETS, clues = level === 'b' ? 1 : level === 'i' ? 2 : 3;
    var seen = {};
    for (var i = 0; i < n; i++) { var q, t = 0; do { q = qIdentify(pool, clues); t++; } while (seen[q.entry] && t < 20); seen[q.entry] = 1; qs.push(q); }
    return qs;
  }
  function buildCompare(level) {
    var pairs = level === 'b' ? [['earth', 'mars'], ['jupiter', 'saturn']] : [['venus', 'earth'], ['uranus', 'neptune'], ['mercury', 'mars']];
    var pair = pairs[rnd(pairs.length)], a = pair[0], b = pair[1], qs = [];
    ['diameter', 'dist', 'density', 'period'].forEach(function (f) {
      var bigger = sv(a, f) > sv(b, f);
      qs.push({
        t: 'mc', entry: bigger ? a : b, src: SRC_SHEET,
        prompt: T('قارن ' + nm(a).ar + ' و' + nm(b).ar + ': أيهما له ' + FIELD[f].ar + ' أكبر؟', 'Compare ' + nm(a).en + ' and ' + nm(b).en + ': which has the greater ' + FIELD[f].en + '?'),
        options: [nm(a), nm(b)], correct: bigger ? 0 : 1,
        explain: T(nm(a).ar + ': ' + raw(a, f) + '، ' + nm(b).ar + ': ' + raw(b, f) + ' (' + FIELD[f].u.ar + ').', nm(a).en + ': ' + raw(a, f) + ', ' + nm(b).en + ': ' + raw(b, f) + ' (' + FIELD[f].u.en + ').'),
        learn: NOTE_SHEET
      });
    });
    return qs;
  }

  /* ---------- الترتيب بالسحب ---------- */
  function buildOrder(spec) {
    var ids = spec.pool, f = spec.field, asc = spec.asc;
    var items = ids.map(function (id) { return { id: id, label: nm(id), value: spec.getv(id), text: spec.fmtv(id) }; });
    var correct = items.slice().sort(function (a, b) { return asc ? a.value - b.value : b.value - a.value; }).map(function (i) { return i.id; });
    var shown; do { shown = shuffle(items); } while (shown.map(function (i) { return i.id; }).join() === correct.join());
    return { t: 'order', ends: spec.ends, prompt: spec.prompt, hint: spec.hint, items: shown, correct: correct, entry: ids[0], src: spec.src || SRC_SHEET, learn: spec.learn };
  }
  var ENDS = { dist: [T('الأقرب إلى الشمس', 'Closest to the Sun'), T('الأبعد عن الشمس', 'Farthest from the Sun')], diameter: [T('الأصغر قطراً', 'Smallest diameter'), T('الأكبر قطراً', 'Largest diameter')], period: [T('أقصر سنة', 'Shortest year'), T('أطول سنة', 'Longest year')], density: [T('الأقل كثافة', 'Lowest density'), T('الأعلى كثافة', 'Highest density')], escape: [T('أصغر سرعة إفلات', 'Lowest escape velocity'), T('أكبر سرعة إفلات', 'Highest escape velocity')], velocity: [T('الأبطأ مدارياً', 'Slowest in orbit'), T('الأسرع مدارياً', 'Fastest in orbit')], r: [T('الأصغر', 'Smallest'), T('الأكبر', 'Largest')] };
  function endsFor(f, asc) { var e = ENDS[f]; return asc ? e : [e[1], e[0]]; }
  function planetOrder(field, asc, pool, promptAr, promptEn, hintAr, hintEn) {
    return function () {
      return [buildOrder({ ends: endsFor(field, asc), pool: pool || PLANETS, field: field, asc: asc, getv: function (id) { return sv(id, field); }, fmtv: function (id) { return raw(id, field) + ' ' + FIELD[field].u.en; },
        prompt: T(promptAr, promptEn), hint: T(hintAr, hintEn), learn: NOTE_SHEET })];
    };
  }
  function moonOrderBuild() {
    var ids = ['ganymede', 'titan', 'callisto', 'io', 'moon', 'europa', 'triton'];
    return [buildOrder({ ends: endsFor('r', false), pool: ids, field: 'r', asc: false, getv: radiusOf, fmtv: function (id) { return fmt(radiusOf(id), 2) + ' km'; }, src: ['jpl-sat-phys'],
      prompt: T('رتّب هذه الأقمار من الأكبر إلى الأصغر حسب نصف القطر المتوسط.', 'Order these moons from largest to smallest by mean radius.'),
      hint: T('الأرقام مأخوذة من جداول JPL في مداخل الأقمار.', 'Numbers come from the JPL tables in the moon entries.'),
      learn: T('بحسب البيانات: غانيميد ثم تيتان ثم كاليستو… وقمرنا خامساً في هذه القائمة.', 'By the data: Ganymede, Titan, Callisto … and our Moon is fifth in this list.') })];
  }

  /* ---------- مطابقة الأقمار ---------- */
  function buildMatch(moons, choices) {
    return [{ t: 'match', prompt: T('اربط كل قمر بالكوكب الذي يدور حوله.', 'Match each moon with the planet it orbits.'), items: moons.map(function (m) { return { id: m, label: nm(m), answer: parentOf(m) }; }), choices: choices.map(function (p) { return { id: p, label: nm(p) }; }), src: ['jpl-sat-phys'], learn: T('الانتماء كما في مداخل الأقمار بالموسوعة.', 'Parent planets as in the Encyclopedia\'s moon entries.') }];
  }

  /* ---------- كتالوج التحديات ---------- */
  var LEVELS = ['b', 'i', 'a'];
  var CHALLENGES = [];
  function add(c) { CHALLENGES.push(c); }
  var Q = 'quiz', O = 'order', M = 'match', X = 'explore', MS = 'mission';
  var TOPIC_QUIZ = [
    { id: 'planets', ar: 'الكواكب الثمانية', en: 'The eight planets', build: buildPlanetQuiz, entry: 'solar' },
    { id: 'sun', ar: 'الشمس', en: 'The Sun', build: buildSun, entry: 'sun' },
    { id: 'moons', ar: 'الأقمار الطبيعية', en: 'Natural moons', build: buildMoonQuiz, entry: 'moons' },
    { id: 'deep', ar: 'النجوم والمجرات والسدم والثقوب السوداء', en: 'Stars, galaxies, nebulae & black holes', build: buildDeep, entry: 'deep' },
    { id: 'craft', ar: 'المركبات والمسابير والمحطات', en: 'Spacecraft, probes & stations', build: buildCraft, entry: 'craft' }
  ];
  var LVL_NAME = { b: T('مبتدئ', 'Beginner'), i: T('متوسط', 'Intermediate'), a: T('متقدم', 'Advanced') };
  var LVL_PTS = { b: 30, i: 60, a: 100 };
  TOPIC_QUIZ.forEach(function (tp) {
    LEVELS.forEach(function (lv) {
      add({ id: 'q-' + tp.id + '-' + lv, type: Q, level: lv, topic: tp.id,
        title: T('اختبار: ' + tp.ar, 'Quiz: ' + tp.en), desc: T('أسئلة متنوعة عن ' + tp.ar + ' مع تفسير علمي بعد كل إجابة.', 'Mixed questions on ' + tp.en + ' with a short scientific explanation after each answer.'),
        build: function () { return tp.build(lv); } });
    });
  });
  add({ id: 'q-dwarf-i', type: Q, level: 'i', topic: 'dwarf', title: T('اختبار: بلوتو والكواكب القزمة', 'Quiz: Pluto and dwarf planets'), desc: T('أربعة أسئلة عن بلوتو من مدخله في الموسوعة.', 'Four questions about Pluto from its Encyclopedia entry.'), build: buildDwarf });

  add({ id: 'o-dist', type: O, level: 'b', topic: 'order', title: T('رتّب الكواكب: القرب من الشمس', 'Planet order: closest to the Sun'), desc: T('اسحب الكواكب الثمانية لترتيبها من الأقرب إلى الأبعد عن الشمس.', 'Drag the eight planets from closest to farthest from the Sun.'), build: planetOrder('dist', true, null, 'رتّب الكواكب من الأقرب إلى الأبعد عن الشمس (متوسط البعد).', 'Order the planets from closest to farthest from the Sun (mean distance).', 'الأرقام في جدول NASA: متوسط البعد عن الشمس.', 'Numbers from the NASA table: mean distance from the Sun.') });
  add({ id: 'o-diam', type: O, level: 'i', topic: 'order', title: T('رتّب الكواكب: القطر', 'Planet order: diameter'), desc: T('من الأكبر قطراً إلى الأصغر.', 'From largest to smallest diameter.'), build: planetOrder('diameter', false, null, 'رتّب الكواكب من الأكبر قطراً إلى الأصغر.', 'Order the planets from largest to smallest diameter.', 'الأرقام قريبة بين الأرض والزهرة وبين أورانوس ونبتون.', 'Earth/Venus and Uranus/Neptune are close.') });
  add({ id: 'o-period', type: O, level: 'i', topic: 'order', title: T('رتّب الكواكب: طول السنة', 'Planet order: length of year'), desc: T('من الأقصر دورة حول الشمس إلى الأطول.', 'From shortest to longest orbital period.'), build: planetOrder('period', true, null, 'رتّب الكواكب من الأقصر دورة مدارية إلى الأطول.', 'Order the planets from shortest to longest orbital period.', 'كلما ابتعد الكوكب طالت سنته.', 'The farther away, the longer the year.') });
  add({ id: 'o-density', type: O, level: 'a', topic: 'order', title: T('رتّب الكواكب: الكثافة', 'Planet order: density'), desc: T('من الأعلى كثافة إلى الأقل.', 'From highest to lowest mean density.'), build: planetOrder('density', false, null, 'رتّب الكواكب من الأعلى كثافة متوسطة إلى الأقل.', 'Order the planets from highest to lowest mean density.', 'الأرض أعلى من عطارد بفارق صغير.', 'Earth is only slightly above Mercury.') });
  add({ id: 'o-escape', type: O, level: 'a', topic: 'order', title: T('رتّب الكواكب: سرعة الإفلات', 'Planet order: escape velocity'), desc: T('من الأكبر سرعة إفلات إلى الأصغر.', 'From greatest to smallest escape velocity.'), build: planetOrder('escape', false, null, 'رتّب الكواكب من الأكبر سرعة إفلات إلى الأصغر.', 'Order the planets from greatest to smallest escape velocity.', 'فكّر في الكتلة والحجم معاً.', 'Think mass and size together.') });
  add({ id: 'o-velocity', type: O, level: 'a', topic: 'order', title: T('رتّب الكواكب: السرعة المدارية', 'Planet order: orbital speed'), desc: T('من الأسرع في مداره حول الشمس إلى الأبطأ.', 'From fastest to slowest in orbit around the Sun.'), build: planetOrder('velocity', false, null, 'رتّب الكواكب من الأسرع سرعة مدارية متوسطة إلى الأبطأ.', 'Order the planets from fastest to slowest mean orbital velocity.', 'الأقرب إلى الشمس أسرع.', 'The closer to the Sun, the faster.') });
  add({ id: 'o-moons', type: O, level: 'i', topic: 'order', title: T('رتّب الأقمار: الحجم', 'Moon order: size'), desc: T('رتّب سبعة أقمار من الأكبر إلى الأصغر.', 'Order seven moons from largest to smallest.'), build: moonOrderBuild });

  add({ id: 'm-famous', type: M, level: 'b', topic: 'moons', title: T('اكتشف الأقمار: الأشهر', 'Moon discovery: famous moons'), desc: T('اربط خمسة أقمار مشهورة بكواكبها.', 'Match five famous moons with their planets.'), build: function () { return buildMatch(['moon', 'io', 'titan', 'triton', 'phobos'], ['earth', 'mars', 'jupiter', 'saturn', 'neptune']); } });
  add({ id: 'm-mid', type: M, level: 'i', topic: 'moons', title: T('اكتشف الأقمار: المزيد', 'Moon discovery: more moons'), desc: T('ستة أقمار وأربعة كواكب.', 'Six moons and four planets.'), build: function () { return buildMatch(['europa', 'ganymede', 'rhea', 'enceladus', 'miranda', 'deimos'], ['mars', 'jupiter', 'saturn', 'uranus']); } });
  add({ id: 'm-adv', type: M, level: 'a', topic: 'moons', title: T('اكتشف الأقمار: متقدم', 'Moon discovery: advanced'), desc: T('ثمانية أقمار أقل شهرة على ستة كواكب.', 'Eight lesser-known moons across six planets.'), build: function () { return buildMatch(['callisto', 'iapetus', 'umbriel', 'oberon', 'tethys', 'dione', 'ariel', 'mimas'], ['jupiter', 'saturn', 'uranus', 'neptune', 'mars', 'earth']); } });

  [['b', 'يبدأ بخصائص قليلة'], ['i', 'خصائص أكثر'], ['a', 'خصائص أدق']].forEach(function (x) {
    add({ id: 'x-id-' + x[0], type: X, level: x[0], topic: 'explore', title: T('تعرّف على الكوكب من خصائصه', 'Identify the planet from its properties'), desc: T('أربع ألغاز: اقرأ الخصائص واستبعد الكواكب حتى يبقى واحد.', 'Four puzzles: read the clues and eliminate planets until one remains.'), build: function () { return buildIdentify(x[0]); } });
  });
  add({ id: 'x-cmp-b', type: X, level: 'b', topic: 'explore', title: T('قارن بين كوكبين', 'Compare two planets'), desc: T('قارن كوكبين في أربع خصائص بعد استكشافهما.', 'Compare two planets on four properties after exploring them.'), build: function () { return buildCompare('b'); } });
  add({ id: 'x-cmp-i', type: X, level: 'i', topic: 'explore', title: T('قارن بين كوكبين (أصعب)', 'Compare two planets (harder)'), desc: T('أزواج متقاربة: الزهرة والأرض، أورانوس ونبتون، عطارد والمريخ.', 'Close pairs: Venus–Earth, Uranus–Neptune, Mercury–Mars.'), build: function () { return buildCompare('i'); } });

  add({ id: 'u-measure-b', type: Q, level: 'b', topic: 'measure', title: T('المقاييس الفلكية: مبتدئ', 'Cosmic measurements: beginner'), desc: T('الوحدة الفلكية، ومقارنة الأقطار والمسافات.', 'The astronomical unit, comparing diameters and distances.'), build: function () { return buildMeasure('b'); } });
  add({ id: 'u-measure-i', type: Q, level: 'i', topic: 'measure', title: T('المقاييس الفلكية: متوسط', 'Cosmic measurements: intermediate'), desc: T('حساب AU ونسب الأقطار وطول السنة.', 'Computing AU, diameter ratios and year length.'), build: function () { return buildMeasure('i'); } });
  add({ id: 'u-measure-a', type: Q, level: 'a', topic: 'measure', title: T('المقاييس الفلكية: متقدم', 'Cosmic measurements: advanced'), desc: T('حسابات للكواكب العملاقة والمتباعدة.', 'Calculations for the giant, distant planets.'), build: function () { return buildMeasure('a'); } });

  /* ---------- المهمات المتسلسلة (كل مهمة = ثلاث خطوات؛ كل خطوة تحدٍ مستقل يُحفظ تقدمه) ---------- */
  var INNER = ['mercury', 'venus', 'earth', 'mars'], GIANTS = ['jupiter', 'saturn', 'uranus', 'neptune'];
  function innerQuiz() { return [qSuperlative(INNER, 'diameter', 'max', 4), qSuperlative(INNER, 'temp', 'max', 4), qValue(INNER, 'dist'), qRings(PLANETS), qSuperlative(INNER, 'density', 'max', 4)]; }
  function giantsQuiz() { return [qSuperlative(GIANTS, 'diameter', 'max', 4), qSuperlative(GIANTS, 'density', 'min', 4), qValue(GIANTS, 'period'), qTF_compare(GIANTS, 'dist'), qSuperlative(GIANTS, 'escape', 'max', 4)]; }
  function innerIdent() { var qs = [], seen = {}; for (var i = 0; i < 3; i++) { var q, t = 0; do { q = qIdentify(INNER, 2); t++; } while (seen[q.entry] && t < 20); seen[q.entry] = 1; qs.push(q); } return qs; }
  function giantIdent() { var qs = [], seen = {}; for (var i = 0; i < 3; i++) { var q, t = 0; do { q = qIdentify(GIANTS, 2); t++; } while (seen[q.entry] && t < 20); seen[q.entry] = 1; qs.push(q); } return qs; }
  var MISSIONS = [
    { id: 'ms1', title: T('المهمة 1: الكواكب الداخلية', 'Mission 1: The inner planets'), goal: T('تعرّف على عطارد والزهرة والأرض والمريخ: ميّز كل كوكب بخصائصه ثم رتّبها.', 'Get to know Mercury, Venus, Earth and Mars: tell them apart by their properties, then order them.'),
      steps: [
        { title: T('الخطوة 1: من هذا الكوكب؟', 'Step 1: Which planet is it?'), type: X, level: 'b', build: innerIdent },
        { title: T('الخطوة 2: اختبار الكواكب الصخرية', 'Step 2: Rocky planets quiz'), type: Q, level: 'b', build: innerQuiz },
        { title: T('الخطوة 3: رتّبها من الشمس', 'Step 3: Order them from the Sun'), type: O, level: 'b', build: planetOrder('dist', true, INNER, 'رتّب الكواكب الداخلية من الأقرب إلى الشمس إلى الأبعد.', 'Order the inner planets from closest to farthest from the Sun.', 'الأقرب أولاً.', 'Closest first.') }
      ] },
    { id: 'ms2', title: T('المهمة 2: الكواكب العملاقة', 'Mission 2: The giant planets'), goal: T('اكتشف المشتري وزحل وأورانوس ونبتون: أحجامها وكثافاتها وسنواتها.', 'Discover Jupiter, Saturn, Uranus and Neptune: sizes, densities and years.'),
      steps: [
        { title: T('الخطوة 1: رتّب العمالقة بالقطر', 'Step 1: Order giants by diameter'), type: O, level: 'i', build: planetOrder('diameter', false, GIANTS, 'رتّب الكواكب العملاقة من الأكبر قطراً إلى الأصغر.', 'Order the giant planets from largest to smallest diameter.', 'المشتري أولاً.', 'Jupiter first.') },
        { title: T('الخطوة 2: اختبار العمالقة', 'Step 2: Giants quiz'), type: Q, level: 'i', build: giantsQuiz },
        { title: T('الخطوة 3: من هو؟', 'Step 3: Who is it?'), type: X, level: 'i', build: giantIdent }
      ] },
    { id: 'ms3', title: T('المهمة 3: الأقمار المهمة', 'Mission 3: Important moons'), goal: T('اعرف أقماراً بارزة: لمن تنتمي وأيها الأكبر.', 'Learn key moons: which planet they belong to and which is largest.'),
      steps: [
        { title: T('الخطوة 1: اربط الأقمار بكواكبها', 'Step 1: Match moons with planets'), type: M, level: 'b', build: function () { return buildMatch(['moon', 'io', 'titan', 'triton'], ['earth', 'jupiter', 'saturn', 'neptune']); } },
        { title: T('الخطوة 2: اختبار الأقمار', 'Step 2: Moons quiz'), type: Q, level: 'i', build: function () { return buildMoonQuiz('i'); } },
        { title: T('الخطوة 3: رتّب الأقمار بالحجم', 'Step 3: Order moons by size'), type: O, level: 'i', build: moonOrderBuild }
      ] },
    { id: 'ms4', title: T('المهمة 4: الشمس والمجموعة الشمسية', 'Mission 4: The Sun and the Solar System'), goal: T('من الشمس إلى حدود النظام: أسئلة عن الشمس ومقاييس المسافات.', 'From the Sun outward: questions on the Sun and cosmic distances.'),
      steps: [
        { title: T('الخطوة 1: الشمس', 'Step 1: The Sun'), type: Q, level: 'b', build: function () { return buildSun('b'); } },
        { title: T('الخطوة 2: المقاييس الفلكية', 'Step 2: Cosmic measurements'), type: Q, level: 'i', build: function () { return buildMeasure('b'); } },
        { title: T('الخطوة 3: اختبار شامل للكواكب', 'Step 3: Planets quiz'), type: Q, level: 'i', build: function () { return buildPlanetQuiz('i'); } }
      ] }
  ];
  MISSIONS.forEach(function (m) {
    m.steps.forEach(function (st, i) {
      add({ id: m.id + 's' + (i + 1), type: st.type, level: st.level, topic: 'mission', mission: m.id, step: i + 1, title: st.title, desc: m.goal, build: st.build });
    });
  });

  /* ---------- ألغاز تركيب الصور (ترفيهية؛ الصورة تُرسم في challenges.js من خامات textures/) ---------- */
  function planetsInOrder() { return PLANETS.slice().sort(function (a, b) { return sv(a, 'dist') - sv(b, 'dist'); }); }
  function f0(x) { return Math.round(x).toLocaleString('en-US'); }
  var PZ_LEARN = {
    earthmoon: function () { var e = sv('earth', 'diameter'); return T('قطر الأرض ' + f0(e) + ' كم، وهي أكبر الكواكب الصخرية الأربعة. القمر هو تابعها الطبيعي الوحيد. (الحجوم في الصورة تقريبية للزينة.)', 'Earth is ' + f0(e) + ' km across, the largest of the four rocky planets. The Moon is its only natural satellite. (Sizes in the picture are approximate and decorative.)'); },
    jupiter: function () { var j = sv('jupiter', 'diameter'), e = sv('earth', 'diameter'); return T('قطر المشتري ' + f0(j) + ' كم، أي نحو ' + (j / e).toFixed(1) + ' مرة قطر الأرض. الأرض في الصورة مرسومة بنفس النسبة تقريباً.', 'Jupiter is ' + f0(j) + ' km across, about ' + (j / e).toFixed(1) + ' times Earth\'s diameter. Earth in the picture is drawn at roughly that ratio.'); },
    giants: function () { var u = sv('uranus', 'diameter'), n = sv('neptune', 'diameter'), e = sv('earth', 'diameter'); return T('أورانوس (' + f0(u) + ' كم) ونبتون (' + f0(n) + ' كم) عملاقان جليديان، قطر كل منهما نحو ' + (u / e).toFixed(1) + ' و' + (n / e).toFixed(1) + ' مرة قطر الأرض.', 'Uranus (' + f0(u) + ' km) and Neptune (' + f0(n) + ' km) are the ice giants, about ' + (u / e).toFixed(1) + ' and ' + (n / e).toFixed(1) + ' times Earth\'s diameter.'); },
    saturn: function () { var s = sv('saturn', 'diameter'), e = sv('earth', 'diameter'); return T('قطر زحل ' + f0(s) + ' كم (نحو ' + (s / e).toFixed(1) + ' مرة قطر الأرض)، وهو الكوكب المشهور بنظام حلقاته الواسع.', 'Saturn is ' + f0(s) + ' km across (about ' + (s / e).toFixed(1) + ' times Earth\'s diameter), famous for its broad ring system.'); }
  };
  function buildPuzzle(scene, cols, rows, titleAr, titleEn) {
    var ord = planetsInOrder();
    return [{ t: 'puzzle', scene: scene, cols: cols, rows: rows, entry: 'solar', src: SRC_SHEET,
      prompt: T('أعد تركيب الصورة (' + (cols * rows) + ' قطعة): اسحب القطعة إلى مكانها، أو انقر قطعتين لتبديلهما. القطع الصحيحة تثبت وتتحوّل للأخضر.', 'Rebuild the picture (' + (cols * rows) + ' pieces): drag a piece to its place, or tap two pieces to swap them. Correct pieces lock and turn green.'),
      learn: PZ_LEARN[scene] ? PZ_LEARN[scene]() : scene === 'inner'
        ? T('الكواكب الداخلية الصخرية بترتيبها من الشمس: ' + ord.slice(0, 4).map(function (i) { return nm(i).ar; }).join('، ') + '.', 'The inner rocky planets in order from the Sun: ' + ord.slice(0, 4).map(function (i) { return nm(i).en; }).join(', ') + '.')
        : T('ترتيب الكواكب من الشمس بحسب متوسط البعد: ' + ord.map(function (i) { return nm(i).ar; }).join('، ') + '. (الأحجام والمسافات في الصورة للزينة وليست بمقياس رسم.)', 'Planets in order from the Sun by mean distance: ' + ord.map(function (i) { return nm(i).en; }).join(', ') + '. (Sizes and spacing in the picture are decorative, not to scale.)'),
      explain: T('الصورة مركّبة من خامات الكواكب نفسها المستخدمة في الموسوعة.', 'The picture is composed from the same planet textures used in the Encyclopedia.') }];
  }
  add({ id: 'p-solar-b', type: 'puzzle', level: 'b', topic: 'puzzle', title: T('تركيب الصورة: المجموعة الشمسية (9 قطع)', 'Picture puzzle: the Solar System (9 pieces)'), desc: T('صورة المجموعة الشمسية مقطّعة إلى 9 قطع كبيرة. أعدها كما كانت.', 'The Solar System picture cut into 9 big pieces. Put it back together.'), build: function () { return buildPuzzle('solar', 3, 3); } });
  add({ id: 'p-inner-i', type: 'puzzle', level: 'i', topic: 'puzzle', title: T('تركيب الصورة: الكواكب الداخلية (20 قطعة)', 'Picture puzzle: the inner planets (20 pieces)'), desc: T('عطارد والزهرة والأرض والمريخ في صورة من 20 قطعة.', 'Mercury, Venus, Earth and Mars in a 20-piece picture.'), build: function () { return buildPuzzle('inner', 5, 4); } });
  add({ id: 'p-earth-b', type: 'puzzle', level: 'b', topic: 'puzzle', title: T('تركيب الصورة: الأرض والقمر (12 قطعة)', 'Picture puzzle: Earth and the Moon (12 pieces)'), desc: T('كوكبنا الأزرق وقمره في صورة من 12 قطعة.', 'Our blue planet and its Moon in a 12-piece picture.'), build: function () { return buildPuzzle('earthmoon', 4, 3); } });
  add({ id: 'p-saturn-b', type: 'puzzle', level: 'b', topic: 'puzzle', title: T('تركيب الصورة: زحل وحلقاته (12 قطعة)', 'Picture puzzle: Saturn and its rings (12 pieces)'), desc: T('سيد الحلقات في صورة من 12 قطعة.', 'The ringed planet in a 12-piece picture.'), build: function () { return buildPuzzle('saturn', 4, 3); } });
  add({ id: 'p-jupiter-i', type: 'puzzle', level: 'i', topic: 'puzzle', title: T('تركيب الصورة: المشتري والأرض (24 قطعة)', 'Picture puzzle: Jupiter and Earth (24 pieces)'), desc: T('أكبر الكواكب بجانب الأرض في صورة من 24 قطعة.', 'The biggest planet beside Earth in a 24-piece picture.'), build: function () { return buildPuzzle('jupiter', 6, 4); } });
  add({ id: 'p-giants-i', type: 'puzzle', level: 'i', topic: 'puzzle', title: T('تركيب الصورة: العملاقان الجليديان (24 قطعة)', 'Picture puzzle: the ice giants (24 pieces)'), desc: T('أورانوس ونبتون في صورة من 24 قطعة.', 'Uranus and Neptune in a 24-piece picture.'), build: function () { return buildPuzzle('giants', 6, 4); } });
  add({ id: 'p-saturn-a', type: 'puzzle', level: 'a', topic: 'puzzle', title: T('تركيب الصورة: زحل الكبير (70 قطعة)', 'Picture puzzle: grand Saturn (70 pieces)'), desc: T('زحل وحلقاته بعدد كبير جداً من القطع المتشابهة.', 'Saturn and its rings in a very large number of similar pieces.'), build: function () { return buildPuzzle('saturn', 10, 7); } });
  add({ id: 'p-solar-a', type: 'puzzle', level: 'a', topic: 'puzzle', title: T('تركيب الصورة: المجموعة الشمسية (48 قطعة)', 'Picture puzzle: the Solar System (48 pieces)'), desc: T('الصورة الكاملة بعدد كبير من القطع الصغيرة المتشابهة. تحتاج صبراً وتركيزاً.', 'The full picture in many small, similar pieces. Needs patience and focus.'), build: function () { return buildPuzzle('solar', 8, 6); } });

  CHALLENGES.forEach(function (c) { c.points = LVL_PTS[c.level]; });

  /* ---------- الإنجازات ---------- */
  function byType(t) { return CHALLENGES.filter(function (c) { return c.type === t; }); }
  var ACH = [
    { id: 'first', icon: '★', title: T('الخطوة الأولى', 'First step'), desc: T('أكمل أول تحدٍّ.', 'Complete your first challenge.'), test: function (S) { return S.done >= 1; } },
    { id: 'five', icon: '✦', title: T('مستكشف', 'Explorer'), desc: T('أكمل 5 تحديات.', 'Complete 5 challenges.'), test: function (S) { return S.done >= 5; } },
    { id: 'fifteen', icon: '✹', title: T('رحّالة الكواكب', 'Planet traveller'), desc: T('أكمل 15 تحدياً.', 'Complete 15 challenges.'), test: function (S) { return S.done >= 15; } },
    { id: 'perfect', icon: '◎', title: T('إصابة تامة', 'Perfect score'), desc: T('احصل على 100% في تحدٍّ.', 'Score 100% on a challenge.'), test: function (S) { return S.perfect >= 1; } },
    { id: 'perfect5', icon: '◉', title: T('خمس علامات كاملة', 'Five perfect scores'), desc: T('احصل على 100% في 5 تحديات.', 'Score 100% on 5 challenges.'), test: function (S) { return S.perfect >= 5; } },
    { id: 'lvl-b', icon: 'Ⅰ', title: T('أتقنت المبتدئ', 'Beginner mastered'), desc: T('أكمل كل تحديات المستوى المبتدئ.', 'Complete every Beginner challenge.'), test: function (S) { return S.levelAll.b; } },
    { id: 'lvl-i', icon: 'Ⅱ', title: T('أتقنت المتوسط', 'Intermediate mastered'), desc: T('أكمل كل تحديات المستوى المتوسط.', 'Complete every Intermediate challenge.'), test: function (S) { return S.levelAll.i; } },
    { id: 'lvl-a', icon: 'Ⅲ', title: T('أتقنت المتقدم', 'Advanced mastered'), desc: T('أكمل كل تحديات المستوى المتقدم.', 'Complete every Advanced challenge.'), test: function (S) { return S.levelAll.a; } },
    { id: 'orders', icon: '⇅', title: T('سيّد الترتيب', 'Order master'), desc: T('أكمل كل تحديات ترتيب الكواكب والأقمار.', 'Complete all ordering challenges.'), test: function (S) { return S.typeAll.order; } },
    { id: 'moons', icon: '☾', title: T('صائد الأقمار', 'Moon hunter'), desc: T('أكمل كل تحديات مطابقة الأقمار.', 'Complete all moon-matching challenges.'), test: function (S) { return S.typeAll.match; } },
    { id: 'puzzles', icon: '▦', title: T('بنّاء الصور', 'Picture builder'), desc: T('أكمل كل ألغاز تركيب الصور.', 'Complete all picture puzzles.'), test: function (S) { return S.typeAll.puzzle; } },
    { id: 'm1', icon: '①', title: T('أتممت المهمة 1', 'Mission 1 complete'), desc: T('أكمل خطوات المهمة الأولى.', 'Finish all steps of Mission 1.'), test: function (S) { return S.mission.ms1; } },
    { id: 'm2', icon: '②', title: T('أتممت المهمة 2', 'Mission 2 complete'), desc: T('أكمل خطوات المهمة الثانية.', 'Finish all steps of Mission 2.'), test: function (S) { return S.mission.ms2; } },
    { id: 'm3', icon: '③', title: T('أتممت المهمة 3', 'Mission 3 complete'), desc: T('أكمل خطوات المهمة الثالثة.', 'Finish all steps of Mission 3.'), test: function (S) { return S.mission.ms3; } },
    { id: 'm4', icon: '④', title: T('أتممت المهمة 4', 'Mission 4 complete'), desc: T('أكمل خطوات المهمة الرابعة.', 'Finish all steps of Mission 4.'), test: function (S) { return S.mission.ms4; } },
    { id: 'allm', icon: '🚀', title: T('قائد المهمات', 'Mission commander'), desc: T('أتمم المهمات الأربع.', 'Complete all four missions.'), test: function (S) { return S.mission.ms1 && S.mission.ms2 && S.mission.ms3 && S.mission.ms4; } },
    { id: 'p500', icon: '500', title: T('500 نقطة', '500 points'), desc: T('اجمع 500 نقطة.', 'Earn 500 points.'), test: function (S) { return S.points >= 500; } },
    { id: 'p1500', icon: '1.5K', title: T('1500 نقطة', '1500 points'), desc: T('اجمع 1500 نقطة.', 'Earn 1500 points.'), test: function (S) { return S.points >= 1500; } }
  ];

  window.CV_CHALLENGES = {
    D: D, CHALLENGES: CHALLENGES, MISSIONS: MISSIONS, ACH: ACH, LEVELS: LEVELS, LVL_NAME: LVL_NAME, LVL_PTS: LVL_PTS, TOPICS: TOPIC_QUIZ,
    maxPoints: function () { return CHALLENGES.reduce(function (s, c) { return s + c.points; }, 0); },
    byId: function (id) { return CHALLENGES.filter(function (c) { return c.id === id; })[0]; },
    util: { shuffle: shuffle, nm: nm, sv: sv, raw: raw, PLANETS: PLANETS, ent: ent }
  };
})();