import { World } from './scene.js';
import { projects } from './projects.js';
import { makeFilmStill } from './textures.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sceneNames = ["JOY'S PLANET", 'AI PRODUCTS', 'VIDEO', 'KEYWORDS', 'TASTE', 'MYSELF', 'WORK', 'PLAYGROUND', 'CONTACT'];
const ui = [...document.querySelectorAll('.scene-ui')];
const progress = document.querySelector('#scene-progress');
const filmStill = makeFilmStill();
document.querySelector('#reel-image').src = filmStill;
document.querySelector('#reel-overlay-image').src = filmStill;
let world;
try {
  world = new World(document.querySelector('#world'), reducedMotion);
} catch (error) {
  console.error('The 3D stage could not be initialized.', error);
  document.querySelector('#world').style.display = 'none';
}

let activeScene = 0;
let activeProject = 0;
let currentDetail = 0;
let grainOn = true;
let soundOn = false;
let audioContext;
let audioGain;
let toastTimer;
let lastFocused;

const craftSection = document.querySelector('[data-ui="3"]');
const craftLabels = document.querySelector('.craft-labels');
const craftItems = [...document.querySelectorAll('.craft-item')];
const craftKeepGoing = craftSection.querySelector('.keep-going');
const craftRotations = [-3, 1, 2, -2, 3];

function updateCraftTransition(sceneFloat) {
  const linking = sceneFloat >= 3 && sceneFloat < 4.6;
  craftSection.classList.toggle('is-linked', linking);
  if (!linking) {
    craftItems.forEach(item => {
      item.style.removeProperty('transform');
      item.style.removeProperty('z-index');
    });
    craftKeepGoing.style.removeProperty('opacity');
    return;
  }

  const progress = reducedMotion ? Number(sceneFloat >= 4) : clamp(sceneFloat - 3);
  const eased = progress * progress * (3 - 2 * progress);
  const mobile = window.innerWidth <= 640;
  const targets = mobile ? [
    [.28, .70, -5, -10, 6, 5], [.57, .72, 3, 8, -5, 8], [.72, .77, -3, -12, 5, 3], [.31, .80, 3, 10, -6, 7], [.50, .87, -3, -6, 4, 6],
  ] : [
    [.60, .73, -8, -14, 7, 6], [.71, .72, 4, 9, -6, 9], [.80, .71, -3, -14, 5, 3], [.725, .835, 4, 12, -7, 8], [.635, .795, -4, -8, 5, 5],
  ];
  const targetScale = mobile ? .60 : .52;
  craftSection.style.opacity = sceneFloat <= 4 ? 1 : clamp(1 - (sceneFloat - 4) * 1.75);
  craftSection.style.transform = 'none';
  craftKeepGoing.style.opacity = clamp(1 - (sceneFloat - 3) * 4);

  craftItems.forEach((item, index) => {
    const baseX = craftLabels.offsetLeft + item.offsetLeft + item.offsetWidth / 2;
    const baseY = craftLabels.offsetTop + item.offsetTop + item.offsetHeight / 2;
    const [targetX, targetY, targetRotation, targetRotationY, targetRotationX, targetZ] = targets[index];
    const baseRotation = mobile ? 0 : craftRotations[index];
    const arc = reducedMotion ? 0 : Math.sin(progress * Math.PI);
    const x = (targetX * window.innerWidth - baseX) * eased;
    const y = (targetY * window.innerHeight - baseY) * eased - arc * (18 + index * 6);
    const rotation = baseRotation + (targetRotation - baseRotation) * eased + arc * (index % 2 ? 4 : -4);
    const rotationY = targetRotationY * eased + arc * (index % 2 ? 6 : -6);
    const rotationX = targetRotationX * eased;
    const scale = 1 + (targetScale - 1) * eased;
    item.style.zIndex = String(Math.round(2 + (targetZ - 2) * eased));
    item.style.transform = `translate3d(${x}px,${y}px,0) rotateX(${rotationX}deg) rotateY(${rotationY}deg) rotateZ(${rotation}deg) scale(${scale})`;
  });
}

sceneNames.forEach((name, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', `Go to scene ${index}: ${name}`);
  button.addEventListener('click', () => scrollToScene(index));
  progress.append(button);
});

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function scrollToScene(index) {
  closeOverlays();
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({ top: maxScroll * index / 8, behavior: reducedMotion ? 'instant' : 'smooth' });
}

function updateScroll() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const sceneFloat = clamp(window.scrollY / maxScroll) * 8;
  activeScene = Math.round(sceneFloat);
  world?.setScroll(sceneFloat);

  ui.forEach((section, index) => {
    const distance = Math.abs(sceneFloat - index);
    const opacity = clamp(1 - distance * 1.75);
    section.style.opacity = opacity;
    section.style.transform = index === 0 ? 'none' : `translate3d(0, ${(index - sceneFloat) * 34}px, 0)`;
    section.classList.toggle('is-active', index === activeScene);
    section.setAttribute('aria-hidden', index === activeScene ? 'false' : 'true');
    section.inert = index !== activeScene;
  });
  updateCraftTransition(sceneFloat);

  const door = document.querySelector('#door');
  const doorOpacity = clamp(1 - sceneFloat * 1.65);
  door.style.opacity = doorOpacity;
  door.style.transform = `scale(${1 + sceneFloat * .14})`;
  const taste = clamp(1 - Math.abs(sceneFloat - 4) * 1.4);
  const work = clamp(1 - Math.abs(sceneFloat - 6) * 1.35);
  document.querySelector('#taste-wash').style.opacity = taste;
  document.querySelector('#work-wash').style.opacity = work * .96;
  document.body.classList.toggle('is-dark', taste > .48);

  document.querySelector('#scene-number').textContent = `S${activeScene}`;
  document.querySelector('#scene-name').textContent = sceneNames[activeScene];
  [...progress.children].forEach((button, index) => button.classList.toggle('active', index === activeScene));
  const navScene = { 2: 'video', 5: 'self', 6: 'work', 7: 'play', 8: 'contact' }[activeScene];
  document.querySelectorAll('[data-nav]').forEach(button => button.classList.toggle('active', button.dataset.nav === navScene));
}

let scrollQueued = false;
window.addEventListener('scroll', () => {
  if (!scrollQueued) {
    scrollQueued = true;
    requestAnimationFrame(() => { updateScroll(); scrollQueued = false; });
  }
}, { passive: true });
window.addEventListener('resize', updateScroll);

document.querySelectorAll('.nav-jump').forEach(button => button.addEventListener('click', () => scrollToScene(Number(button.dataset.scene))));

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function openOverlay(overlay) {
  lastFocused = document.activeElement;
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  overlay.querySelector('.overlay-close')?.focus();
}

function closeOverlay(overlay) {
  overlay.hidden = true;
  if (![...document.querySelectorAll('.overlay')].some(item => !item.hidden)) document.body.style.overflow = '';
  lastFocused?.focus?.();
}

function closeOverlays() {
  document.querySelectorAll('.overlay').forEach(overlay => { overlay.hidden = true; });
  document.body.style.overflow = '';
}

document.querySelectorAll('.overlay-close').forEach(button => button.addEventListener('click', () => closeOverlay(button.closest('.overlay'))));
document.querySelectorAll('.overlay').forEach(overlay => overlay.addEventListener('click', event => {
  if (event.target === overlay) closeOverlay(overlay);
}));

function openProject(index) {
  currentDetail = (index + projects.length) % projects.length;
  const project = projects[currentDetail];
  document.querySelector('#detail-number').textContent = String(currentDetail + 1).padStart(2, '0');
  document.querySelector('#detail-image').src = project.image;
  document.querySelector('#detail-image').alt = `${project.title} project artwork`;
  document.querySelector('#detail-title').textContent = project.title;
  document.querySelector('#detail-year').textContent = project.year;
  document.querySelector('#detail-tagline').textContent = project.tagline;
  document.querySelector('#detail-description').textContent = project.description;
  document.querySelector('#detail-tags').innerHTML = project.tags.map(tag => `<span>${tag}</span>`).join('');
  const overlay = document.querySelector('#project-overlay');
  if (overlay.hidden) openOverlay(overlay);
}

function relativeProject(index) {
  let relative = (index - activeProject + projects.length) % projects.length;
  if (relative > projects.length / 2) relative -= projects.length;
  return relative;
}

function updateWorkCards(dragX = 0) {
  document.querySelectorAll('.work-card').forEach((card, index) => {
    const relative = relativeProject(index);
    const distance = Math.abs(relative);
    card.style.transform = `translateX(calc(${relative * 112}% + ${dragX}px)) translateZ(${-distance * 150}px) rotateY(${relative * -7}deg) rotateZ(${relative * .7}deg)`;
    card.style.opacity = distance > 2 ? 0 : String(1 - distance * .18);
    card.style.zIndex = String(10 - distance);
    card.style.pointerEvents = distance > 1 ? 'none' : 'auto';
    card.setAttribute('aria-hidden', distance > 1 ? 'true' : 'false');
  });
  const project = projects[activeProject];
  document.querySelector('#work-current').textContent = `${project.title} · ${project.year}`;
}

function buildWork() {
  document.querySelector('#all-work span').textContent = String(projects.length).padStart(2, '0');
  const carousel = document.querySelector('#work-carousel');
  projects.forEach((project, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'work-card';
    card.setAttribute('aria-label', `Open ${project.title}`);
    card.innerHTML = `<div class="work-visual"><img src="${project.image}" alt="" /></div><h3>${project.title}</h3><span class="card-year">0${index + 1} · ${project.year}</span><p>${project.tagline}</p><div class="tags">${project.tags.map(tag => `<span>${tag}</span>`).join('')}</div>`;
    card.addEventListener('click', () => { if (!carousel.dataset.dragged) openProject(index); });
    carousel.append(card);
  });
  const grid = document.querySelector('#index-grid');
  projects.forEach((project, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'index-card';
    card.innerHTML = `<img src="${project.image}" alt="${project.title} artwork" /><small>0${index + 1} / ${project.year}</small><h3>${project.title}</h3>`;
    card.addEventListener('click', () => { document.querySelector('#index-overlay').hidden = true; openProject(index); });
    grid.append(card);
  });
  updateWorkCards();
}

function moveProject(direction) {
  activeProject = (activeProject + direction + projects.length) % projects.length;
  updateWorkCards();
}

buildWork();
document.querySelector('#work-prev').addEventListener('click', () => moveProject(-1));
document.querySelector('#work-next').addEventListener('click', () => moveProject(1));
document.querySelector('#work-open').addEventListener('click', () => openProject(activeProject));
document.querySelector('#detail-prev').addEventListener('click', () => openProject(currentDetail - 1));
document.querySelector('#detail-next').addEventListener('click', () => openProject(currentDetail + 1));
document.querySelector('#all-work').addEventListener('click', () => openOverlay(document.querySelector('#index-overlay')));

const workCarousel = document.querySelector('#work-carousel');
let workPointer;
workCarousel.addEventListener('pointerdown', event => {
  workPointer = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX };
  workCarousel.setPointerCapture(event.pointerId);
  workCarousel.classList.add('dragging');
  delete workCarousel.dataset.dragged;
});
workCarousel.addEventListener('pointermove', event => {
  if (!workPointer) return;
  const total = event.clientX - workPointer.x;
  if (Math.abs(total) > 8) workCarousel.dataset.dragged = 'true';
  workPointer.lastX = event.clientX;
  updateWorkCards(total * .45);
});
function finishWorkDrag(event) {
  if (!workPointer) return;
  const distance = event.clientX - workPointer.x;
  if (Math.abs(distance) > 65) moveProject(distance > 0 ? -1 : 1);
  updateWorkCards();
  workCarousel.classList.remove('dragging');
  workPointer = null;
  setTimeout(() => delete workCarousel.dataset.dragged, 0);
}
workCarousel.addEventListener('pointerup', finishWorkDrag);
workCarousel.addEventListener('pointercancel', finishWorkDrag);

const myselfMoments = [
  { label: 'HELLO, JOY', aspect: .75, alt: 'Joy standing under golden ginkgo trees with her arms open', story: "Hi, I'm Joy — an ENFP made of bright colors and curious ideas." },
  { label: 'WORDS & STAGE', aspect: 1.5, alt: 'Joy hosting an event on stage at Peking University', story: 'I love language and expression. At PKU, I hosted cultural galas and large-scale events.' },
  { label: 'FIRST CHAPTER', aspect: 1, alt: "Instant photos and colorful toys from Joy's ByteDance internship", story: "At ByteDance, I met lovely people and fell for the internet's fast pace and feedback." },
  { label: 'INTO AI', aspect: 1.5, alt: 'Joy at a Tencent Docs event', story: 'Then I joined Tencent Docs and began working on AI.' },
  { label: 'EIGHT TOGETHER', aspect: .5625, alt: "Joy holding flowers at Tencent Docs' eighth anniversary", story: "I was lucky enough to celebrate Tencent Docs' 8th birthday with the team." },
  { label: 'DANCE, JOY, DANCE', aspect: .667, alt: "Joy performing at Rednote's 82 Music Festival", story: "I love street dance. During my Rednote internship, I performed at Rednote's 82 Music Festival." },
  { label: 'MUSIC & ME', aspect: .75, alt: "Joy at Xu Song's concert", story: 'Music has a special place in my life too — I went to see Xu Song live in concert.' },
  { label: 'GOOD DAYS', aspect: .75, alt: 'Joy beside a Rednote sign', story: 'At Rednote, I kept building products and made some wonderful memories.' },
  { label: 'TO BE CONTINUED', aspect: .666, alt: 'Joy holding a camera', story: 'Stay tuned for all the new colors and sides of me still to come.' },
];
const myselfCarousel = document.querySelector('#myself-carousel');
const myselfTrack = document.querySelector('#myself-track');
const myselfDots = document.querySelector('#myself-dots');
let activeMyself = 0;
let myselfPointer;

myselfMoments.forEach((moment, index) => {
  const number = index + 1;
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'myself-photo';
  card.style.setProperty('--aspect', moment.aspect);
  card.style.setProperty('--order', index);
  card.setAttribute('aria-label', `View photograph ${number}: ${moment.label.toLowerCase()}`);
  card.innerHTML = `<img src="./src/assets/myself/${number}.jpg" alt="${moment.alt}" ${index ? 'loading="lazy"' : 'fetchpriority="high"'} draggable="false" /><span class="myself-photo-index">${String(number).padStart(2, '0')}</span><span class="myself-photo-label">${moment.label.toLowerCase()}</span>`;
  card.addEventListener('click', () => { if (!myselfCarousel.dataset.dragged) goToMyself(index); });
  myselfTrack.append(card);

  const dot = document.createElement('button');
  dot.type = 'button';
  dot.setAttribute('aria-label', `Go to photograph ${number}`);
  dot.addEventListener('click', () => goToMyself(index));
  myselfDots.append(dot);
});

function updateMyself(dragX = 0) {
  const cards = [...myselfTrack.children];
  const current = cards[activeMyself];
  if (!current) return;
  const center = current.offsetLeft + current.offsetWidth / 2;
  myselfTrack.style.transform = `translate3d(${-center + dragX}px,0,0)`;
  cards.forEach((card, index) => {
    const relative = index - activeMyself;
    const distance = Math.abs(relative);
    const scale = 1 - Math.min(distance * .14, .38);
    card.style.transform = `translateY(${Math.min(distance,3) * 14}px) rotateY(${relative * -11}deg) rotateZ(${relative * 1.7}deg) scale(${scale})`;
    card.style.opacity = distance > 3 ? '0' : String(1 - distance * .16);
    card.style.zIndex = String(20 - distance);
    card.style.pointerEvents = distance > 2 ? 'none' : 'auto';
    card.style.filter = `saturate(${1 - Math.min(distance * .12,.35)})`;
    card.classList.toggle('is-current', index === activeMyself);
    card.tabIndex = index === activeMyself ? 0 : -1;
  });
  [...myselfDots.children].forEach((dot, index) => {
    dot.classList.toggle('active', index === activeMyself);
    if (index === activeMyself) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
  document.querySelector('#myself-prev').disabled = activeMyself === 0;
  document.querySelector('#myself-next').disabled = activeMyself === myselfMoments.length - 1;

  const caption = document.querySelector('.myself-caption');
  if (caption.dataset.index !== String(activeMyself)) {
    const moment = myselfMoments[activeMyself];
    caption.dataset.index = String(activeMyself);
    document.querySelector('#myself-chapter').textContent = `0${activeMyself + 1} / 09`;
    document.querySelector('#myself-label').textContent = moment.label;
    document.querySelector('#myself-story').textContent = moment.story;
    if (!reducedMotion) caption.animate([{ opacity: 0, transform: 'translate(-50%,8px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: 420, easing: 'cubic-bezier(.2,.75,.25,1)' });
  }
}

function goToMyself(index) {
  activeMyself = clamp(index, 0, myselfMoments.length - 1);
  updateMyself();
}

document.querySelector('#myself-prev').addEventListener('click', () => goToMyself(activeMyself - 1));
document.querySelector('#myself-next').addEventListener('click', () => goToMyself(activeMyself + 1));
myselfCarousel.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  myselfPointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  delete myselfCarousel.dataset.dragged;
});
myselfCarousel.addEventListener('pointermove', event => {
  if (!myselfPointer) return;
  const total = event.clientX - myselfPointer.x;
  if (Math.abs(total) > 8 && !myselfCarousel.dataset.dragged) {
    myselfCarousel.dataset.dragged = 'true';
    myselfCarousel.setPointerCapture(event.pointerId);
    myselfCarousel.classList.add('dragging');
  }
  if (myselfCarousel.dataset.dragged) updateMyself(total * .55);
});
function finishMyselfDrag(event) {
  if (!myselfPointer) return;
  const distance = event.clientX - myselfPointer.x;
  if (event.type !== 'pointercancel' && Math.abs(distance) > 55) goToMyself(activeMyself + (distance > 0 ? -1 : 1));
  else updateMyself();
  myselfCarousel.classList.remove('dragging');
  myselfPointer = null;
  setTimeout(() => delete myselfCarousel.dataset.dragged, 0);
}
myselfCarousel.addEventListener('pointerup', finishMyselfDrag);
myselfCarousel.addEventListener('pointercancel', finishMyselfDrag);
myselfCarousel.addEventListener('keydown', event => {
  if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    event.stopPropagation();
    goToMyself(event.key === 'Home' ? 0 : myselfMoments.length - 1);
  }
});
window.addEventListener('resize', () => updateMyself());
updateMyself();

function openReel() { openOverlay(document.querySelector('#reel-overlay')); }
document.querySelector('#play-reel').addEventListener('click', openReel);
document.querySelector('#desktodo-guide').addEventListener('click', () => window.open('https://github.com/dragon2147483647-cell/desk-todo/blob/main/%E4%BD%BF%E7%94%A8%E8%AF%B4%E6%98%8E.md', '_blank', 'noopener,noreferrer'));
document.querySelector('#desktodo-github').addEventListener('click', () => window.open('https://github.com/dragon2147483647-cell/desk-todo', '_blank', 'noopener,noreferrer'));

const canvas = document.querySelector('#world');
let objectPointer;
canvas.addEventListener('pointerdown', event => {
  if (![4, 7].includes(activeScene)) return;
  objectPointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  if (activeScene === 4) world?.nudgeSalt();
  canvas.setPointerCapture(event.pointerId);
  canvas.style.cursor = 'grabbing';
});
canvas.addEventListener('pointermove', event => {
  if (!objectPointer) return;
  const name = activeScene === 4 ? 'salt' : 'glasses';
  world?.rotateObject(name, (event.clientX - objectPointer.x) * .006, (event.clientY - objectPointer.y) * .004);
  objectPointer.x = event.clientX;
  objectPointer.y = event.clientY;
});
function finishObjectDrag() { objectPointer = null; canvas.style.cursor = ''; }
canvas.addEventListener('pointerup', finishObjectDrag);
canvas.addEventListener('pointercancel', finishObjectDrag);

function createGlassDoor() {
  const grid = document.querySelector('.door-grid');
  const tiles = [...grid.children];
  if (reducedMotion) return { move() {}, flip() {}, clear() {} };

  const states = tiles.map((element, index) => ({
    element,
    phase: index * 2.17,
    x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0,
    xV: 0, yV: 0, zV: 0, rxV: 0, ryV: 0, rzV: 0,
    lx: 50, ly: 50, glow: .06, lxV: 0, lyV: 0, glowV: 0,
    flip: 0, flipFrom: 0, flipTo: 0, flipStart: 0, flipDuration: 680,
    centerX: 0, centerY: 0,
  }));
  const pointer = { x: 0, y: 0, time: 0, vx: 0, vy: 0, speed: 0, active: false };
  let columns = 4;
  let tileWidth = 1;
  let tileHeight = 1;
  let radius = 240;
  let previous = performance.now();

  function measure() {
    columns = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;
    const rows = Math.ceil(states.length / columns);
    const width = grid.clientWidth || window.innerWidth + 4;
    const height = grid.clientHeight || window.innerHeight + 4;
    tileWidth = width / columns;
    tileHeight = height / rows;
    radius = Math.max(160, Math.min(width, height) * .32);
    states.forEach((state, index) => {
      state.centerX = -2 + (index % columns + .5) * tileWidth;
      state.centerY = -2 + (Math.floor(index / columns) + .5) * tileHeight;
    });
  }

  function move(event) {
    if (activeScene !== 0 || event.pointerType === 'touch') return;
    const now = performance.now();
    if (pointer.active) {
      const elapsed = Math.max(8, now - pointer.time);
      pointer.vx = pointer.vx * .35 + (event.clientX - pointer.x) / elapsed * 16 * .65;
      pointer.vy = pointer.vy * .35 + (event.clientY - pointer.y) / elapsed * 16 * .65;
      pointer.speed = Math.min(1, Math.hypot(pointer.vx, pointer.vy) / 32);
    }
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.time = now;
    pointer.active = true;
  }

  function flip(event) {
    if (activeScene !== 0 || event.pointerType === 'touch') return;
    move(event);
    const now = performance.now();
    states.forEach(state => {
      const distance = Math.hypot(event.clientX - state.centerX, event.clientY - state.centerY);
      state.flipFrom = state.flip;
      state.flipTo = state.flip + 180;
      state.flipStart = now + distance * .48;
      state.flipDuration = 680;
    });
  }

  function clear() {
    pointer.active = false;
    pointer.vx = 0;
    pointer.vy = 0;
    pointer.speed = 0;
  }

  function spring(state, key, target, stiffness, damping, dt) {
    const velocity = `${key}V`;
    state[velocity] += (stiffness * (target - state[key]) - damping * state[velocity]) * dt;
    state[key] += state[velocity] * dt;
  }

  function frame(now) {
    const dt = Math.min(.033, Math.max(.001, (now - previous) / 1000));
    previous = now;
    if (activeScene !== 0 || document.hidden) {
      pointer.active = false;
      requestAnimationFrame(frame);
      return;
    }
    const time = now / 1000;
    const sweepX = clamp(pointer.vx / 28, -1, 1);
    const sweepY = clamp(pointer.vy / 28, -1, 1);
    states.forEach(state => {
      const dx = pointer.x - state.centerX;
      const dy = pointer.y - state.centerY;
      const proximity = pointer.active ? Math.exp(-(dx * dx + dy * dy) / (radius * radius)) : 0;
      const speed = pointer.speed * proximity;
      const idleX = Math.sin(time * .42 + state.phase) * .5;
      const idleY = Math.cos(time * .35 + state.phase) * .65;
      const targetX = dx / radius * proximity * 4 + sweepX * speed * 4;
      const targetY = dy / radius * proximity * 3 + sweepY * speed * 3;
      const targetZ = proximity * (10 + pointer.speed * 28);
      const targetRX = idleX - dy / radius * proximity * 13 - sweepY * speed * 75;
      const targetRY = idleY + dx / radius * proximity * 16 + sweepX * speed * 100;
      const targetRZ = (sweepX * dy / radius - sweepY * dx / radius) * proximity * 9;
      spring(state, 'x', targetX, 90, 18, dt);
      spring(state, 'y', targetY, 90, 18, dt);
      spring(state, 'z', targetZ, 90, 18, dt);
      spring(state, 'rx', targetRX, 90, 18, dt);
      spring(state, 'ry', targetRY, 90, 18, dt);
      spring(state, 'rz', targetRZ, 90, 18, dt);

      if (now >= state.flipStart) {
        const progress = clamp((now - state.flipStart) / state.flipDuration);
        const eased = progress * progress * progress * (progress * (progress * 6 - 15) + 10);
        state.flip = state.flipFrom + (state.flipTo - state.flipFrom) * eased;
      }

      const lightX = pointer.active ? clamp(50 + dx / tileWidth * 100, -20, 120) : 50 + Math.sin(time * .3 + state.phase) * 18;
      const lightY = pointer.active ? clamp(50 + dy / tileHeight * 100, -20, 120) : 50 + Math.cos(time * .26 + state.phase) * 18;
      spring(state, 'lx', lightX, 38, 11, dt);
      spring(state, 'ly', lightY, 38, 11, dt);
      spring(state, 'glow', .06 + proximity * (.26 + pointer.speed * .18), 38, 11, dt);
      state.element.style.transform = `translate3d(${state.x.toFixed(2)}px,${state.y.toFixed(2)}px,${state.z.toFixed(2)}px) rotateX(${(state.rx).toFixed(2)}deg) rotateY(${(state.ry + state.flip).toFixed(2)}deg) rotateZ(${state.rz.toFixed(2)}deg)`;
      state.element.style.setProperty('--glass-x', `${state.lx.toFixed(1)}%`);
      state.element.style.setProperty('--glass-y', `${state.ly.toFixed(1)}%`);
      state.element.style.setProperty('--glass-glow', state.glow.toFixed(3));
      state.element.style.setProperty('--glass-shadow', (proximity * (.05 + pointer.speed * .08)).toFixed(3));
    });
    pointer.vx *= Math.exp(-dt * 8);
    pointer.vy *= Math.exp(-dt * 8);
    pointer.speed *= Math.exp(-dt * 7);
    requestAnimationFrame(frame);
  }

  measure();
  window.addEventListener('resize', measure, { passive: true });
  requestAnimationFrame(frame);
  return { move, flip, clear };
}

const glassDoor = createGlassDoor();

function movePaperPointer(event) {
  world?.setPointer(event.clientX / window.innerWidth * 2 - 1, -(event.clientY / window.innerHeight * 2 - 1));
  glassDoor.move(event);
}
window.addEventListener('pointermove', event => {
  if (objectPointer || workPointer) return;
  movePaperPointer(event);
}, { passive: true });
window.addEventListener('pointerdown', event => {
  if (event.button !== 0 || objectPointer || workPointer || event.target.closest('button, a, input, textarea, select, .overlay')) return;
  movePaperPointer(event);
  glassDoor.flip(event);
  world?.addGust();
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { world?.clearPointer(); glassDoor.clear(); });
window.addEventListener('blur', () => { world?.clearPointer(); glassDoor.clear(); });
window.addEventListener('pointerup', event => {
  if (event.pointerType !== 'mouse') {
    world?.clearPointer();
    glassDoor.clear();
  }
}, { passive: true });

let saltVisible = true;
document.querySelector('#clear-salt').addEventListener('click', event => {
  saltVisible = !saltVisible;
  world?.setSaltVisible(saltVisible);
  event.currentTarget.textContent = saltVisible ? 'CLEAR SALT' : 'ADD SALT';
});

document.querySelector('#grain-toggle').addEventListener('click', event => {
  grainOn = !grainOn;
  document.querySelector('#grain').classList.toggle('off', !grainOn);
  event.currentTarget.textContent = grainOn ? 'NO GRAIN' : 'ADD GRAIN';
});

function createAmbientSound() {
  audioContext = new AudioContext();
  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 3, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  let previous = 0;
  for (let i = 0; i < data.length; i++) {
    previous = (previous + (Math.random() * 2 - 1) * .02) / 1.02;
    data[i] = previous * 3.5;
  }
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = audioContext.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 650;
  audioGain = audioContext.createGain();
  audioGain.gain.value = .055;
  source.connect(filter).connect(audioGain).connect(audioContext.destination);
  source.start();
}

document.querySelector('#sound-toggle').addEventListener('click', async event => {
  const button = event.currentTarget;
  if (!audioContext) createAmbientSound();
  soundOn = !soundOn;
  if (soundOn) await audioContext.resume(); else await audioContext.suspend();
  button.textContent = soundOn ? '··· SOUND ON' : '··· SOUND OFF';
});

document.querySelector('#copy-email').addEventListener('click', async () => {
  const email = document.querySelector('#email-text').textContent;
  try { await navigator.clipboard.writeText(email); showToast('EMAIL COPIED TO CLIPBOARD'); }
  catch { showToast(email); }
});
document.querySelector('#github-action').addEventListener('click', () => window.open('https://github.com/dragon2147483647-cell', '_blank', 'noopener,noreferrer'));
document.querySelector('#resume-action').addEventListener('click', () => showToast('RESUME LINK COMING SOON'));
document.querySelector('#write-now').addEventListener('click', () => showToast('EMAIL COMING SOON · FIND ME ON GITHUB'));

window.addEventListener('keydown', event => {
  const visibleOverlays = [...document.querySelectorAll('.overlay')].filter(overlay => !overlay.hidden);
  if (event.key === 'Escape' && visibleOverlays.length) {
    closeOverlay(visibleOverlays.at(-1));
    return;
  }
  if (visibleOverlays.length) return;
  if (event.key === 'ArrowDown' || event.key === 'PageDown') { event.preventDefault(); scrollToScene(Math.min(8, activeScene + 1)); }
  if (event.key === 'ArrowUp' || event.key === 'PageUp') { event.preventDefault(); scrollToScene(Math.max(0, activeScene - 1)); }
  if (event.key === 'ArrowRight' && activeScene === 5) { event.preventDefault(); goToMyself(activeMyself + 1); }
  if (event.key === 'ArrowLeft' && activeScene === 5) { event.preventDefault(); goToMyself(activeMyself - 1); }
  if (event.key === 'ArrowRight' && activeScene === 6) moveProject(1);
  if (event.key === 'ArrowLeft' && activeScene === 6) moveProject(-1);
});

updateScroll();
document.body.classList.add('is-ready');
