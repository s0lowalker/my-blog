(function () {
  // Theme Toggle
  var toggleBtn = document.getElementById('themeToggleBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      var root = document.documentElement;
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('solowalker-theme', next);
      } catch (e) {}
      window.dispatchEvent(new CustomEvent('solowalker:themechange', { detail: { theme: next } }));
    });
  }

  // Clickable Autograph Replay
  var autoBtn = document.getElementById('autographBtn');
  if (autoBtn) {
    autoBtn.addEventListener('click', function () {
      autoBtn.classList.remove('is-replaying');
      void autoBtn.offsetWidth;
      autoBtn.classList.add('is-replaying');
    });
  }
})();
