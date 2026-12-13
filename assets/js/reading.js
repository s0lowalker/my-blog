(function () {
  // 0. Deduplicate leading H1 in Markdown body if it duplicates the page header title
  var headerTitle = document.querySelector('.reader-title');
  var proseEl = document.getElementById('articleProse');
  if (headerTitle && proseEl) {
    var firstEl = proseEl.firstElementChild;
    if (firstEl && firstEl.tagName === 'H1') {
      var a = headerTitle.textContent.replace(/\s+/g, '').toLowerCase();
      var b = firstEl.textContent.replace(/\s+/g, '').toLowerCase();
      if (a === b || a.indexOf(b) !== -1 || b.indexOf(a) !== -1) {
        firstEl.style.display = 'none';
      }
    }
  }

  // 1. Mobile TOC Drawer Toggle
  var tocBtn = document.getElementById('tocMobileToggle');
  var tocDrawer = document.getElementById('tocMobileDrawer');
  if (tocBtn && tocDrawer) {
    tocBtn.addEventListener('click', function () {
      var open = tocDrawer.classList.toggle('is-open');
      tocBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      tocBtn.textContent = open ? '目录 -' : '目录 +';
    });
    tocDrawer.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') {
        tocDrawer.classList.remove('is-open');
        tocBtn.setAttribute('aria-expanded', 'false');
        tocBtn.textContent = '目录 +';
      }
    });
  }

  // 2. Desktop Left-Rail TOC Active Heading Highlight
  var desktopToc = document.getElementById('tocDesktop');
  var prose = document.getElementById('articleProse');
  if (desktopToc && prose && 'IntersectionObserver' in window) {
    var tocLinks = Array.prototype.slice.call(desktopToc.querySelectorAll('a[href^="#"]'));
    var linkMap = {};
    var headings = [];
    tocLinks.forEach(function (a) {
      var id = decodeURIComponent(a.getAttribute('href').slice(1));
      var target = document.getElementById(id);
      if (target) {
        linkMap[id] = a;
        headings.push(target);
      }
    });

    if (headings.length) {
      var setCurrent = function (id) {
        tocLinks.forEach(function (a) { a.classList.remove('is-current'); });
        if (linkMap[id]) {
          linkMap[id].classList.add('is-current');
        }
      };
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setCurrent(entry.target.id);
          }
        });
      }, { rootMargin: '-84px 0px -70% 0px', threshold: 0 });
      headings.forEach(function (h) { io.observe(h); });
      setCurrent(headings[0].id);
    }
  }

  // 3. Wrap Code Blocks with Language Header + One-Click Copy Button
  if (prose) {
    var pres = Array.prototype.slice.call(prose.querySelectorAll('pre:not(.mermaid)'));
    pres.forEach(function (pre) {
      if (pre.closest('.code-block-wrap')) return;
      var code = pre.querySelector('code');
      var lang = 'CODE';
      if (code) {
        var cls = code.className || '';
        var m = cls.match(/language-([a-zA-Z0-9_+-]+)/);
        if (m && m[1]) lang = m[1];
      }

      var wrap = document.createElement('div');
      wrap.className = 'code-block-wrap';

      var bar = document.createElement('div');
      bar.className = 'code-block-bar';
      bar.innerHTML = '<span class="code-lang-label">' + lang + '</span>';

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'code-copy-btn';
      copyBtn.textContent = 'COPY';
      copyBtn.addEventListener('click', function () {
        var text = code ? code.innerText : pre.innerText;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.textContent = 'COPIED';
            copyBtn.classList.add('is-copied');
            setTimeout(function () {
              copyBtn.textContent = 'COPY';
              copyBtn.classList.remove('is-copied');
            }, 1500);
          });
        }
      });

      bar.appendChild(copyBtn);
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(bar);
      wrap.appendChild(pre);
    });
  }

  // 4. Image Zoom Lightbox (Great for Security Lab Screenshots)
  var lightbox = document.getElementById('imgLightbox');
  var lightboxImg = document.getElementById('imgLightboxTarget');
  if (prose && lightbox && lightboxImg) {
    prose.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'IMG') {
        lightboxImg.src = e.target.currentSrc || e.target.src;
        lightboxImg.alt = e.target.alt || '';
        lightbox.classList.add('is-open');
      }
    });
    lightbox.addEventListener('click', function () {
      lightbox.classList.remove('is-open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
        lightbox.classList.remove('is-open');
      }
    });
  }
})();
