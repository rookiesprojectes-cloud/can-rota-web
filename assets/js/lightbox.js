/* C'an Rota — visor de fotos (lightbox) sin librerías */
(function () {
  var imgs = Array.prototype.slice.call(document.querySelectorAll('.gallery img'));
  if (!imgs.length) return;

  var T = {
    es: { dialog: 'Visor de fotos', close: 'Cerrar', prev: 'Foto anterior', next: 'Foto siguiente', open: 'Ver foto en grande' },
    en: { dialog: 'Photo viewer', close: 'Close', prev: 'Previous photo', next: 'Next photo', open: 'View photo full size' }
  };
  function lang() { return document.documentElement.classList.contains('lang-en') ? 'en' : 'es'; }

  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.hidden = true;
  lb.innerHTML =
    '<div class="lb-top"><span class="lb-count" aria-live="polite"></span>' +
    '<button type="button" class="lb-btn lb-close">&times;</button></div>' +
    '<button type="button" class="lb-btn lb-prev">&#10094;</button>' +
    '<button type="button" class="lb-btn lb-next">&#10095;</button>' +
    '<figure class="lb-fig"><img class="lb-img" alt="" draggable="false"><figcaption class="lb-cap"></figcaption></figure>';
  document.body.appendChild(lb);

  var big = lb.querySelector('.lb-img');
  var count = lb.querySelector('.lb-count');
  var cap = lb.querySelector('.lb-cap');
  var btnClose = lb.querySelector('.lb-close');
  var btnPrev = lb.querySelector('.lb-prev');
  var btnNext = lb.querySelector('.lb-next');
  var cur = 0, lastFocus = null, scrollY = 0;

  function labels() {
    var t = T[lang()];
    lb.setAttribute('aria-label', t.dialog);
    btnClose.setAttribute('aria-label', t.close);
    btnPrev.setAttribute('aria-label', t.prev);
    btnNext.setAttribute('aria-label', t.next);
    imgs.forEach(function (im) { im.setAttribute('aria-label', (im.getAttribute('alt') || '') + ' — ' + t.open); });
  }

  function largest(img) {
    var ss = img.getAttribute('srcset');
    if (!ss) return img.getAttribute('src');
    var best = null, bestW = -1;
    ss.split(',').forEach(function (part) {
      var bits = part.trim().split(/\s+/);
      if (!bits[0]) return;
      var w = bits[1] && /w$/.test(bits[1]) ? parseFloat(bits[1]) : (bits[1] && /x$/.test(bits[1]) ? parseFloat(bits[1]) * 1000 : 0);
      if (w > bestW) { bestW = w; best = bits[0]; }
    });
    return best || img.getAttribute('src');
  }

  function show(i) {
    cur = (i + imgs.length) % imgs.length;
    var img = imgs[cur];
    var src = largest(img);
    big.classList.add('lb-loading');
    big.onload = function () { big.classList.remove('lb-loading'); };
    big.src = src;
    if (big.complete) big.classList.remove('lb-loading');
    var alt = img.getAttribute('alt') || '';
    big.alt = alt;
    cap.textContent = alt;
    cap.hidden = !alt;
    count.textContent = (cur + 1) + ' / ' + imgs.length;
    // precarga vecinas
    [cur + 1, cur - 1].forEach(function (n) {
      var p = new Image(); p.src = largest(imgs[(n + imgs.length) % imgs.length]);
    });
  }

  function lockScroll() {
    scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var sbw = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.classList.add('lb-open');
    document.body.classList.add('lb-open');
    if (sbw > 0) document.body.style.paddingRight = sbw + 'px';
  }
  function unlockScroll() {
    document.documentElement.classList.remove('lb-open');
    document.body.classList.remove('lb-open');
    document.body.style.paddingRight = '';
  }

  function open(i) {
    lastFocus = document.activeElement;
    labels();
    lb.hidden = false;
    lockScroll();
    show(i);
    requestAnimationFrame(function () { lb.classList.add('lb-visible'); });
    btnClose.focus({ preventScroll: true });
  }
  function close() {
    if (lb.hidden) return;
    lb.classList.remove('lb-visible');
    lb.hidden = true;
    unlockScroll();
    big.removeAttribute('src');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  imgs.forEach(function (im, i) {
    im.classList.add('lb-thumb');
    im.setAttribute('tabindex', '0');
    im.setAttribute('role', 'button');
    im.addEventListener('click', function () { open(i); });
    im.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });
  labels();

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { show(cur - 1); });
  btnNext.addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lb-fig')) close();
  });

  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
    else if (e.key === 'Tab') {
      var f = [btnClose, btnPrev, btnNext];
      var k = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  // deslizar en móvil
  var tx = 0, ty = 0, tracking = false;
  lb.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { tracking = false; return; }
    tracking = true; tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (!tracking) return;
    tracking = false;
    var t = e.changedTouches[0];
    var dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // si cambia el idioma con el visor abierto, actualiza textos
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setTimeout(function () { labels(); if (!lb.hidden) show(cur); }, 0); });
  });
})();
