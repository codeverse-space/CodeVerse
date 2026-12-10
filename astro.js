/* ==========================================================================
   CodeVerse — astro.js
   النموذج الفلكي (حسابات فقط، بلا أي رسم): مشترك بين «اكتشف التجربة» و«الرحلة المجرية».

   ما هو دقيق علمياً هنا:
   - أنصاف الأقطار المدارية (وحدة فلكية) والانحراف المركزي والميل والعقد الصاعد وطول الحضيض ومتوسط الطول عند J2000
     لكل كوكب: عناصر كبلر المتوسطة الشائعة (جداول JPL/Standish التقريبية). الدورة المدارية من قانون كبلر الثالث (T = a^1.5 سنة).
   - مواضع الكواكب تُحسب بحل معادلة كبلر من التاريخ الحقيقي، فتظهر الكواكب بمواضعها الحالية التقريبية.
   - حركة الشمس حول مركز المجرة: سرعة ~225 كم/ث، نصف قطر ~8.3 كيلوبارسك → دورة ~227 مليون سنة.
   - اتجاه حركة الشمس هو اتجاه دوران المجرة (l = 90°, b = 0°) محوّلاً إلى مستوى مسير الشمس: يميل ~60° عن مستوى مدارات الكواكب.

   تبسيطات معلنة:
   - عناصر الكواكب ثابتة (نهمل تغيّرها البطيء عبر القرون)، فالدقة جيدة لعقود لا لآلاف السنين.
   - مدار الشمس المجري: دائرة + اهتزاز شعاعي (epicycle) واهتزاز رأسي عن المستوى المجري بسعات نموذجية، لا تكامل لجهد المجرة.
   - لوحة المجرة الصغيرة رسم تخطيطي للأذرع (غير مقيس بدقة).
   ========================================================================== */
(function () {
  'use strict';

  var D2R = Math.PI / 180;
  var AU_KM = 149597870.7;
  var YEAR_DAYS = 365.25;
  var YEAR_S = YEAR_DAYS * 86400;
  var KM_PER_KPC = 3.0856775814914e16;
  var LY_KM = 9.4607304725808e12;
  var J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

  /* عناصر كبلر عند J2000: a (و.ف)، e، I (°)، L متوسط الطول (°)، wbar طول الحضيض (°)، Om العقدة الصاعدة (°) */
  var ELEMENTS = {
    mercury: { a: 0.38709927, e: 0.20563593, I: 7.00497902, L: 252.25032350, wbar: 77.45779628, Om: 48.33076593 },
    venus:   { a: 0.72333566, e: 0.00677672, I: 3.39467605, L: 181.97909950, wbar: 131.60246718, Om: 76.67984255 },
    earth:   { a: 1.00000261, e: 0.01671123, I: -0.00001531, L: 100.46457166, wbar: 102.93768193, Om: 0 },
    mars:    { a: 1.52371034, e: 0.09339410, I: 1.84969142, L: -4.55343205, wbar: -23.94362959, Om: 49.55953891 },
    jupiter: { a: 5.20288700, e: 0.04838624, I: 1.30439695, L: 34.39644051, wbar: 14.72847983, Om: 100.47390909 },
    saturn:  { a: 9.58, periodOverride: 29.4571,   /* a = 9.58 و.ف (قيمة جدول NASA المطلوبة)؛ الدورة المرصودة 29.457 سنة */ aJPL: 9.53667594, e: 0.05386179, I: 2.48599187, L: 49.95424423, wbar: 92.59887831, Om: 113.66242448 },
    uranus:  { a: 19.18916464, e: 0.04725744, I: 0.77263783, L: 313.23810451, wbar: 170.95427630, Om: 74.01692503 },
    neptune: { a: 30.06992276, e: 0.00859048, I: 1.77004347, L: -55.12002969, wbar: 44.96476227, Om: 131.78422574 }
  };
  Object.keys(ELEMENTS).forEach(function (id) {
    var el = ELEMENTS[id];
    el.periodYears = el.periodOverride || Math.pow(el.a, 1.5);   // قانون كبلر الثالث (زحل: الدورة المرصودة)
    el.periodDays = el.periodYears * YEAR_DAYS;
    el.n = 360 / el.periodDays;                            // متوسط الحركة (°/يوم)
  });

  function solveKepler(M, e) {
    M = M % (2 * Math.PI);
    if (M > Math.PI) M -= 2 * Math.PI; else if (M < -Math.PI) M += 2 * Math.PI;
    var E = e < 0.8 ? M : Math.PI;
    for (var i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    return E;
  }

  /** إحداثيات مسيرية مركزها الشمس (و.ف) ثم تحويل إلى إحداثيات المشهد: x→x ، z_مسير→y ، y_مسير→‑z */
  function orbitalToScene(el, xp, yp, out) {
    var w = (el.wbar - el.Om) * D2R, Om = el.Om * D2R, I = el.I * D2R;
    var cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(Om), sO = Math.sin(Om), cI = Math.cos(I), sI = Math.sin(I);
    var xe = (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp;
    var ye = (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp;
    var ze = (sw * sI) * xp + (cw * sI) * yp;
    out.x = xe; out.y = ze; out.z = -ye;
    return out;
  }

  /** موضع كوكب بعد `days` يوماً من J2000 (و.ف، إحداثيات المشهد). */
  function planetPosition(id, days, out) {
    var el = ELEMENTS[id];
    out = out || { x: 0, y: 0, z: 0 };
    if (!el) { out.x = out.y = out.z = 0; return out; }
    var M = (el.L - el.wbar + el.n * days) * D2R;
    var E = solveKepler(M, el.e);
    var xp = el.a * (Math.cos(E) - el.e), yp = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);
    return orbitalToScene(el, xp, yp, out);
  }

  /** نقاط المدار الإهليلجي (و.ف، إحداثيات المشهد) كمصفوفة Float32Array. */
  function orbitPoints(id, count) {
    var el = ELEMENTS[id], arr = new Float32Array(count * 3), o = { x: 0, y: 0, z: 0 };
    var b = el.a * Math.sqrt(1 - el.e * el.e);
    for (var i = 0; i < count; i++) {
      var E = i / count * 2 * Math.PI;
      orbitalToScene(el, el.a * (Math.cos(E) - el.e), b * Math.sin(E), o);
      arr[i * 3] = o.x; arr[i * 3 + 1] = o.y; arr[i * 3 + 2] = o.z;
    }
    return arr;
  }

  function daysNow() { return (Date.now() - J2000_MS) / 86400000; }

  /* ---------- الاتجاهات (إحداثيات استوائية → مشهد) ---------- */
  var OBLIQ = 23.4392911 * D2R;
  function equatorialToScene(raDeg, decDeg) {
    var a = raDeg * D2R, d = decDeg * D2R;
    var xe = Math.cos(d) * Math.cos(a);
    var ye = Math.cos(d) * Math.sin(a) * Math.cos(OBLIQ) + Math.sin(d) * Math.sin(OBLIQ);
    var ze = -Math.cos(d) * Math.sin(a) * Math.sin(OBLIQ) + Math.sin(d) * Math.cos(OBLIQ);
    return { x: xe, y: ze, z: -ye };
  }
  var DIRECTIONS = {
    heading: equatorialToScene(318.004, 48.32),         // اتجاه دوران المجرة (l=90°, b=0°) = اتجاه حركة الشمس
    galacticCenter: equatorialToScene(266.405, -28.936),// Sgr A*
    galacticNorth: equatorialToScene(192.859, 27.128)   // القطب الشمالي المجري
  };

  /* ---------- حركة الشمس حول المجرة ---------- */
  var GAL = {
    R0_kpc: 8.3,
    v_kms: 225,
    radialAmp: 0.03,           // سعة الاهتزاز الشعاعي النسبية (epicycle)
    kappaRatio: Math.SQRT2,    // κ/Ω لمنحنى دوران مسطح
    zAmp_pc: 85,               // سعة الاهتزاز الرأسي
    zPeriod_Myr: 70,
    z0_pc: 20                  // الموضع الرأسي الحالي التقريبي (فوق المستوى، صاعداً)
  };
  GAL.omegaPerYear = (GAL.v_kms * YEAR_S) / (GAL.R0_kpc * KM_PER_KPC);      // راديان/سنة
  GAL.periodMyr = 2 * Math.PI / GAL.omegaPerYear / 1e6;
  GAL.auPerYear = GAL.v_kms * YEAR_S / AU_KM;
  GAL.kmPerYear = GAL.v_kms * YEAR_S;
  GAL.lyPerYear = GAL.kmPerYear / LY_KM;

  /** حالة الشمس في المجرة بعد tYears سنة من الآن (يمكن أن تكون سالبة). */
  function sunGalacticState(tYears) {
    var phi = Math.PI - GAL.omegaPerYear * tYears;                        // دوران مع عقارب الساعة من القطب الشمالي
    var kappa = GAL.omegaPerYear * GAL.kappaRatio;
    var R = GAL.R0_kpc * (1 + GAL.radialAmp * (Math.cos(kappa * tYears) - 1));   // R(0) = R0
    var wz = 2 * Math.PI / (GAL.zPeriod_Myr * 1e6);
    var ph0 = Math.asin(Math.max(-1, Math.min(1, GAL.z0_pc / GAL.zAmp_pc)));
    var z = GAL.zAmp_pc * Math.sin(wz * tYears + ph0);
    return {
      phi: phi, R_kpc: R, z_pc: z,
      x_kpc: R * Math.cos(phi), y_kpc: R * Math.sin(phi),
      orbitFraction: (GAL.omegaPerYear * tYears) / (2 * Math.PI),
      distanceKm: GAL.kmPerYear * tYears
    };
  }

  /* ---------- تنسيق ---------- */
  function fmtNum(v, d) {
    var s = v.toFixed(d === undefined ? 0 : d);
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function formatElapsed(years) {
    var a = Math.abs(years);
    if (a < 1) return fmtNum(a * YEAR_DAYS, 0) + ' يوماً';
    if (a < 1000) return fmtNum(a, a < 10 ? 2 : 1) + ' سنة';
    if (a < 1e6) return fmtNum(a / 1000, 2) + ' ألف سنة';
    return fmtNum(a / 1e6, 3) + ' مليون سنة';
  }
  function formatDate(simDays) {
    var ms = J2000_MS + simDays * 86400000;
    if (!isFinite(ms) || Math.abs(ms) > 8.6e15) return null;
    var d = new Date(ms);
    var y = d.getUTCFullYear();
    if (y < 1 || y > 9999) return null;
    return y + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  function formatDistance(km) {
    var ly = km / LY_KM;
    if (ly >= 1) return fmtNum(ly, ly < 100 ? 2 : 0) + ' سنة ضوئية';
    var au = km / AU_KM;
    if (au >= 1) return fmtNum(au, au < 100 ? 1 : 0) + ' و.ف';
    return fmtNum(km, 0) + ' كم';
  }

  /* ---------- الأحجام الفيزيائية (قطر متوسط كم) ودورات الدوران حول المحور (ساعات؛ سالب = رجعي) ---------- */
  var PHYSICAL = {
    sun:     { diameterKm: 1392700, rotationHours: 609.12 },       // ≈25.4 يوماً عند خط الاستواء
    mercury: { diameterKm: 4879,    rotationHours: 1407.6 },
    venus:   { diameterKm: 12104,   rotationHours: -5832.5 },
    earth:   { diameterKm: 12742,   rotationHours: 23.934 },
    mars:    { diameterKm: 6779,    rotationHours: 24.623 },
    jupiter: { diameterKm: 139820,  rotationHours: 9.925 },
    saturn:  { diameterKm: 116460,  rotationHours: 10.656 },
    uranus:  { diameterKm: 50724,   rotationHours: -17.24 },
    neptune: { diameterKm: 49244,   rotationHours: 16.11 }
  };

  window.CodeVerseAstro = {
    PHYSICAL: PHYSICAL,
    AU_KM: AU_KM, YEAR_DAYS: YEAR_DAYS, J2000_MS: J2000_MS,
    ELEMENTS: ELEMENTS, DIRECTIONS: DIRECTIONS, GAL: GAL,
    planetPosition: planetPosition, orbitPoints: orbitPoints, daysNow: daysNow,
    sunGalacticState: sunGalacticState, equatorialToScene: equatorialToScene,
    formatElapsed: formatElapsed, formatDate: formatDate, formatDistance: formatDistance, fmtNum: fmtNum
  };
})();