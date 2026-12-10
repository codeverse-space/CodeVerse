/* CodeVerse — قائمة الخامات الموجودة فعلاً في مجلد textures/
   الغرض: ألا يطلب الموقع من المتصفح ملفات غير موجودة (كان يجرّب كل اسم بديل بأربع صيغ فيُنتج ~140 خطأ 404 في كل زيارة).
   لا يغيّر شيئاً في المظهر: الخامة الغائبة تبقى تُرسم برمجياً كما كانت.
   مهم: عند إضافة صورة جديدة إلى textures/ أو حذفها، شغّل من مجلد الموقع:   node tools/make-texture-manifest.js
   (القائمة بين العلامتين تُولَّد تلقائياً؛ لا تعدّلها يدوياً. إن تُركت فارغة [] فلا يُفلتر شيء ويعود الموقع للسلوك القديم.) */
(function () {
  'use strict';
  var FILES = /*FILES-BEGIN*/["2k_ceres_fictional.jpg","2k_earth_clouds.jpg","2k_earth_daymap.jpg","2k_earth_nightmap.jpg","2k_eris_fictional.jpg","2k_haumea_fictional.jpg","2k_jupiter.jpg","2k_makemake_fictional.jpg","2k_mars.jpg","2k_mercury.jpg","2k_moon.jpg","2k_neptune.jpg","2k_saturn.jpg","2k_saturn_ring_alpha.png","2k_stars.jpg","2k_stars_milky_way.jpg","2k_sun.jpg","2k_uranus.jpg","2k_venus_atmosphere.jpg","2k_venus_surface.jpg"]/*FILES-END*/;
  var set = {};
  FILES.forEach(function (f) { set[f] = 1; });
  function name(u) { return String(u).replace(/^(\.\/)?textures\//, ''); }
  window.CV_TEX = {
    files: FILES,
    active: function () { return FILES.length > 0; },
    has: function (u) { return FILES.length === 0 || set[name(u)] === 1; },
    /* يُبقي من القائمة الأسماء الموجودة فعلاً فقط (أو القائمة كما هي إن لم تُولَّد القائمة بعد) */
    filter: function (list) { return FILES.length === 0 ? list : list.filter(function (u) { return set[name(u)] === 1; }); }
  };
})();