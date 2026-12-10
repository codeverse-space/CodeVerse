/* ==========================================================================
   CodeVerse — cv-music.js : موسيقى الموسوعة (audio/space-alexgrohl.mp3)
   - تشغيل/إيقاف + مستوى صوت، تلاشٍ داخل/خارج، تكرار ناعم.
   - لا يبدأ التشغيل إلا بعد أول تفاعل من المستخدم (سياسة المتصفح).
   - التفضيل { on, vol } يُحفظ في localStorage بالمفتاح 'cv-music' (مشترك مع الصفحة الرئيسية).
   - لا يُشغَّل مقطعان معاً: بدء الموسيقى في أي صفحة/تبويب يوقف الأخرى (BroadcastChannel)،
     والمقطعان في صفحتين منفصلتين أصلاً.
   - عند فشل تحميل الملف يظهر الزر معطَّلاً بتلميح واضح ولا يتأثر باقي الموقع.
   ========================================================================== */
(function () {
  'use strict';
  var FILE = (window.CVMusic && window.CVMusic.FILE) || 'audio/space-alexgrohl.mp3', KEY = 'cv-music';
  var st = { on: false, want: true, vol: 0.65, failed: false, pending: false };   // 0.65 = المستوى الافتراضي؛ المستخدم يعدّله فيُحفظ
  var player = window.CVMusic ? window.CVMusic.create(FILE) : null;
  var btn, lab, vol, chan = null;
  try { if (window.BroadcastChannel) chan = new BroadcastChannel('cv-music'); } catch (e) { chan = null; }

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 3, on: st.want, vol: st.vol, t: Date.now() })); } catch (e) {} }
  function ui() {
    if (!btn) return;
    btn.setAttribute('aria-pressed', st.on ? 'true' : 'false');
    btn.classList.toggle('is-on', st.on);
    if (st.failed) { lab.textContent = 'الموسيقى غير متاحة'; btn.title = 'تعذّر تحميل ' + FILE + ' — تأكد أن الملف موجود في مجلد audio'; btn.classList.add('is-error'); }
    else { lab.textContent = st.on ? 'إيقاف الموسيقى' : 'الموسيقى'; btn.title = 'تشغيل أو إيقاف الموسيقى'; btn.classList.remove('is-error'); }
  }
  function fail(why) {
    console.warn('[CodeVerse] موسيقى الموسوعة: ' + FILE + ' — ' + why);
    st.failed = true; st.on = false; st.pending = false; if (player) player.stopNow(); ui();
  }
  function start(silent) {
    if (st.on && !st.pending && silent) return;
    if (st.failed || !player) { if (!player) fail('cv-music-core.js غير محمّل'); return; }
    st.on = true; st.want = true; save(); ui();
    player.play().then(function () {
      if (!st.on) { player.stopNow(); return; }
      st.pending = false;
      if (chan) { try { chan.postMessage('playing'); } catch (e) {} }
      player.fadeTo(st.vol, 600);
    }).catch(function (e) {
      if (e && e.name === 'NotAllowedError') { st.on = st.want; st.pending = st.want; ui(); return; }   // يبقى زر «إيقاف الموسيقى» ظاهراً وتبدأ الأغنية عند أول تفاعل   // المتصفح منع التشغيل (ليس خطأ في الملف): نبقى في وضع الانتظار حتى أول تفاعل مقبول
      fail(e && e.name ? e.name : 'فشل التشغيل');
    });
  }
  function stop(keepWant) {
    st.on = false; st.pending = false;
    if (keepWant !== true) { st.want = false; save(); }
    ui();
    if (player) player.fadeTo(0, 1200, function () { if (!st.on) player.stopNow(); });
  }
  function toggle() { if (st.on) stop(); else start(); }

  function build() {
    var host = document.querySelector('.top'); if (!host) return;
    var before = document.getElementById('lang-btn');
    var wrap = document.createElement('span'); wrap.className = 'cv-music';
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'cv-music-btn'; btn.className = 'chip';
    btn.setAttribute('aria-pressed', 'false');
    var ic = document.createElement('span'); ic.setAttribute('aria-hidden', 'true'); ic.textContent = '♫ ';
    lab = document.createElement('span'); lab.textContent = 'الموسيقى';
    btn.appendChild(ic); btn.appendChild(lab);
    vol = document.createElement('input'); vol.type = 'range'; vol.min = '0'; vol.max = '1'; vol.step = '0.01'; vol.id = 'cv-music-vol';
    vol.value = String(st.vol); vol.setAttribute('aria-label', 'مستوى الصوت'); vol.title = 'مستوى الصوت';
    wrap.appendChild(btn); wrap.appendChild(vol);
    wrap.hidden = true; wrap.style.display = 'none';   // لا أزرار موسيقى في الموسوعة: الإيقاف والتشغيل من الصفحة الرئيسية فقط؛ الموسيقى تستمر هنا حسب اختيار المستخدم
    host.insertBefore(wrap, before || null);
    btn.addEventListener('click', toggle);
    vol.addEventListener('input', function () {
      st.vol = clamp(parseFloat(vol.value) || 0, 0, 1); save();
      if (st.on && player) player.setLevel(st.vol);
    });
    ui();
  }

  function init() {
    var pref = {};
    try { pref = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { pref = {}; }
    if (pref.v >= 3 && typeof pref.vol === 'number' && isFinite(pref.vol)) st.vol = clamp(pref.vol, 0, 1);   // نسخة التفضيل 2: تتجاهل القيمة القديمة 0.5
    st.want = pref.on !== false;
    build();
    if (player) player.onerror = function (err) { fail(err && err.message ? err.message : 'خطأ في الملف'); };
    if (chan) chan.onmessage = function (ev) { if (ev && ev.data === 'playing' && st.on) stop(true); };
    window.addEventListener('cv:leaving', function () { if (st.on && !st.pending && player) player.fadeTo(0, 300); });
    document.addEventListener('visibilitychange', function () {
      if (!st.on) return;
      if (!player) return;
      if (document.hidden) player.pause(); else player.resume();
    });
    if (!st.want) return;
    /* لا تنقطع الموسيقى بين الصفحات: نحاول المتابعة فور فتح الصفحة (المتصفح يسمح عادةً بعد تفاعل سابق على الموقع)،
       وإن مُنع نبقى ننتظر أي تفاعل — ونعيد الانتظار إن رفض المتصفح، فلا نتوقف عند أول محاولة فاشلة. */
    var evs = ['pointerdown', 'pointerup', 'mousedown', 'click', 'keydown', 'touchend'];
    function disarm() { evs.forEach(function (n) { document.removeEventListener(n, arm, true); }); }
    function arm(e) {
      if (!st.want || (st.on && !st.pending) || st.failed) { disarm(); return; }
      if (e.type === 'keydown' && e.key === 'Tab') return;
      if (e.target && e.target.closest && e.target.closest('#cv-music-btn,#cv-music-vol')) { disarm(); return; }
      start(true);
    }
    evs.forEach(function (n) { document.addEventListener(n, arm, true); });
    start(true);
  }
  window.CodeVerseMusic = { toggle: toggle, start: start, stop: stop, state: st };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();