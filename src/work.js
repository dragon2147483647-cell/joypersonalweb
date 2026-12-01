const TAU = Math.PI * 2;
const springConfig = {
  x: [120, 17], y: [120, 17], z: [140, 20],
  rx: [160, 18], ry: [160, 18], rz: [120, 15],
  s: [170, 21], open: [110, 20], opacity: [90, 20],
};
const springKeys = Object.keys(springConfig);

function mod(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function makeOrbit(width, height, mobile) {
  const rx = width * (mobile ? .36 : .38);
  const ry = height * (mobile ? .24 : .30);
  const cx = width * .5;
  const cy = height * (mobile ? .51 : .53);
  const points = [];
  let total = 0;
  let previous;
  for (let i = 0; i <= 720; i++) {
    const angle = i / 720 * TAU;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const point = {
      x: cx + Math.sign(cos) * Math.sqrt(Math.abs(cos)) * rx,
      y: cy + Math.sign(sin) * Math.sqrt(Math.abs(sin)) * ry,
      distance: 0,
    };
    if (previous) total += Math.hypot(point.x - previous.x, point.y - previous.y);
    point.distance = total;
    points.push(point);
    previous = point;
  }
  return { points, total, cx, cy, rx, ry };
}

function sampleOrbit(orbit, phase) {
  const distance = mod(phase, 1) * orbit.total;
  let low = 0;
  let high = orbit.points.length - 1;
  while (low + 1 < high) {
    const middle = (low + high) >> 1;
    if (orbit.points[middle].distance < distance) low = middle;
    else high = middle;
  }
  const a = orbit.points[low];
  const b = orbit.points[high];
  const mix = (distance - a.distance) / (b.distance - a.distance || 1);
  return { x: a.x + (b.x - a.x) * mix, y: a.y + (b.y - a.y) * mix };
}

function spring(state, key, target, step) {
  const [stiffness, damping] = springConfig[key];
  const velocity = `v${key}`;
  state[velocity] += (stiffness * (target - state[key]) - damping * state[velocity]) * step;
  state[key] += state[velocity] * step;
}

function makeBook(project, index) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = 'work-book';
  element.setAttribute('aria-label', `Open project ${index + 1}: ${project.title}`);
  const object = document.createElement('div');
  object.className = `book-object cover-${project.slug}`;
  Object.entries(project.colors).forEach(([name, value]) => object.style.setProperty(`--book-${name}`, value));
  const title = project.coverLines.map(line => `<span>${line}</span>`).join('');
  object.innerHTML = `
    <div class="book-face book-back"></div>
    <div class="book-face book-leaf"><small>CASE STUDY · ${String(index + 1).padStart(2, '0')}</small><b>${project.company}</b><span>SELECTED AI PRODUCT WORK</span><i>OPEN TO READ ↗</i></div>
    <div class="book-face book-spine"><span>${String(index + 1).padStart(2, '0')} · ${project.company}</span></div>
    <div class="book-face book-fore"></div>
    <div class="book-face book-top"></div>
    <div class="book-face book-bottom"></div>
    <div class="book-face book-front">
      <div class="book-cover">
        <small>${project.company} · ${project.year}</small>
        <h3>${title}</h3>
        <div class="cover-art" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
        <b>JOY / AI PRODUCT</b>
      </div>
      <div class="book-inside"><small>CASE STUDY</small><b>${String(index + 1).padStart(2, '0')}</b><span>S / T / A / R</span></div>
    </div>`;
  element.append(object);
  return { element, object };
}

export function createWorkLibrary({ projects, reducedMotion, openOverlay, showToast }) {
  const section = document.querySelector('.work-ui');
  const stage = document.querySelector('#work-carousel');
  const overlay = document.querySelector('#project-overlay');
  const focusBook = document.querySelector('#detail-book');
  const tooltip = document.querySelector('#work-tooltip');
  const layoutButton = document.querySelector('#all-work');
  const currentLabel = document.querySelector('#work-current');
  const pageLabel = document.querySelector('#detail-page');
  const previousPageButton = document.querySelector('#detail-prev');
  const nextPageButton = document.querySelector('#detail-next');
  const singlePageReader = window.matchMedia('(max-width: 900px)');
  const tilts = [-12, 9, -7, 12, -10, 8];
  const states = projects.map((project, index) => {
    const book = makeBook(project, index);
    stage.append(book.element);
    const state = {
      ...book, project, index, tilt: tilts[index], releaseAt: 0,
      x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: tilts[index], s: .15, open: 0, opacity: 0,
    };
    springKeys.forEach(key => { state[`v${key}`] = 0; });
    return state;
  });

  let active = false;
  let started = false;
  let grid = false;
  let current = 0;
  let hovered = -1;
  let drag;
  let ringPointer;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let bookWidth = 140;
  let bookHeight = 186;
  let orbit = makeOrbit(width, height, false);
  let phase = 0;
  let phaseVelocity = 0;
  let targetPhase = 0;
  let previous = performance.now();
  const mouse = { x: .5, y: .5, active: false };
  let readerSpread = -1;
  let readerPage = 0;
  let readerPages = [];
  let readerSheets = [];
  let readerObject;
  let mobileReader;
  let mobileSlot;
  let readerTurning = false;
  let readerTimer;

  function measure() {
    width = stage.clientWidth || window.innerWidth;
    height = stage.clientHeight || window.innerHeight;
    bookWidth = states[0].element.offsetWidth || 140;
    bookHeight = states[0].element.offsetHeight || bookWidth * 1.327;
    orbit = makeOrbit(width, height, width <= 640);
  }

  function updateCurrent() {
    const project = projects[current];
    currentLabel.textContent = `${String(current + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')} · ${project.company}`;
    states.forEach((state, index) => {
      state.element.classList.toggle('is-current', index === current);
      if (index === current) state.element.setAttribute('aria-current', 'true');
      else state.element.removeAttribute('aria-current');
    });
  }

  function move(direction) {
    current = mod(current + direction, projects.length);
    if (!grid) {
      const position = mod(targetPhase + current / projects.length, 1);
      targetPhase += mod(.18 - position + .5, 1) - .5;
      phaseVelocity = 0;
    }
    updateCurrent();
  }

  function readerText(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    return element;
  }

  function makeReaderPage(project, projectIndex, descriptor, pageIndex) {
    const page = readerText('section', `reader-page reader-${descriptor.kind}`, '');
    page.dataset.page = String(pageIndex + 1);
    if (descriptor.kind === 'intro') {
      page.append(readerText('small', 'reader-eyebrow', `${project.company} · ${project.year} · CASE ${String(projectIndex + 1).padStart(2, '0')}`));
      page.append(readerText('h2', 'reader-title', project.title));
      const tags = readerText('div', 'reader-tags', '');
      project.tags.forEach(tag => tags.append(readerText('span', '', tag)));
      page.append(tags);
      page.append(readerText('p', 'reader-intro-copy', 'A project case study in four chapters: situation, task, action and result.'));
      page.append(readerText('strong', 'reader-title-number', String(projectIndex + 1).padStart(2, '0')));
      const footer = readerText('footer', 'reader-page-footer', '');
      footer.append(readerText('span', '', 'JOY · AI PRODUCT MANAGER'), readerText('span', '', '01 / 06'));
      page.append(footer);
      return page;
    }
    if (descriptor.kind === 'end') {
      const nextProject = projects[(projectIndex + 1) % projects.length];
      page.append(readerText('small', 'reader-eyebrow', `END OF CASE ${String(projectIndex + 1).padStart(2, '0')}`));
      page.append(readerText('h2', 'reader-end-title', 'The end.'));
      page.append(readerText('p', 'reader-next-label', 'NEXT BOOK'));
      page.append(readerText('h3', 'reader-next-title', nextProject.title));
      page.append(readerText('p', 'reader-end-copy', 'Turn once more to keep reading, or close the book to return to the library.'));
      const footer = readerText('footer', 'reader-page-footer', '');
      footer.append(readerText('span', '', "JOY'S PLANET"), readerText('span', '', '06 / 06'));
      page.append(footer);
      return page;
    }
    const sectionIndex = descriptor.sectionIndex;
    const sectionData = project.sections[sectionIndex];
    const chapter = readerText('div', 'reader-chapter', '');
    chapter.append(
      readerText('span', 'reader-chapter-letter', ['S', 'T', 'A', 'R'][sectionIndex]),
      readerText('small', '', `${sectionData.label} · ${sectionData.zhLabel}`),
    );
    page.append(chapter);
    page.append(readerText('h3', 'reader-section-title', sectionData.label.charAt(0) + sectionData.label.slice(1).toLowerCase()));
    const english = readerText('p', 'reader-en', sectionData.en);
    english.lang = 'en';
    const chinese = readerText('p', 'reader-zh', sectionData.zh);
    chinese.lang = 'zh-CN';
    page.append(english, chinese);
    const footer = readerText('footer', 'reader-page-footer', '');
    footer.append(readerText('span', '', `${project.company} · ${project.year}`), readerText('span', '', `${String(pageIndex + 1).padStart(2, '0')} / 06`));
    page.append(footer);
    return page;
  }

  function makeCoverPage(state) {
    const page = readerText('section', 'reader-page reader-cover', '');
    const cover = state.object.cloneNode(true);
    cover.style.removeProperty('transform');
    cover.style.setProperty('--open-angle', '0deg');
    page.append(cover);
    return page;
  }

  function makeEndpaper() {
    const page = readerText('section', 'reader-page reader-endpaper', '');
    page.append(readerText('b', '', "JOY'S"), readerText('em', '', 'Planet'));
    return page;
  }

  function renderMobilePage() {
    if (!mobileSlot || !readerPages.length) return;
    mobileSlot.replaceChildren(makeReaderPage(projects[current], current, readerPages[readerPage], readerPage));
  }

  function updateReaderControls() {
    const single = singlePageReader.matches;
    const position = single ? readerPage : Math.max(0, readerSpread);
    const last = single ? readerPages.length - 1 : 2;
    pageLabel.textContent = single
      ? `PAGE ${String(position + 1).padStart(2, '0')} / 06`
      : `PAGES ${String(position * 2 + 1).padStart(2, '0')}–${String(position * 2 + 2).padStart(2, '0')} / 06`;
    previousPageButton.disabled = readerTurning || position === 0;
    nextPageButton.disabled = readerTurning;
    nextPageButton.textContent = position === last ? 'NEXT BOOK →' : 'NEXT PAGE →';
  }

  function finishReaderTurn() {
    readerTurning = false;
    readerSheets.forEach(sheet => sheet.classList.remove('is-turning'));
    mobileReader?.querySelectorAll('.mobile-turn-sheet').forEach(sheet => sheet.remove());
    updateReaderControls();
  }

  function applyReaderSpread(animate) {
    readerSheets.forEach((sheet, index) => {
      const flipped = index <= readerSpread;
      if (animate && sheet.classList.contains('is-flipped') !== flipped) sheet.classList.add('is-turning');
      sheet.classList.toggle('is-flipped', flipped);
      sheet.style.zIndex = String(sheet.classList.contains('is-turning') ? 20 : flipped ? index + 1 : readerSheets.length - index + 1);
    });
    updateReaderControls();
  }

  function buildReader(project) {
    clearTimeout(readerTimer);
    readerTurning = false;
    readerSpread = -1;
    readerPage = 0;
    readerPages = [
      { kind: 'intro' },
      ...project.sections.map((section, sectionIndex) => ({ kind: 'section', section, sectionIndex })),
      { kind: 'end' },
    ];
    focusBook.replaceChildren();
    focusBook.style.setProperty('--reader-accent', project.colors.accent);
    focusBook.style.setProperty('--reader-paper', project.colors.inside);
    readerObject = readerText('div', 'reader-object', '');
    const leftBase = readerText('div', 'reader-base reader-base-left', '');
    leftBase.append(makeEndpaper());
    const rightBase = readerText('div', 'reader-base reader-base-right', '');
    rightBase.append(makeReaderPage(project, current, readerPages[5], 5));
    readerObject.append(leftBase, rightBase);
    const cover = makeCoverPage(states[current]);
    const pairs = [
      [cover, makeReaderPage(project, current, readerPages[0], 0)],
      [makeReaderPage(project, current, readerPages[1], 1), makeReaderPage(project, current, readerPages[2], 2)],
      [makeReaderPage(project, current, readerPages[3], 3), makeReaderPage(project, current, readerPages[4], 4)],
    ];
    readerSheets = pairs.map(([front, back], index) => {
      front.classList.add('reader-front');
      back.classList.add('reader-back');
      const sheet = readerText('div', 'reader-sheet', '');
      sheet.dataset.sheet = String(index);
      sheet.style.zIndex = String(pairs.length - index + 1);
      sheet.append(front, back);
      readerObject.append(sheet);
      return sheet;
    });
    mobileReader = readerText('div', 'mobile-reader-object', '');
    mobileSlot = readerText('div', 'mobile-page-slot', '');
    mobileReader.append(mobileSlot);
    focusBook.append(readerObject, mobileReader);
    renderMobilePage();
    updateReaderControls();
  }

  function turnMobilePage(direction) {
    const target = readerPage + direction;
    if (target >= readerPages.length) {
      open(current + 1);
      return;
    }
    if (target < 0 || readerTurning) return;
    if (reducedMotion) {
      readerPage = target;
      renderMobilePage();
      updateReaderControls();
      return;
    }
    readerTurning = true;
    updateReaderControls();
    const sheet = readerText('div', 'mobile-turn-sheet', '');
    const front = makeReaderPage(projects[current], current, readerPages[readerPage], readerPage);
    const back = makeReaderPage(projects[current], current, readerPages[target], target);
    back.classList.add('reader-mobile-back');
    sheet.append(front, back);
    mobileReader.append(sheet);
    void sheet.offsetWidth;
    sheet.classList.add(direction > 0 ? 'is-forward' : 'is-backward');
    readerTimer = setTimeout(() => {
      readerPage = target;
      renderMobilePage();
      finishReaderTurn();
    }, 850);
  }

  function turnPage(direction) {
    if (readerTurning) return;
    if (singlePageReader.matches) {
      turnMobilePage(direction);
      return;
    }
    if (direction > 0 && readerSpread >= 2) {
      open(current + 1);
      return;
    }
    if (direction < 0 && readerSpread <= 0) return;
    readerSpread += direction;
    if (reducedMotion) {
      applyReaderSpread(false);
      return;
    }
    readerTurning = true;
    applyReaderSpread(true);
    readerTimer = setTimeout(finishReaderTurn, 950);
  }

  function open(index) {
    current = mod(index, projects.length);
    updateCurrent();
    const project = projects[current];
    document.querySelector('#detail-number').textContent = String(current + 1).padStart(2, '0');
    document.querySelector('#detail-count').textContent = String(projects.length).padStart(2, '0');
    document.querySelector('#detail-title').textContent = project.title;
    focusBook.setAttribute('aria-label', `${project.title}, a six-page project book`);
    focusBook.classList.remove('is-open');
    buildReader(project);
    if (overlay.hidden) openOverlay(overlay);
    void focusBook.offsetWidth;
    requestAnimationFrame(() => {
      focusBook.classList.add('is-open');
      readerSpread = 0;
      if (reducedMotion) {
        applyReaderSpread(false);
      } else {
        readerTurning = true;
        applyReaderSpread(true);
        readerTimer = setTimeout(finishReaderTurn, 950);
      }
    });
  }

  function toggleLayout() {
    grid = !grid;
    section.classList.toggle('is-grid', grid);
    layoutButton.innerHTML = grid ? 'BACK TO ORBIT ↗' : `ALL PROJECTS (<span>${String(projects.length).padStart(2, '0')}</span>)`;
    layoutButton.setAttribute('aria-pressed', String(grid));
    hovered = -1;
    tooltip.classList.remove('show');
    states.forEach((state, index) => {
      state.vrz += index % 2 ? 35 : -35;
      state.vz += 70;
    });
  }

  function setActive(value) {
    active = value;
    if (active && !started) {
      started = true;
      const now = performance.now();
      measure();
      states.forEach((state, index) => {
        state.x = orbit.cx;
        state.y = orbit.cy;
        state.s = .15;
        state.opacity = 0;
        state.releaseAt = now + 140 + index * 75;
      });
    }
    if (!active) {
      hovered = -1;
      mouse.active = false;
      drag = null;
      ringPointer = null;
      tooltip.classList.remove('show');
      states.forEach(state => state.element.classList.remove('is-dragging'));
    }
  }

  function targetFor(state, now) {
    if (now < state.releaseAt) {
      return { x: orbit.cx, y: orbit.cy, z: 0, rx: 0, ry: 0, rz: state.tilt, s: .15, open: 0, opacity: 0 };
    }
    const mobile = width <= 640;
    let point;
    let scale = 1;
    let rotation = state.tilt;
    let depth = 0;
    if (grid) {
      const columns = mobile ? 3 : 6;
      const rows = Math.ceil(projects.length / columns);
      const column = state.index % columns;
      const row = Math.floor(state.index / columns);
      scale = mobile ? .82 : Math.min(.9, (width - 80) / (columns * bookWidth));
      point = {
        x: width / 2 + (column - (columns - 1) / 2) * bookWidth * 1.12 * scale,
        y: height * (mobile ? .53 : .58) + (row - (rows - 1) / 2) * bookHeight * 1.18 * scale,
      };
      rotation *= .2;
    } else {
      point = sampleOrbit(orbit, phase + state.index / projects.length);
      const top = clamp((orbit.cy - point.y) / orbit.ry);
      const center = Math.exp(-Math.pow((point.x - orbit.cx) / (width * .18), 2));
      point.y -= top * center * bookHeight * .45;
      scale *= 1 - top * center * .17;
      depth = (point.y - orbit.cy) / orbit.ry * 35;
      rotation += reducedMotion ? 0 : Math.sin(now * .00065 + state.index * 1.7) * 2;
      if (!reducedMotion) point.y += Math.sin(now * .0007 + state.index * 1.7) * 5;
    }
    const isHovered = hovered === state.index && !drag;
    const parallax = mouse.active && !reducedMotion ? 1 : 0;
    return {
      x: point.x + (mouse.x - .5) * -24 * parallax,
      y: point.y + (mouse.y - .5) * -16 * parallax,
      z: depth + (isHovered ? 75 : 0),
      rx: (mouse.y - .5) * -13 * parallax,
      ry: (mouse.x - .5) * 18 * parallax,
      rz: rotation * (isHovered ? .45 : 1),
      s: scale * (isHovered ? 1.08 : 1),
      open: isHovered ? .055 : 0,
      opacity: 1,
    };
  }

  function frame(now) {
    const dt = Math.min(.033, Math.max(.001, (now - previous) / 1000));
    previous = now;
    if (!active || !started || document.hidden || !overlay.hidden) {
      requestAnimationFrame(frame);
      return;
    }
    if (!grid && !drag && !ringPointer && !reducedMotion) targetPhase += dt * .012;
    targetPhase += phaseVelocity * dt * 60;
    phaseVelocity *= Math.exp(-dt * 6);
    const steps = reducedMotion ? 1 : 4;
    const step = dt / steps;
    for (let substep = 0; substep < steps; substep++) {
      if (reducedMotion) phase = targetPhase;
      else {
        const velocity = (targetPhase - phase) * 7;
        phase += velocity * step;
      }
      states.forEach(state => {
        const target = targetFor(state, now);
        if (drag?.state === state && drag.moved) {
          state.x = drag.originX + drag.dx;
          state.y = drag.originY + drag.dy;
          state.z = 110;
          state.rx = clamp(-drag.dy * .08, -25, 25);
          state.ry = clamp(drag.dx * .10, -30, 30);
          state.rz = state.tilt + drag.dx * .035;
          state.s = 1.08;
          state.opacity = 1;
          return;
        }
        springKeys.forEach(key => {
          if (reducedMotion) {
            state[key] = target[key];
            state[`v${key}`] = 0;
          } else spring(state, key, target[key], step);
        });
      });
    }
    states.forEach(state => {
      state.element.style.transform = `translate3d(${(state.x - bookWidth / 2).toFixed(2)}px,${(state.y - bookHeight / 2).toFixed(2)}px,0px)`;
      state.object.style.transform = `rotateX(${state.rx.toFixed(2)}deg) rotateY(${state.ry.toFixed(2)}deg) rotateZ(${state.rz.toFixed(2)}deg) scale(${state.s.toFixed(3)})`;
      state.element.style.opacity = state.opacity.toFixed(3);
      state.element.style.zIndex = String(Math.round(100 + state.z));
      state.object.style.setProperty('--open-angle', `${(-state.open * 158).toFixed(2)}deg`);
    });
    requestAnimationFrame(frame);
  }

  states.forEach(state => {
    state.element.addEventListener('pointerenter', event => {
      if (!active || event.pointerType === 'touch') return;
      hovered = state.index;
      tooltip.innerHTML = `<b>${state.project.title}</b><span>${state.project.company} · CLICK TO OPEN</span>`;
      tooltip.classList.add('show');
    });
    state.element.addEventListener('pointerleave', () => {
      if (hovered === state.index) hovered = -1;
      tooltip.classList.remove('show');
    });
    state.element.addEventListener('pointerdown', event => {
      if (!active || event.button !== 0 || !overlay.hidden) return;
      event.stopPropagation();
      state.element.setPointerCapture(event.pointerId);
      drag = {
        state, id: event.pointerId, startX: event.clientX, startY: event.clientY,
        lastX: event.clientX, lastY: event.clientY, originX: state.x, originY: state.y,
        dx: 0, dy: 0, vx: 0, vy: 0, moved: false,
      };
      delete state.element.dataset.dragged;
    });
    state.element.addEventListener('click', event => {
      if (state.element.dataset.dragged) {
        event.preventDefault();
        return;
      }
      open(state.index);
    });
  });

  stage.addEventListener('pointerdown', event => {
    if (!active || event.button !== 0 || event.target.closest('.work-book') || !overlay.hidden) return;
    ringPointer = { id: event.pointerId, lastX: event.clientX, startX: event.clientX, velocity: 0, moved: false };
  });

  stage.addEventListener('pointermove', event => {
    const bounds = stage.getBoundingClientRect();
    mouse.x = clamp((event.clientX - bounds.left) / width);
    mouse.y = clamp((event.clientY - bounds.top) / height);
    mouse.active = event.pointerType !== 'touch';
    tooltip.style.left = `${event.clientX - bounds.left + 18}px`;
    tooltip.style.top = `${event.clientY - bounds.top + 18}px`;
  }, { passive: true });

  stage.addEventListener('pointerleave', () => {
    if (!drag && !ringPointer) mouse.active = false;
    tooltip.classList.remove('show');
  });

  window.addEventListener('pointermove', event => {
    if (drag && event.pointerId === drag.id) {
      drag.dx = event.clientX - drag.startX;
      drag.dy = event.clientY - drag.startY;
      drag.vx = event.clientX - drag.lastX;
      drag.vy = event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      if (Math.hypot(drag.dx, drag.dy) > 6) {
        drag.moved = true;
        drag.state.element.classList.add('is-dragging');
        tooltip.classList.remove('show');
      }
    }
    if (ringPointer && event.pointerId === ringPointer.id) {
      const delta = event.clientX - ringPointer.lastX;
      ringPointer.lastX = event.clientX;
      ringPointer.velocity = delta * .00055;
      targetPhase += delta * .00055;
      if (Math.abs(event.clientX - ringPointer.startX) > 5) ringPointer.moved = true;
    }
  }, { passive: true });

  function finishPointer(event) {
    if (drag && event.pointerId === drag.id) {
      const { state } = drag;
      if (drag.moved) {
        state.vx = drag.vx * 55;
        state.vy = drag.vy * 55;
        state.vrz = drag.vx * 2;
        state.element.dataset.dragged = 'true';
        setTimeout(() => delete state.element.dataset.dragged, 0);
        if (Math.hypot(drag.dx, drag.dy) > 90) showToast('IT ALWAYS COMES BACK.');
      }
      state.element.classList.remove('is-dragging');
      drag = null;
    }
    if (ringPointer && event.pointerId === ringPointer.id) {
      if (ringPointer.moved) phaseVelocity = ringPointer.velocity;
      ringPointer = null;
    }
    if (event.pointerType === 'touch') mouse.active = false;
  }

  window.addEventListener('pointerup', finishPointer, { passive: true });
  window.addEventListener('pointercancel', finishPointer, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  document.querySelector('#work-prev').addEventListener('click', () => move(-1));
  document.querySelector('#work-next').addEventListener('click', () => move(1));
  document.querySelector('#work-open').addEventListener('click', () => open(current));
  document.querySelector('#detail-prev').addEventListener('click', () => turnPage(-1));
  document.querySelector('#detail-next').addEventListener('click', () => turnPage(1));
  focusBook.addEventListener('click', event => {
    if (readerTurning) return;
    const bounds = focusBook.getBoundingClientRect();
    turnPage(event.clientX < bounds.left + bounds.width / 2 ? -1 : 1);
  });
  singlePageReader.addEventListener('change', () => {
    if (!readerPages.length) return;
    clearTimeout(readerTimer);
    readerTurning = false;
    if (singlePageReader.matches) {
      readerPage = Math.max(0, readerSpread) * 2;
      renderMobilePage();
    } else {
      readerSpread = Math.floor(readerPage / 2);
      applyReaderSpread(false);
    }
    finishReaderTurn();
  });
  layoutButton.addEventListener('click', toggleLayout);

  measure();
  updateCurrent();
  states.forEach(state => {
    state.x = orbit.cx;
    state.y = orbit.cy;
    state.element.style.opacity = '0';
  });
  requestAnimationFrame(frame);

  return {
    setActive,
    move,
    open,
    moveFocus(direction) { turnPage(direction); },
    get dragging() { return Boolean(drag || ringPointer); },
  };
}
