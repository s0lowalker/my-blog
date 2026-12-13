(function () {
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. 01 SUMMONER — Hextech Overcharge HUD + Rift Tactical Geometry Parallax
     ======================================================================== */
  var summonerSection = document.getElementById('summoner');
  var emblem = document.getElementById('summonerEmblem');
  var hudStrip = document.getElementById('summonerHudStrip');
  var hudChargeStatus = document.getElementById('hudChargeStatus');
  var riftSlow = document.getElementById('riftLayerSlow');
  var riftFast = document.getElementById('riftLayerFast');

  var chargeTimer = null;
  function triggerOvercharge() {
    if (!hudStrip) return;
    hudStrip.classList.add('is-overcharged');
    if (hudChargeStatus) hudChargeStatus.textContent = 'OVERCHARGED · 100%';
    clearTimeout(chargeTimer);
    chargeTimer = setTimeout(function () {
      hudStrip.classList.remove('is-overcharged');
      if (hudChargeStatus) hudChargeStatus.textContent = 'HEXTECH READY';
    }, 1250);
  }

  if (emblem) {
    emblem.addEventListener('mouseenter', triggerOvercharge);
    emblem.addEventListener('click', triggerOvercharge);
  }

  if (summonerSection && !prefersReduced && (riftSlow || riftFast)) {
    summonerSection.addEventListener('pointermove', function (e) {
      var rect = summonerSection.getBoundingClientRect();
      var nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      var ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (riftSlow) {
        riftSlow.style.transform = 'translate(' + (-nx * 14).toFixed(1) + 'px, ' + (-ny * 10).toFixed(1) + 'px)';
      }
      if (riftFast) {
        riftFast.style.transform = 'translate(' + (nx * 22).toFixed(1) + 'px, ' + (ny * 14).toFixed(1) + 'px)';
      }
    });
  }

  /* ========================================================================
     2. 02 RUNES — Skills (P/Q/W/E/R) + Click Rune Icon to Roll Random Keystone
     ======================================================================== */
  var skillBtns = Array.prototype.slice.call(document.querySelectorAll('.skill-btn'));
  var skillNote = document.getElementById('skillNote');
  var skillNoteCode = document.getElementById('skillNoteCode');
  var skillNoteText = document.getElementById('skillNoteText');

  var runeStage = document.getElementById('runeStage');
  var runeOuter = document.getElementById('runeOuterRing');
  var runeInner = document.getElementById('runeInnerRing');
  var runeRollBtn = document.getElementById('runeRollBtn');
  var runeCoreImg = document.getElementById('runeCoreImg');
  var runeActiveTree = document.getElementById('runeActiveTree');
  var runeActiveName = document.getElementById('runeActiveName');
  var runePoolScript = document.getElementById('runePoolData');

  var runePool = [];
  if (runePoolScript) {
    try {
      runePool = JSON.parse(runePoolScript.textContent || '[]');
    } catch (e) {
      runePool = [];
    }
  }

  var currentRuneKey = 'LethalTempo';
  var bag = [];
  var spinStep = 0;
  var medallionTimer = null;

  function refillBag() {
    bag = runePool.slice();
    for (var i = bag.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = bag[i];
      bag[i] = bag[j];
      bag[j] = tmp;
    }
    // Avoid immediately repeating the currently displayed rune
    if (bag.length > 1 && bag[bag.length - 1].key === currentRuneKey) {
      var swap = bag[0];
      bag[0] = bag[bag.length - 1];
      bag[bag.length - 1] = swap;
    }
  }

  function applyRune(rune) {
    if (!rune) return;
    currentRuneKey = rune.key;
    spinStep += 1;

    if (runeStage) runeStage.style.setProperty('--rune-color', rune.color || '#c8aa6e');
    if (runeOuter) runeOuter.style.transform = 'rotate(' + (spinStep * 72) + 'deg)';
    if (runeInner) runeInner.style.transform = 'rotate(' + (-spinStep * 54) + 'deg)';
    if (runeActiveTree) runeActiveTree.textContent = rune.tree || '';
    if (runeActiveName) runeActiveName.textContent = rune.name || '';

    if (runeRollBtn && runeCoreImg) {
      runeRollBtn.classList.add('is-swapping');
      clearTimeout(medallionTimer);
      medallionTimer = setTimeout(function () {
        runeCoreImg.src = rune.icon;
        runeCoreImg.alt = rune.name;
        runeRollBtn.classList.remove('is-swapping');
      }, 130);
    }
  }

  function rollRandomRune() {
    if (!runePool.length) return;
    if (!bag.length) refillBag();
    var nextRune = bag.pop();
    if (nextRune && nextRune.key === currentRuneKey && bag.length) {
      nextRune = bag.pop();
    }
    applyRune(nextRune);
  }

  if (runeRollBtn) {
    runeRollBtn.addEventListener('click', rollRandomRune);
  }

  function activateSkill(btn) {
    if (!btn) return;
    var code = btn.getAttribute('data-skill-code') || '';
    var accent = btn.getAttribute('data-skill-accent') || '#c89b3c';
    var line = btn.getAttribute('data-skill-line') || '';

    skillBtns.forEach(function (b) {
      var isSelf = b === btn;
      b.classList.toggle('is-active', isSelf);
      b.setAttribute('aria-selected', isSelf ? 'true' : 'false');
    });

    if (skillNote) skillNote.style.setProperty('--active-skill-accent', accent);
    if (skillNoteCode) skillNoteCode.textContent = '[' + code + ']';
    if (skillNoteText) skillNoteText.textContent = line;
  }

  skillBtns.forEach(function (btn) {
    btn.addEventListener('mouseenter', function () { activateSkill(btn); });
    btn.addEventListener('focus', function () { activateSkill(btn); });
    btn.addEventListener('click', function () { activateSkill(btn); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    var k = e.key.toUpperCase();
    var match = skillBtns.find(function (b) { return b.getAttribute('data-skill-key') === k; });
    if (match) activateSkill(match);
  });

  /* ========================================================================
     3. 03 CHAMPIONS — Official Skin Splash Cards (Hover Preview, Click Lock, Esc)
     ======================================================================== */
  var champBtns = Array.prototype.slice.call(document.querySelectorAll('.champ-card-btn'));
  var chorusSkinBadge = document.getElementById('chorusSkinBadge');
  var chorusName = document.getElementById('chorusChampName');
  var chorusMeta = document.getElementById('chorusMeta');
  var chorusQuote = document.getElementById('chorusQuote');
  var chorusSplashFrame = document.getElementById('chorusSplashFrame');
  var chorusSplashImg = document.getElementById('chorusSplashImg');
  var chorusSplashCaption = document.getElementById('chorusSplashCaption');
  var chorusPinStatus = document.getElementById('chorusPinStatus');
  var chorusResetBtn = document.getElementById('chorusResetBtn');

  var pinnedChamp = null;
  var activeChamp = champBtns[0] || null;
  var swapTimer = null;

  function renderChamp(btn) {
    if (!btn) return;
    activeChamp = btn;

    var name = btn.getAttribute('data-champ-name') || '';
    var cn = btn.getAttribute('data-champ-cn') || '';
    var skin = btn.getAttribute('data-champ-skin') || '';
    var lane = btn.getAttribute('data-champ-lane') || '';
    var region = btn.getAttribute('data-champ-region') || '';
    var year = btn.getAttribute('data-champ-year') || '';
    var color = btn.getAttribute('data-champ-color') || '#f0c66c';
    var splash = btn.getAttribute('data-champ-splash') || '';
    var quote = btn.getAttribute('data-champ-quote') || '';

    champBtns.forEach(function (b) {
      b.classList.toggle('is-active', b === btn);
      b.classList.toggle('is-pinned', b === pinnedChamp);
    });

    if (chorusSkinBadge) {
      chorusSkinBadge.style.setProperty('--badge-accent', color);
      var span = chorusSkinBadge.querySelector('span');
      if (span) span.textContent = skin;
    }
    if (chorusName) chorusName.textContent = name;
    if (chorusMeta) chorusMeta.textContent = cn + '  |  ' + lane + '  |  ' + region + '  |  ' + year;
    if (chorusQuote) chorusQuote.textContent = quote;
    if (chorusSplashCaption) chorusSplashCaption.textContent = skin + ' · ' + cn;

    if (chorusSplashFrame) {
      chorusSplashFrame.style.setProperty('--splash-accent', color);
      if (chorusSplashImg && splash && chorusSplashImg.getAttribute('src') !== splash) {
        chorusSplashFrame.classList.add('is-swapping');
        chorusSplashImg.src = splash;
        chorusSplashImg.alt = skin + ' ' + cn;
        clearTimeout(swapTimer);
        swapTimer = setTimeout(function () {
          chorusSplashFrame.classList.remove('is-swapping');
        }, 170);
      }
    }

    if (chorusPinStatus) {
      chorusPinStatus.textContent = pinnedChamp
        ? 'LOCKED: ' + pinnedChamp.getAttribute('data-champ-skin') + ' · PRESS ESC TO RELEASE'
        : 'HOVER TO PREVIEW · CLICK CARD TO LOCK · ESC TO RELEASE';
    }
    if (chorusResetBtn) {
      chorusResetBtn.hidden = !pinnedChamp;
    }
  }

  champBtns.forEach(function (btn, idx) {
    btn.addEventListener('mouseenter', function () {
      renderChamp(btn);
    });
    btn.addEventListener('focus', function () {
      renderChamp(btn);
    });
    btn.addEventListener('click', function () {
      if (pinnedChamp === btn) {
        pinnedChamp = null;
        renderChamp(btn);
      } else {
        pinnedChamp = btn;
        renderChamp(btn);
      }
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        champBtns[(idx + 1) % champBtns.length].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        champBtns[(idx - 1 + champBtns.length) % champBtns.length].focus();
      }
    });
  });

  var champDeck = document.getElementById('champDeck');
  if (champDeck) {
    champDeck.addEventListener('mouseleave', function () {
      if (pinnedChamp) {
        renderChamp(pinnedChamp);
      } else if (activeChamp) {
        renderChamp(activeChamp);
      }
    });
  }

  if (chorusResetBtn) {
    chorusResetBtn.addEventListener('click', function () {
      pinnedChamp = null;
      renderChamp(activeChamp || champBtns[0]);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && pinnedChamp) {
      pinnedChamp = null;
      renderChamp(activeChamp || champBtns[0]);
    }
  });

  /* ========================================================================
     4. 04 ARMORY — LOL Mythic Item Tooltip Card + Project Rack
     ======================================================================== */
  var projectLinks = Array.prototype.slice.call(document.querySelectorAll('.project-link'));
  var mythicTitle = document.getElementById('mythicTitle');
  var mythicTier = document.getElementById('mythicTier');
  var mythicGold = document.getElementById('mythicGold');
  var mythicStack = document.getElementById('mythicStack');
  var mythicPassive = document.getElementById('mythicPassive');
  var mythicIconSlot = document.getElementById('mythicIconSlot');
  var itemIconTemplates = document.getElementById('itemIconTemplates');
  var statAtkVal = document.getElementById('statAtkVal');
  var statApVal = document.getElementById('statApVal');
  var statDefVal = document.getElementById('statDefVal');
  var statAtkBar = document.getElementById('statAtkBar');
  var statApBar = document.getElementById('statApBar');
  var statDefBar = document.getElementById('statDefBar');

  function selectProject(link) {
    if (!link) return;
    projectLinks.forEach(function (el) { el.classList.toggle('is-active', el === link); });

    var atk = Math.max(0, Math.min(100, parseInt(link.getAttribute('data-atk') || '80', 10)));
    var ap = Math.max(0, Math.min(100, parseInt(link.getAttribute('data-ap') || '80', 10)));
    var def = Math.max(0, Math.min(100, parseInt(link.getAttribute('data-def') || '80', 10)));
    var iconKey = link.getAttribute('data-icon') || 'aegis';

    if (mythicTitle) mythicTitle.textContent = link.getAttribute('data-plate') || '';
    if (mythicTier) mythicTier.textContent = link.getAttribute('data-tier') || '';
    if (mythicGold) mythicGold.textContent = (link.getAttribute('data-gold') || '3000') + ' G';
    if (mythicStack) mythicStack.textContent = link.getAttribute('data-stack') || '';
    if (mythicPassive) mythicPassive.textContent = link.getAttribute('data-passive') || '';

    if (statAtkVal) statAtkVal.textContent = '+' + atk;
    if (statApVal) statApVal.textContent = '+' + ap;
    if (statDefVal) statDefVal.textContent = '+' + def;
    if (statAtkBar) statAtkBar.style.width = atk + '%';
    if (statApBar) statApBar.style.width = ap + '%';
    if (statDefBar) statDefBar.style.width = def + '%';

    if (itemIconTemplates && mythicIconSlot) {
      var tpl = itemIconTemplates.querySelector('template[data-item-icon="' + iconKey + '"]');
      if (tpl) {
        mythicIconSlot.innerHTML = tpl.innerHTML;
        mythicIconSlot.style.transform = 'scale(1.06)';
        setTimeout(function () { mythicIconSlot.style.transform = ''; }, 180);
      }
    }
  }

  projectLinks.forEach(function (link) {
    link.addEventListener('mouseenter', function () { selectProject(link); });
    link.addEventListener('focus', function () { selectProject(link); });
  });

  /* ========================================================================
     5. Snap-Paging + 295ms Diagonal Comic/Hextech Slash Transition
     ======================================================================== */
  var tracks = Array.prototype.slice.call(document.querySelectorAll('.home-track'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.chapter-dot'));
  var pagingToggle = document.getElementById('pagingToggle');
  var pagingLabel = document.getElementById('pagingLabel');
  var slashCurtain = document.getElementById('slashCurtain');
  var slashNum = document.getElementById('slashNum');
  var recallBtn = document.getElementById('recallBtn');

  var currentIndex = 0;
  var pagingMode = 'snap';
  try {
    var savedMode = localStorage.getItem('solowalker-home-paging');
    if (savedMode === 'free' || savedMode === 'snap') pagingMode = savedMode;
  } catch (e) {}

  var isTransitioning = false;
  var wheelLockUntil = 0;

  function syncDots(idx) {
    currentIndex = idx;
    dots.forEach(function (d, i) {
      d.classList.toggle('is-active', i === idx);
    });
  }

  function updatePagingUI() {
    if (!pagingToggle || !pagingLabel) return;
    pagingToggle.setAttribute('data-mode', pagingMode);
    pagingLabel.textContent = pagingMode === 'snap' ? '逐屏' : '连续';
  }
  updatePagingUI();

  if (pagingToggle) {
    pagingToggle.addEventListener('click', function () {
      pagingMode = pagingMode === 'snap' ? 'free' : 'snap';
      updatePagingUI();
      try { localStorage.setItem('solowalker-home-paging', pagingMode); } catch (e) {}
    });
  }

  function canSnapViewport() {
    if (pagingMode !== 'snap' || window.innerWidth <= 960 || prefersReduced) return false;
    return tracks.every(function (t) { return t.scrollHeight <= window.innerHeight + 28; });
  }

  var scrollRafId = null;
  var gleamTimer = null;

  function easeInOutQuart(t) {
    return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
  }

  function smoothScrollToY(targetY, duration, onDone) {
    if (scrollRafId) cancelAnimationFrame(scrollRafId);
    var startY = window.scrollY || window.pageYOffset || 0;
    var delta = targetY - startY;
    if (Math.abs(delta) < 2) {
      if (onDone) onDone();
      return;
    }
    var startTime = null;
    function step(ts) {
      if (startTime === null) startTime = ts;
      var elapsed = ts - startTime;
      var progress = Math.min(1, elapsed / duration);
      var eased = easeInOutQuart(progress);
      window.scrollTo(0, startY + delta * eased);
      if (progress < 1) {
        scrollRafId = requestAnimationFrame(step);
      } else {
        scrollRafId = null;
        if (onDone) onDone();
      }
    }
    scrollRafId = requestAnimationFrame(step);
  }

  function goToTrack(targetIdx, useGleam) {
    if (targetIdx < 0 || targetIdx >= tracks.length) return;
    if (targetIdx === currentIndex && isTransitioning) return;

    var target = tracks[targetIdx];
    var dir = targetIdx >= currentIndex ? 'down' : 'up';

    if (prefersReduced) {
      syncDots(targetIdx);
      window.scrollTo(0, target.offsetTop);
      return;
    }

    isTransitioning = true;
    syncDots(targetIdx);

    if (useGleam && slashCurtain && slashNum) {
      clearTimeout(gleamTimer);
      slashNum.textContent = target.getAttribute('data-track-num') || ('0' + (targetIdx + 1));
      slashCurtain.classList.remove('is-down', 'is-up');
      void slashCurtain.offsetWidth;
      slashCurtain.classList.add(dir === 'down' ? 'is-down' : 'is-up');
      gleamTimer = setTimeout(function () {
        slashCurtain.classList.remove('is-down', 'is-up');
      }, 780);
    }

    // Temporarily bypass CSS scroll-behavior: smooth so our rAF curve controls every frame cleanly
    var htmlEl = document.documentElement;
    htmlEl.style.scrollBehavior = 'auto';
    smoothScrollToY(target.offsetTop, 860, function () {
      htmlEl.style.scrollBehavior = '';
      isTransitioning = false;
    });
  }

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      var idx = parseInt(dot.getAttribute('data-goto') || '0', 10);
      goToTrack(idx, idx !== currentIndex);
    });
  });

  if (recallBtn) {
    recallBtn.addEventListener('click', function () {
      goToTrack(0, true);
    });
  }

  window.addEventListener('wheel', function (e) {
    if (!canSnapViewport()) return;
    if (Math.abs(e.deltaY) < 12) return;
    e.preventDefault();
    var now = performance.now();
    if (isTransitioning || now < wheelLockUntil) return;
    wheelLockUntil = now + 980;
    var next = e.deltaY > 0 ? currentIndex + 1 : currentIndex - 1;
    if (next >= 0 && next < tracks.length) {
      goToTrack(next, true);
    }
  }, { passive: false });

  window.addEventListener('keydown', function (e) {
    if (!canSnapViewport()) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'PageDown') {
      e.preventDefault();
      goToTrack(Math.min(tracks.length - 1, currentIndex + 1), true);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      goToTrack(Math.max(0, currentIndex - 1), true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToTrack(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToTrack(tracks.length - 1, true);
    }
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (isTransitioning) return;
      entries.forEach(function (entry) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
          var idx = parseInt(entry.target.getAttribute('data-track-index') || '0', 10);
          syncDots(idx);
        }
      });
    }, { threshold: [0.45, 0.65] });
    tracks.forEach(function (t) { io.observe(t); });
  }
})();
