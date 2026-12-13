(function () {
  var pageEl = document.querySelector('.blog-page');
  var searchInput = document.getElementById('blogSearchInput');
  var searchClear = document.getElementById('blogSearchClear');
  var catTrack = document.getElementById('catStringsTrack');
  var catChips = Array.prototype.slice.call(document.querySelectorAll('.cat-chip'));
  var rows = Array.prototype.slice.call(document.querySelectorAll('.post-row'));
  var tracklist = document.getElementById('postTracklist');
  var emptyEl = document.getElementById('blogEmpty');
  var statusText = document.getElementById('blogStatusText');
  var viewBtns = Array.prototype.slice.call(document.querySelectorAll('.view-switch-btn'));
  var treePanel = document.getElementById('docsTreePanel');

  if (!rows.length) return;

  var activeCat = 'ALL';
  var activeView = 'list';
  var kbdIndex = -1;
  var visibleLinks = [];

  // Read initial category from URL (?cat=...) or section attribute
  try {
    var params = new URLSearchParams(window.location.search);
    var urlCat = params.get('cat');
    if (urlCat) {
      activeCat = urlCat;
    } else if (pageEl && pageEl.getAttribute('data-initial-cat')) {
      activeCat = pageEl.getAttribute('data-initial-cat');
    }
  } catch (e) {}

  function setActiveChip(cat) {
    var matched = false;
    catChips.forEach(function (chip) {
      var isSelf = chip.getAttribute('data-cat') === cat;
      if (isSelf) matched = true;
      chip.classList.toggle('is-active', isSelf);
      chip.setAttribute('aria-selected', isSelf ? 'true' : 'false');
    });
    if (!matched) {
      activeCat = 'ALL';
      if (catChips[0]) {
        catChips[0].classList.add('is-active');
        catChips[0].setAttribute('aria-selected', 'true');
      }
    }
  }

  function clearKbdHighlight() {
    visibleLinks.forEach(function (a) { a.classList.remove('is-kbd-focus'); });
    kbdIndex = -1;
  }

  function applyFilters() {
    var rawQuery = searchInput ? searchInput.value.trim() : '';
    var tokens = rawQuery ? rawQuery.toLowerCase().split(/\s+/).filter(Boolean) : [];
    var count = 0;
    visibleLinks = [];

    if (searchClear) {
      searchClear.classList.toggle('is-visible', rawQuery.length > 0);
    }

    rows.forEach(function (row) {
      var cat = row.getAttribute('data-cat') || '';
      var blob = row.getAttribute('data-search') || '';
      var catOk = activeCat === 'ALL' || cat === activeCat;
      var queryOk = true;
      for (var i = 0; i < tokens.length; i++) {
        if (blob.indexOf(tokens[i]) === -1) {
          queryOk = false;
          break;
        }
      }
      var show = catOk && queryOk;
      row.hidden = !show;
      if (show) {
        count++;
        var numEl = row.querySelector('.post-num');
        if (numEl) numEl.textContent = count < 10 ? '0' + count : String(count);
        var linkEl = row.querySelector('.post-link');
        if (linkEl) visibleLinks.push(linkEl);
      }
    });

    clearKbdHighlight();

    if (emptyEl) emptyEl.hidden = count > 0 || activeView === 'tree';
    if (statusText) {
      if (tokens.length > 0) {
        statusText.innerHTML = '搜索结果 · 共 <span class="blog-status-strong">' + count + '</span> 篇';
      } else if (activeCat !== 'ALL') {
        statusText.innerHTML = '分类 [' + activeCat + '] · 共 <span class="blog-status-strong">' + count + '</span> 篇';
      } else {
        statusText.innerHTML = '全部归档 · 共 <span class="blog-status-strong">' + count + '</span> 篇';
      }
    }
  }

  function setView(view) {
    activeView = view;
    viewBtns.forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-view') === view);
    });
    if (tracklist) tracklist.hidden = view !== 'list';
    if (treePanel) treePanel.hidden = view !== 'tree';
    if (emptyEl) emptyEl.hidden = view === 'tree' || visibleLinks.length > 0;
  }

  // Category clicks
  var dragged = false;
  catChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      if (dragged) return;
      activeCat = chip.getAttribute('data-cat') || 'ALL';
      setActiveChip(activeCat);
      if (activeView === 'tree') setView('list');
      applyFilters();
    });
  });

  // Search events
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      if (activeView === 'tree') setView('list');
      applyFilters();
    });

    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        searchInput.value = '';
        activeCat = 'ALL';
        setActiveChip('ALL');
        applyFilters();
        searchInput.blur();
      } else if (e.key === 'ArrowDown' && visibleLinks.length) {
        e.preventDefault();
        kbdIndex = (kbdIndex + 1) % visibleLinks.length;
        visibleLinks.forEach(function (a, i) { a.classList.toggle('is-kbd-focus', i === kbdIndex); });
        visibleLinks[kbdIndex].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp' && visibleLinks.length) {
        e.preventDefault();
        kbdIndex = (kbdIndex - 1 + visibleLinks.length) % visibleLinks.length;
        visibleLinks.forEach(function (a, i) { a.classList.toggle('is-kbd-focus', i === kbdIndex); });
        visibleLinks[kbdIndex].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && kbdIndex >= 0 && visibleLinks[kbdIndex]) {
        e.preventDefault();
        window.location.href = visibleLinks[kbdIndex].getAttribute('href');
      }
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener('click', function () {
      searchInput.value = '';
      applyFilters();
      searchInput.focus();
    });
  }

  // '/' Shortcut to focus search
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && searchInput && document.activeElement !== searchInput) {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      e.preventDefault();
      searchInput.focus();
    }
  });

  // Horizontal Wheel + Drag on Category String Track
  if (catTrack) {
    catTrack.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        catTrack.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    var down = false;
    var startX = 0;
    var startScroll = 0;
    catTrack.addEventListener('pointerdown', function (e) {
      down = true;
      dragged = false;
      startX = e.clientX;
      startScroll = catTrack.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 6) {
        dragged = true;
        catTrack.classList.add('is-dragging');
        catTrack.scrollLeft = startScroll - dx;
      }
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      catTrack.classList.remove('is-dragging');
      setTimeout(function () { dragged = false; }, 30);
    });
  }

  // View Switch (List / Tree)
  viewBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setView(btn.getAttribute('data-view') || 'list');
    });
  });

  // Collapsible folders in Tree View
  if (treePanel) {
    treePanel.addEventListener('click', function (e) {
      var folderBtn = e.target.closest('.tree-folder-btn');
      if (!folderBtn) return;
      var li = folderBtn.closest('.tree-folder');
      if (li) li.classList.toggle('is-collapsed');
    });
  }

  setActiveChip(activeCat);
  applyFilters();
})();
