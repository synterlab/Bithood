// BITHOOD · Wanted Wall interactions
(function () {
  // fireflies
  var cv = document.getElementById('flies');
  if (cv) {
    var cx = cv.getContext('2d'), W, H, dots = [];
    function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
    size(); addEventListener('resize', size);
    for (var i = 0; i < 42; i++) dots.push({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + 0.6, s: Math.random() * 0.00045 + 0.00012, p: Math.random() * 6.28 });
    (function loop(t) {
      cx.clearRect(0, 0, W, H);
      for (var j = 0; j < dots.length; j++) {
        var d = dots[j]; d.y -= d.s; if (d.y < -0.02) { d.y = 1.02; d.x = Math.random(); }
        var a = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + d.p));
        cx.beginPath(); cx.arc(d.x * W + Math.sin(t / 1600 + d.p) * 9, d.y * H, d.r, 0, 6.29);
        cx.fillStyle = 'rgba(204,255,0,' + (a * 0.8) + ')'; cx.shadowColor = '#ccff00'; cx.shadowBlur = 8; cx.fill();
      }
      requestAnimationFrame(loop);
    })(0);
  }

  // scroll reveal for posters
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('in'); });
  }, { threshold: 0.22 }) : null;
  document.querySelectorAll('.poster').forEach(function (p) { if (io) io.observe(p); else p.classList.add('in'); });

  // gentle reveal for story blocks
  var rio = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('pre'); rio.unobserve(e.target); } });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll('.rv').forEach(function (el) {
    el.classList.add('pre');
    if (rio) rio.observe(el); else el.classList.remove('pre');
  });
  setTimeout(function () { document.querySelectorAll('.rv.pre').forEach(function (el) { el.classList.remove('pre'); }); }, 2500);

  // flip on tap
  document.querySelectorAll('.poster').forEach(function (p) {
    p.addEventListener('click', function () { p.classList.toggle('flipped'); });
  });

  // animated counters
  var cio = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target, end = parseInt(el.getAttribute('data-count'), 10), t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var k = Math.min((ts - t0) / 1200, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US');
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step); cio.unobserve(el);
    });
  }, { threshold: 0.5 }) : null;
  document.querySelectorAll('[data-count]').forEach(function (el) { if (cio) cio.observe(el); });

  // blank poster stamper
  var form = document.getElementById('stampForm');
  if (form) {
    var sn = document.getElementById('stampName'), sb = document.getElementById('stampBi'), share = document.getElementById('shareBtns');
    var last = null;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = document.getElementById('who').value.trim(); if (!v) return;
      var h = 0; for (var i = 0; i < v.length; i++) h = (h * 31 + v.charCodeAt(i)) >>> 0;
      var bi = 1 + (h % 99);
      var cls = bi >= 90 ? 'LEGEND' : bi >= 70 ? 'OUTLAW' : bi >= 40 ? 'BANDIT' : 'PICKPOCKET';
      var name = v.indexOf('0x') === 0 && v.length > 12 ? v.slice(0, 6) + '…' + v.slice(-4) : v;
      sn.textContent = name;
      sb.textContent = 'Bounty Index ' + (bi < 10 ? '0' + bi : bi) + ' · ' + cls;
      sn.classList.remove('on'); sb.classList.remove('on'); void sn.offsetWidth;
      // count-up bounty index
      var t0 = null; function cup(ts){ if(!t0) t0 = ts; var k = Math.min((ts - t0)/650, 1); var cur = Math.round(bi * k);
        sb.textContent = 'Bounty Index ' + (cur < 10 ? '0' + cur : cur) + ' · ' + cls; if (k < 1) requestAnimationFrame(cup); }
      requestAnimationFrame(cup);
      // lime spark burst
      var sp = document.getElementById('sparks');
      if (sp) { sp.innerHTML = ''; for (var s2 = 0; s2 < 16; s2++) { var it = document.createElement('i');
        var ang = (s2 / 16) * 6.283 + Math.random() * 0.4, dist = 60 + Math.random() * 90;
        it.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); it.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
        it.style.animationDelay = (Math.random() * 0.12) + 's'; sp.appendChild(it); }
        sp.classList.remove('go'); void sp.offsetWidth; sp.classList.add('go'); }
      sn.classList.add('on'); sb.classList.add('on');
      last = { name: name, bi: bi, cls: cls };
      share.classList.add('on');
    });
    var dl = document.getElementById('dlPoster');
    if (dl) dl.addEventListener('click', function () {
      if (!last) return;
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = 1200; c.height = 630;
        var g = c.getContext('2d');
        g.fillStyle = '#0b120c'; g.fillRect(0, 0, 1200, 630);
        var pw = 330, ph = pw * img.height / img.width;
        g.save(); g.translate(70, (630 - ph) / 2); g.rotate(-0.02);
        g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 30; g.drawImage(img, 0, 0, pw, ph); g.restore();
        g.fillStyle = '#f3e5bd'; g.font = '900 64px Georgia,serif'; g.fillText('WANTED', 470, 190);
        g.font = '900 54px Georgia,serif'; g.fillStyle = '#ccff00';
        var nm = last.name.toUpperCase(); if (nm.length > 16) nm = nm.slice(0, 16);
        g.fillText(nm, 470, 268);
        g.font = '500 30px Georgia,serif'; g.fillStyle = '#e9dcc0';
        g.fillText('Bounty Index ' + (last.bi < 10 ? '0' + last.bi : last.bi) + ' · ' + last.cls, 470, 336);
        g.font = 'italic 26px Georgia,serif'; g.fillStyle = '#cbbd97';
        g.fillText('One of 4,444 outlaws. Minting on OpenSea,', 470, 420);
        g.fillText('recorded on Robinhood Chain.', 470, 458);
        g.font = '700 24px Georgia,serif'; g.fillStyle = '#c9a227'; g.fillText('BITHOOD · BITHOOD.XYZ', 470, 540);
        var a = document.createElement('a');
        a.download = 'bithood-wanted.png'; a.href = c.toDataURL('image/png'); a.click();
      };
      img.src = 'img/poster-blank.jpg';
    });
    var sh = document.getElementById('shareX');
    if (sh) sh.addEventListener('click', function () {
      if (!last) return;
      var txt = encodeURIComponent('My wanted poster hangs on a Bithood wall. Bounty Index ' + last.bi + ', class ' + last.cls + '. 4,444 outlaws mint on OpenSea via Robinhood Chain. Stamp yours at bithood.xyz');
      open('https://x.com/intent/tweet?text=' + txt, '_blank');
    });
  }
})();

  // reading progress ring
  var ring = document.getElementById('ring'), fg = document.getElementById('ringFg');
  if (ring && fg) {
    var CIRC = 138.2;
    function upd() {
      var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      var k = max > 0 ? (h.scrollTop / max) : 0;
      fg.style.strokeDashoffset = String(CIRC * (1 - k));
      ring.classList.toggle('on', h.scrollTop > 300);
    }
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  // wall of 4,444 nails
  var wg = document.getElementById('wallGrid');
  if (wg) {
    var gx = wg.getContext('2d'), COLS = 52, CELL = 10, TOTAL = 4444;
    var started = false;
    function draw(upto) {
      gx.clearRect(0, 0, wg.width, wg.height);
      for (var i = 0; i < TOTAL; i++) {
        if (i >= upto) { gx.fillStyle = 'rgba(233,220,192,.10)'; }
        else if (i < 444) gx.fillStyle = '#c9a227';
        else if (i < 1944) gx.fillStyle = '#ccff00';
        else gx.fillStyle = '#e9dcc0';
        var x = (i % COLS) * CELL, y = Math.floor(i / COLS) * CELL;
        gx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
      }
    }
    draw(0);
    var gio = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting || started) return; started = true;
        var t0 = null;
        function step(ts) { if (!t0) t0 = ts; var k = Math.min((ts - t0) / 2200, 1);
          draw(Math.round(TOTAL * (1 - Math.pow(1 - k, 2)))); if (k < 1) requestAnimationFrame(step); }
        requestAnimationFrame(step); gio.unobserve(wg);
      });
    }, { threshold: 0.3 }) : null;
    if (gio) gio.observe(wg); else draw(TOTAL);
  }

  // site nav menu
  (function () {
    var btn = document.getElementById('navToggle');
    var nav = document.getElementById('siteNav');
    if (!btn || !nav) return;
    function close() { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('a')) close();
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !(e.target && e.target.closest && e.target.closest('header.site'))) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    addEventListener('resize', function () { if (innerWidth >= 820) close(); });
  })();
