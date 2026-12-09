(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var REPO = 'Thainguyen-dr/download-driver-ai-releases';

  // ---- ngôn ngữ ----
  function setLang(l) {
    l = l === 'vi' ? 'vi' : 'en';
    root.setAttribute('data-l', l);
    root.lang = l;
    try { localStorage.setItem('ddai_site_lang', l); } catch (e) {}
    document.querySelectorAll('img[data-shot]').forEach(function (img) {
      img.src = 'shots/' + img.getAttribute('data-shot') + '-' + l + '.webp';
    });
  }
  document.querySelectorAll('.lang [data-set]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set')); });
  });
  setLang(root.getAttribute('data-l'));

  // ---- thẻ hướng dẫn ----
  var tabs = document.querySelectorAll('.tabs [data-t]');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-t');
      tabs.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
      document.querySelectorAll('.panel').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-p') === t); });
    });
  });

  // ---- phóng to ảnh ----
  var lb = document.getElementById('lb'), lbImg = lb.querySelector('img');
  function closeLb() { lb.hidden = true; lbImg.removeAttribute('src'); document.body.style.overflow = ''; }
  document.addEventListener('click', function (e) {
    var img = e.target.closest && e.target.closest('img.zoomable');
    if (!img) return;
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
    lb.hidden = false; document.body.style.overflow = 'hidden';
  });
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  // ---- hiện dần khi cuộn ----
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });

  // ---- link tải trực tiếp bản mới nhất (không được thì giữ link trang phát hành) ----
  function setDl(kind, url) {
    document.querySelectorAll('[data-dl="' + kind + '"]').forEach(function (a) { a.href = url; });
  }
  if (window.fetch) {
    fetch('https://api.github.com/repos/' + REPO + '/releases?per_page=20', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) {
        var desk = list.find(function (x) { return /^v\d/.test(x.tag_name) && !x.prerelease && !x.draft; });
        var andr = list.find(function (x) { return /^android-v\d/.test(x.tag_name) && !x.draft; });
        if (desk) {
          var ver = desk.tag_name.replace(/^v/, '');
          document.querySelectorAll('.ver').forEach(function (e) { e.textContent = ver; });
          (desk.assets || []).forEach(function (a) {
            if (/-macOS\.zip$/.test(a.name)) setDl('mac', a.browser_download_url);
            if (/-Windows\.zip$/.test(a.name)) setDl('win', a.browser_download_url);
          });
        }
        if (andr) {
          var apk = (andr.assets || []).find(function (a) { return /\.apk$/.test(a.name); });
          setDl('android', apk ? apk.browser_download_url : andr.html_url);
        }
      })
      .catch(function () {});
  }
})();
