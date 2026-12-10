/* CodeVerse — shared site language (ar / en). One key for every page: localStorage 'cv-enc-lang'. */
(function () {
  'use strict';
  var KEY = 'cv-enc-lang', lang = 'ar', subs = [], dict = {}, orig = new WeakMap(), busy = false;
  try { var s = localStorage.getItem(KEY); if (s === 'en' || s === 'ar') lang = s; } catch (e) {}
  var ATTRS = ['title', 'aria-label', 'alt', 'placeholder'];
  function applyDoc() {
    var d = document.documentElement; d.lang = lang;
    /* الصفحة الرئيسية تحمل data-cv-keep-rtl: يبقى تخطيطها كما هو بالعربية تماماً، ويُضبط اتجاه النص الإنجليزي بالـCSS */
    d.dir = (lang === 'ar' || d.hasAttribute('data-cv-keep-rtl')) ? 'rtl' : 'ltr';
  }
  applyDoc();
  function tr(str) { var k = str.trim(); return dict[k] != null ? str.replace(k, dict[k]) : null; }
  function walk(root) {
    if (!root || busy || !Object.keys(dict).length) return;
    busy = true;
    try {
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, nodes = [];
      while ((n = w.nextNode())) { var p = n.parentNode && n.parentNode.nodeName; if (p !== 'SCRIPT' && p !== 'STYLE') nodes.push(n); }
      nodes.forEach(function (t) {
        var o = orig.get(t);
        if (lang === 'en') {
          var cur = t.nodeValue;
          if (o && o.en === cur) return;
          var r = /[؀-ۿ]/.test(cur) ? tr(cur) : null;
          if (r != null) { orig.set(t, { ar: cur, en: r }); t.nodeValue = r; }
        } else if (o && t.nodeValue === o.en) { t.nodeValue = o.ar; orig.delete(t); }
      });
      var els = root.nodeType === 1 ? [root].concat([].slice.call(root.querySelectorAll('*'))) : [].slice.call(root.querySelectorAll('*'));
      els.forEach(function (el) {
        ATTRS.forEach(function (a) {
          if (!el.hasAttribute || !el.hasAttribute(a)) return;
          var key = '__cv_' + a, v = el.getAttribute(a);
          if (lang === 'en') {
            if (el[key] && el[key].en === v) return;
            var r = /[؀-ۿ]/.test(v) ? tr(v) : null;
            if (r != null) { el[key] = { ar: v, en: r }; el.setAttribute(a, r); }
          } else if (el[key] && el[key].en === v) { el.setAttribute(a, el[key].ar); el[key] = null; }
        });
      });
    } finally { busy = false; }
  }
  var mo = null;
  function startObs() {
    if (mo || !window.MutationObserver) return;
    mo = new MutationObserver(function (list) {
      if (lang !== 'en' || busy) return;
      list.forEach(function (m) {
        if (m.type === 'childList') m.addedNodes.forEach(function (n) { if (n.nodeType === 1) walk(n); else if (n.nodeType === 3 && n.parentNode) walk(n.parentNode); });
        else if (m.type === 'characterData' && m.target.parentNode) walk(m.target.parentNode);
        else if (m.type === 'attributes') walk(m.target);
      });
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function emit() {
    applyDoc(); walk(document.body || document.documentElement);
    subs.slice().forEach(function (f) { try { f(lang); } catch (e) {} });
    try { document.dispatchEvent(new CustomEvent('cv-lang', { detail: lang })); } catch (e) {}
  }
  var API = {
    get: function () { return lang; },
    set: function (l) {
      if (l !== 'ar' && l !== 'en') return; if (l === lang) return;
      lang = l; try { localStorage.setItem(KEY, l); } catch (e) {} emit();
    },
    toggle: function () { API.set(lang === 'ar' ? 'en' : 'ar'); },
    onChange: function (f) { subs.push(f); },
    add: function (map) { for (var k in map) dict[k.trim()] = map[k]; if (document.body) walk(document.body); },
    apply: function (root) { walk(root || document.body); }
  };
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && (e.newValue === 'ar' || e.newValue === 'en') && e.newValue !== lang) { lang = e.newValue; emit(); }
  });
  function ready() { startObs(); if (lang === 'en') walk(document.body); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  window.CV_LANG = API;
})();