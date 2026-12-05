(function () {
  var items = null, idx = 0, el = null, layers = null, info = null, dots = null, cur = 0, loading = false, user = null, timer = null, busy = false, placed = false;
  var sk = /^sk|^cs/.test(document.documentElement.lang || navigator.language || '');
  function api() { return window.ApiClient; }
  function tv() { return document.documentElement.classList.contains('layout-tv'); }
  function bw() { return tv() ? 1280 : Math.min(2560, Math.round(window.innerWidth * (window.devicePixelRatio || 1) / 100) * 100); }
  function uid() { var a = api(); try { return a && a.getCurrentUserId && a.getCurrentUserId(); } catch (e) { return null; } }
  function bd(it) {
    if (it.BackdropImageTags && it.BackdropImageTags.length) return [it.Id, it.BackdropImageTags[0]];
    if (it.ParentBackdropItemId && it.ParentBackdropImageTags && it.ParentBackdropImageTags.length) return [it.ParentBackdropItemId, it.ParentBackdropImageTags[0]];
    return null;
  }
  function lg(it) {
    if (it.ImageTags && it.ImageTags.Logo) return [it.Id, it.ImageTags.Logo];
    if (it.ParentLogoItemId && it.ParentLogoImageTag) return [it.ParentLogoItemId, it.ParentLogoImageTag];
    return null;
  }
  function url(p, type, w) { return api().getScaledImageUrl(p[0], { type: type, maxWidth: w, quality: 80, tag: p[1] }); }
  function load() {
    var a = api(), u = uid();
    if (!a || !u) return;
    loading = true;
    var none = function () { return { Items: [] }; };
    var q1 = a.getUrl('UserItems/Resume', { userId: u, Limit: 4, MediaTypes: 'Video', Fields: 'Overview', EnableTotalRecordCount: false });
    var q2 = a.getUrl('Items', { userId: u, IncludeItemTypes: 'Movie,Series', Recursive: true, SortBy: 'Random', Limit: 8, ImageTypes: 'Backdrop', Fields: 'Overview', EnableTotalRecordCount: false });
    Promise.all([a.getJSON(q1).catch(none), a.getJSON(q2).catch(none)]).then(function (r) {
      var seen = {}, out = [];
      (r[0].Items || []).concat(r[1].Items || []).forEach(function (it) {
        if (!bd(it) || seen[it.Id]) return;
        seen[it.Id] = 1;
        out.push(it);
      });
      items = out.slice(0, 10);
      user = u;
      loading = false;
    }, function () { loading = false; });
  }
  function build() {
    el = document.createElement('div');
    el.className = 'vspot';
    el.innerHTML = '<div class="vspot-bg"></div><div class="vspot-bg"></div><div class="vspot-shade"></div>' +
      '<div class="vspot-info"><div class="vspot-head"></div><div class="vspot-meta"></div><p class="vspot-ov"></p>' +
      '<div class="vspot-btns"><button type="button" is="emby-button" class="emby-button vspot-play focusable"><span class="material-icons play_arrow" aria-hidden="true"></span><span class="vspot-lbl"></span></button>' +
      '<button type="button" is="emby-button" class="emby-button vspot-more focusable"><span class="material-icons info_outline" aria-hidden="true"></span></button></div></div>' +
      '<div class="vspot-dots"></div>';
    layers = el.querySelectorAll('.vspot-bg');
    info = el.querySelector('.vspot-info');
    dots = el.querySelector('.vspot-dots');
    var d = '';
    for (var i = 0; i < items.length; i++) d += '<i></i>';
    dots.innerHTML = d;
    el.querySelector('.vspot-play').addEventListener('click', function () { open(items[idx], true); });
    el.querySelector('.vspot-more').addEventListener('click', function () { open(items[idx], false); });
    show(0, true);
  }
  function fill(it) {
    var head = info.querySelector('.vspot-head'), l = lg(it);
    var title = it.Type === 'Episode' ? (it.SeriesName || it.Name) : it.Name;
    head.innerHTML = '';
    if (l) {
      var im = document.createElement('img');
      im.className = 'vspot-logo';
      im.alt = title;
      im.src = url(l, 'Logo', 640);
      head.appendChild(im);
    } else {
      var h = document.createElement('h1');
      h.className = 'vspot-title';
      h.textContent = title;
      head.appendChild(h);
    }
    var m = [];
    if (it.Type === 'Episode' && it.ParentIndexNumber != null && it.IndexNumber != null) m.push('S' + it.ParentIndexNumber + ' E' + it.IndexNumber);
    if (it.ProductionYear) m.push(it.ProductionYear);
    if (it.RunTimeTicks) {
      var min = Math.round(it.RunTimeTicks / 600000000), hh = Math.floor(min / 60);
      m.push((hh ? hh + 'h ' : '') + (min % 60) + 'm');
    }
    if (it.OfficialRating) m.push(it.OfficialRating);
    if (it.CommunityRating) m.push('★ ' + it.CommunityRating.toFixed(1));
    info.querySelector('.vspot-meta').textContent = m.join('  ·  ');
    info.querySelector('.vspot-ov').textContent = it.Overview || '';
    var res = it.UserData && it.UserData.PlaybackPositionTicks > 0;
    info.querySelector('.vspot-lbl').textContent = res ? (sk ? 'Pokračovať' : 'Resume') : (sk ? 'Prehrať' : 'Play');
    var ds = dots.children;
    for (var i = 0; i < ds.length; i++) ds[i].className = i === idx ? 'on' : '';
  }
  function show(i, first) {
    if (busy) return;
    busy = true;
    idx = i;
    var it = items[i], src = url(bd(it), 'Backdrop', bw()), pre = new Image();
    var go = function () {
      var next = layers[1 - cur], prev = layers[cur];
      next.style.backgroundImage = 'url("' + src + '")';
      next.className = 'vspot-bg enter';
      void next.offsetWidth;
      next.className = 'vspot-bg on';
      if (!first) prev.className = 'vspot-bg leave';
      cur = 1 - cur;
      if (first) { fill(it); busy = false; return; }
      info.className = 'vspot-info out';
      setTimeout(function () {
        fill(it);
        info.className = 'vspot-info enter';
        void info.offsetWidth;
        info.className = 'vspot-info';
        busy = false;
      }, 380);
    };
    var l = lg(it), wait = l ? 2 : 1, failed = false;
    var done = function () { if (--wait === 0) { if (failed) busy = false; else go(); } };
    var dec = function (im) { return function () { if (im.decode) im.decode().then(done, done); else done(); }; };
    pre.onload = dec(pre);
    pre.onerror = function () { failed = true; done(); };
    pre.src = src;
    if (l) { var pl = new Image(); pl.onload = dec(pl); pl.onerror = done; pl.src = url(l, 'Logo', 640); }
  }
  function open(it, play) {
    if (!it) return;
    var id = (!play && it.Type === 'Episode') ? (it.SeriesId || it.Id) : it.Id;
    location.hash = '#/details?id=' + id + '&serverId=' + api().serverId();
    if (!play) return;
    var t = Date.now(), res = it.UserData && it.UserData.PlaybackPositionTicks > 0;
    (function wait() {
      var p = document.querySelector('.itemDetailPage:not(.hide)');
      var b = p && ((res && p.querySelector('.btnResume:not(.hide)')) || p.querySelector('.btnPlay:not(.hide)'));
      if (b && p.querySelector('.detailPagePrimaryContainer, .detailPageContent')) { b.click(); return; }
      if (Date.now() - t < 10000) setTimeout(wait, 150);
    })();
  }
  function tick() {
    var root = document.documentElement, tab = document.querySelector('.page:not(.hide) #homeTab.is-active'), u = uid();
    root.classList.toggle('vdetail', !!document.querySelector('.itemDetailPage:not(.hide)'));
    [].forEach.call(document.querySelectorAll('.homeLibraryButton'), function (b) { if (b.parentNode.classList) b.parentNode.classList.add('vlib'); });
    [].forEach.call(document.querySelectorAll('iframe.featurediframe'), function (f) { if (f.getAttribute('src') !== 'about:blank') { f.setAttribute('src', 'about:blank'); f.setAttribute('tabindex', '-1'); } });
    if (u && tv()) ['enableBackdrops', 'detailsBanner'].forEach(function (k) { try { if (localStorage.getItem(u + '-' + k) === null) localStorage.setItem(u + '-' + k, 'true'); } catch (e) {} });
    if (u && user && u !== user) { items = null; placed = false; if (el && el.parentNode) el.parentNode.removeChild(el); el = null; }
    if (tab && u) {
      if (!items && !loading) load();
      if (items && items.length) {
        if (!el) build();
        if (tab.firstChild !== el) {
          tab.insertBefore(el, tab.firstChild);
          if (!placed) {
            placed = true;
            setTimeout(function () {
              var a = document.activeElement;
              if (tv() && (!a || a === document.body || tab.contains(a))) {
                el.querySelector('.vspot-play').focus();
                el.scrollIntoView(true);
              }
            }, 60);
          }
        }
        root.classList.add('vspot-on');
        if (!timer) timer = setInterval(function () {
          if (!el || !el.offsetParent || document.hidden) return;
          if (el.contains(document.activeElement)) return;
          show((idx + 1) % items.length, false);
        }, 9000);
        return;
      }
    }
    root.classList.remove('vspot-on');
    if (timer) { clearInterval(timer); timer = null; }
  }
  function chime() {
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return true;
      var a = new C();
      if (a.state === 'suspended') { a.close && a.close(); return false; }
      var t = a.currentTime + .05, m = a.createGain();
      m.gain.value = .55;
      m.connect(a.destination);
      var d = a.createDelay(), fb = a.createGain(), lp = a.createBiquadFilter();
      d.delayTime.value = .23;
      fb.gain.value = .35;
      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(m);
      var tone = function (f, ty, st, at, du, v, gl) {
        var o = a.createOscillator(), g = a.createGain();
        o.type = ty;
        o.frequency.setValueAtTime(f * (gl || 1), st);
        if (gl) o.frequency.exponentialRampToValueAtTime(f, st + .25);
        g.gain.setValueAtTime(.0001, st);
        g.gain.exponentialRampToValueAtTime(v, st + at);
        g.gain.exponentialRampToValueAtTime(.0001, st + du);
        o.connect(g); g.connect(m); g.connect(d);
        o.start(st); o.stop(st + du + .05);
      };
      tone(110, 'sine', t, .02, 1.6, .6, 1.8);
      tone(55, 'sine', t, .03, 1.8, .5);
      var n = [440, 554.37, 659.25, 830.61];
      for (var k = 0; k < n.length; k++) tone(n[k], 'triangle', t + .12 + k * .07, .04, 1.9 - k * .1, .12);
      tone(1760, 'sine', t + .4, .01, 1.2, .05);
      setTimeout(function () { a.close && a.close(); }, 4500);
    } catch (e) {}
    return true;
  }
  if (!document.documentElement.hasAttribute('data-vesper-app')) {
    var rang = false, armed = false, t0 = Date.now();
    var gesture = function (e) {
      if (rang) return;
      var t = e.target, login = t && t.closest && t.closest('#loginPage .card, #loginPage button');
      if (!login && Date.now() - t0 > 8000) return;
      rang = true;
      chime();
    };
    var arm = function () {
      if (armed) return;
      armed = true;
      ['pointerdown', 'keydown', 'touchstart'].forEach(function (n) { document.addEventListener(n, gesture, true); });
    };
    var ring = function () {
      if (rang) return;
      if (chime()) rang = true; else arm();
    };
    var anim = function (e) { if (e && /^vesper-(open|zoom-basic)$/.test(e.animationName)) ring(); };
    document.documentElement.addEventListener('animationstart', anim);
    document.documentElement.addEventListener('webkitAnimationStart', anim);
    try {
      var cs = getComputedStyle(document.documentElement, '::before');
      if (/vesper-(open|zoom-basic)/.test(cs.animationName) && (window.performance ? performance.now() : 0) < 6000) ring();
    } catch (e) {}
    arm();
    setTimeout(function () {
      document.documentElement.removeEventListener('animationstart', anim);
      document.documentElement.removeEventListener('webkitAnimationStart', anim);
    }, 30000);
  }
  setInterval(tick, 400);
  window.addEventListener('hashchange', function () { setTimeout(tick, 60); setTimeout(tick, 400); });
})();
