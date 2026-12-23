// One draggable ASCII octopus, behind the page on every screen size.
(() => {
  const water = document.getElementById('guppy-water');
  const content = document.getElementById('academic-content');
  if (!water || !content) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const modalOpen = () => Boolean(document.querySelector('dialog[open]'));
  const tau = 2 * Math.PI;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const random = (a, b) => a + Math.random() * (b - a);
  let frame, last, time = 0;
  const canvas = document.createElement('canvas');
  canvas.className = 'swimmer';
  water.append(canvas);
  const pet = {
    canvas, pen: canvas.getContext('2d'), blinkAt: 2, drag: null,
    face: '#1a3976', glint: '#fff', lean: still.matches ? 1 : 0
  };

  // The shell is made of monospaced glyphs, including a small glint near the top.
  // Cache the lettering at the current display scale. Only the arms and face move.
  function makeShell(pet) {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = pet.canvas.width;
    const p = sprite.getContext('2d');
    const ratio = sprite.width / 240;
    p.setTransform(ratio, 0, 0, ratio, sprite.width / 2, sprite.height / 2);
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    // A soft backlight keeps the same dark eyes and smile visible on navy.
    if (pet.dark) {
      const glow = p.createRadialGradient(0, -12, 18, 0, -12, 62);
      glow.addColorStop(0, '#a4d5fff2');
      glow.addColorStop(.52, '#98caffbf');
      glow.addColorStop(1, '#91baff00');
      p.fillStyle = glow;
      p.fillRect(-65, -78, 130, 130);
    }
    const step = pet.step;
    p.font = 'bold ' + step * 1.62 + 'px monospace';
    for (let row = 0; row <= 120 / (step * 1.28); row++) {
      const y = row * step * 1.28 - 80;
      const n = Math.floor(72 * Math.sqrt(1 - ((y + 20) / 63) ** 2) / step);
      for (let col = -n; col <= n; col++) {
        const x = col * step;
        if (Math.abs(Math.abs(x) - 25) <= 10 && Math.abs(y + 16) <= 13) continue;
        if (Math.abs(x) <= 12 && Math.abs(y - 1) < 9) continue;
        const rim = Math.abs(col) === n || !row || y > 40 - step * 1.28;
        const shine = ((x + 28) / 24) ** 2 + ((y + 55) / 13) ** 2 < 1;
        p.fillStyle = rim ? pet.rim : pet.ink;
        p.globalAlpha = rim ? .89 : .45 + (y + 80) * .002;
        const letter = '010x10+0'[(row * 3 + col * col + Math.abs(col)) % 8];
        p.fillText(shine ? '·' : letter, x, y);
      }
    }
    return sprite;
  }

  const arms = [
    [57, 3, 83, 31, 118, 22, 103, -6],
    [44, 20, 52, 51, 99, 69, 98, 40],
    [25, 28, 20, 61, 71, 91, 66, 66],
    [9, 34, 16, 52, -9, 86, 23, 82]
  ];

  // The curves, letters and phase offsets only change when the pet is resized.
  function armPoints(step, size) {
    const points = [];
    for (const direction of [-1, 1]) {
      arms.forEach(([x0,y0,x1,y1,x2,y2,x3,y3], arm) => {
        const count = Math.round((arm < 2 ? 88 : 69) / step);
        for (let i = 0; i <= count; i++) {
          const t = i / count, s = 1 - t;
          const x = s ** 3 * x0 + 3 * s * s * t * x1 + 3 * s * t * t * x2 + t ** 3 * x3;
          const y = s ** 3 * y0 + 3 * s * s * t * y1 + 3 * s * t * t * y2 + t ** 3 * y3;
          points.push({
            x: direction * x, y, dx: direction * 6 * t, dy: 9 * t,
            phase: arm * 1.14 + direction * .6 - 3 * t,
            lift: arm === 0 ? 35 * t * t : 0,
            glyph: i === count ? 'o' : i % 2 ? '1' : '0',
            alpha: .8 - .22 * t, offset: -direction * 6,
            sucker: t < .7 && size > 125 ? .39 - .23 * t : 0
          });
        }
      });
    }
    return points;
  }

  function draw(pet) {
    const { pen: p, size, canvas, step } = pet;
    const beat = time * 1.35;
    const happy = pet.drag || pet.hover;
    p.setTransform(1, 0, 0, 1, 0, 0);
    p.clearRect(0, 0, canvas.width, canvas.height);
    const scale = canvas.width / 240;
    p.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    p.translate(0, 4 * Math.sin(beat));
    p.rotate(pet.lean * (.085 + .065 * Math.sin(beat * .5)));
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.fillStyle = pet.ink;
    p.font = 'bold ' + step * 1.65 + 'px monospace';
    for (const point of pet.points) {
      const wave = beat + point.phase;
      const x = point.x + point.dx * Math.cos(wave);
      const y = point.y + point.dy * Math.sin(wave) - (happy ? point.lift : 0);
      p.globalAlpha = point.alpha;
      p.fillText(point.glyph, x, y);
      if (point.sucker) {
        p.globalAlpha = point.sucker;
        p.fillText('°', x + point.offset, y + 4);
      }
    }
    p.globalAlpha = 1;
    p.drawImage(pet.shell, -120, -120, 240, 240);
    p.lineCap = 'round';
    p.strokeStyle = pet.face;
    p.lineWidth = 4;
    if (time > pet.blinkAt + .18) pet.blinkAt = time + random(2.3, 5.5);
    function oval(x, y, w, h, color) {
      p.beginPath();
      p.ellipse(x, y, w, h, 0, 0, tau);
      p.fillStyle = color;
      p.fill();
    }
    for (const sign of [-1, 1]) {
      const x = 25 * sign;
      if (happy || time >= pet.blinkAt) {
        p.beginPath();
        p.moveTo(x - 7, -13);
        p.quadraticCurveTo(x, happy ? -27 : -15, x + 7, -13);
        p.stroke();
      } else {
        oval(x, -16, 7.7, 10.2, pet.face);
        oval(x - 2, -20, 2.9, 2.9, pet.glint);
        oval(x + 3, -13, 1.4, 1.4, pet.glint);
      }
      oval(sign * 39, -3, 9, 4.6, '#ff8faec9');
    }
    p.beginPath();
    p.moveTo(-7, -1);
    p.quadraticCurveTo(0, happy ? 14 : 8, 7, -1);
    p.stroke();
    p.fillStyle = pet.ink;
    p.font = 'bold ' + step * 2 + 'px monospace';
    for (let i = 0; i < 4; i++) {
      const age = (time * .24 + i / 4) % 1;
      p.globalAlpha = .62 * Math.sin(age * Math.PI);
      p.fillText(i % 3 ? '°' : 'o', (86 + 9 * Math.sin(i + 8 * age)), -22 - 81 * age);
    }
    p.globalAlpha = 1;
    canvas.style.transform = 'translate3d(' + (pet.x - size / 2) + 'px,' + (pet.y - size / 2) + 'px,0)';
  }

  // Measure lines only when layout changes. Scroll translates cached rectangles
  // separately for the document, the sticky profile and fixed controls.
  const sidebar = content.querySelector('.author-sidebar');
  const obstacles = [];
  const lines = [];
  let measurement, layoutDirty = true;
  function measure() {
    measurement = 0;
    const side = sidebar.getBoundingClientRect();
    const pageY = scrollY;
    if (layoutDirty) {
      layoutDirty = false;
      lines.length = 0;
      const add = (rect, layer) => {
        if (!rect.width || !rect.height) return;
        const offset = layer === 'page' ? pageY : layer === 'rail' ? -side.top : 0;
        lines.push({ layer, left: rect.left, right: rect.right,
          y: rect.top + offset, height: rect.height, top: 0, bottom: 0 });
      };
      const layerFor = el => side.width && sidebar.contains(el) ? 'rail' : 'page';
      const text = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (text.nextNode()) {
        const node = text.currentNode;
        if (!node.textContent.trim() || node.parentElement.closest('script, style, [hidden], dialog')) continue;
        range.selectNodeContents(node);
        const layer = layerFor(node);
        for (const rect of range.getClientRects()) add(rect, layer);
      }
      for (const el of document.querySelectorAll('.end-links a, .year-filter, .paper-resources a, #academic-content img')) {
        add(el.getBoundingClientRect(), layerFor(el));
      }
      for (const el of document.querySelectorAll('.glass-nav, #section-links, .theme-toggle, .guppy-chat, .guppy-chat__toggle')) {
        add(el.getBoundingClientRect(), 'fixed');
      }
    }
    obstacles.length = 0;
    const limit = water.clientHeight + pet.size;
    for (const line of lines) {
      line.top = line.y + (line.layer === 'page' ? -pageY : line.layer === 'rail' ? side.top : 0);
      line.bottom = line.top + line.height;
      if (line.bottom >= -pet.size && line.top <= limit) obstacles.push(line);
    }
    shade();
    updateGrabCursor();
  }

  function scheduleScroll() {
    if (!measurement) measurement = requestAnimationFrame(measure);
  }
  function scheduleMeasure() {
    layoutDirty = true;
    scheduleScroll();
  }

  function shade() {
    let distance = pet.size * .55;
    for (const rect of obstacles) {
      const dx = Math.max(rect.left - pet.x, pet.x - rect.right, 0);
      const dy = Math.max(rect.top - pet.y, pet.y - rect.bottom, 0);
      if (dx >= distance || dy >= distance) continue;
      distance = Math.min(distance, Math.sqrt(dx * dx + dy * dy));
      if (distance === 0) break;
    }
    const t = clamp((distance / pet.size - .19) / .36, 0, 1);
    const opacity = pet.minOpacity + (1 - pet.minOpacity) * t * t * (3 - 2 * t);
    if (opacity !== pet.opacity) canvas.style.opacity = pet.opacity = opacity;
  }

  function destination() {
    const { left, right, top, bottom, x, y } = pet;
    pet.fromX = x;
    pet.fromY = y;
    // Mix open-water stops with trips across the reading column.
    const stop = Math.random();
    pet.toX = stop < .22 ? random(left, left + .12 * (right - left))
      : stop < .44 ? random(right - .12 * (right - left), right)
      : random(left, right);
    pet.toY = random(top, bottom);
    pet.elapsed = 0;
    pet.duration = 3 + Math.hypot(pet.toX - x, pet.toY - y) / random(38, 70);
  }

  function place(x, y) {
    pet.x = clamp(x, pet.left, pet.right);
    pet.y = clamp(y, pet.top, pet.bottom);
    shade();
    updateGrabCursor();
  }

  function prepareArtwork(size, dark) {
    const pixels = Math.ceil(size * Math.min(2, devicePixelRatio || 1));
    const resized = size !== pet.size;
    if (resized) {
      pet.size = size;
      pet.step = clamp(975 / size, 6.2, 13);
      pet.points = armPoints(pet.step, size);
      canvas.style.width = canvas.style.height = size + 'px';
    }
    if (!resized && pixels === canvas.width && pet.dark === dark) return;
    if (pixels !== canvas.width || pixels !== canvas.height) canvas.width = canvas.height = pixels;
    pet.minOpacity = dark ? .27 : .30;
    pet.dark = dark;
    pet.ink = dark ? '#80a7e7' : '#497ae6';
    pet.rim = dark ? '#9ebdef' : '#285ecb';
    pet.shell = makeShell(pet);
  }

  function layout() {
    const width = water.clientWidth, height = water.clientHeight;
    if (!width || !height) return;
    const dark = document.documentElement.dataset.theme === 'dark';
    if (pet.width === width && pet.height === height && pet.dark === dark && pet.dpr === devicePixelRatio) return;
    Object.assign(pet, { width, height, dpr: devicePixelRatio });
    const size = Math.min(clamp(width * .087, 98, 230), height * .34, width * .35);
    prepareArtwork(size, dark);
    const r = size / 2;
    pet.left = pet.top = r;
    pet.right = width - r;
    pet.bottom = height - r;
    place(pet.x ?? Math.max(r + 5, content.getBoundingClientRect().left / 2), pet.y ?? height * .38);
    pet.lastX = pet.x;
    pet.lastY = pet.y;
    destination();
    scheduleMeasure();
    draw(pet);
  }

  // The canvas sits behind the page. Use the same hit test for the paw and
  // the drag, including blank spaces between lines of selectable text.
  const controls = 'a, button, input, textarea, select, dialog, .glass-header, .guppy-chat';
  let mouse = null;
  function canGrab(x, y) {
    return Math.hypot(x - pet.x, y - pet.y) <= pet.size * .48 &&
      !obstacles.some(b => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom);
  }
  function updateGrabCursor() {
    const available = Boolean(pet.drag || (mouse && canGrab(mouse.x, mouse.y)));
    if (available === pet.hover) return;
    pet.hover = available;
    document.documentElement.classList.toggle('can-grab-swimmer', available);
    if (still.matches) draw(pet);
  }
  function trackMouse(e) {
    if (e.pointerType !== 'mouse' || pet.drag) return;
    mouse = e.buttons || e.target.closest(controls) ? null : { x: e.clientX, y: e.clientY };
    updateGrabCursor();
  }
  function clearMouse() {
    mouse = null;
    updateGrabCursor();
  }
  document.addEventListener('pointerover', trackMouse);
  document.addEventListener('pointermove', trackMouse, { passive: true });
  document.addEventListener('pointerup', trackMouse);
  document.documentElement.addEventListener('pointerleave', clearMouse);
  window.addEventListener('blur', clearMouse);
  document.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pet.drag || modalOpen() || e.target.closest(controls)) return;
    if (!canGrab(e.clientX, e.clientY)) return;
    const dx = e.clientX - pet.x, dy = e.clientY - pet.y;
    pet.drag = { id: e.pointerId, dx, dy };
    updateGrabCursor();
    canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId !== pet.drag?.id) return;
    // The frame loop paints the latest pointer position once per refresh.
    place(e.clientX - pet.drag.dx, e.clientY - pet.drag.dy);
    if (still.matches) draw(pet);
  });
  canvas.addEventListener('lostpointercapture', () => {
    pet.drag = null;
    clearMouse();
    destination();
  });

  function swim(dt) {
    pet.elapsed += dt;
    const u = Math.min(1, pet.elapsed / pet.duration);
    const ease = (1 - Math.cos(Math.PI * u)) / 2;
    const curl = Math.sin(tau * u) * Math.sin(Math.PI * u);
    place(pet.fromX + (pet.toX - pet.fromX) * ease + 22 * curl,
      pet.fromY + (pet.toY - pet.fromY) * ease - 18 * curl);
    if (u === 1) destination();
  }

  // Follow the actual path, including curves and dragging. Ease upright below
  // 12 px/s to avoid a sudden flip when the octopus turns or comes to rest.
  function updateLean(dt) {
    const dx = pet.x - pet.lastX, dy = pet.y - pet.lastY;
    pet.lastX = pet.x;
    pet.lastY = pet.y;
    if (!dt) return;
    const heading = dx / Math.max(Math.hypot(dx, dy), 12 * dt);
    pet.lean += (heading - pet.lean) * (1 - Math.exp(-dt / .16));
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const dt = clamp((now - last) / 1000, 0, .08);
    last = now;
    time += dt;
    if (!pet.drag && !pet.hover) swim(dt);
    updateLean(dt);
    draw(pet);
  }
  function play() {
    cancelAnimationFrame(frame);
    if (document.hidden || modalOpen()) {
      clearMouse();
      return;
    }
    if (still.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  new MutationObserver(layout).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new ResizeObserver(layout).observe(water);
  const regions = new ResizeObserver(scheduleMeasure);
  for (const el of document.querySelectorAll('#academic-content, .author-sidebar, #section-links, .guppy-chat, .end-links')) {
    regions.observe(el);
  }
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  document.fonts.ready.then(scheduleMeasure);
  document.fonts.addEventListener('loadingdone', scheduleMeasure);
  content.addEventListener('load', scheduleMeasure, true);
  document.addEventListener('visibilitychange', play);
  still.addEventListener('change', play);
  const modalObserver = new MutationObserver(play);
  for (const modal of document.querySelectorAll('dialog')) {
    modalObserver.observe(modal, { attributes: true, attributeFilter: ['open'] });
  }
  layout();
  play();
})();
