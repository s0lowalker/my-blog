(function () {
  var wheel = document.getElementById('portalWheel');
  var slots = Array.prototype.slice.call(document.querySelectorAll('.wheel-slot'));
  var prevBtn = document.getElementById('portalPrevBtn');
  var nextBtn = document.getElementById('portalNextBtn');
  var counter = document.getElementById('portalCounter');
  var motto = document.getElementById('portalMotto');
  var visitBtn = document.getElementById('portalVisitBtn');
  var avatarImg = document.getElementById('portalAvatarImg');
  var avatarFallback = document.getElementById('portalAvatarFallback');
  var avatarRing = document.getElementById('portalCenterAvatar');
  var hexgatePointer = document.getElementById('hexgatePointer');
  var discWrap = document.getElementById('portalDiscWrap');

  var total = slots.length;
  if (!total) return;

  var activeIdx = 0;
  var suppressClick = false;
  var warpTimer = null;

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function showFallback(name) {
    if (avatarImg) avatarImg.hidden = true;
    if (avatarFallback) {
      avatarFallback.textContent = (name || '?').slice(0, 1).toUpperCase();
      avatarFallback.hidden = false;
    }
  }

  if (avatarImg) {
    avatarImg.addEventListener('error', function () {
      var cur = slots[activeIdx];
      showFallback(cur ? cur.getAttribute('data-friend-name') : '?');
    });
  }

  function render(animateWarp) {
    var cur = slots[activeIdx];
    var name = cur.getAttribute('data-friend-name') || '';
    var url = cur.getAttribute('data-friend-url') || '#';
    var avatar = cur.getAttribute('data-friend-avatar') || '';
    var desc = cur.getAttribute('data-friend-desc') || 'Summoner Ally';

    if (counter) counter.textContent = pad2(activeIdx + 1) + ' / ' + pad2(total);
    if (motto) motto.textContent = desc;
    if (visitBtn) visitBtn.setAttribute('href', url);

    if (animateWarp && avatarRing) {
      avatarRing.classList.add('is-warping');
      clearTimeout(warpTimer);
      warpTimer = setTimeout(function () {
        avatarRing.classList.remove('is-warping');
      }, 170);
    }

    if (avatar && avatarImg) {
      avatarImg.hidden = false;
      avatarImg.src = avatar;
      avatarImg.alt = name;
      if (avatarFallback) avatarFallback.hidden = true;
    } else {
      showFallback(name);
    }

    // Rotate the Hextech Hexgate locking pointer around the 360deg compass
    if (hexgatePointer) {
      var deg = (activeIdx / total) * 360;
      hexgatePointer.style.transform = 'rotate(' + deg.toFixed(1) + 'deg)';
    }

    // Curved 5-slot circular arc layout
    var maxVisibleOffset = total <= 5 ? total : 2;
    slots.forEach(function (slot, i) {
      var diff = i - activeIdx;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;

      var absDiff = Math.abs(diff);
      var isSelf = i === activeIdx;
      slot.classList.toggle('is-active', isSelf);
      slot.setAttribute('aria-selected', isSelf ? 'true' : 'false');

      var sigil = slot.querySelector('.wheel-hex-sigil');
      if (sigil) sigil.hidden = !isSelf;

      if (total > 5 && absDiff > maxVisibleOffset) {
        slot.hidden = true;
        return;
      }
      slot.hidden = false;
      slot.style.order = String(diff + 10);

      var arcX = absDiff === 0 ? 18 : absDiff === 1 ? 4 : -10;
      var opacity = absDiff === 0 ? 1 : absDiff === 1 ? 0.78 : 0.46;
      slot.style.setProperty('--arc-x', arcX + 'px');
      slot.style.setProperty('--slot-opacity', String(opacity));
    });
  }

  function step(delta) {
    activeIdx = (activeIdx + delta + total) % total;
    render(true);
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

  slots.forEach(function (slot, i) {
    slot.addEventListener('click', function (e) {
      if (suppressClick) {
        e.preventDefault();
        return;
      }
      if (i !== activeIdx) {
        e.preventDefault();
        activeIdx = i;
        render(true);
      }
    });
  });

  function attachWheelDrag(el) {
    if (!el) return;
    var wheelThrottle = 0;
    el.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) < 8) return;
      e.preventDefault();
      var now = performance.now();
      if (now < wheelThrottle) return;
      wheelThrottle = now + 180;
      step(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });

    var dragging = false;
    var startY = 0;
    var accum = 0;
    el.addEventListener('pointerdown', function (e) {
      dragging = true;
      suppressClick = false;
      startY = e.clientY;
      accum = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dy = e.clientY - startY;
      if (Math.abs(dy) > 8) {
        suppressClick = true;
        if (wheel) wheel.classList.add('is-dragging');
      }
      accum += dy;
      startY = e.clientY;
      if (Math.abs(accum) >= 42) {
        step(accum < 0 ? 1 : -1);
        accum = 0;
      }
    });
    window.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false;
      if (wheel) wheel.classList.remove('is-dragging');
      setTimeout(function () { suppressClick = false; }, 50);
    });
  }

  attachWheelDrag(wheel);
  attachWheelDrag(discWrap);

  document.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  });

  render(false);
})();
