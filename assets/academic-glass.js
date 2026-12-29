// Navigation and interactions adapted from the w-r-s.github.io academic theme.
(() => {
  const root = document.documentElement;
  const theme = document.querySelector('.theme-toggle');
  const mobile = matchMedia('(max-width: 860px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('.glass-nav');
  const menu = nav.querySelector('.nav-toggle');
  const label = menu.querySelector('span');
  const indicator = nav.querySelector('.glass-nav-indicator');
  const progress = document.querySelector('.reading-progress');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let active;
  let queued = false;

  function modifiedClick(event) {
    return event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
  }

  function updateThemeLabel() {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    theme.setAttribute('aria-pressed', String(dark));
  }
  updateThemeLabel();
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    updateThemeLabel();
    try { localStorage.setItem('pengpenglang-theme', root.dataset.theme); } catch (_) {}
  });

  const backToTop = document.querySelector('.back-to-top');
  const submarine = backToTop.querySelector('.top-sub');
  backToTop.addEventListener('click', event => {
    if (reduced.matches || modifiedClick(event) || backToTop.classList.contains('is-rising')) return;

    // Keep the submarine in the viewport while the native anchor scrolls the footer away.
    const { left, top, width, height } = submarine.getBoundingClientRect();
    const sub = submarine.cloneNode(false);
    sub.classList.add('is-rising');
    sub.style.left = left + width / 2 + 'px';
    sub.style.top = top + height / 2 + 'px';
    document.body.append(sub);
    backToTop.classList.add('is-rising');
    // Keep the ascent continuous while the hull gently changes direction.
    const rise = sub.animate([
      { translate: '-50% -50%', transform: 'translateX(0) rotate(-10deg)', opacity: 1, easing: 'ease-in-out' },
      { transform: 'translateX(17px) rotate(-16deg) scale(1.1)', offset: .22, easing: 'ease-in-out' },
      { opacity: 1, offset: .34, easing: 'ease-in-out' },
      { transform: 'translateX(-16px) rotate(4deg)', offset: .54, easing: 'ease-in-out' },
      { transform: 'translateX(10px) rotate(-10deg) scale(.88)', offset: .86, easing: 'ease-out' },
      { translate: '-50% calc(-50% - 48dvh)', transform: 'translateX(6px) rotate(-6deg) scale(.8)', opacity: 0 }
    ], { duration: 700, fill: 'forwards' });
    rise.onfinish = rise.oncancel = () => {
      sub.remove();
      backToTop.classList.remove('is-rising');
    };
  });

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) || event.target.closest('a')) setMenu(false);
  });
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) setMenu(false);
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches) {
      setMenu(false);
      menu.focus();
    }
  });
  mobile.addEventListener('change', () => setMenu(false));

  function highlight(link) {
    active?.removeAttribute('aria-current');
    active = link;
    active.setAttribute('aria-current', 'location');
    label.textContent = active.textContent;
    if (!mobile.matches) {
      indicator.style.width = active.offsetWidth + 'px';
      indicator.style.transform = 'translateX(' + active.offsetLeft + 'px)';
    }
  }
  function update() {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0) + ')';
    let current = links[0];
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= 128) current = links[i];
    });
    // On a tall display the last few sections cannot scroll all the way to the header.
    if (max > 0 && scrollY >= max - 1) {
      const target = links.findIndex(link => link.hash === location.hash);
      current = target >= 0 && sections[target].getBoundingClientRect().top >= 90
        ? links[target] : links[links.length - 1];
    }
    if (current !== active) highlight(current);
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }
  function refresh() {
    update();
    highlight(active);
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('hashchange', schedule);
  addEventListener('resize', refresh);
  new ResizeObserver(schedule).observe(document.querySelector('main'));
  document.fonts.ready.then(refresh);
  update();

  // Keep the built-in snapshot visible while checking the independent data branch.
  const metrics = document.querySelector('.profile-metrics');
  function showMetric(badge, record) {
    const count = badge.querySelector('.metric-count');
    const valid = record && record.account === badge.dataset.account &&
      Number.isSafeInteger(record.value) && record.value >= 0 &&
      /^\d{4}-\d{2}-\d{2}$/.test(record.checked) && record.checked >= count.dataset.checked;
    if (valid) {
      count.textContent = record.value;
      count.dataset.checked = record.checked;
    }
    const description = badge.title.split(' · Checked ')[0];
    badge.title = count.dataset.checked ? description + ' · Checked ' + count.dataset.checked : description;
    badge.setAttribute('aria-label', description + ' — ' + count.textContent);
    return valid ? record.checked : '';
  }
  async function refreshMetrics() {
    if (!metrics) return;
    const badges = [...metrics.querySelectorAll('[data-metric]')];
    badges.forEach(badge => showMetric(badge));
    const repo = metrics.dataset.repository;
    if (!repo) return;
    const path = 'google-scholar-stats/profile_metrics.json';
    const urls = ['https://raw.githubusercontent.com/' + repo + '/' + path];
    if (metrics.dataset.cdn === 'true') urls.unshift('https://cdn.jsdelivr.net/gh/' + repo + '@' + path);
    // Use the same UTC+8 calendar day as the workflow.
    const today = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
    for (const url of urls) {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(5000), credentials: 'omit', cache: 'no-cache' });
        if (!response.ok) continue;
        const data = await response.json();
        const dates = badges.map(badge => showMetric(badge, data[badge.dataset.metric]));
        // A successful CDN request can still return stale or incomplete counts.
        if (dates.every(date => date === today)) return;
      } catch { /* Try the next source, then retain the bundled counts. */ }
    }
  }
  // The first paint only needs the static profile. Defer enhancements until idle.
  function whenIdle(fn) {
    if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout: 1200 });
    else setTimeout(fn, 100);
  }
  whenIdle(refreshMetrics);
  const ocean = document.querySelector('[data-ocean]');
  if (ocean) whenIdle(() => {
    const script = document.createElement('script');
    script.src = ocean.dataset.ocean;
    document.head.append(script);
  });

  // Content stays readable without JS. Only animate its first entrance from below.
  function floatIn(el, index) {
    if (reduced.matches) return;
    el.animate([
      { opacity: 0, transform: 'translateY(16px)' },
      { opacity: 1, transform: 'none' }
    ], {
      duration: 520, delay: Math.min(index, 3) * 45,
      easing: 'cubic-bezier(.2,.72,.24,1)', fill: 'backwards'
    });
  }

  const reveal = 'IntersectionObserver' in window && !reduced.matches
    ? new IntersectionObserver(entries => {
        let index = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal.unobserve(entry.target);
          floatIn(entry.target, index++);
        }
      })
    : null;

  // Start even a rapid second change at the current on-screen height. Returning
  // to auto size after the animation keeps wrapping and future image loads fluid.
  function changeList(list, render) {
    if (reduced.matches) {
      render();
      return;
    }
    const visibleRows = () => [...list.children].filter(row => !row.hidden);
    const before = list.getBoundingClientRect().height;
    const previous = visibleRows();
    list.getAnimations().find(animation => animation.id === 'list-height')?.cancel();
    render();
    const after = list.getBoundingClientRect().height;
    if (Math.abs(after - before) > 1) {
      list.animate([
        { height: before + 'px', overflowY: 'clip' },
        { height: after + 'px', overflowY: 'clip' }
      ], { id: 'list-height', duration: 440, easing: 'cubic-bezier(.28,.06,.2,1)' });
    }

    visibleRows().forEach((row, i) => {
      if (row === previous[i]) return;
      if (row.getBoundingClientRect().top >= innerHeight) {
        reveal?.observe(row);
      } else {
        reveal?.unobserve(row);
        floatIn(row, i);
      }
    });
  }

  // Keep the full list accessible when JavaScript or native dialogs are unavailable.
  const newsArchive = document.getElementById('news-archive');
  if (newsArchive?.showModal) {
    const news = document.getElementById('news-list');
    const controls = document.querySelector('.news-controls');
    const pager = controls.querySelector('.news-pages');
    const archiveList = newsArchive.querySelector('.archive-list');
    const month = entry => entry.querySelector('time').dateTime;
    const entries = [...news.children].sort((a, b) => month(b).localeCompare(month(a)));
    const pageSize = 5;
    const pageCount = Math.ceil(entries.length / pageSize);

    function showNewsPage(current) {
      const start = (current - 1) * pageSize;
      news.replaceChildren(...entries.slice(start, start + pageSize));
      if (pageCount < 2) return;

      // Keep the first, last and neighboring pages within reach.
      const pages = [];
      for (let n = 1; n <= pageCount; n++) {
        if (pageCount <= 5 || n === 1 || n === pageCount || Math.abs(n - current) <= 1) {
          pages.push(n);
        }
      }
      pager.replaceChildren();
      let previous = 0;
      for (const n of pages) {
        if (n > previous + 1) {
          const gap = document.createElement('span');
          gap.textContent = '…';
          gap.setAttribute('aria-hidden', 'true');
          pager.append(gap);
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = n;
        button.setAttribute('aria-label', 'News page ' + n);
        button.setAttribute('aria-controls', news.id);
        button.value = n;
        if (n === current) button.setAttribute('aria-current', 'page');
        pager.append(button);
        previous = n;
      }
    }

    pager.addEventListener('click', event => {
      const choice = event.target.closest('button');
      if (!choice || choice.hasAttribute('aria-current')) return;
      changeList(news, () => showNewsPage(Number(choice.value)));
      pager.querySelector('[aria-current]').focus({ preventScroll: true });
    });
    showNewsPage(1);
    controls.hidden = entries.length === 0;
    pager.hidden = pageCount < 2;
    document.getElementById('all-news').addEventListener('click', () => {
      if (!archiveList.childElementCount) {
        archiveList.replaceChildren(...entries.map(entry => entry.cloneNode(true)));
      }
      newsArchive.showModal();
      archiveList.scrollTop = 0;
    });
    newsArchive.addEventListener('click', event => {
      if (event.target === newsArchive) newsArchive.close();
    });
  }

  const filter = document.querySelector('.year-filter');
  if (filter) {
    const buttons = filter.querySelectorAll('button');
    const list = document.querySelector('#publications .academic-list');
    const papers = list.querySelectorAll('.paper-row');
    filter.hidden = false;
    filter.addEventListener('click', event => {
      const choice = event.target.closest('button');
      if (!choice || choice.getAttribute('aria-pressed') === 'true') return;
      const year = choice.dataset.year;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
      changeList(list, () => {
        for (const paper of papers) paper.hidden = Boolean(year && paper.dataset.year !== year);
      });
    });
  }

  // Measure after pagination so collapsing the initial archive never hides the first screen.
  if (reveal) {
    const blocks = document.querySelectorAll(
      '.page-section > h2, .news-heading, .publications-heading, .academic-list > .academic-row, ' +
      '.friends-intro, .misc-columns, #visitors, .end-links'
    );
    for (const block of blocks) {
      if (block.getBoundingClientRect().top >= innerHeight) reveal.observe(block);
    }
  }

  // Figures, comics and videos share one keyboard-accessible viewer.
  const viewer = document.getElementById('figure-view');
  const frame = viewer.querySelector('.preview-frame');
  const image = frame.querySelector('img');
  const video = frame.querySelector('video');
  const pages = viewer.querySelector('.preview-pages');
  const zoom = viewer.querySelector('.preview-zoom');
  const original = viewer.querySelector('a');
  const failed = viewer.querySelector('.preview-error');
  let source, page, total;

  function showPage(number) {
    if (number < 1 || number > total) return;
    page = number;
    pages.querySelector('[role=status]').textContent = page + ' / ' + total;
    for (const button of pages.querySelectorAll('button')) {
      button.disabled = Number(button.dataset.step) < 0 ? page === 1 : page === total;
    }
    image.alt = viewer.getAttribute('aria-label') + (total > 1 ? ', page ' + page : '');
    failed.hidden = true;
    image.hidden = false;
    zoom.disabled = false;
    image.src = source.dataset.prefix ? source.dataset.prefix + '-' + page + '.jpg' : (source.dataset.screen || source.href);
    frame.scrollTo(0, 0);
  }

  function setZoom(enlarged) {
    frame.classList.toggle('enlarged', enlarged);
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.setAttribute('aria-label', enlarged ? 'Zoom out' : 'Zoom in');
    zoom.textContent = enlarged ? '−' : '＋';
    frame.scrollTo(0, 0);
  }
  function previewError(event) {
    if (!viewer.open || event.target.hidden) return;
    if (event.target === image && source.dataset.screen && image.src !== source.href) {
      image.src = source.href;
      return;
    }
    event.target.hidden = true;
    failed.hidden = false;
    zoom.disabled = true;
  }
  image.addEventListener('error', previewError);
  video.addEventListener('error', previewError);
  for (const link of document.querySelectorAll('a[data-preview]')) {
    link.addEventListener('click', event => {
      if (!viewer.showModal || modifiedClick(event)) return;
      event.preventDefault();
      source = link;
      original.href = link.href;
      const isVideo = link.dataset.preview === 'video';
      zoom.hidden = isVideo;
      video.hidden = !isVideo;
      image.hidden = isVideo;
      failed.hidden = true;
      total = Number(link.dataset.pages) || 1;
      pages.hidden = total === 1;
      const paper = link.closest('.paper-row').querySelector('.paper-title').textContent;
      const kind = link.classList.contains('zoom-figure') ? 'Figure' : link.textContent.trim();
      viewer.setAttribute('aria-label', kind + ' – ' + paper);
      viewer.showModal();
      setZoom(false);
      if (isVideo) {
        video.setAttribute('aria-label', paper);
        video.src = link.href;
        // If the browser blocks automatic playback, the native play button remains available.
        video.play().catch(() => {});
      } else {
        showPage(1);
      }
    });
  }
  zoom.addEventListener('click', () => setZoom(!frame.classList.contains('enlarged')));
  image.addEventListener('click', event => {
    const enlarged = !frame.classList.contains('enlarged');
    const x = event.offsetX / image.clientWidth, y = event.offsetY / image.clientHeight;
    setZoom(enlarged);
    if (enlarged) frame.scrollTo(x * image.clientWidth - frame.clientWidth / 2, y * image.clientHeight - frame.clientHeight / 2);
  });
  pages.addEventListener('click', event => {
    if (event.target.dataset.step) showPage(page + Number(event.target.dataset.step));
  });
  viewer.addEventListener('keydown', event => {
    if (total === 1 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showPage(page + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  viewer.querySelector('.preview-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target === frame) viewer.close();
  });
  viewer.addEventListener('close', () => {
    image.removeAttribute('src');
    if (video.hasAttribute('src')) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
  });

  // If the rail is taller than the screen, let it scroll with the document until the map is visible.
  const sidebar = document.querySelector('.author-sidebar');
  new ResizeObserver(() => {
    sidebar.style.setProperty('--rail-height', sidebar.offsetHeight + 'px');
  }).observe(sidebar);

  // Process only the latest hover position per display frame.
  let pendingHover, hoverFrame;
  document.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    pendingHover = event;
    if (hoverFrame) return;
    hoverFrame = requestAnimationFrame(() => {
      hoverFrame = 0;
      const { target, clientX, clientY } = pendingHover;
      pendingHover = null;
      const surface = target.closest('.glass-nav, .theme-toggle, .year-filter, .news-pages, .academic-row');
      if (!surface) return;
      const bounds = surface.getBoundingClientRect();
      surface.style.setProperty('--light', clientX - bounds.left + 'px');
      surface.style.setProperty('--light-y', clientY - bounds.top + 'px');
    });
  }, { passive: true });
})();
