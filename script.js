// Nothing AI — small interactions that make the universe feel alive.

// Five isolated design experiences. Only one view is visible at a time.
const experienceViews = {
  '1': document.querySelector('#experience-original'),
  '2': document.querySelector('#experience-rebuilt'),
  '3': document.querySelector('#experience-orbit'),
  '4': document.querySelector('#experience-objects'),
  '5': document.querySelector('#experience-monolith'),
  '6': document.querySelector('#experience-aurora'),
  '7': document.querySelector('#experience-convergence')
};
const experienceTabs = [...document.querySelectorAll('[data-design-target]')];
let preferredExperience = '1';
try {
  preferredExperience = window.localStorage.getItem('nothing-ai-design-mode') || '1';
} catch (error) {
  // The tabs remain usable when browser storage is restricted.
}
function setExperienceMode(mode, remember = true, resetScroll = false) {
  const activeMode = Object.prototype.hasOwnProperty.call(experienceViews, mode) ? mode : '1';
  document.documentElement.setAttribute('data-design-mode', activeMode);
  Object.entries(experienceViews).forEach(([key, view]) => {
    if (view) view.hidden = key !== activeMode;
  });
  document.body.dataset.designMode = activeMode;
  experienceTabs.forEach(tab => {
    const active = tab.getAttribute('data-design-target') === activeMode;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-pressed', String(active));
  });
  if (remember) {
    try {
      window.localStorage.setItem('nothing-ai-design-mode', activeMode);
    } catch (error) {
      // Changing design remains functional for this session.
    }
  }
  if (resetScroll) window.scrollTo({ top: 0, behavior: 'auto' });
}
setExperienceMode(preferredExperience, false);
experienceTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const nextMode = tab.getAttribute('data-design-target') || '1';
    if (nextMode !== document.documentElement.getAttribute('data-design-mode')) {
      setExperienceMode(nextMode, true, true);
    }
  });
});

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }));
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const topbar = document.querySelector('.topbar');
const updateScroll = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? (window.scrollY / max) * 100 : 0;
  document.documentElement.style.setProperty('--scroll-progress', progress + '%');
  topbar?.classList.toggle('scrolled', window.scrollY > 12);
};
window.addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

// Reveal sections gently as they enter the viewport.
if (!reduceMotion && 'IntersectionObserver' in window) {
  const revealTargets = document.querySelectorAll('.section-kicker, .intro-grid, .specimen, .plans-head, .plan-card, .manifesto-layout, .final-cta h2');
  revealTargets.forEach((el, index) => {
    el.classList.add('reveal');
    if (el.classList.contains('plan-card')) el.style.transitionDelay = (index % 4) * 90 + 'ms';
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(el => observer.observe(el));
}

// Letter orbit: pointer-reactive letters with explicit word gaps.
const orbitSelector = '.hero h1, .intro h2, .plans h2, .manifesto-big, .final-cta h2, .nav-links a, .nav-cta, .button, .plan-link, .arrow-link, .text-link, .rebuilt-hero-title, .rebuilt-section-title, .rebuilt-manifesto-title, .rebuilt-nav a, .rebuilt-action, .rebuilt-tier-link, .orbit-hero-title, .orbit-section-head h2, .orbit-story h2, .orbit-final h2, .orbit-header nav a, .orbit-button, .orbit-plan-cta, .objects-hero-title, .object-intro h2, .object-products-head h2, .object-statement h2, .object-header nav a, .object-hero-cta, .objects-plan>a, .monolith-hero-title, .monolith-range-intro h2, .monolith-principle h2, .monolith-end h2, .monolith-header nav a, .monolith-hero-cta, .monolith-buy a, .aurora-hero-title, .aurora-membership-heading h2, .aurora-principle h2, .aurora-close h2, .aurora-header nav a, .aurora-header-cta, .aurora-primary-action, .aurora-plan-link, .convergence-title, .convergence-membership-head h2, .convergence-about h2, .convergence-close h2, .convergence-header nav a, .convergence-header-cta, .convergence-primary, .convergence-plan-action';
const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (!reduceMotion && hasFinePointer) {
  document.querySelectorAll(orbitSelector).forEach(el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    }

    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(part => {
        if (/^\s+$/.test(part)) {
          const space = document.createElement('span');
          space.className = 'orbit-space';
          space.textContent = '\u00a0';
          fragment.appendChild(space);
          return;
        }

        const word = document.createElement('span');
        word.className = 'orbit-word';
        for (const char of part) {
          const letter = document.createElement('span');
          letter.className = 'char-orbit';
          letter.textContent = char;
          word.appendChild(letter);
        }
        fragment.appendChild(word);
      });
      node.parentNode.replaceChild(fragment, node);
    });

    const letters = [...el.querySelectorAll('.char-orbit')];
    const isDisplay = el.matches('h1,h2,.manifesto-big');
    el.addEventListener('pointermove', event => {
      const radius = isDisplay ? 92 : 58;
      letters.forEach(letter => {
        const rect = letter.getBoundingClientRect();
        const dx = rect.left + rect.width / 2 - event.clientX;
        const dy = rect.top + rect.height / 2 - event.clientY;
        const distance = Math.hypot(dx, dy);
        if (distance >= radius) {
          letter.style.transform = '';
          letter.classList.remove('is-near');
          return;
        }

        const strength = 1 - distance / radius;
        const angle = Math.atan2(dy, dx);
        const tangent = angle + Math.PI / 2;
        const push = strength * (isDisplay ? 15 : 9);
        const radial = strength * 5;
        const x = Math.cos(tangent) * push + Math.cos(angle) * radial;
        const y = Math.sin(tangent) * push + Math.sin(angle) * radial;
        letter.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + (strength * 17 * (dx >= 0 ? 1 : -1)) + 'deg) scale(' + (1 - strength * .16) + ')';
        letter.classList.add('is-near');
      });
    });

    el.addEventListener('pointerleave', () => {
      letters.forEach(letter => {
        letter.style.transform = '';
        letter.classList.remove('is-near');
      });
    });
  });
}
// Soft cursor aura, deliberately disabled on touch devices.
if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const aura = document.createElement('div');
  aura.className = 'cursor-aura';
  document.body.appendChild(aura);
  window.addEventListener('pointermove', event => {
    aura.style.left = event.clientX + 'px';
    aura.style.top = event.clientY + 'px';
    aura.classList.add('active');
  }, { passive: true });
  document.addEventListener('pointerleave', () => aura.classList.remove('active'));
}

// Snappy 3D tilt: track the pointer immediately, then ease back when it leaves.
if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.plan-card').forEach(card => {
    let returnTimer = null;
    card.addEventListener('pointerenter', () => {
      window.clearTimeout(returnTimer);
      card.classList.remove('is-returning');
      card.classList.add('is-tilting');
    });
    card.addEventListener('pointermove', event => {
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = Math.max(0, Math.min(1, (event.clientX - r.left) / r.width));
      const y = Math.max(0, Math.min(1, (event.clientY - r.top) / r.height));
      card.style.setProperty('--mx', (x * 100) + '%');
      card.style.setProperty('--my', (y * 100) + '%');
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-5px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilting');
      card.classList.add('is-returning');
      card.style.transform = '';
      returnTimer = window.setTimeout(() => card.classList.remove('is-returning'), 240);
    });
  });
}
document.body.classList.add('js-ready');

/* Open the cinematic Non's conversation panel */
const demoModal = document.querySelector('#non-demo');
const demoOpen = document.querySelector('[data-open-demo]');
const demoCloseButtons = document.querySelectorAll('[data-close-demo]');
let previousFocus = null;
function openDemo() {
  if (!demoModal) return;
  previousFocus = document.activeElement;
  demoModal.classList.add('is-open');
  demoModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('demo-locked');
  demoModal.querySelector('.demo-close')?.focus();
}
function closeDemo() {
  if (!demoModal) return;
  demoModal.classList.remove('is-open');
  demoModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('demo-locked');
  previousFocus?.focus();
}
demoOpen?.addEventListener('click', openDemo);
demoCloseButtons.forEach(button => button.addEventListener('click', closeDemo));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && demoModal?.classList.contains('is-open')) closeDemo();
});

// Pointer tilt for the larger product displays in designs 03–05.
if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.orbit-plan, .objects-plan, .monolith-plan, .aurora-plan, .convergence-plan').forEach(card => {
    let returnTimer = null;
    card.addEventListener('pointerenter', () => {
      window.clearTimeout(returnTimer);
      card.classList.remove('is-returning');
      card.classList.add('is-tilting');
    });
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      card.style.setProperty('--card-pointer-x', (x * 100) + '%');
      card.style.setProperty('--card-pointer-y', (y * 100) + '%');
      card.style.transform = 'perspective(1300px) rotateX(' + ((0.5 - y) * 4.5) + 'deg) rotateY(' + ((x - 0.5) * 5.5) + 'deg) translateY(-5px)';
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilting');
      card.classList.add('is-returning');
      card.style.transform = '';
      returnTimer = window.setTimeout(() => card.classList.remove('is-returning'), 360);
    });
  });
}

/* Planetary shatter: share the original capture animation with each singularity scene. */
document.querySelectorAll('.black-card').forEach(singularityCard => {
  const singularityStage = singularityCard.querySelector('.singularity-system');
  const singularityLayer = singularityStage?.querySelector('.singularity-visitors');
  if (singularityStage && singularityLayer && !reduceMotion && typeof Element.prototype.animate === 'function') {
  let singularityHovered = false;
  let nextCaptureTimer = null;
  const randomBetween = (min, max) => min + Math.random() * (max - min);
  const palettes = [
    { name: 'ice', light: '#e5ffff', main: '#54dced', dark: '#145d9f', glow: '#5beaff' },
    { name: 'ruby', light: '#ffe5eb', main: '#f34d79', dark: '#761541', glow: '#ff467d' },
    { name: 'gold', light: '#fff3bd', main: '#ffad38', dark: '#8b4518', glow: '#ffc05a' }
  ];
  const sectorCount = 18;
  const ellipseY = 0.72;

  function createCrackedPlanet(palette, size) {
    const shell = document.createElement('div');
    shell.className = 'singularity-planet planet-' + palette.name;
    shell.style.setProperty('--planet-size', size + 'px');
    const boundaries = [];
    for (let i = 0; i <= sectorCount; i++) {
      const angle = (i / sectorCount) * Math.PI * 2 + (i === sectorCount ? 0 : randomBetween(-0.035, 0.035));
      const radius = size * randomBetween(0.455, 0.5);
      boundaries.push({ x: size / 2 + Math.cos(angle) * radius, y: size / 2 + Math.sin(angle) * radius });
    }
    const fragments = [];
    for (let i = 0; i < sectorCount; i++) {
      const inner = { x: size / 2 + randomBetween(-1.3, 1.3), y: size / 2 + randomBetween(-1.3, 1.3) };
      const a = boundaries[i];
      const b = boundaries[i + 1];
      const points = [inner, a, b];
      const centroid = { x: (inner.x + a.x + b.x) / 3, y: (inner.y + a.y + b.y) / 3 };
      const toPercent = point => ((point / size) * 100).toFixed(2) + '%';
      const clip = 'polygon(' + points.map(point => toPercent(point.x) + ' ' + toPercent(point.y)).join(',') + ')';
      const facet = document.createElement('i');
      facet.className = 'planet-fracture';
      facet.style.clipPath = clip;
      facet.style.setProperty('--facet-light', (i % 3 === 0) ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.13)');
      shell.appendChild(facet);
      fragments.push({ points, centroid, clip });
    }
    const crackLines = document.createElement('span');
    crackLines.className = 'planet-crack-lines';
    shell.appendChild(crackLines);
    return { shell, fragments };
  }

  function orbitFrames(startX, startY, centerX, centerY, direction, duration) {
    const dx = startX - centerX;
    const dy = (startY - centerY) / ellipseY;
    const startRadius = Math.max(2, Math.hypot(dx, dy));
    const startAngle = Math.atan2(dy, dx);
    const frames = [];
    const steps = 30;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const radius = Math.max(2.5, startRadius * Math.pow(1 - t, 1.12));
      const angle = startAngle + direction * t * Math.PI * 2.15;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius * ellipseY;
      frames.push({
        left: x + 'px', top: y + 'px',
        opacity: t < 0.78 ? 1 : Math.max(0, 1 - (t - 0.78) / 0.22),
        transform: 'translate(-50%,-50%) rotate(' + (direction * t * 760) + 'deg) scale(' + (1 - t * 0.84) + ')',
        offset: t
      });
    }
    return frames;
  }

  function makeImpact(x, y, palette) {
    const effect = document.createElement('div');
    effect.className = 'singularity-impact';
    effect.style.left = x + 'px';
    effect.style.top = y + 'px';
    effect.style.setProperty('--planet-light', palette.light);
    effect.style.setProperty('--planet-main', palette.main);
    effect.style.setProperty('--planet-glow', palette.glow);
    const flash = document.createElement('span');
    flash.className = 'singularity-shatter-flash';
    effect.appendChild(flash);
    const ring = document.createElement('span');
    ring.className = 'singularity-breakwave';
    effect.appendChild(ring);
    singularityLayer.appendChild(effect);
    window.setTimeout(() => effect.remove(), 650);
  }

  function releaseFragments(planetData, impactX, impactY, centerX, centerY, direction, palette, size) {
    const impact = document.createElement('div');
    impact.className = 'singularity-debris';
    singularityLayer.appendChild(impact);
    const animations = [];
    const planetTopLeftX = impactX - size / 2;
    const planetTopLeftY = impactY - size / 2;

    planetData.fragments.forEach((piece, index) => {
      const localX = piece.centroid.x - size / 2;
      const localY = piece.centroid.y - size / 2;
      const radialLength = Math.max(1, Math.hypot(localX, localY));
      const burst = randomBetween(4, 12);
      const startX = impactX + localX + (localX / radialLength) * burst;
      const startY = impactY + localY + (localY / radialLength) * burst;
      const centeredPoints = piece.points.map(point => ({
        x: point.x - piece.centroid.x + size / 2,
        y: point.y - piece.centroid.y + size / 2
      }));
      const toPercent = value => ((value / size) * 100).toFixed(2) + '%';
      const clip = 'polygon(' + centeredPoints.map(point => toPercent(point.x) + ' ' + toPercent(point.y)).join(',') + ')';
      const shard = document.createElement('i');
      shard.className = 'singularity-large-shard';
      shard.style.width = size + 'px';
      shard.style.height = size + 'px';
      shard.style.left = startX + 'px';
      shard.style.top = startY + 'px';
      shard.style.clipPath = clip;
      shard.style.setProperty('--planet-light', palette.light);
      shard.style.setProperty('--planet-main', palette.main);
      shard.style.setProperty('--planet-dark', palette.dark);
      shard.style.setProperty('--planet-glow', palette.glow);
      impact.appendChild(shard);
      const frames = orbitFrames(startX, startY, centerX, centerY, direction, 0);
      const animation = shard.animate(frames, { duration: randomBetween(1550, 1950), delay: randomBetween(0, 90), easing: 'linear', fill: 'forwards' });
      animations.push(animation.finished.catch(() => {}));
    });

    // Fine debris is torn from the same surface and follows the exact same orbital direction.
    for (let i = 0; i < 24; i++) {
      const angle = randomBetween(0, Math.PI * 2);
      const localRadius = randomBetween(size * 0.12, size * 0.48);
      const localX = Math.cos(angle) * localRadius;
      const localY = Math.sin(angle) * localRadius;
      const burst = randomBetween(5, 17);
      const startX = impactX + localX + Math.cos(angle) * burst;
      const startY = impactY + localY + Math.sin(angle) * burst;
      const mote = document.createElement('i');
      mote.className = 'singularity-fine-shard';
      const moteSize = randomBetween(1.3, 3.2);
      mote.style.width = moteSize + 'px';
      mote.style.height = moteSize + 'px';
      mote.style.left = startX + 'px';
      mote.style.top = startY + 'px';
      mote.style.setProperty('--planet-light', palette.light);
      mote.style.setProperty('--planet-main', palette.main);
      mote.style.setProperty('--planet-glow', palette.glow);
      impact.appendChild(mote);
      const frames = orbitFrames(startX, startY, centerX, centerY, direction, 0);
      const animation = mote.animate(frames, { duration: randomBetween(1250, 1800), delay: randomBetween(0, 170), easing: 'linear', fill: 'forwards' });
      animations.push(animation.finished.catch(() => {}));
    }

    Promise.all(animations).then(() => impact.remove());
    makeImpact(impactX, impactY, palette);
  }

  function launchPlanet() {
    const bounds = singularityStage.getBoundingClientRect();
    const centerX = bounds.width / 2;
    const centerY = bounds.height / 2;
    const direction = Math.random() < 0.5 ? 1 : -1;
    const entryAngle = randomBetween(0, Math.PI * 2);
    const startRadius = Math.max(bounds.width, bounds.height) * 0.78 + randomBetween(38, 72);
    const fractureRadius = randomBetween(43, 52);
    const orbitalSweep = direction * randomBetween(0.48, 0.72);
    const size = randomBetween(22, 29);
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const planetData = createCrackedPlanet(palette, size);
    const planet = planetData.shell;
    singularityLayer.appendChild(planet);

    const frames = [];
    const steps = 22;
    let impactX = centerX;
    let impactY = centerY;
    let impactAngle = entryAngle + orbitalSweep;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const radius = startRadius + (fractureRadius - startRadius) * t;
      const angle = entryAngle + orbitalSweep * t;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius * ellipseY;
      if (i === steps) { impactX = x; impactY = y; impactAngle = angle; }
      frames.push({
        left: x + 'px', top: y + 'px',
        opacity: t < 0.06 ? 0 : 1,
        transform: 'translate(-50%,-50%) rotate(' + (direction * t * 260) + 'deg) scale(' + (0.72 + t * 0.3) + ')',
        offset: t
      });
    }
    const flight = planet.animate(frames, { duration: randomBetween(1250, 1650), easing: 'linear', fill: 'forwards' });
    flight.onfinish = () => {
      planet.remove();
      releaseFragments(planetData, impactX, impactY, centerX, centerY, direction, palette, size);
    };
  }

  function scheduleCapture(delay) {
    if (!singularityHovered) return;
    nextCaptureTimer = window.setTimeout(() => {
      if (!singularityHovered) return;
      launchPlanet();
      scheduleCapture(randomBetween(2600, 4600));
    }, delay);
  }

  singularityCard.addEventListener('pointerenter', () => {
    if (singularityHovered) return;
    singularityHovered = true;
    scheduleCapture(randomBetween(650, 1400));
  });
  singularityCard.addEventListener('pointerleave', () => {
    singularityHovered = false;
    window.clearTimeout(nextCaptureTimer);
  });  }
});


/* Convergence Gas Giant motion: sphere → launch → orbit → sphere. */
(() => {
  const card = document.querySelector('#experience-convergence .convergence-plan-giant');
  const field = card?.querySelector('.giant-system .gas-particle-field');
  const system = card?.querySelector('.giant-system');
  const atmosphere = system?.querySelector('.gas-one');
  const core = system?.querySelector('.giant-core');
  if (!card || !field || !system || !atmosphere) return;

  const PARTICLE_COUNT = 72;
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  const ORBIT_RX_BASE = 110;
  const ORBIT_RY_BASE = 74;
  const OUTER_RX_BASE = 150;
  const OUTER_RY_BASE = 103;
  const SPHERE_RADIUS_BASE = 54;
  const records = [];
  let active = false;
  let phase = 'sphere';
  let token = 0;
  let revealTimer = 0;
  let fieldFadeTimer = 0;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const fract = x => x - Math.floor(x);
  const random01 = (i, salt) => fract(Math.sin((i + 1) * 127.1 + salt * 78.233) * 43758.5453);
  const palettes = [
    ['#f3d9b8','#c9956f','#805746','#dfb38b'],
    ['#e9c9a7','#b9815d','#68483e','#c9956f'],
    ['#f6e1c4','#d0a47d','#8b614b','#e2bb91'],
    ['#dfb58f','#a96f52','#583c38','#bd8b63'],
    ['#f0d2a8','#bd8b63','#744d43','#d8aa7b']
  ];

  while (field.querySelectorAll('.gas-particle').length < PARTICLE_COUNT) {
    const flake = document.createElement('span');
    flake.className = 'gas-particle';
    flake.setAttribute('aria-hidden','true');
    field.appendChild(flake);
  }
  const flakes = [...field.querySelectorAll('.gas-particle')].slice(0,PARTICLE_COUNT);

  function geometry() {
    // Measure the real gas sphere and map its center/radius into the particle-field
    // coordinate system. This avoids centering the whole effect on the card/stage.
    const fieldWidth = field.offsetWidth || 300;
    const fieldHeight = field.offsetHeight || 280;
    const fieldRect = field.getBoundingClientRect();
    const sphereRect = atmosphere.getBoundingClientRect();
    const scaleX = fieldRect.width > 0 ? fieldRect.width / fieldWidth : 1;
    const scaleY = fieldRect.height > 0 ? fieldRect.height / fieldHeight : 1;
    const visibleSphere = sphereRect.width > 0 && sphereRect.height > 0;
    const centerX = visibleSphere
      ? ((sphereRect.left + sphereRect.width / 2) - fieldRect.left) / scaleX
      : fieldWidth / 2;
    const centerY = visibleSphere
      ? ((sphereRect.top + sphereRect.height / 2) - fieldRect.top) / scaleY
      : fieldHeight / 2;
    const sphereRadiusX = visibleSphere ? (sphereRect.width / scaleX) / 2 : 58;
    const sphereRadiusY = visibleSphere ? (sphereRect.height / scaleY) / 2 : 58;

    // The orbit is deliberately outside the gas planet's silhouette, not around
    // the tiny decorative core. Outbound fragments overshoot this orbit, then return.
    const orbitRX = sphereRadiusX * 1.48;
    const orbitRY = sphereRadiusY * 1.42;
    return {
      centerX, centerY, scale:Math.min(scaleX,scaleY),
      sphereRadiusX:sphereRadiusX * 0.97,
      sphereRadiusY:sphereRadiusY * 0.97,
      orbitRX, orbitRY,
      outerRX:orbitRX * 1.52,
      outerRY:orbitRY * 1.52,
      fieldWidth, fieldHeight,
      centerShiftX:centerX - fieldWidth / 2,
      centerShiftY:centerY - fieldHeight / 2
    };
  }

  function ellipsePoint(angle, rx, ry) {
    return { x: Math.cos(angle) * rx, y: Math.sin(angle) * ry };
  }

  function setPosition(el, x, y, g) {
    el.style.left = (g.centerX + x) + 'px';
    el.style.top = (g.centerY + y) + 'px';
  }

  function currentPosition(record, g) {
    const style = window.getComputedStyle(record.el);
    const left = parseFloat(style.left);
    const top = parseFloat(style.top);
    return {
      x: (Number.isFinite(left) ? left : g.centerX) - g.centerX,
      y: (Number.isFinite(top) ? top : g.centerY) - g.centerY
    };
  }

  function cancelMotions(record) {
    if (record.flight) { try { record.flight.cancel(); } catch (_) {} }
    if (record.orbit) { try { record.orbit.cancel(); } catch (_) {} }
    if (record.returning) { try { record.returning.cancel(); } catch (_) {} }
    record.flight = null;
    record.orbit = null;
    record.returning = null;
  }

  function makeSpherePoint(index, g) {
    // Fill the complete visible disk of the gas giant (not the small central core).
    const angle = index * GOLDEN_ANGLE + 0.17;
    const radial = Math.sqrt((index + 0.5) / PARTICLE_COUNT);
    return {
      x: Math.cos(angle) * g.sphereRadiusX * radial,
      y: Math.sin(angle) * g.sphereRadiusY * radial,
      angle
    };
  }

  function prepareFlake(el, index, g) {
    const sizeSeed = random01(index, 1);
    const palette = palettes[Math.floor(random01(index, 2) * palettes.length)];
    const width = (7 + sizeSeed * 12.5) * g.scale;
    const height = (5 + random01(index, 3) * 8.5) * g.scale;
    const tilt = Math.round(random01(index, 4) * 150 - 75);
    const alpha = 0.62 + random01(index, 5) * 0.3;
    const shape = [
      '58% 42% 62% 38% / 42% 58% 39% 61%',
      '38% 62% 48% 52% / 59% 34% 66% 41%',
      '68% 32% 43% 57% / 46% 62% 38% 54%',
      '46% 54% 65% 35% / 35% 64% 42% 58%',
      '61% 39% 36% 64% / 56% 42% 58% 44%'
    ][index % 5];
    el.style.setProperty('--flake-w',width.toFixed(1) + 'px');
    el.style.setProperty('--flake-h',height.toFixed(1) + 'px');
    el.style.setProperty('--flake-alpha',alpha.toFixed(2));
    el.style.setProperty('--flake-light',palette[0]);
    el.style.setProperty('--flake-mid',palette[1]);
    el.style.setProperty('--flake-dark',palette[2]);
    el.style.setProperty('--flake-glow',palette[3]);
    el.style.setProperty('--flake-shape',shape);
    el.style.setProperty('--flake-tilt',tilt + 'deg');
    el.style.position = 'absolute';
    el.style.transform = 'translate(-50%,-50%) rotate(' + tilt + 'deg)';
    el.style.opacity = '0';
    const home = makeSpherePoint(index,g);
    const record = { el,index,home,alpha,tilt,flight:null,orbit:null,returning:null };
    records.push(record);
  }

  function rescaleFlakes(g) {
    records.forEach(record => {
      const index = record.index;
      const sizeSeed = random01(index, 1);
      const palette = palettes[Math.floor(random01(index, 2) * palettes.length)];
      const width = (7 + sizeSeed * 12.5) * g.scale;
      const height = (5 + random01(index, 3) * 8.5) * g.scale;
      const tilt = Math.round(random01(index, 4) * 150 - 75);
      const alpha = 0.62 + random01(index, 5) * 0.3;
      record.home = makeSpherePoint(index,g);
      record.alpha = alpha;
      record.tilt = tilt;
      record.el.style.setProperty('--flake-w',width.toFixed(1) + 'px');
      record.el.style.setProperty('--flake-h',height.toFixed(1) + 'px');
      record.el.style.setProperty('--flake-alpha',alpha.toFixed(2));
      record.el.style.setProperty('--flake-light',palette[0]);
      record.el.style.setProperty('--flake-mid',palette[1]);
      record.el.style.setProperty('--flake-dark',palette[2]);
      record.el.style.setProperty('--flake-glow',palette[3]);
      record.el.style.setProperty('--flake-tilt',tilt + 'deg');
      record.el.style.transform = 'translate(-50%,-50%) rotate(' + tilt + 'deg)';
      setPosition(record.el,record.home.x,record.home.y,g);
    });
  }

  function flightFrames(from, record, g, direction) {
    const nx = from.x / g.orbitRX;
    const ny = from.y / g.orbitRY;
    const startFactor = Math.max(0.08, Math.sqrt(nx * nx + ny * ny));
    const startAngle = Math.atan2(ny,nx);
    const turns = 1.42 + random01(record.index, 6) * 0.22;
    const frames = [];
    const steps = 64;
    let endAngle = startAngle + direction * Math.PI * 2 * turns;

    for (let i=0;i<=steps;i++) {
      const t = i / steps;
      let factor;
      if (t <= 0.23) {
        factor = startFactor + (1.55 - startFactor) * easeOut(t / 0.23);
      } else if (t <= 0.43) {
        factor = 1.55;
      } else if (t <= 0.70) {
        factor = 1.55 + (1 - 1.55) * smooth((t - 0.43) / 0.27);
      } else {
        factor = 1;
      }
      const angle = startAngle + direction * Math.PI * 2 * turns * t;
      const point = i === 0 ? from : ellipsePoint(angle,g.orbitRX * factor,g.orbitRY * factor);
      frames.push({
        offset:t,
        left:(g.centerX + point.x) + 'px',
        top:(g.centerY + point.y) + 'px',
        opacity:record.alpha,
        transform:'translate(-50%,-50%) rotate(' + (record.tilt + direction * 360 * turns * t) + 'deg)'
      });
      if (i === steps) endAngle = angle;
    }
    return { frames,endAngle };
  }

  function orbitFrames(startAngle, direction, record, g) {
    const frames = [];
    const steps = 72;
    for (let i=0;i<=steps;i++) {
      const t = i / steps;
      const point = ellipsePoint(startAngle + direction * Math.PI * 2 * t,g.orbitRX,g.orbitRY);
      frames.push({
        offset:t,
        left:(g.centerX + point.x) + 'px',
        top:(g.centerY + point.y) + 'px',
        opacity:record.alpha,
        transform:'translate(-50%,-50%) rotate(' + (record.tilt + direction * 360 * t) + 'deg)'
      });
    }
    return frames;
  }

  function startOrbit(record, angle, direction, g, currentToken) {
    if (!active || token !== currentToken) return;
    const point = ellipsePoint(angle,g.orbitRX,g.orbitRY);
    setPosition(record.el,point.x,point.y,g);
    if (record.flight) { try { record.flight.cancel(); } catch (_) {} }
    record.flight = null;
    record.orbit = record.el.animate(orbitFrames(angle,direction,record,g), {
      duration:6100 + random01(record.index,7) * 2100,
      iterations:Infinity,
      easing:'linear',
      fill:'both'
    });
  }

  function startFlight(record, from, g, currentToken) {
    const direction = 1;
    const trajectory = flightFrames(from,record,g,direction);
    record.flight = record.el.animate(trajectory.frames, {
      duration:1550 + random01(record.index,8) * 280,
      delay:random01(record.index,9) * 90,
      easing:'linear',
      fill:'forwards'
    });
    record.flight.finished.then(() => {
      if (!active || token !== currentToken) return;
      startOrbit(record,trajectory.endAngle,direction,g,currentToken);
    }).catch(() => {});
  }

  function returnFrames(from, target, record, g) {
    const startAngle = Math.atan2(from.y,from.x);
    const targetAngle = Math.atan2(target.y,target.x);
    let angleDelta = ((targetAngle - startAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    if (angleDelta < Math.PI * 0.55) angleDelta += Math.PI * 2;
    const endAngle = startAngle + angleDelta;
    const startRadius = Math.max(1,Math.hypot(from.x,from.y));
    const targetRadius = Math.hypot(target.x,target.y);
    const frames = [];
    const steps = 48;
    for (let i=0;i<=steps;i++) {
      const t = i / steps;
      const radius = startRadius + (targetRadius - startRadius) * smooth(t);
      const angle = startAngle + angleDelta * t;
      const point = i === steps ? target : { x:Math.cos(angle)*radius, y:Math.sin(angle)*radius };
      frames.push({
        offset:t,
        left:(g.centerX + point.x) + 'px',
        top:(g.centerY + point.y) + 'px',
        opacity:record.alpha,
        transform:'translate(-50%,-50%) rotate(' + (record.tilt + 440 * t) + 'deg)'
      });
    }
    return frames;
  }

  function enterGas() {
    if (active) return;
    const wasSphere = phase === 'sphere';
    active = true;
    phase = 'launching';
    const currentToken = ++token;
    window.clearTimeout(revealTimer);
    window.clearTimeout(fieldFadeTimer);

    // Legacy .giant-card:hover rules translate and shrink .gas-one before
    // pointerenter runs. Neutralize that transform BEFORE measuring the planet,
    // otherwise every particle/orbit is incorrectly centered on the shifted shell.
    atmosphere.style.setProperty('transform','none','important');
    atmosphere.style.setProperty('filter','none','important');
    const g = geometry();
    if (wasSphere) rescaleFlakes(g);
    field.style.setProperty('--gas-orbit-scale',g.scale.toFixed(3));
    field.style.setProperty('--gas-orbit-w',(g.orbitRX * 2).toFixed(1) + 'px');
    field.style.setProperty('--gas-orbit-h',(g.orbitRY * 2).toFixed(1) + 'px');
    field.style.setProperty('--gas-center-shift-x',g.centerShiftX.toFixed(1) + 'px');
    field.style.setProperty('--gas-center-shift-y',g.centerShiftY.toFixed(1) + 'px');
    field.style.opacity = '1';
    field.style.zIndex = '8';
    field.style.transform = 'translate(-50%,-50%)';
    field.classList.add('is-active');
    atmosphere.style.transition = 'opacity 150ms ease,transform 260ms ease,filter 180ms ease';
    atmosphere.style.zIndex = '4';
    atmosphere.style.opacity = '0';
    atmosphere.style.transform = 'scale(.9)';
    atmosphere.style.filter = 'blur(3px)';
    if (core) {
      // Keep the decorative core hidden: the particle disk represents the planet itself.
      core.style.transition = 'opacity 160ms ease,transform 220ms ease';
      core.style.opacity = '0';
      core.style.transform = 'scale(.72)';
    }

    records.forEach(record => {
      let from = record.home;
      if (phase !== 'launching' || record.el.style.left) {
        const pos = currentPosition(record,g);
        if (Number.isFinite(pos.x) && Number.isFinite(pos.y) && record.el.style.left) from = pos;
      }
      cancelMotions(record);
      setPosition(record.el,from.x,from.y,g);
      record.el.style.opacity = String(record.alpha);
      record.el.style.zIndex = '8';
      record.el.style.transform = 'translate(-50%,-50%) rotate(' + record.tilt + 'deg)';
      startFlight(record,from,g,currentToken);
    });
  }

  function leaveGas() {
    if (!active) return;
    active = false;
    phase = 'reforming';
    const currentToken = ++token;
    const g = geometry();
    field.classList.remove('is-active');
    field.style.opacity = '1';
    field.style.zIndex = '8';
    atmosphere.style.zIndex = '10';
    atmosphere.style.transition = 'opacity 300ms ease,transform 420ms cubic-bezier(.18,.72,.22,1),filter 260ms ease';
    atmosphere.style.opacity = '0';
    atmosphere.style.transform = 'scale(.9)';
    atmosphere.style.filter = 'blur(3px)';
    if (core) {
      core.style.transition = 'opacity 260ms ease,transform 320ms ease';
      core.style.opacity = '0';
      core.style.transform = 'scale(.72)';
    }

    const animations = [];
    records.forEach(record => {
      const from = currentPosition(record,g);
      cancelMotions(record);
      setPosition(record.el,from.x,from.y,g);
      record.el.style.opacity = String(record.alpha);
      const frames = returnFrames(from,record.home,record,g);
      record.returning = record.el.animate(frames,{
        duration:920 + random01(record.index,10) * 260,
        delay:random01(record.index,11) * 45,
        easing:'linear',
        fill:'forwards'
      });
      animations.push(record.returning.finished.catch(() => {}));
    });

    // Do not reveal the atmosphere while the flakes are still collecting.
    // First they form the full-sized gas-planet disk; only then does the shell close over it.
    Promise.all(animations).then(() => {
      if (active || token !== currentToken) return;
      records.forEach(record => {
        cancelMotions(record);
        setPosition(record.el,record.home.x,record.home.y,g);
        record.el.style.transition = 'opacity 180ms ease';
        record.el.style.opacity = '0';
        record.el.style.zIndex = '7';
      });
      atmosphere.style.zIndex = '10';
      atmosphere.style.transition = 'opacity 260ms ease,transform 300ms cubic-bezier(.18,.72,.22,1),filter 220ms ease';
      atmosphere.style.opacity = '1';
      atmosphere.style.transform = 'scale(1)';
      atmosphere.style.filter = 'none';
      fieldFadeTimer = window.setTimeout(() => {
        if (active || token !== currentToken) return;
        field.style.opacity = '0';
        atmosphere.style.zIndex = '4';
        phase = 'sphere';
      },210);
    });
  }

  // Size the field before measuring its center; hidden design tabs use the fallback dimensions.
  field.style.position = 'absolute';
  field.style.left = '50%';
  field.style.top = '50%';
  field.style.width = '300px';
  field.style.height = '280px';
  field.style.inset = 'auto';
  field.style.transform = 'translate(-50%,-50%)';
  field.style.opacity = '0';
  field.style.overflow = 'visible';
  field.style.pointerEvents = 'none';
  const initialGeometry = geometry();
  field.style.setProperty('--gas-orbit-scale',initialGeometry.scale.toFixed(3));
  records.length = 0;
  flakes.forEach((flake,index) => prepareFlake(flake,index,initialGeometry));
  records.forEach(record => {
    setPosition(record.el,record.home.x,record.home.y,initialGeometry);
    record.el.style.opacity = '0';
  });

  card.addEventListener('pointerenter',enterGas);
  card.addEventListener('pointerleave',leaveGas);
  card.addEventListener('focusin',enterGas);
  card.addEventListener('focusout',event => {
    if (!event.relatedTarget || !card.contains(event.relatedTarget)) leaveGas();
  });
})();
