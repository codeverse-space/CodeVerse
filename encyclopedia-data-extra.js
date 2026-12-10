/* ==========================================================================
   CodeVerse — encyclopedia-data-extra.js
   إضافات موثّقة لمداخل: أندروميدا، القوس A*، M87*، العوّاء X-1، وسدم الجبار وكارينا والسرطان والحلزون.
   يُحمَّل بعد encyclopedia-data.js ويضيف إليه فقط (لا يعدّل الملف الأصلي).
   القاعدة نفسها: لا تُضاف قيمة إلا إذا قُرئت نصاً من صفحة المصدر المذكور (تاريخ الاطلاع 2026-12-04).
   الحقول الجديدة: valueEn / noteEn / conflictEn لعرض النص الإنجليزي كاملاً.
   ========================================================================== */
(function () {
  'use strict';
  var D = window.CODEVERSE_ENCYCLOPEDIA;
  if (!D || !D.entries) return;
  var ACC = '2026-12-04';

  /* ---------- مصادر جديدة ---------- */
  var S = {
    'nasa-m31-collision': { org: 'NASA Science (Hubble)', title: 'NASA’s Hubble Shows Milky Way is Destined for Head-On Collision with Andromeda Galaxy', url: 'https://science.nasa.gov/missions/hubble/nasas-hubble-shows-milky-way-is-destined-for-head-on-collision-with-andromeda-galaxy/', updated: 'مقال يعود إلى 2012، وفي صفحته ملاحظة محرر لاحقة تذكر أن رصدات هابل وغايا الأحدث «تلقي شكاً» في يقين التصادم', accessed: ACC },
    'eso-eht-sgra': { org: 'ESO — European Southern Observatory', title: 'Astronomers reveal first image of the black hole at the heart of our galaxy', url: 'https://www.eso.org/public/news/eso2208-eht-mw/', updated: 'إعلان 12 May 2022', accessed: ACC },
    'eso-s2-2020': { org: 'ESO — European Southern Observatory', title: 'ESO Telescope Sees Star Dance Around Supermassive Black Hole, Proves Einstein Right', url: 'https://www.eso.org/public/news/eso2006/', updated: 'نُشر 16 April 2020', accessed: ACC },
    'eht-m87-2019': { org: 'Event Horizon Telescope collaboration', title: 'Press Release (April 10, 2019): Astronomers Capture First Image of a Black Hole', url: 'https://eventhorizontelescope.org/press-release-april-10-2019-astronomers-capture-first-image-black-hole', updated: 'نُشر 10 April 2019', accessed: ACC },
    'arxiv-cygx1-2021': { org: 'Miller-Jones et al. — arXiv / Science', title: 'Cygnus X-1 contains a 21-solar mass black hole — Implications for massive star winds', url: 'https://arxiv.org/abs/2102.09091v1', updated: 'arXiv v1 قُدّمت 18 February 2021 (ونُشرت في Science بحسب الـDOI)', accessed: ACC },
    'nasa-carina-2007': { org: 'NASA Science (Hubble)', title: 'The Carina Nebula: Star Birth in the Extreme', url: 'https://science.nasa.gov/asset/hubble/the-carina-nebula-star-birth-in-the-extreme/', updated: 'إصدار 24 April 2007', accessed: ACC }
  };
  S['nasa-m31-collision'].updatedEn = 'A 2012 article; its page carries a later editor\u2019s note saying newer Hubble and Gaia observations \u201Ccast doubt\u201D on the certainty of the collision';
  S['eso-eht-sgra'].updatedEn = 'Announced 12 May 2022';
  S['eso-s2-2020'].updatedEn = 'Published 16 April 2020';
  S['eht-m87-2019'].updatedEn = 'Published 10 April 2019';
  S['arxiv-cygx1-2021'].updatedEn = 'arXiv v1 submitted 18 February 2021 (published in Science, per the DOI)';
  S['nasa-carina-2007'].updatedEn = 'Released 24 April 2007';
  D.meta.noteEn = 'Expanded edition: planets, moons, dwarf planets, nebulae, black holes and missions, all with documented sources. No entry is shown unless it has been verified. The content is not updated automatically; the verification date is shown in each entry.';
  Object.keys(S).forEach(function (k) { D.sources[k] = S[k]; });

  function F(ar, en, value, valueEn, src, kind, o) {
    var f = { ar: ar, en: en, value: value, unit: '', src: src, kind: kind };
    if (valueEn != null) f.valueEn = valueEn;
    if (o) for (var k in o) f[k] = o[k];
    return f;
  }
  function N(ar, en, value, unit, unitEn, src, kind, o) {
    var f = { ar: ar, en: en, value: value, unit: unit, unitEn: unitEn, src: src, kind: kind };
    if (o) for (var k in o) f[k] = o[k];
    return f;
  }

  /* ---------- ترجمة الحقول الموجودة (valueEn / noteEn) حسب اسم الحقل العربي ---------- */
  var EN = {
    andromeda: {
      'النوع': ['Spiral galaxy'], 'الكوكبة': ['Andromeda'],
      'القدر الظاهري': ['3.1'],
      'الحجم الزاوي': ['About six times the apparent diameter of the full Moon'],
      'ميل المجرة': ['About 77° relative to our line of sight'],
      'نجوم حلّلها هابل': ['About 200 million stars in the 2025 panorama (a fraction of the total)'],
      'وصف القرص المصوَّر': ['A stretch of the disk 61,000 light-years long', 'Describes part of the disk as the page states it; it is not the galaxy’s total diameter.']
    },
    sgra: {
      'الكتلة': ['About 4 million times the Sun’s mass'], 'الموقع': ['Centre of the Milky Way'], 'التصنيف': ['Supermassive black hole'],
      'الرصد': ['Image released by the EHT collaboration on 12 May 2022: a dark shadow surrounded by a bright ring-like structure'],
      'طبيعة الحلقة': ['Glowing gas whose light is bent by the black hole’s gravity'],
      'الأدلة': ['NSF describes the image as “overwhelming evidence” that the object is a black hole']
    },
    m87: {
      'الكتلة': ['About 6.5 billion times the Sun’s mass'], 'المجرة المضيفة': ['M87 (elliptical galaxy)'],
      'الصورة الأولى': ['10 April 2019 — Event Horizon Telescope (EHT)'],
      'تلسكوبات EHT': ['8 ground-based radio telescopes'],
      'مراصد NASA المرافقة': ['Chandra, NuSTAR, Swift and Fermi']
    },
    'cygnus-x1': {
      'الكوكبة': ['Cygnus'], 'النجم الرفيق': ['A massive blue star from which the black hole pulls material'],
      'الدوران': ['Very close to the maximum possible; the event horizon spins more than 800 times per second'],
      'المسافة عن الأرض': [null, 'Measured with the VLBA technique, according to the page.']
    },
    'orion-nebula': {
      'الكوكبة': ['Orion (below Orion’s Belt)'], 'النوع': ['Nebula'],
      'تشكّل النجوم': ['The closest large star-forming region to Earth'],
      'ذات شبه المنحرف': ['Four massive young stars in the bright centre'],
      'لوحة هابل': ['From 520 exposures, more than one billion pixels'],
      'المسافة عن الأرض': [null, 'NASA estimate; estimates may differ between sources.']
    },
    'carina-nebula': {
      'الكوكبة': ['Carina, in the southern sky'], 'النوع': ['Diffuse emission nebula and stellar nursery'],
      'نجومه الضخمة': ['At least 12 stars of 50–100 solar masses'],
      'الاكتشاف': ['Nicolas Louis de Lacaille, 1752']
    },
    'crab-nebula': {
      'النوع': ['Supernova remnant'], 'سنة الانفجار': ['1054 CE (4 July 1054)'],
      'الكتلة الأصلية للنجم': ['About 10 times the Sun’s mass'],
      'البولسار': ['A neutron star spinning about 30 times per second'],
      'الكوكبة': ['Taurus'],
      'المسافة عن الأرض': [null, 'The page also gives 2.0 kiloparsecs.']
    },
    'helix-nebula': {
      'النوع': ['Planetary nebula'], 'الكوكبة': ['Aquarius'],
      'البنية': ['Looks like a doughnut; new evidence points to two gas disks that are nearly perpendicular', 'A research inference, not a direct observation.'],
      'المسافة عن الأرض': [null, 'The page also gives 213 parsecs.']
    }
  };

  /* ---------- حقائق جديدة ---------- */
  var ADD = {
    andromeda: [
      F('أول ذكر معروف', 'Earliest known report', 'ورد في «كتاب الكواكب الثابتة» للفلكي الفارسي عبد الرحمن الصوفي عام 964م', 'In “The Book of Fixed Stars” by the Persian astronomer Abd al-Rahman al-Sufi, in the year 964', 'nasa-m31', 'statement', { note: 'تذكر الصفحة أنه «أول تقرير معروف» بهذا الجرم.', noteEn: 'The page calls it “the first known report” of the object.' }),
      F('أفضل وقت للرصد', 'Best time to observe', 'شهر نوفمبر', 'November', 'nasa-m31', 'statement'),
      F('رؤيتها', 'Visibility', 'تُرى بالعين المجردة حتى في سماء ذات تلوث ضوئي معتدل', 'Visible to the naked eye even under moderate light pollution', 'nasa-m31', 'statement'),
      F('لوحة هابل 2025', 'Hubble panorama (2025)', 'أكثر من 600 لقطة متراكبة، وأكثر من 1,000 مدار لهابل على مدى أكثر من عشر سنوات، نحو 2.5 مليار بكسل', 'More than 600 overlapping snapshots over more than 1,000 Hubble orbits spanning over a decade; about 2.5 billion pixels', 'nasa-m31', 'measured', { note: 'تقول الصفحة إن اللوحة لا تغطي حتى نصف المجرة.', noteEn: 'The page says the panorama does not even span half of the galaxy.' }),
      F('لوحة هابل السابقة (PHAT)', 'Earlier Hubble mosaic (PHAT)', '7,398 تعريضاً في 411 اتجاهاً، نحو 1.5 مليار بكسل، وأكثر من 100 مليون نجم وآلاف العناقيد النجمية', '7,398 exposures in 411 pointings, about 1.5 billion pixels, with over 100 million stars and thousands of star clusters', 'nasa-m31', 'measured', { note: 'تذكر الصفحة عددين مختلفين للنجوم (100 مليون و200 مليون) لأنهما لوحتان مختلفتان.', noteEn: 'The page gives two different star counts (100 million and 200 million) because they describe two different mosaics.' }),
      F('المجرة التابعة M32', 'Satellite galaxy M32', 'قد تكون ما تبقّى من نواة مجرة اصطدمت بأندروميدا', 'It may be the leftover core of a galaxy that once collided with Andromeda', 'nasa-m31', 'statement', { note: 'تقوله الصفحة بصيغة الاحتمال («may be»).', noteEn: 'The page states this as a possibility (“may be”).' }),
      F('NGC 206', 'NGC 206', 'أبرز سحابة نجوم في أندروميدا', 'The most conspicuous star cloud in Andromeda', 'nasa-m31', 'statement'),
      F('الاصطدام المستقبلي بمجرتنا', 'Future collision with the Milky Way', 'تنبأت دراسة هابل (2012) بتصادم رأسي بعد نحو 4 مليارات سنة، ثم اندماج يستغرق نحو ملياري سنة إضافية ليصيرا مجرة إهليلجية واحدة', 'A 2012 Hubble study predicted a head-on collision in about 4 billion years, followed by about 2 billion more years to merge into a single elliptical galaxy', 'nasa-m31-collision', 'estimate', { note: 'تحذير مهم: تذكر الصفحة نفسها في ملاحظة محرر لاحقة أن رصدات هابل وغايا الأحدث «تلقي شكاً» في يقين هذا التصادم. فالأمر توقع علمي وليس حقيقة مؤكدة.', noteEn: 'Important caution: the page itself carries a later editor’s note saying newer Hubble and Gaia observations “cast doubt” on the certainty of this collision. It is a scientific prediction, not an established fact.' }),
      N('سرعة اقتراب أندروميدا', 'Approach speed of Andromeda', 'نحو 250,000', 'ميل في الساعة', 'miles per hour', 'nasa-m31-collision', 'estimate', { note: 'الرقم كما ورد في مقال 2012 (يعادل نحو 400,000 كم/س بتحويل تقريبي).', noteEn: 'Figure as given in the 2012 article (about 400,000 km/h by approximate conversion).' }),
      F('هل ستتصادم النجوم؟', 'Will the stars collide?', 'لا؛ فالنجوم متباعدة جداً، لكن مداراتها ستُعاد صياغتها. وتقول المقالة إن الأرض والمجموعة الشمسية «ليستا في خطر التدمير»', 'No: stars are so far apart that they will not hit each other, though their orbits will be reshuffled. The article says Earth and the Solar System are “in no danger of being destroyed”', 'nasa-m31-collision', 'statement')
    ],
    sgra: [
      F('الحجم الظاهر في السماء', 'Apparent size in the sky', 'يبدو بحجم «دونات على القمر» تقريباً', 'About the same size in the sky as a doughnut on the Moon', 'eso-eht-sgra', 'statement'),
      F('زمن رصد الصورة', 'Observing campaign', 'رُصد عدة ليالٍ في 2017، وجُمعت البيانات ساعات متواصلة', 'Observed on multiple nights in 2017, with data collected for many hours in a row', 'eso-eht-sgra', 'measured'),
      F('عدد المراصد (2017)', 'Observatories (2017)', 'ثمانية مراصد راديوية', 'Eight radio observatories', 'eso-eht-sgra', 'statement', { note: 'تذكر الصفحة أن ثلاثة مراصد أخرى انضمت إلى الشبكة لاحقاً: تلسكوب غرينلاند وNOEMA وتلسكوب جامعة أريزونا 12 متراً.', noteEn: 'The page notes that three more were added later: the Greenland Telescope, NOEMA and the UArizona 12-meter Telescope.' }),
      F('سرعة غازه', 'Speed of the gas around it', 'يكمل الغاز حوله دورة في دقائق فقط، ويتحرك بسرعة تقارب سرعة الضوء', 'Gas around it completes an orbit in mere minutes, moving nearly as fast as light', 'eso-eht-sgra', 'statement', { note: 'بالمقارنة: حول M87* يحتاج الغاز إلى أيام أو أسابيع للدوران.', noteEn: 'By comparison, around M87* the gas takes days to weeks to orbit.' }),
      F('المقارنة بـ M87*', 'Compared with M87*', 'أصغر وأقل كتلة من M87* بأكثر من ألف مرة', 'More than a thousand times smaller and less massive than M87*', 'eso-eht-sgra', 'statement'),
      F('كيف صُنعت الصورة', 'How the image was made', 'متوسط عدة صور استُخلصت من البيانات؛ عمل أكثر من 300 باحث من 80 معهداً وخلال خمس سنوات', 'An average of several images extracted from the data; more than 300 researchers from 80 institutes worked on it over five years', 'eso-eht-sgra', 'statement'),
      F('النجم S2', 'The star S2', 'يدور حول القوس A* مرة كل 16 سنة', 'Orbits Sagittarius A* once every 16 years', 'eso-s2-2020', 'measured'),
      N('أقرب اقتراب للنجم S2', 'Closest approach of S2', 'أقل من 20 مليار', 'كم', 'km', 'eso-s2-2020', 'measured', { valueEn: 'Less than 20 billion', note: 'تصفه ESO بأنه نحو 120 ضعف المسافة بين الشمس والأرض.', noteEn: 'ESO describes this as about 120 times the Sun–Earth distance.' }),
      F('سرعة S2 عند أقرب نقطة', 'Speed of S2 at closest approach', 'نحو ثلاثة بالمئة من سرعة الضوء', 'Almost three percent of the speed of light', 'eso-s2-2020', 'measured'),
      F('ما أثبتته ملاحظات S2', 'What S2 observations showed', 'رُصد «مبادرة شوارتزشيلد» التي تنبأت بها النسبية العامة، فتبدو المدارات على شكل وردة', 'Schwarzschild precession, predicted by general relativity, was detected, making the orbit rosette-shaped', 'eso-s2-2020', 'measured', { note: 'نحو 27 سنة من الرصد وأكثر من 330 قياساً بأجهزة GRAVITY وSINFONI وNACO على التلسكوب الكبير جداً (VLT).', noteEn: 'About 27 years of observations and more than 330 measurements with the GRAVITY, SINFONI and NACO instruments on ESO’s Very Large Telescope.' })
    ],
    m87: [
      F('حجم أفق الحدث', 'Size of the event horizon', 'أصغر من الظل الذي يرسمه بنحو 2.5 مرة، ويمتد أقل بقليل من 40 مليار كم', 'Roughly 2.5 times smaller than the shadow it casts, and just under 40 billion km across', 'eht-m87-2019', 'estimate'),
      F('ما هو الظل؟', 'What is the shadow?', 'ينتج عن انحناء الجاذبية للضوء وأسره قرب أفق الحدث؛ وحجمه يتبع كتلة الثقب، وبه قُدّرت الكتلة', 'It comes from gravity bending and capturing light near the event horizon; its size tracks the black hole’s mass, which is how the mass was estimated', 'eht-m87-2019', 'statement'),
      F('الدقة', 'Resolution', 'طول موجي 1.3 ملم ودقة نحو 20 ميكرو ثانية قوسية، تكفي لقراءة جريدة في نيويورك من مقهى في باريس', 'A wavelength of 1.3 mm and about 20 micro-arcseconds, enough to read a newspaper in New York from a sidewalk café in Paris', 'eht-m87-2019', 'measured'),
      F('البيانات والنشر', 'Data and publication', 'جُمعت في حملة عالمية عام 2017، وأُعلنت النتائج في 6 أوراق بمجلة The Astrophysical Journal Letters', 'Collected in a global campaign in 2017; the results were announced in six papers in The Astrophysical Journal Letters', 'eht-m87-2019', 'statement', { note: 'شاركت 13 مؤسسة شريكة بحسب الصفحة.', noteEn: 'Thirteen partner institutions took part, according to the page.' })
    ],
    'cygnus-x1': [
      N('الكتلة (دراسة 2021)', 'Mass (2021 study)', '21.2 ± 2.2', 'ضعف كتلة الشمس', 'solar masses', 'arxiv-cygx1-2021', 'estimate', { note: 'أعلى من القياسات السابقة بحسب الملخص، وتختلف عن 14.8 الواردة في صفحة Chandra (2011).', noteEn: 'Higher than earlier measurements according to the abstract, and different from the 14.8 on the Chandra page (2011).' }),
      N('المسافة (دراسة 2021)', 'Distance (2021 study)', '2.22 (+0.18 / −0.17)', 'كيلوبارسك', 'kiloparsecs', 'arxiv-cygx1-2021', 'estimate', { note: 'قيست بالفلك الراديوي الدقيق؛ تحويل تقريبي ≈ 7,200 سنة ضوئية (محسوب هنا، وليس رقماً منقولاً).', noteEn: 'Measured with radio astrometry; approximate conversion ≈ 7,200 light-years (computed here, not copied from the source).' })
    ],
    'orion-nebula': [
      F('رؤيته', 'Visibility', 'يُرى بالعين المجردة، وأفضل رصد له في يناير', 'Can be spotted with the naked eye; best observed in January', 'nasa-m42', 'statement'),
      F('القرص الغباري', 'Dusty disks', 'تشبه الأقراص الغبارية فيه القرص الذي تكوّنت منه المجموعة الشمسية «على الأرجح» قبل نحو 4.5 مليار سنة', 'Its protoplanetary disks resemble the disk from which the Solar System “probably formed” about 4.5 billion years ago', 'nasa-m42', 'statement')
    ],
    'carina-nebula': [
      N('عرض المنطقة المركزية المصورة', 'Width of the imaged central region', 'نحو 50', 'سنة ضوئية', 'light-years', 'nasa-carina-2007', 'measured', { note: 'تقول الصفحة أيضاً إن الصورة تبلغ نحو 25 دقيقة قوسية (53 سنة ضوئية).', noteEn: 'The page also says the image spans about 25 arcminutes (53 light-years).' }),
      F('عمود الهيدروجين', 'Hydrogen pillar', 'عمود من الهيدروجين البارد ارتفاعه نحو سنة ضوئية واحدة', 'A cold hydrogen pillar approximately one light-year tall', 'nasa-carina-2007', 'measured'),
      F('إيتا كارينا', 'Eta Carinae', 'يحيط به فصّان ضخمان من الغاز والغبار', 'It is surrounded by two billowing lobes of gas and dust', 'nasa-carina-2007', 'statement'),
      F('التسمية الفهرسية', 'Catalogue name', 'NGC 3372', 'NGC 3372', 'nasa-carina-2007', 'statement'),
      F('صورة هابل 2007', 'Hubble image (2007)', 'مجمّعة من 48 إطاراً بالكاميرا المتقدمة للمسح (ACS)، التُقطت بين مارس ويوليو 2005', 'Assembled from 48 frames from the Advanced Camera for Surveys, taken March–July 2005', 'nasa-carina-2007', 'statement')
    ],
    'crab-nebula': [],
    'helix-nebula': [
      F('قربه من الأرض', 'Closeness', 'أحد أقرب السدم الكوكبية إلى الأرض', 'One of the closest planetary nebulae to Earth', 'nasa-helix', 'statement'),
      F('حجم الصورة', 'Image size', 'نحو 287 دقيقة قوسية (5.6 سنة ضوئية أو 1.7 فرسخ فلكي)', 'Roughly 287 arcminutes (5.6 light-years or 1.7 parsecs) across', 'nasa-helix', 'measured', { note: 'احتاج التقاط الجرم كله إلى تلسكوبين: هابل ورصد أرضي (تلسكوب Cerro Tololo).', noteEn: 'Two telescopes were needed to capture the whole object: Hubble and a ground-based telescope (Cerro Tololo).' }),
      F('زمن التعريض', 'Exposure time', 'نحو 4.5 ساعات بكاميرا ACS في هابل', 'About 4.5 hours with Hubble’s ACS camera', 'nasa-helix', 'measured', { note: 'الرصد الأرضي في 17–18 سبتمبر 2003.', noteEn: 'The ground-based observation took place on 17–18 September 2003.' })
    ]
  };

  /* ---------- تحديث النصوص التمهيدية ---------- */
  var INTRO = {
    andromeda: {
      ar: 'قدرها الظاهري 3.1، وحجمها الزاوي نحو ستة أضعاف قطر البدر، ومحورها مائل نحو 77° بالنسبة لخط نظرنا. حلّل هابل نحو 200 مليون نجم في لوحة 2025، وهو جزء بسيط من مجموع نجومها بحسب NASA. تتضمن تاريخ المجرة اندماجات مع مجرات تابعة أصغر، وقد يكون القزم M32 بقايا نواة مجرة اصطدمت بأندروميدا (بصيغة الاحتمال في المصدر). أما التصادم المستقبلي مع مجرتنا فتنبأت به دراسة هابل 2012 بعد نحو 4 مليارات سنة، لكن الصفحة نفسها تذكر أن رصدات أحدث لهابل وغايا تلقي شكاً في اليقين به، فنعرضه توقعاً لا حقيقة.',
      en: 'Apparent magnitude 3.1; angular size about six times the full Moon; tilted about 77° to our line of sight. Hubble resolved about 200 million stars in its 2025 panorama — a fraction of the total, according to NASA. The galaxy’s history includes mergers with smaller satellite galaxies, and the dwarf M32 may be the leftover core of a galaxy that collided with Andromeda (stated as a possibility). A 2012 Hubble study predicted a collision with the Milky Way in about 4 billion years, but the same page notes that newer Hubble and Gaia observations cast doubt on its certainty, so it is shown here as a prediction, not a fact.'
    },
    'cygnus-x1': {
      ar: 'بحسب صفحة Chandra يدور الثقب بمعدل قريب جداً من أقصى معدل ممكن، وأفق حدثه يدور أكثر من 800 مرة في الثانية. القيم الرئيسية أعلاه من دراسات منشورة عام 2011. وقد راجعنا ملخص دراسة أحدث (Science، 2021) تعطي كتلة 21.2 ± 2.2 ضعف كتلة الشمس ومسافة 2.22 كيلوبارسك، وأضفناها كحقلين مستقلين لأن الأرقام تختلف عن أرقام 2011.',
      en: 'The Chandra page says the black hole spins at very close to its maximum rate, with its event horizon turning more than 800 times per second. The main values above come from studies published in 2011. We also reviewed the abstract of a newer study (Science, 2021) giving 21.2 ± 2.2 solar masses and a distance of 2.22 kiloparsecs; it is added as separate fields because the numbers differ from the 2011 ones.'
    }
  };
  var CONFLICT = {
    'cygnus-x1': {
      'الكتلة': ['دراسة 2021 (Science) تعطي 21.2 ± 2.2 ضعف كتلة الشمس', 'A 2021 study (Science) gives 21.2 ± 2.2 solar masses'],
      'المسافة عن الأرض': ['دراسة 2021 (Science) تعطي 2.22 كيلوبارسك (≈ 7,200 سنة ضوئية)', 'A 2021 study (Science) gives 2.22 kiloparsecs (≈ 7,200 light-years)']
    }
  };


  /* ---------- مواضيع «تفاصيل أوسع» (مبنية فقط على الحقائق الموثّقة أعلاه) ---------- */
  function M(hAr, hEn, pAr, pEn) { return { h: { ar: hAr, en: hEn }, p: { ar: pAr, en: pEn } }; }
  var MORE = {
    sgra: [
      M('ما هو القوس A*؟', 'What is Sagittarius A*?', 'ثقب أسود فائق الكتلة في مركز مجرة درب التبانة، كتلته نحو 4 ملايين ضعف كتلة الشمس، ويبعد عنا نحو 27,000 سنة ضوئية.', 'A supermassive black hole at the centre of the Milky Way, with a mass of about 4 million Suns, roughly 27,000 light-years from us.'),
      M('كيف صُوِّر؟', 'How was it imaged?', 'كشف تعاون تلسكوب أفق الحدث (EHT) صورته في 12 مايو 2022. رُصد في عدة ليالٍ من عام 2017 بثمانية مراصد راديوية، ثم استُخلصت الصورة بمتوسط عدة صور، وعمل عليها أكثر من 300 باحث من 80 معهداً خلال خمس سنوات. يبدو في السماء بحجم «دونات على القمر» تقريباً. الحلقة المضيئة هي غاز متوهج يتشوّه ضوؤه بفعل جاذبية الثقب، والبقعة المظلمة في وسطها هي ظله.', 'The Event Horizon Telescope (EHT) collaboration revealed its image on 12 May 2022. It was observed on several nights in 2017 with eight radio observatories, and the picture was extracted as an average of several images by more than 300 researchers from 80 institutes over five years. In the sky it looks about as big as a doughnut on the Moon. The bright ring is glowing gas whose light is bent by the black hole’s gravity, and the dark patch in the middle is its shadow.'),
      M('النجم S2 واختبار النسبية', 'The star S2 and a test of relativity', 'يدور النجم S2 حول القوس A* مرة كل 16 سنة، ويقترب منه إلى أقل من 20 مليار كم (نحو 120 ضعف المسافة بين الشمس والأرض) بسرعة تقارب ثلاثة بالمئة من سرعة الضوء. وبعد نحو 27 سنة من الرصد رُصدت «مبادرة شوارتزشيلد» التي تنبأت بها النسبية العامة.', 'The star S2 orbits Sagittarius A* once every 16 years, coming within 20 billion km of it (about 120 times the Sun–Earth distance) at almost three percent of the speed of light. After about 27 years of observations, Schwarzschild precession, predicted by general relativity, was detected.'),
      M('هادئ لكنه سريع', 'Small but fast', 'يكمل الغاز حوله دورة في دقائق فقط ويتحرك بسرعة تقارب سرعة الضوء، بينما يحتاج الغاز حول M87* إلى أيام أو أسابيع. فالقوس A* أصغر وأقل كتلة من M87* بأكثر من ألف مرة.', 'Gas around it completes an orbit in just minutes at nearly the speed of light, while gas around M87* takes days to weeks. Sagittarius A* is more than a thousand times smaller and less massive than M87*.')
    ],
    m87: [
      M('ما هو M87*؟', 'What is M87*?', 'ثقب أسود هائل في قلب المجرة الإهليلجية M87، كتلته نحو 6.5 مليار ضعف كتلة الشمس، ويبعد نحو 55 مليون سنة ضوئية.', 'A giant black hole at the heart of the elliptical galaxy M87, with a mass of about 6.5 billion Suns, around 55 million light-years away.'),
      M('أول صورة لثقب أسود', 'The first image of a black hole', 'أعلن تعاون EHT صورته في 10 أبريل 2019 في 6 أوراق بمجلة The Astrophysical Journal Letters، من بيانات حملة عالمية عام 2017 بثمانية تلسكوبات راديوية. بطول موجي 1.3 ملم ودقة نحو 20 ميكرو ثانية قوسية، وهي دقة تكفي لقراءة جريدة في نيويورك من مقهى في باريس.', 'The EHT collaboration announced it on 10 April 2019 in six papers in The Astrophysical Journal Letters, using data from a 2017 global campaign with eight radio telescopes. With a 1.3 mm wavelength and about 20 micro-arcseconds of resolution, it could read a newspaper in New York from a sidewalk café in Paris.'),
      M('الظل وأفق الحدث', 'The shadow and the event horizon', 'ينتج الظل عن انحناء الجاذبية للضوء وأسره قرب أفق الحدث، ويتبع حجمه كتلة الثقب، وبه قُدّرت الكتلة. وأفق الحدث أصغر من الظل بنحو 2.5 مرة، ويمتد أقل بقليل من 40 مليار كم.', 'The shadow comes from gravity bending and capturing light near the event horizon; its size tracks the black hole’s mass, which is how the mass was estimated. The event horizon is roughly 2.5 times smaller than the shadow and spans just under 40 billion km.'),
      M('مراصد أخرى', 'Other observatories', 'رافقت الحملةَ مراصدُ ناسا Chandra وNuSTAR وSwift وFermi.', 'NASA’s Chandra, NuSTAR, Swift and Fermi observatories accompanied the campaign.')
    ],
    'cygnus-x1': [
      M('ما هو العوّاء X-1؟', 'What is Cygnus X-1?', 'ثقب أسود نجمي الكتلة في كوكبة الدجاجة (Cygnus)، يسحب مادة من نجم أزرق ضخم مرافق له. هذا هو ما تذكره صفحة Chandra.', 'A stellar-mass black hole in the constellation Cygnus that pulls material from a massive blue companion star, as described on the Chandra page.'),
      M('دوران سريع جداً', 'An extremely fast spin', 'تقول Chandra إن دوران الثقب قريب جداً من الحد الأقصى الممكن، وإن أفق حدثه يدور أكثر من 800 مرة في الثانية.', 'Chandra says the black hole spins at very close to the maximum possible rate, with its event horizon turning more than 800 times per second.'),
      M('أرقام تغيّرت', 'Numbers that changed', 'القيم الرئيسية في الصفحة (14.8 كتلة شمسية، ونحو 6,070 سنة ضوئية) من دراسات 2011. ودراسة أحدث في Science عام 2021 تعطي كتلة 21.2 ± 2.2 ضعف كتلة الشمس ومسافة 2.22 كيلوبارسك. نعرض الرقمين بوضوح لأن العلماء يحسّنون القياسات مع الزمن.', 'The main values on this page (14.8 solar masses and about 6,070 light-years) come from 2011 studies. A newer study in Science (2021) gives 21.2 ± 2.2 solar masses and 2.22 kiloparsecs. We show both because scientists refine measurements over time.')
    ],
    andromeda: [
      M('أقرب مجرة لولبية كبيرة', 'The nearest large spiral galaxy', 'أندروميدا (M31) مجرة لولبية تبعد نحو 2.5 مليون سنة ضوئية في كوكبة المرأة المسلسلة. قدرها الظاهري 3.1، وتُرى بالعين المجردة، وحجمها في السماء نحو ستة أضعاف قطر البدر. أفضل وقت لرصدها شهر نوفمبر.', 'Andromeda (M31) is a spiral galaxy about 2.5 million light-years away in the constellation Andromeda. Its apparent magnitude is 3.1, it is visible to the naked eye, and it spans about six times the width of the full Moon. November is the best time to see it.'),
      M('كيف نعرف عنها؟', 'How we know about it', 'أول تقرير معروف بها في «كتاب الكواكب الثابتة» لعبد الرحمن الصوفي عام 964م. وصوّرها هابل في لوحات ضخمة: لوحة 2025 تتجاوز 600 لقطة ونحو 2.5 مليار بكسل وحلّلت نحو 200 مليون نجم، وكانت لوحة PHAT السابقة بنحو 1.5 مليار بكسل وأكثر من 100 مليون نجم.', 'The first known report of it is in al-Sufi’s “Book of Fixed Stars” in 964. Hubble has imaged it in giant mosaics: the 2025 panorama has more than 600 snapshots and about 2.5 billion pixels and resolved about 200 million stars, while the earlier PHAT mosaic had about 1.5 billion pixels and over 100 million stars.'),
      M('جاراتها ومجرتها', 'Its neighbours', 'من مجراتها التابعة M32، وقد تكون ما تبقّى من نواة مجرة اصطدمت بأندروميدا (بصيغة الاحتمال). وفيها سحابة النجوم NGC 206.', 'Its satellite galaxies include M32, which may be the leftover core of a galaxy that once collided with Andromeda (stated as a possibility). It also contains the star cloud NGC 206.'),
      M('مصير مشترك مع مجرتنا؟', 'A shared fate with our galaxy?', 'تنبأت دراسة لهابل (2012) بأن أندروميدا ومجرتنا ستتصادمان بعد نحو 4 مليارات سنة، ثم تندمجان خلال نحو ملياري سنة إضافية في مجرة إهليلجية. لكن ناسا تضيف أن رصدات أحدث تلقي شكاً في اليقين بذلك، فهو توقع علمي وليس حقيقة مؤكدة. وحتى لو حدث فالنجوم متباعدة جداً فلن تصطدم ببعضها.', 'A 2012 Hubble study predicted that Andromeda and our galaxy would collide in about 4 billion years and merge over about 2 billion more into an elliptical galaxy. NASA adds that newer observations cast doubt on its certainty, so it is a scientific prediction, not an established fact. Even if it happens, the stars are so far apart that they would not hit each other.')
    ],
    'orion-nebula': [
      M('أقرب حاضنة نجوم كبيرة', 'The nearest big stellar nursery', 'سديم الجبار (M42) تحت حزام الجبار، على بعد نحو 1,500 سنة ضوئية، وهو أقرب منطقة كبيرة لتشكّل النجوم إلى الأرض. يُرى بالعين المجردة، وأفضل رصد له في يناير، وقدره الظاهري 4.0.', 'The Orion Nebula (M42) lies below Orion’s Belt, about 1,500 light-years away, and is the closest large star-forming region to Earth. It is visible to the naked eye, best observed in January, with an apparent magnitude of 4.0.'),
      M('النجوم والأقراص', 'Stars and disks', 'في وسطه الساطع أربعة نجوم شابة ضخمة تُعرف بذات شبه المنحرف. وفيه أقراص غبارية حول نجوم وليدة، تشبه القرص الذي تكوّنت منه مجموعتنا الشمسية «على الأرجح» قبل نحو 4.5 مليار سنة.', 'Its bright centre holds four massive young stars known as the Trapezium. It also contains dusty disks around newborn stars that resemble the disk from which our Solar System “probably formed” about 4.5 billion years ago.'),
      M('صورة هابل', 'Hubble’s view', 'لوحة هابل مركّبة من 520 تعريضاً وتتجاوز مليار بكسل.', 'Hubble’s mosaic was assembled from 520 exposures and exceeds one billion pixels.')
    ],
    'carina-nebula': [
      M('سديم ضخم في الجنوب', 'A giant nebula in the south', 'سديم كارينا (NGC 3372) سديم انبعاثي منتشر في كوكبة القاعدة، وهو حاضنة نجوم تبعد نحو 7,500 سنة ضوئية وتمتد نحو 300 سنة ضوئية. اكتشفه نيكولا لويس دو لاكاي عام 1752.', 'The Carina Nebula (NGC 3372) is a diffuse emission nebula and stellar nursery in the constellation Carina, about 7,500 light-years away and roughly 300 light-years across. Nicolas Louis de Lacaille discovered it in 1752.'),
      M('نجوم ضخمة', 'Massive stars', 'يضم 12 نجماً على الأقل بكتلة 50 إلى 100 ضعف كتلة الشمس، ومنها إيتا كارينا التي يحيط بها فصّان ضخمان من الغاز والغبار.', 'It contains at least 12 stars of 50 to 100 solar masses, including Eta Carinae, which is surrounded by two billowing lobes of gas and dust.'),
      M('لوحة هابل 2007', 'Hubble’s 2007 image', 'صورة مجمّعة من 48 إطاراً بالكاميرا المتقدمة للمسح، التُقطت بين مارس ويوليو 2005. تغطي منطقته المركزية بعرض نحو 50 سنة ضوئية، وفيها عمود هيدروجين بارد ارتفاعه نحو سنة ضوئية.', 'An image assembled from 48 frames from the Advanced Camera for Surveys, taken between March and July 2005. It covers the central region about 50 light-years wide and shows a cold hydrogen pillar about one light-year tall.')
    ],
    'crab-nebula': [
      M('بقايا انفجار عام 1054', 'The remains of a 1054 explosion', 'سديم السرطان بقايا مستعر أعظم انفجر عام 1054م (4 يوليو 1054) في كوكبة الثور، على بعد نحو 6,500 سنة ضوئية. كان النجم الأصلي نحو 10 أضعاف كتلة الشمس.', 'The Crab Nebula is the remnant of a supernova that exploded in 1054 CE (4 July 1054) in the constellation Taurus, about 6,500 light-years away. The original star was about 10 times the mass of the Sun.'),
      M('قلب نابض', 'A beating heart', 'في مركزه نجم نيوتروني يدور نحو 30 مرة في الثانية، وتبلغ المنطقة التي صوّرها هابل نحو 3.0 سنوات ضوئية.', 'At its centre is a neutron star spinning about 30 times per second, and the region Hubble imaged is about 3.0 light-years wide.')
    ],
    'helix-nebula': [
      M('سديم كوكبي قريب', 'A nearby planetary nebula', 'سديم الحلزون في كوكبة الدلو على بعد نحو 690 سنة ضوئية، وهو أحد أقرب السدم الكوكبية إلى الأرض.', 'The Helix Nebula in Aquarius is about 690 light-years away and is one of the closest planetary nebulae to Earth.'),
      M('شكله', 'Its shape', 'يبدو كالكعكة، لكن دليلاً جديداً يشير إلى قرصين غازيين متعامدين تقريباً (استنتاج بحثي لا رصد مباشر). ويبلغ عرض الصورة نحو 5.6 سنة ضوئية.', 'It looks like a doughnut, but new evidence points to two nearly perpendicular gas disks (a research inference, not a direct observation). The image is about 5.6 light-years across.'),
      M('كيف صُوِّر؟', 'How it was imaged', 'احتاج التقاط الجرم كله إلى هابل (كاميرا ACS بنحو 4.5 ساعات تعريض) ورصد أرضي من تلسكوب Cerro Tololo في 17–18 سبتمبر 2003.', 'Capturing the whole object took Hubble (the ACS camera, about 4.5 hours of exposure) plus a ground-based observation from Cerro Tololo on 17–18 September 2003.')
    ]
  };

  /* ---------- مقارنات الحجم والمقياس (أرقام محسوبة هنا من مصادر الموسوعة؛ التحويلات معروفة) ---------- */
  function C(ar, en) { return { ar: ar, en: en }; }
  var COMPARE = {
    sgra: [
      C('نصف قطر أفق حدثه (نحو 12 مليون كم، محسوب) يعني أن قطره نحو 24 مليون كم، أي نحو 17 ضعف قطر الشمس. ويتسع بالكامل داخل مدار عطارد، فنصف قطره نحو خُمس متوسط بعد عطارد عن الشمس (57.9 مليون كم).', 'Its event horizon radius (about 12 million km, computed) means a diameter of about 24 million km, roughly 17 times the Sun’s diameter. It would fit entirely inside Mercury’s orbit: its radius is about one fifth of Mercury’s average distance from the Sun (57.9 million km).'),
      C('كتلته نحو 4 ملايين ضعف كتلة الشمس، والشمس نفسها نحو 333,000 ضعف كتلة الأرض.', 'Its mass is about 4 million Suns, and the Sun itself is about 333,000 Earth masses.'),
      C('الضوء القادم من مركز مجرتنا يحتاج نحو 27,000 سنة ليصل إلينا.', 'Light from the centre of our galaxy takes about 27,000 years to reach us.')
    ],
    m87: [
      C('قطر أفق حدثه نحو 38 إلى 40 مليار كم، أي أكثر من 4 أضعاف قطر مدار نبتون (نحو 9 مليارات كم)، ونحو 250 إلى 270 ضعف المسافة بين الأرض والشمس.', 'Its event horizon is about 38 to 40 billion km across, more than 4 times the diameter of Neptune’s orbit (about 9 billion km) and roughly 250 to 270 times the Earth–Sun distance.'),
      C('كتلته نحو 1,600 ضعف كتلة القوس A* في مركز مجرتنا.', 'Its mass is roughly 1,600 times that of Sagittarius A* at the centre of our galaxy.')
    ],
    'cygnus-x1': [
      C('كل هذه الكتلة (نحو 15 إلى 21 ضعف كتلة الشمس بحسب الدراستين) تتركّز داخل أفق حدث قطره نحو 87 إلى 125 كم فقط، أي أقل من 1% من قطر الأرض (12,756 كم).', 'All of this mass (about 15 to 21 Suns, depending on the study) is packed inside an event horizon only about 87 to 125 km across, less than 1% of Earth’s diameter (12,756 km).'),
      C('كتلة 21 شمساً تعادل نحو 7 ملايين ضعف كتلة الأرض.', 'The mass of 21 Suns equals about 7 million Earth masses.')
    ],
    andromeda: [
      C('تبعد أندروميدا نحو 2.5 مليون سنة ضوئية، أي نحو 93 ضعف بعد مركز مجرتنا عنا (27,000 سنة ضوئية). والضوء الذي نراه منها غادرها قبل نحو 2.5 مليون سنة.', 'Andromeda is about 2.5 million light-years away, roughly 93 times farther than the centre of our own galaxy (27,000 light-years). The light we see left it about 2.5 million years ago.'),
      C('المقطع المصوَّر وحده من قرصها (61,000 سنة ضوئية) أطول من ضعف المسافة بين الأرض ومركز مجرتنا.', 'The imaged stretch of its disk alone (61,000 light-years) is more than twice the distance from Earth to the centre of our galaxy.'),
      C('في سمائنا تبدو بعرض نحو ستة أضعاف قطر البدر، رغم بعدها الهائل.', 'In our sky it spans about six times the width of the full Moon.')
    ],
    'orion-nebula': [
      C('يبعد نحو 1,500 سنة ضوئية، أي نحو 1/18 من بعد مركز مجرتنا (27,000)، ونحو خُمس بعد سديم كارينا (7,500). والضوء الذي نراه غادره قبل نحو 1,500 سنة.', 'It lies about 1,500 light-years away, about 1/18 of the distance to the centre of our galaxy (27,000) and one fifth of the distance to the Carina Nebula (7,500). The light we see left it about 1,500 years ago.')
    ],
    'carina-nebula': [
      C('يمتد نحو 300 سنة ضوئية، أي نحو 54 ضعف عرض سديم الحلزون (5.6 سنة ضوئية)، ويبعد نحو 5 أضعاف بعد سديم الجبار (1,500 سنة ضوئية).', 'It stretches about 300 light-years, roughly 54 times the width of the Helix Nebula (5.6 light-years), and lies about 5 times farther away than the Orion Nebula (1,500 light-years).')
    ],
    'crab-nebula': [
      C('رأى الفلكيون انفجاره عام 1054م، لكن الضوء احتاج نحو 6,500 سنة ليصل إلينا، فالانفجار نفسه حدث قبل ذلك بنحو 6,500 سنة.', 'Astronomers saw it explode in 1054, but the light took about 6,500 years to reach us, so the explosion itself happened about 6,500 years before that.'),
      C('المنطقة المصوَّرة (نحو 3.0 سنوات ضوئية) تعادل نحو 190,000 ضعف المسافة بين الأرض والشمس، ونحو 6,300 ضعف متوسط بعد نبتون عن الشمس.', 'The imaged region (about 3.0 light-years) equals about 190,000 times the Earth–Sun distance, and about 6,300 times Neptune’s average distance from the Sun.')
    ],
    'helix-nebula': [
      C('عرضه نحو 5.6 سنة ضوئية، أي نحو 354,000 ضعف المسافة بين الأرض والشمس، ونحو 11,700 ضعف متوسط بعد نبتون عن الشمس.', 'It is about 5.6 light-years across, roughly 354,000 times the Earth–Sun distance and about 11,700 times Neptune’s average distance from the Sun.'),
      C('يبعد نحو 690 سنة ضوئية، أي أقل من نصف بعد سديم الجبار.', 'It lies about 690 light-years away, less than half the distance to the Orion Nebula.')
    ]
  };
  var COMPARE_NOTE = {
    ar: 'أرقام المقارنة محسوبة هنا من قيم الموسوعة (وجدول NASA لعطارد ونبتون والأرض والشمس)، والتحويل 1 سنة ضوئية ≈ 63,241 و.ف؛ وليست أرقاماً منقولة حرفياً من المصادر.',
    en: 'Comparison figures are computed here from the encyclopedia’s values (and the NASA fact sheet for Mercury, Neptune, Earth and the Sun), using 1 light-year ≈ 63,241 AU; they are not copied verbatim from the sources.'
  };

  D.entries.forEach(function (e) {
    var en = EN[e.id];
    (e.facts || []).forEach(function (f) {
      var t = en && en[f.ar];
      if (t) { if (t[0] != null) f.valueEn = t[0]; if (t[1] != null) f.noteEn = t[1]; }
      var c = CONFLICT[e.id] && CONFLICT[e.id][f.ar];
      if (c) { f.conflict = c[0]; f.conflictEn = c[1]; }
    });
    (e.derived || []).forEach(function (f) {
      if (e.id === 'sgra' || e.id === 'm87' || e.id === 'cygnus-x1') {
        f.noteEn = f.noteEn || 'Computed here from the approximate mass with a well-known physics formula; it is not a figure copied from the source.';
        f.formulaEn = f.formulaEn || (f.formula || '').replace('كتلة الشمس', 'solar mass').replace(/⇒/g, '⇒').replace(/كم/g, 'km').replace('r_s = 2GM/c² ≈ 2.95 km × (M / solar mass)', 'r_s = 2GM/c² ≈ 2.95 km × (M / solar mass)');
      }
    });
    if (ADD[e.id]) e.facts = (e.facts || []).concat(ADD[e.id]);
    if (INTRO[e.id]) e.introAdvanced = INTRO[e.id];
    if (MORE[e.id]) e.more = MORE[e.id];
    if (COMPARE[e.id]) { e.compare = COMPARE[e.id]; e.compareNote = COMPARE_NOTE; }
    if (e.id === 'orion-nebula') e.typeNoteEn = 'The detailed classification (emission nebula) was not verified from the adopted source; the NASA page classifies it only as a “nebula”.';
  });
})();