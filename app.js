(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var html = document.documentElement;

  /* ================= Intro: tap -> video (door, curtains, garden) -> names ================= */
  var hero = $('[data-hero]'), video = $('#heroVideo'), tap = $('#tap');
  var bgm = $('#bgm'), musicBtn = $('#musicBtn'), playing = false;
  window.scrollTo(0, 0);

  function setIcon() { if (musicBtn) musicBtn.style.opacity = playing ? 1 : .65; }
  function startMusic() {
    if (!bgm) return;
    bgm.volume = .8;
    var p = bgm.play();
    if (p && p.then) p.then(function () { playing = true; setIcon(); }).catch(function () {});
  }
  function toggleMusic() { if (playing) { bgm.pause(); playing = false; setIcon(); } else startMusic(); }
  if (musicBtn) musicBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleMusic(); });
  setIcon();

  var started = false, textShown = false;
  function showText() {
    if (textShown) return; textShown = true;
    html.classList.remove('locked'); html.classList.add('opened');
    hero.classList.add('go2');
  }
  function openInvite() {
    if (started) return; started = true;
    html.classList.add('started');
    startMusic();                                   // the tap is the user gesture that allows sound
    if (video) {
      video.muted = false;
      var p = video.play();
      if (p && p.catch) p.catch(function () { video.muted = true; video.play().catch(showText); });
      // names appear once the curtains are open (about 6s into the 10s video)
      video.addEventListener('timeupdate', function () { if (video.currentTime >= 6.2) showText(); });
      video.addEventListener('ended', showText);
      video.addEventListener('error', showText);
      setTimeout(showText, 9500);                   // safety net
    } else showText();
  }
  if (tap) tap.addEventListener('click', openInvite);
  if (video) {
    video.addEventListener('click', openInvite);
    // paint the first frame (door + TAP TO OPEN) as soon as it is decoded, instead of a black box
    var ready = function () { hero.classList.add('vready'); };
    video.addEventListener('loadeddata', function () { try { video.currentTime = 0.01; } catch (e) {} setTimeout(ready, 150); });
    video.addEventListener('seeked', ready, { once: true });
    setTimeout(ready, 1800);
    video.pause();
  }

  /* ================= Reveal sections on scroll ================= */
  var secs = document.querySelectorAll('section.sr');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    secs.forEach(function (s) { s.classList.add('js-reveal'); io.observe(s); });
  }

  /* ================= Confetti ================= */
  var cc = $('#confetti'), cx = cc.getContext('2d'), parts = [], raf;
  function sizeC() { cc.width = innerWidth; cc.height = innerHeight; }
  sizeC(); addEventListener('resize', sizeC);
  function confetti() {
    var cols = ['#5d7a4a', '#a9bf8f', '#f4ead6', '#d9b86c', '#e6a1a4', '#ffffff', '#c98a4a'];
    for (var i = 0; i < 160; i++) {
      var a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 9;
      parts.push({ x: innerWidth / 2, y: innerHeight * .55, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 7,
        w: 4 + Math.random() * 6, h: 3 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - .5) * .35,
        c: cols[i % cols.length], round: Math.random() < .3, life: 1 });
    }
    cancelAnimationFrame(raf); loop();
  }
  function loop() {
    cx.clearRect(0, 0, cc.width, cc.height);
    parts = parts.filter(function (p) { return p.life > 0 && p.y < cc.height + 30; });
    parts.forEach(function (p) {
      p.vy += .22; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= .004;
      cx.save(); cx.globalAlpha = Math.max(p.life, 0); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c;
      if (p.round) { cx.beginPath(); cx.arc(0, 0, p.w / 2, 0, 7); cx.fill(); } else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cx.restore();
    });
    if (parts.length) raf = requestAnimationFrame(loop); else cx.clearRect(0, 0, cc.width, cc.height);
  }

  /* ================= Scratch to reveal ================= */
  var cv = $('#scratch'), title = $('#heartTitle');
  if (cv) {
    var g = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), done = false, W, H, moves = 0, down = false;
    function paint() {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var gr = g.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, '#a6b891'); gr.addColorStop(.5, '#7d9368'); gr.addColorStop(1, '#5f7650');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      var rg = g.createRadialGradient(W * .35, H * .3, 0, W * .35, H * .3, W * .7);
      rg.addColorStop(0, 'rgba(255,255,255,.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
      for (var i = 0; i < 700; i++) {               // glitter speckles
        g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,' + (.2 + Math.random() * .5) + ')' : 'rgba(40,60,30,' + (.15 + Math.random() * .3) + ')';
        g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 1.5 + .3, 0, 7); g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.55)'; g.font = 'italic 15px Cormorant Garamond, serif'; g.textAlign = 'center';
      g.fillText('scratch here', W / 2, H * .52);
    }
    paint();
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    var last = null;
    function scratch(e) {
      if (!down || done) return;
      var p = pos(e); g.globalCompositeOperation = 'destination-out'; g.lineCap = g.lineJoin = 'round';
      g.lineWidth = Math.max(W * .11, 22);
      g.beginPath(); g.moveTo(last ? last.x : p.x, last ? last.y : p.y); g.lineTo(p.x + .01, p.y); g.stroke();
      g.globalCompositeOperation = 'source-over'; last = p;
      if (++moves % 8 === 0) check();
    }
    function check() {
      var d = g.getImageData(0, 0, cv.width, cv.height).data, c = 0, n = 0;
      for (var i = 3; i < d.length; i += 64) { n++; if (d[i] < 40) c++; }   // sample every 16th pixel
      // the heart covers ~60% of the box, so compare against that
      if (c / n > .38) reveal();
    }
    function reveal() {
      if (done) return; done = true; cv.classList.add('gone');
      title.style.opacity = 0;
      setTimeout(function () { title.textContent = title.getAttribute('data-final'); title.style.opacity = 1; }, 450);
      confetti(); if (navigator.vibrate) navigator.vibrate(60);
    }
    cv.addEventListener('pointerdown', function (e) { down = true; last = null; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); scratch(e); });
    cv.addEventListener('pointermove', scratch);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { cv.addEventListener(ev, function () { down = false; last = null; if (!done) check(); }); });
    addEventListener('resize', function () { if (!done) paint(); });
  }

  /* ================= Countdown (Tue 2 Feb 2027, 10:00 AM) ================= */
  var target = new Date(2027, 1, 2, 10, 0, 0).getTime(), cd = {};
  document.querySelectorAll('[data-cd]').forEach(function (n) { cd[n.dataset.cd] = n; });
  function pad(n) { return String(n).padStart(2, '0'); }
  function tick() {
    var s = Math.floor(Math.max(0, target - Date.now()) / 1000);
    if (cd.d) cd.d.textContent = Math.floor(s / 86400);
    if (cd.h) cd.h.textContent = pad(Math.floor(s % 86400 / 3600));
    if (cd.m) cd.m.textContent = pad(Math.floor(s % 3600 / 60));
    if (cd.s) cd.s.textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);

  /* ================= Photo slideshow ================= */
  var slides = document.querySelectorAll('#slides > div[style*="opacity"]');
  var dots = document.querySelectorAll('#dots span'), cur = 0, timer;
  function show(i) {
    cur = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.style.opacity = k === cur ? 1 : 0; });
    dots.forEach(function (d, k) { d.className = 'h-2 rounded-full transition-all ' + (k === cur ? 'bg-primary w-4' : 'bg-foreground/30 w-2'); });
  }
  function auto() { clearInterval(timer); timer = setInterval(function () { show(cur + 1); }, 4000); }
  if (slides.length) {
    show(0); auto();
    dots.forEach(function (d, k) { d.style.pointerEvents = 'auto'; d.style.cursor = 'pointer'; d.onclick = function () { show(k); auto(); }; });
    var box = $('#slides'), x0 = null;
    box.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    addEventListener('pointerup', function (e) {
      if (x0 === null) return; var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { show(cur + (dx < 0 ? 1 : -1)); auto(); }
    });
  }

  /* ================= Save the Date (.ics with every event) ================= */
  var save = $('#saveBtn');
  if (save) save.addEventListener('click', function () {
    var SR = 'Signature Resort\\, Narmadapuram (M.P.)';
    var ev = [
      ['20270131T100000', '20270131T140000', 'Mehndi Function', 'Sant Kripa Palace\\, Near Railway Station\\, Narmadapuram (M.P.)'],
      ['20270201T150000', '20270201T190000', 'Carnival', SR],
      ['20270201T190000', '20270201T230000', 'Engagement & Sangeet', SR],
      ['20270202T100000', '20270202T140000', 'Wedding Ceremony - Anshika & Suraj', SR],
      ['20270202T190000', '20270202T230000', 'Grand Reception', SR]
    ];
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Anshika and Suraj//EN'];
    ev.forEach(function (e, i) {
      L.push('BEGIN:VEVENT', 'UID:anshika-suraj-' + i + '@invite', 'DTSTAMP:20261214T000000Z', 'DTSTART:' + e[0], 'DTEND:' + e[1],
        'SUMMARY:' + e[2], 'LOCATION:' + e[3], 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar' })); a.download = 'Anshika-and-Suraj-Wedding.ics';
    document.body.appendChild(a); a.click(); a.remove();
  });

  /* ================= RSVP ================= */
  var GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwfuuMab0DZLyNtYBzTwKUlx1mGb09BY0bm2-s5bmzYTs4IY2itJkK9KsyIFdlEwLyyeg/exec";
  var form = $('#rsvp');

  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();

    var nameInput = form.querySelector('input');
    var attendSelect = $('#attend');
    var messageInput = form.querySelector('textarea');
    var submitBtn = form.querySelector('button[type="submit"]');

    var originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    var payload = {
      name: nameInput.value.trim(),
      attending: attendSelect.options[attendSelect.selectedIndex].text,
      message: messageInput.value.trim()
    };

    fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function () {
        var t = document.createElement('div');
        t.className = 'toast-ok';
        t.textContent = 'Thank you! Your response has been noted.';
        document.body.appendChild(t);
        setTimeout(function () { t.remove(); }, 3500);

        form.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      })
      .catch(function (err) {
        console.error('RSVP Error:', err);
        submitBtn.textContent = 'Error. Try again';
        submitBtn.disabled = false;
      });
  });
})();
