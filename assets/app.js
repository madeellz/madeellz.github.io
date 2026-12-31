(function () {
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  // ---------- certifications ----------
  var certs = (window.CERTS || []).slice();
  var grid = document.getElementById('certGrid');
  var tabs = document.getElementById('certTabs');
  if (grid && tabs) {
  var filters = [{ k: 'all', t: 'All (' + certs.length + ')' }, { k: 'y2026', t: '2026' }, { k: 'y2025', t: '2025' }];
  var areas = [];
  certs.forEach(function (c) { if (areas.indexOf(c.a) < 0) areas.push(c.a); });
  areas.forEach(function (a) { filters.push({ k: 'a:' + a, t: a }); });

  function render(k) {
    grid.textContent = '';
    certs.filter(function (c) {
      if (k === 'all') return true;
      if (k === 'y2026') return c.y === 2026;
      if (k === 'y2025') return c.y === 2025 || (!c.y && /2025/.test(c.e));
      return 'a:' + c.a === k;
    }).forEach(function (c) {
      var card = el('article', 'cert');
      var fig = el('a', 'cert-img'); fig.href = c.pdf; fig.target = '_blank'; fig.rel = 'noopener';
      var img = el('img'); img.src = c.img; img.alt = c.n; img.loading = 'lazy'; fig.appendChild(img);
      card.appendChild(fig);
      var body = el('div', 'cert-body');
      var meta = el('div', 'cert-meta');
      meta.appendChild(el('span', 'pill', c.a));
      meta.appendChild(el('span', 'yr', c.y ? 'Release ' + c.y : 'Foundations'));
      body.appendChild(meta);
      body.appendChild(el('h3', null, c.n));
      var dl = el('dl');
      [['Issued', c.e], ['Valid until', c.x || '–'], ['Credential ID', c.id]].forEach(function (r) {
        var d = el('div'); d.appendChild(el('dt', null, r[0])); d.appendChild(el('dd', null, r[1])); dl.appendChild(d);
      });
      body.appendChild(dl);
      var acts = el('div', 'cert-acts');
      var v = el('a', 'btn btn-sm btn-dark', 'Verify on Oracle ↗︎'); v.href = c.v; v.target = '_blank'; v.rel = 'noopener';
      acts.appendChild(v); body.appendChild(acts);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }
  filters.forEach(function (f, i) {
    var b = el('button', i === 0 ? 'tab on' : 'tab', f.t);
    b.type = 'button'; b.setAttribute('role', 'tab');
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(tabs.children, function (x) { x.classList.remove('on'); });
      b.classList.add('on'); render(f.k);
    });
    tabs.appendChild(b);
  });
  render('all');
  }

  // ---------- video modal ----------
  var modal = el('div', 'vmodal'); modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
  var box = el('div', 'vm-box');
  var close = el('button', 'vm-close', '×'); close.type = 'button'; close.setAttribute('aria-label', 'Close video');
  var frameWrap = el('div', 'vm-frame');
  var cap = el('div', 'vm-cap');
  box.appendChild(close); box.appendChild(frameWrap); box.appendChild(cap); modal.appendChild(box);
  document.body.appendChild(modal);
  function openVideo(v) {
    frameWrap.textContent = '';
    frameWrap.classList.toggle('short', !!v.short); box.classList.toggle('short', !!v.short);
    var f = el('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0&modestbranding=1';
    f.title = v.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    frameWrap.appendChild(f);
    cap.textContent = '';
    cap.appendChild(el('b', null, v.title));
    var w = el('a', null, 'Watch on YouTube ↗︎'); w.href = 'https://www.youtube.com/watch?v=' + v.id; w.target = '_blank'; w.rel = 'noopener';
    cap.appendChild(w);
    modal.classList.add('open'); document.body.style.overflow = 'hidden'; close.focus();
  }
  function closeVideo() { modal.classList.remove('open'); frameWrap.textContent = ''; document.body.style.overflow = ''; }
  close.addEventListener('click', closeVideo);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeVideo(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) closeVideo(); });

  document.querySelectorAll('[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () { openVideo({ id: b.getAttribute('data-yt'), title: b.getAttribute('data-title') || '' }); });
  });
  var hv = document.getElementById('homeVideos');
  if (hv) (window.FEATURED || []).slice(0, 4).forEach(function (v) {
    var t = el('button', 'vtile'); t.type = 'button'; t.setAttribute('aria-label', 'Play ' + v.title);
    var im = el('img'); im.alt = ''; im.loading = 'lazy'; im.src = 'https://i.ytimg.com/vi/' + v.id + (v.short ? '/oar2.jpg' : '/maxresdefault.jpg'); im.addEventListener('error', function () { if (im.src.indexOf('hqdefault') < 0) { im.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg'; im.classList.add('hq'); } }); t.appendChild(im);
    t.appendChild(el('span', 'vplay'));
    var tx = el('span', 'vt-txt'); tx.appendChild(el('small', null, (v.code || '') + (v.lang ? ' · ' + v.lang : ''))); tx.appendChild(el('b', null, v.title)); t.appendChild(tx);
    t.addEventListener('click', function () { openVideo(v); }); hv.appendChild(t);
  });

  // ---------- videos ----------
  var vg = document.getElementById('videoGrid');
  if (vg) {
  var ch = window.YT_CHANNEL || {};
  var vids = (window.FEATURED || []).filter(function (v) { return /^[A-Za-z0-9_-]{11}$/.test(v.id); });
  function card(v, big) {
    var c = el('button', big ? 'vcard big' : 'vcard'); c.type = 'button';
    c.setAttribute('aria-label', 'Play ' + v.title);
    var th = el('div', 'vthumb');
    var im = el('img'); im.alt = ''; im.loading = 'lazy';
    im.src = 'https://i.ytimg.com/vi/' + v.id + '/maxresdefault.jpg';
    im.addEventListener('error', function () { if (im.src.indexOf('hqdefault') < 0) im.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg'; });
    th.appendChild(im);
    th.appendChild(el('span', 'vplay'));
    if (v.length) th.appendChild(el('span', 'vlen', v.length));
    c.appendChild(th);
    var meta = el('div', 'vmeta');
    var tags = el('div', 'vtags');
    if (v.code) tags.appendChild(el('span', 'pill', v.code));
    if (v.lang) tags.appendChild(el('span', 'vlang', v.lang));
    meta.appendChild(tags);
    meta.appendChild(el('h3', null, v.title));
    if (v.desc) meta.appendChild(el('p', null, v.desc));
    c.appendChild(meta);
    c.addEventListener('click', function () { openVideo(v); });
    return c;
  }
  if (vids.length) {
    vg.className = 'vlist';
    vg.appendChild(card(vids[0], true));
    var rest = el('div', 'vrest');
    vids.slice(1).forEach(function (v) { rest.appendChild(card(v, false)); });
    vg.appendChild(rest);
  } else {
    var main = el('div', 'v-main');
    var fr = el('iframe');
    fr.src = 'https://www.youtube-nocookie.com/embed/videoseries?list=' + encodeURIComponent(ch.uploads || '');
    fr.title = 'Latest videos from ' + (ch.handle || 'YouTube'); fr.loading = 'lazy';
    fr.allow = 'encrypted-media; picture-in-picture; fullscreen'; fr.allowFullscreen = true;
    main.appendChild(fr); vg.appendChild(main);
  }
  }

  // ---------- nav ----------
  var nav = document.querySelector('.nav');
  var page = document.body.getAttribute('data-page');
  document.querySelectorAll('.links a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-p') === page); });
  function onScroll() { nav.classList.toggle('solid', document.body.classList.contains('inner') || window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  document.getElementById('burger').addEventListener('click', function () { nav.classList.toggle('open'); });

  // ---------- contact ----------
  var cf = document.getElementById('contactForm');
  if (cf) cf.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var subj = f.topic.value + ' | ' + f.name.value + (f.company.value ? ' (' + f.company.value + ')' : '');
    var body = f.msg.value + '\n\n' + f.name.value + (f.company.value ? '\n' + f.company.value : '');
    location.href = 'mailto:mohamed.adeell9955@gmail.com?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
  });

  // ---------- art motion ----------
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.hero, .page-hero').forEach(function (h) {
    var g = el('span', 'glow'); h.insertBefore(g, h.firstChild);
    if (h.classList.contains('hero')) { var g2 = el('span', 'glow g2'); h.insertBefore(g2, h.firstChild); }
  });
  var h1 = document.querySelector('.hero h1');
  if (h1 && !reduce) {
    var parts = Array.prototype.slice.call(h1.childNodes); h1.textContent = ''; h1.style.animation = 'none'; var ci = 0;
    parts.forEach(function (nd) {
      if (nd.nodeType !== 3) { h1.appendChild(nd); return; }   // keep <br> so the name stays on two lines
      nd.nodeValue.split('').forEach(function (c) {
        var sp = el('span', 'ch', c === ' ' ? '\u00a0' : c); sp.style.animationDelay = (ci++ * 0.035) + 's'; h1.appendChild(sp);
      });
    });
  }
  var hc = document.querySelector('.hero-card');
  if (hc && !reduce && window.matchMedia('(pointer:fine)').matches) {
    hc.addEventListener('mousemove', function (e) {
      var r = hc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      hc.style.animation = 'none'; hc.style.opacity = 1;
      hc.style.transform = 'perspective(1000px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg) translateZ(0)';
    });
    hc.addEventListener('mouseleave', function () { hc.style.transform = ''; });
  }
  document.querySelectorAll('.tile, .card, .conn, .cert').forEach(function (c) {
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
  // ---------- services: columns that glide one by one (loop, pause on hover) ----------
  var dl = document.querySelector('.deliver .cols6');
  if (dl && !dl.parentNode.classList.contains('colwin')) {
    var win = document.createElement('div'); win.className = 'colwin';
    dl.parentNode.insertBefore(win, dl); win.appendChild(dl);
    var orig = Array.prototype.slice.call(dl.children);
    orig.forEach(function (li, i) { li.setAttribute('data-n', ('0' + (i + 1)).slice(-2)); });
    orig.forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); dl.appendChild(c); });
    var idx = 0, n = orig.length, hover = false;
    var colW = function () { return dl.children[0].getBoundingClientRect().width; };
    var move = function (anim) {
      dl.style.transition = anim ? 'transform .9s cubic-bezier(.65,0,.35,1)' : 'none';
      dl.style.transform = 'translateX(' + (-idx * colW()) + 'px)';
    };
    var step = function (d) {
      if (d < 0 && idx === 0) { idx = n; move(false); void dl.offsetWidth; }
      idx += d; move(true);
      if (idx >= n) setTimeout(function () { idx -= n; move(false); }, 950);
    };
    win.addEventListener('mouseenter', function () { hover = true; });
    win.addEventListener('mouseleave', function () { hover = false; });
    // drag with the mouse (or finger) to move left / right, snaps to the nearest column
    var dragging = false, x0 = 0, base = 0, dx = 0;
    win.addEventListener('pointerdown', function (e) {
      dragging = true; x0 = e.clientX; dx = 0; base = -idx * colW();
      dl.style.transition = 'none'; win.classList.add('drag'); win.setPointerCapture(e.pointerId);
    });
    win.addEventListener('pointermove', function (e) {
      if (!dragging) return; dx = e.clientX - x0;
      var w = colW() * n, x = base + dx; if (x > 0) x -= w; if (x < -w) x += w;
      dl.style.transform = 'translateX(' + x + 'px)';
    });
    var endDrag = function () {
      if (!dragging) return; dragging = false; win.classList.remove('drag');
      var w = colW(), x = base + dx; idx = Math.round(-x / w); idx = ((idx % n) + n) % n;
      if (Math.abs(dx) > 5) { var x2 = base + dx; if (x2 > 0) { idx = Math.round(-(x2 - w * n) / w) % n; } }
      move(true);
    };
    win.addEventListener('pointerup', endDrag); win.addEventListener('pointercancel', endDrag);
    win.addEventListener('click', function (e) { if (Math.abs(dx) > 5) { e.preventDefault(); e.stopPropagation(); } }, true);
    // horizontal wheel / trackpad swipe
    var wheelLock = 0;
    win.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 8) return;
      e.preventDefault(); var now = Date.now(); if (now < wheelLock) return; wheelLock = now + 600; step(e.deltaX > 0 ? 1 : -1);
    }, { passive: false });
    window.addEventListener('resize', function () { move(false); });
    if (!reduce) setInterval(function () { if (!hover && document.visibilityState === 'visible') step(1); }, 3200);
  }

  // ---------- booking: live Google calendar when the link is set, preview otherwise ----------
  var bf = document.getElementById('bookFrame');
  if (bf) {
    var box = bf.parentNode, url = bf.getAttribute('data-src');
    if (url) { bf.src = url; box.classList.add('live'); }
    else {
      var d = box.querySelector('.ph-days'), tm = box.querySelector('.ph-times');
      ['Mo','Tu','We','Th','Fr','Sa','Su'].forEach(function (n) { d.appendChild(el('i', 'off', n)); });
      for (var k = 1; k <= 14; k++) { d.appendChild(el('i', k === 3 ? 'on' : (k % 7 === 5 || k % 7 === 6 ? 'off' : ''), String(k + 3))); }
      ['10:00','10:30','11:00','13:00','14:30','16:00'].forEach(function (t, i) { tm.appendChild(el('i', i === 1 ? 'on' : '', t)); });
      // real dates from tomorrow, Fri/Sat off; picking works; confirm sends the request by email until the calendar link is set
      var now = new Date(), cells = d.querySelectorAll('i'), start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      while (start.getDay() !== 1) start.setDate(start.getDate() - 1);
      for (var c = 7; c < cells.length; c++) {
        var dt = new Date(start); dt.setDate(start.getDate() + c - 7);
        cells[c].textContent = dt.getDate(); cells[c].dataset.date = dt.toDateString();
        cells[c].className = (dt <= now || dt.getDay() === 5 || dt.getDay() === 6) ? 'off' : '';
      }
      var firstOn = [].filter.call(cells, function (x, i) { return i > 6 && !x.className; })[0]; if (firstOn) firstOn.className = 'on';
      function pick(list) { list.addEventListener('click', function (e) { var t = e.target; if (t.tagName !== 'I' || t.classList.contains('off')) return; [].forEach.call(list.children, function (x) { x.classList.remove('on'); }); t.classList.add('on'); }); }
      pick(d); pick(tm);
      box.querySelector('.ph-btn').addEventListener('click', function () {
        var f = {}, ok = true;
        [].forEach.call(box.querySelectorAll('input,textarea'), function (x) { f[x.name] = x.value.trim(); var bad = x.required && !x.checkValidity(); x.classList.toggle('bad', bad); if (bad) ok = false; });
        if (!ok) return;
        var day = d.querySelector('.on'), time = tm.querySelector('.on');
        var ty = box.querySelector('.ph-type'); var body = 'Appointment type: ' + (ty ? ty.value : '') + '\nRequested slot: ' + (day ? day.dataset.date : '') + ' at ' + (time ? time.textContent : '') + ' (Cairo time)\nName: ' + f.name + '\nEmail: ' + f.email + '\nCompany: ' + f.company + '\nPhone: ' + f.phone + '\nTopic: ' + f.topic;
        location.href = 'mailto:mohamed.adeell9955@gmail.com?subject=' + encodeURIComponent((box.querySelector('.ph-type') ? box.querySelector('.ph-type').value + ' - ' : 'Call booking - ') + (f.company || f.name)) + '&body=' + encodeURIComponent(body);
      });
    }
  }

  // ---------- count-up on the big numbers (final value stays in the HTML) ----------
  var nums = document.querySelectorAll('.bignums b');
  if (nums.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return; cio.unobserve(en.target);
        var b = en.target, t = b.firstChild; if (!t || t.nodeType !== 3) return;
        var fin = b.dataset.fin, n = parseInt(fin.replace(/,/g, ''), 10); if (!n) return;
        var t0 = performance.now() + 150, dur = 1800;
        (function step(now) {
          var k = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3);
          t.nodeValue = k < 1 ? Math.round(n * e).toLocaleString('en-US') : fin;
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 1, rootMargin: '0px 0px -12% 0px' });
    nums.forEach(function (b) { var t = b.firstChild; if (t && t.nodeType === 3) { b.dataset.fin = t.nodeValue; t.nodeValue = '0'; } cio.observe(b); });
  }

  // ---------- reveal ----------
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.card, .timeline li, .cert, .conn, .process > div, .tile, .vcard, .proj, .other li, .cols6 li, .vtile, .bignums div').forEach(function (n) { var sib = Array.prototype.indexOf.call(n.parentNode.children, n); n.style.setProperty('--d', (Math.min(sib, 8) * 0.08) + 's'); n.classList.add('rv'); io.observe(n); });
  }

  // footer over a dark section: keep it dark so the peaks follow the colour above
  (function () {
    var f = document.querySelector('.foot'); if (!f) return;
    var pv = f.previousElementSibling; while (pv && (pv.tagName === 'SCRIPT' || !pv.offsetHeight)) pv = pv.previousElementSibling;
    if (!pv) return;
    var cs = getComputedStyle(pv), m = cs.backgroundColor.match(/[\d.]+/g) || [], dark;
    if (m.length >= 3 && (m[3] === undefined || +m[3] > 0.5)) dark = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 110;
    else dark = cs.backgroundImage !== 'none';
    if (dark) f.classList.add('foot-dark');
  })();

  // ---------- home certificate fan: all 15, swipe / drag / wheel to change the front one ----------
  (function () {
    var fan = document.querySelector('.creds .cert-fan'); if (!fan || !window.CERTS) return;
    var C = window.CERTS, N = C.length, cur = 0, timer;
    fan.innerHTML = '';
    var imgs = C.map(function (c) { var i = document.createElement('img'); i.src = c.img; i.alt = c.n; i.loading = 'lazy'; i.draggable = false; fan.appendChild(i); return i; });
    var cap = document.createElement('p'); cap.className = 'fan-cap'; fan.parentNode.appendChild(cap);
    function lay() {
      imgs.forEach(function (im, i) { var d = ((i - cur) % N + N) % N; if (d > N / 2) d -= N; im.dataset.pos = d === 0 ? '0' : d === -1 ? 'l' : d === 1 ? 'r' : (d < 0 ? 'hl' : 'hr'); });
      cap.innerHTML = ''; var b = document.createElement('b'); b.textContent = C[cur].n.replace(/^Oracle /, '').replace(/ Certified.*$/, ''); cap.appendChild(b);
      cap.appendChild(document.createTextNode(' ' + (cur + 1) + ' / ' + N));
    }
    function go(k) { cur = ((cur + k) % N + N) % N; lay(); }
    function auto() { clearInterval(timer); timer = setInterval(function () { go(1); }, 3200); }
    lay(); auto();
    fan.addEventListener('mouseenter', function () { clearInterval(timer); });
    fan.addEventListener('mouseleave', auto);
    var x0 = null, moved = false;
    var tgt = null;
    fan.addEventListener('pointerdown', function (e) { x0 = e.clientX; tgt = e.target; clearInterval(timer); });
    window.addEventListener('pointerup', function (e) {
      if (x0 === null) return; var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 30) go(dx < 0 ? 1 : -1);
      else if (Math.abs(dx) < 8) { var p = tgt && tgt.dataset ? tgt.dataset.pos : ''; go(p === 'l' ? -1 : 1); }
      auto();
    });
    var wl = 0; fan.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return; e.preventDefault(); var t = Date.now(); if (t - wl < 450) return; wl = t; go(e.deltaX > 0 ? 1 : -1); }, { passive: false });
  })();

  // ---------- video row: mouse drag to scroll (phones swipe natively) ----------
  [ '.vids-ed #homeVideos', '#certifications .certs' ].forEach(function (sel) {
    var g = document.querySelector(sel); if (!g) return;
    var x0 = null, s0 = 0, drag = false;
    g.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || g.scrollWidth <= g.clientWidth + 2) return;
      x0 = e.clientX; s0 = g.scrollLeft; drag = false; g.style.scrollSnapType = 'none';
    });
    window.addEventListener('pointermove', function (e) {
      if (x0 === null) return; var dx = e.clientX - x0;
      if (Math.abs(dx) > 5) drag = true; if (drag) { g.scrollLeft = s0 - dx; e.preventDefault(); }
    });
    window.addEventListener('pointerup', function () {
      if (x0 === null) return; x0 = null;
      var cards = g.children, best = 0, bd = 1e9;
      for (var i = 0; i < cards.length; i++) { var d = Math.abs(cards[i].offsetLeft - cards[0].offsetLeft - g.scrollLeft); if (d < bd) { bd = d; best = i; } }
      g.scrollTo({ left: cards[best].offsetLeft - cards[0].offsetLeft, behavior: 'smooth' });
      setTimeout(function () { g.style.scrollSnapType = ''; }, 500);
    });
    g.addEventListener('click', function (e) { if (drag) { e.preventDefault(); e.stopPropagation(); drag = false; } }, true);
  });
})();

// desktop: content under the page title fills the rest of the first screen
(function(){var ph=document.querySelector('.inner .page-hero');if(!ph)return;function f(){document.documentElement.style.setProperty('--ph',ph.offsetHeight+'px')}f();window.addEventListener('resize',f);window.addEventListener('load',f)})();
