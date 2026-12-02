// Nothing AI — small interactions that make the universe feel alive.

// Five isolated design experiences. Only one view is visible at a time.
const experienceViews = {
  '1': document.querySelector('#experience-original'),
  '7': document.querySelector('#experience-convergence')
};
const experienceTabs = [...document.querySelectorAll('[data-design-target]')];
const mobileModeQuery = window.matchMedia('(max-width: 760px), (pointer: coarse), (hover: none)');
let preferredExperience = '7';
try {
  const savedExperience = window.localStorage.getItem('nothing-ai-design-mode');
  preferredExperience = mobileModeQuery.matches ? '7' : (savedExperience === '1' || savedExperience === '7' ? savedExperience : '7');
} catch (error) {
  // The final Convergence design remains the default when browser storage is restricted.
}
function setExperienceMode(mode, remember = true, resetScroll = false) {
  const activeMode = mode === '1' || mode === '7' ? mode : '7';
  document.documentElement.setAttribute('data-design-mode', activeMode);
  Object.entries(experienceViews).forEach(([key, view]) => {
    if (view) view.hidden = key !== activeMode;
  });
  document.body.dataset.designMode = activeMode;
  window.dispatchEvent(new Event('nothing:design-change'));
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

const supportToast = document.querySelector('#support-demo-toast');
let supportToastTimer = 0;
document.querySelectorAll('[data-support-demo]').forEach(button => {
  button.addEventListener('click', () => {
    if (!supportToast) return;
    supportToast.hidden = false;
    supportToast.classList.add('is-visible');
    window.clearTimeout(supportToastTimer);
    supportToastTimer = window.setTimeout(() => {
      supportToast.classList.remove('is-visible');
      supportToastTimer = window.setTimeout(() => { supportToast.hidden = true; }, 220);
    }, 2800);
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
const orbitSelector = '.hero h1, .intro h2, .plans h2, .manifesto-big, .final-cta h2, .nav-links a, .nav-cta, .button, .plan-link, .arrow-link, .text-link, .convergence-title, .convergence-membership-head h2, .convergence-about h2, .convergence-close h2, .convergence-header nav a, .convergence-header-cta, .convergence-primary, .convergence-plan-action';
const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
function syncDeviceMode() {
  const mode = mobileModeQuery.matches ? 'mobile' : 'desktop';
  document.documentElement.dataset.deviceMode = mode;
  document.body?.classList.toggle('phone-mode', mode === 'mobile');
}
syncDeviceMode();
mobileModeQuery.addEventListener?.('change', () => {
  syncDeviceMode();
  if (mobileModeQuery.matches && document.documentElement.getAttribute('data-design-mode') !== '7') {
    setExperienceMode('7', false, true);
  }
});

// Design 07 mobile scenes are activated automatically by stage visibility (see bottom of file).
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
  const mobileScene = mobileModeQuery.matches && singularityCard.closest('#experience-convergence');
  const sectorCount = mobileScene ? 9 : 18;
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
    const steps = mobileScene ? 15 : 30;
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
    for (let i = 0; i < (mobileScene ? 8 : 24); i++) {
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
    const steps = mobileScene ? 12 : 22;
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
    const flight = planet.animate(frames, { duration: mobileScene ? randomBetween(950, 1250) : randomBetween(1250, 1650), easing: 'linear', fill: 'forwards' });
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
      scheduleCapture(randomBetween(mobileScene ? 3900 : 2600, mobileScene ? 5400 : 4600));
    }, delay);
  }

  function startSingularityScene() {
    if (singularityHovered) return;
    singularityHovered = true;
    if (mobileScene) singularityCard.classList.add('is-mobile-playing');
    scheduleCapture(randomBetween(mobileScene ? 1100 : 420, mobileScene ? 1700 : 850));
  }
  function stopSingularityScene() {
    singularityHovered = false;
    if (mobileScene) singularityCard.classList.remove('is-mobile-playing');
    window.clearTimeout(nextCaptureTimer);
    if (mobileScene) {
      singularityLayer.querySelectorAll('*').forEach(node => node.getAnimations?.().forEach(animation => animation.cancel()));
      singularityLayer.getAnimations?.().forEach(animation => animation.cancel());
      singularityLayer.replaceChildren();
    }
  }
  if (mobileScene) {
    singularityCard.addEventListener('nothing:scene-play', startSingularityScene);
    singularityCard.addEventListener('nothing:scene-pause', stopSingularityScene);
  } else if (!mobileModeQuery.matches) {
    singularityCard.addEventListener('pointerenter', startSingularityScene);
    singularityCard.addEventListener('pointerleave', stopSingularityScene);
  }  }
});


/* Convergence Gas Giant — staggered surface ejection, gradual dissolve, capture and reformation. */
(() => {
  const card = document.querySelector('#experience-convergence .convergence-plan-giant');
  const system = card?.querySelector('.giant-system');
  const field = system?.querySelector('.gas-particle-field');
  const atmosphere = system?.querySelector('.gas-one');
  const core = system?.querySelector('.giant-core');
  if (!card || !system || !field || !atmosphere || !core) return;

  const mobileScene = mobileModeQuery.matches;
  const COUNT = mobileScene ? 26 : 72;
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));
  const PLANET_RADIUS = 55;
  const ORBIT_RX = 96;
  const ORBIT_RY = 68;
  const OUTER_FACTOR = 1.42;
  const ORBIT_TILT = -17 * Math.PI / 180;
  const ORBIT_SPEED = Math.PI * 2 / 4.8;
  const LAUNCH_DURATION = 1.12;
  const CAPTURE_DURATION = .48;
  const REFORM_DURATION = .9;
  const DISSOLVE_DURATION = 1.2;
  const palettes = [
    ['#f4dfc1','#c99a72','#805746','#dfb38b'],
    ['#e9c9a7','#b9815d','#68483e','#c9956f'],
    ['#f6e1c4','#d0a47d','#8b614b','#e2bb91'],
    ['#dfb58f','#a96f52','#583c38','#bd8b63'],
    ['#f0d2a8','#bd8b63','#744d43','#d8aa7b'],
    ['#e7d0b4','#ad8062','#60473f','#d3a17b']
  ];
  const fract = x => x - Math.floor(x);
  const rand = (i,s) => fract(Math.sin((i+1)*127.1+s*78.233)*43758.5453);
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const smooth = t => t*t*(3-2*t);
  const easeOut = t => 1-Math.pow(1-t,3);
  const easeInOut = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;

  let mode = 'sphere';
  let active = false;
  let raf = 0;
  let phaseStarted = 0;
  let records = [];
  let lastMobilePaint = 0;
  const mobileFrameInterval = 1000 / 24;

  Object.assign(field.style,{
    position:'absolute',width:'300px',height:'280px',inset:'auto',
    overflow:'visible',pointerEvents:'none',opacity:'0',zIndex:'8'
  });
  field.style.setProperty('left','50%','important');
  field.style.setProperty('top','50%','important');
  field.style.setProperty('transform','translate(-50%,-50%)','important');

  while(field.querySelectorAll('.gas-particle').length<COUNT){
    const node=document.createElement('span');
    node.className='gas-particle';
    node.setAttribute('aria-hidden','true');
    field.appendChild(node);
  }
  const flakes=[...field.querySelectorAll('.gas-particle')].slice(0,COUNT);

  function localPoint(x,y){
    const c=Math.cos(ORBIT_TILT),s=Math.sin(ORBIT_TILT);
    return {x:x*c-y*s,y:x*s+y*c};
  }
  function transformAt(x,y,rotation=0,scale=1){
    return 'translate(-50%,-50%) translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) rotate('+rotation.toFixed(1)+'deg) scale('+scale.toFixed(3)+')';
  }
  function writeParticle(record,rawX,rawY,opacity,rotation,scale=1){
    const p=localPoint(rawX,rawY);
    record.rawX=rawX;
    record.rawY=rawY;
    record.x=p.x;
    record.y=p.y;
    record.el.style.setProperty('transform',transformAt(p.x,p.y,rotation,scale),'important');
    record.el.style.setProperty('opacity',String(opacity),'important');
  }
  function ellipsePoint(angle,rx=ORBIT_RX,ry=ORBIT_RY){
    return {x:Math.cos(angle)*rx,y:Math.sin(angle)*ry};
  }
  function makeSpawn(i){
    // Randomized points across the visible gas surface, biased toward the outer atmosphere
    // so the flakes look like they are being thrown off the edge rather than popping at center.
    const angle=(i*GOLDEN)+(rand(i,1)-.5)*.88;
    const radius=PLANET_RADIUS*(.56+rand(i,2)*.4);
    const home={x:Math.cos(angle)*radius,y:Math.sin(angle)*radius,angle};
    const tangentJitter=(rand(i,3)-.5)*.74;
    const launchAngle=angle+tangentJitter;
    const orbitAngle=launchAngle+(rand(i,4)-.5)*.62;
    const side= (rand(i,5)-.5)*32;
    const direction=1;
    return {home,launchAngle,orbitAngle,side,direction};
  }
  function setFlakeLook(record){
    const i=record.i, sz=rand(i,6), color=palettes[Math.floor(rand(i,7)*palettes.length)];
    const spawn=makeSpawn(i);
    record.home=spawn.home;
    record.launchAngle=spawn.launchAngle;
    record.orbitAngle=spawn.orbitAngle;
    record.side=spawn.side;
    record.direction=spawn.direction;
    record.alpha=.68+rand(i,8)*.29;
    record.tilt=rand(i,9)*150-75;
    record.delay=rand(i,10)*.58;
    record.speed=.88+rand(i,11)*.25;
    record.rotationSpeed=210+rand(i,12)*280;
    record.el.style.width=(7+sz*13).toFixed(1)+'px';
    record.el.style.height=(5+rand(i,13)*9).toFixed(1)+'px';
    record.el.style.borderRadius=[
      '58% 42% 62% 38% / 42% 58% 39% 61%',
      '38% 62% 48% 52% / 59% 34% 66% 41%',
      '68% 32% 43% 57% / 46% 62% 38% 54%',
      '46% 54% 65% 35% / 35% 64% 42% 58%',
      '61% 39% 36% 64% / 56% 42% 58% 44%'
    ][i%5];
    record.el.style.background=
      'radial-gradient(ellipse at 28% 22%,rgba(255,239,211,.78),transparent 36%),'+
      'radial-gradient(ellipse at 70% 76%,rgba(68,39,31,.32),transparent 52%),'+
      'linear-gradient(145deg,'+color[0]+' 0%,'+color[1]+' 53%,'+color[2]+' 100%)';
    record.el.style.border='1px solid rgba(255,230,202,.24)';
    record.el.style.boxShadow='0 0 5px 1px '+color[3]+'77,0 0 13px 3px rgba(173,112,75,.16),inset 1px 1px 3px rgba(255,239,215,.26)';
    record.el.style.position='absolute';
    record.el.style.setProperty('left','50%','important');
    record.el.style.setProperty('top','50%','important');
    record.el.style.setProperty('animation','none','important');
    record.el.style.setProperty('transition','none','important');
    record.el.style.setProperty('transform-origin','center');
    record.el.style.willChange='transform,opacity';
    writeParticle(record,record.home.x,record.home.y,0,record.tilt,.3);
  }

  records=flakes.map((el,i)=>({
    el,i,home:null,launchAngle:0,orbitAngle:0,side:0,direction:1,
    alpha:.8,tilt:0,delay:0,speed:1,rotationSpeed:260,
    rawX:0,rawY:0,x:0,y:0,returnX:0,returnY:0,returnAngle:0
  }));
  records.forEach(setFlakeLook);

  function setOrbitGeometry(){
    field.style.setProperty('--gas-orbit-w',(ORBIT_RX*2).toFixed(1)+'px');
    field.style.setProperty('--gas-orbit-h',(ORBIT_RY*2).toFixed(1)+'px');
  }
  setOrbitGeometry();

  function dissolveShell(){
    atmosphere.style.setProperty('visibility','visible','important');
    atmosphere.style.setProperty('transition',
      'opacity '+DISSOLVE_DURATION+'s cubic-bezier(.22,.62,.34,1), filter '+DISSOLVE_DURATION+'s ease, transform '+DISSOLVE_DURATION+'s ease',
      'important');
    atmosphere.style.setProperty('opacity','0','important');
    atmosphere.style.setProperty('filter','blur(11px) brightness(1.22) saturate(.72)','important');
    atmosphere.style.setProperty('transform','scale(1.09) rotate(13deg)','important');
  }
  function restoreShell(){
    atmosphere.style.setProperty('visibility','visible','important');
    atmosphere.style.setProperty('transition','opacity .62s cubic-bezier(.18,.72,.22,1),filter .58s ease,transform .62s ease','important');
    atmosphere.style.setProperty('opacity','1','important');
    atmosphere.style.setProperty('filter','none','important');
    atmosphere.style.setProperty('transform','none','important');
  }

  function setVisualState(dispersing){
    if(dispersing){
      system.classList.add('is-dispersing');
      field.classList.add('is-active');
      field.style.setProperty('opacity','1','important');
      field.style.setProperty('z-index','8','important');
      core.style.setProperty('visibility','visible','important');
      core.style.setProperty('opacity','0','important');
      core.style.setProperty('transition','opacity .42s ease .58s,transform .5s ease .58s','important');
      core.style.setProperty('z-index','6','important');
      core.style.setProperty('transform','translate(-50%,-50%) scale(.72)','important');
      core.style.setProperty('box-shadow','inset -9px -7px 14px #26152d99,0 0 28px 10px #ffd28caa,0 0 58px 22px #e78e5c88','important');
      dissolveShell();
    }else{
      system.classList.remove('is-dispersing');
      field.classList.remove('is-active');
      field.style.setProperty('opacity','0','important');
      core.style.setProperty('transition','opacity .25s ease,transform .28s ease','important');
      core.style.setProperty('opacity','0','important');
      core.style.setProperty('visibility','hidden','important');
      restoreShell();
    }
  }

  function flightPosition(record,age){
    const p=clamp(age/LAUNCH_DURATION,0,1);
    const start=record.home;
    const angle=record.launchAngle + record.direction*(.22*p + .13*Math.sin(p*Math.PI));
    const orbitTarget=ellipsePoint(record.orbitAngle,ORBIT_RX*OUTER_FACTOR,ORBIT_RY*OUTER_FACTOR);
    const targetAngle=record.orbitAngle;
    const target={
      x:Math.cos(targetAngle)*ORBIT_RX*OUTER_FACTOR,
      y:Math.sin(targetAngle)*ORBIT_RY*OUTER_FACTOR
    };
    // A personal outward thrust vector plus a side-sweep creates uneven, organic streams.
    const pE=easeOut(p);
    const normalX=Math.cos(record.launchAngle), normalY=Math.sin(record.launchAngle);
    const tangentX=-normalY, tangentY=normalX;
    const bulge=record.side*Math.sin(Math.PI*p);
    let x=start.x+(target.x-start.x)*pE+tangentX*bulge;
    let y=start.y+(target.y-start.y)*pE+tangentY*bulge;
    // Keep an extra angular drift while the gas is expanding out of the atmosphere.
    const drift=.10*Math.sin(Math.PI*p);
    x+=-Math.sin(angle)*record.side*drift;
    y+= Math.cos(angle)*record.side*drift;
    return {x,y,angle:record.tilt+record.rotationSpeed*age};
  }

  function renderLaunch(now){
    if(mobileScene && now-lastMobilePaint<mobileFrameInterval){raf=requestAnimationFrame(renderLaunch);return;}
    lastMobilePaint=now;
    const elapsed=(now-phaseStarted)/1000;
    let allOrbiting=true;
    records.forEach(record=>{
      const age=elapsed-record.delay;
      if(age<0){
        writeParticle(record,record.home.x,record.home.y,0,record.tilt,.24);
        allOrbiting=false;
        return;
      }
      const reveal=clamp(age/.22,0,1);
      const alpha=record.alpha*easeOut(reveal);
      let pos,rotation;
      if(age<LAUNCH_DURATION){
        pos=flightPosition(record,age);
        rotation=pos.angle;
        allOrbiting=false;
      }else if(age<LAUNCH_DURATION+CAPTURE_DURATION){
        const p=smooth((age-LAUNCH_DURATION)/CAPTURE_DURATION);
        const outer=ellipsePoint(record.orbitAngle,ORBIT_RX*OUTER_FACTOR,ORBIT_RY*OUTER_FACTOR);
        const target=ellipsePoint(record.orbitAngle,ORBIT_RX,ORBIT_RY);
        pos={x:outer.x+(target.x-outer.x)*p,y:outer.y+(target.y-outer.y)*p};
        rotation=record.tilt+record.rotationSpeed*age;
        allOrbiting=false;
      }else{
        const orbitAge=age-LAUNCH_DURATION-CAPTURE_DURATION;
        const angle=record.orbitAngle+ORBIT_SPEED*record.speed*orbitAge;
        pos=ellipsePoint(angle);
        rotation=record.tilt+record.rotationSpeed*age;
      }
      writeParticle(record,pos.x,pos.y,alpha,rotation,0.88+reveal*.12);
    });
    if(active){
      mode=allOrbiting?'orbit':'launch';
      raf=requestAnimationFrame(renderLaunch);
    }
  }

  function enter(){
    if(active)return;
    active=true;
    mode='launch';
    phaseStarted=performance.now();
    setVisualState(true);
    records.forEach(record=>{
      writeParticle(record,record.home.x,record.home.y,0,record.tilt,.22);
      record.el.style.setProperty('visibility','visible','important');
    });
    // The surface fades only as the first flakes begin to peel away.
    requestAnimationFrame(()=>{
      if(!active)return;
      core.style.setProperty('opacity','1','important');
    });
    if(raf)cancelAnimationFrame(raf);
    raf=requestAnimationFrame(renderLaunch);
  }

  function returnPosition(record,t){
    const p=easeInOut(t);
    const start={x:record.returnX,y:record.returnY};
    const end=record.home;
    const startAngle=Math.atan2(start.y,start.x);
    const endAngle=Math.atan2(end.y,end.x);
    let delta=endAngle-startAngle;
    while(delta>Math.PI)delta-=Math.PI*2;
    while(delta<-Math.PI)delta+=Math.PI*2;
    const radius=Math.hypot(start.x,start.y)+(Math.hypot(end.x,end.y)-Math.hypot(start.x,start.y))*p;
    const angle=startAngle+delta*p+(record.direction*.35*Math.sin(Math.PI*p));
    return {x:Math.cos(angle)*radius,y:Math.sin(angle)*radius};
  }

  function renderReturn(now){
    if(mobileScene && now-lastMobilePaint<mobileFrameInterval){raf=requestAnimationFrame(renderReturn);return;}
    lastMobilePaint=now;
    const elapsed=(now-phaseStarted)/1000;
    const maxDelay=.12;
    records.forEach(record=>{
      const t=clamp((elapsed-record.delay)/REFORM_DURATION,0,1);
      const pos=returnPosition(record,t);
      const alpha=record.alpha*(1-.18*t);
      writeParticle(record,pos.x,pos.y,alpha,record.tilt+record.rotationSpeed*elapsed,1);
    });
    const restoreAt=REFORM_DURATION*.66;
    if(elapsed>=restoreAt && mode!=='closing'){
      mode='closing';
      restoreShell();
      core.style.setProperty('opacity','0','important');
    }
    if(elapsed<REFORM_DURATION+maxDelay){
      raf=requestAnimationFrame(renderReturn);
    }else{
      records.forEach(record=>{
        writeParticle(record,record.home.x,record.home.y,0,record.tilt,.2);
        record.el.style.setProperty('visibility','hidden','important');
      });
      setVisualState(false);
      mode='sphere';
      raf=0;
    }
  }

  function leave(){
    if(!active)return;
    active=false;
    mode='return';
    if(raf)cancelAnimationFrame(raf);
    phaseStarted=performance.now();
    records.forEach(record=>{
      record.returnX=record.rawX;
      record.returnY=record.rawY;
      record.delay=rand(record.i,20)*.12;
    });
    raf=requestAnimationFrame(renderReturn);
  }

  if (mobileScene) {
    card.addEventListener('nothing:scene-play',enter);
    card.addEventListener('nothing:scene-pause',leave);
  } else {
    card.addEventListener('pointerenter',enter);
    card.addEventListener('pointerleave',leave);
    card.addEventListener('focusin',enter);
    card.addEventListener('focusout',event=>{
      if(!event.relatedTarget||!card.contains(event.relatedTarget))leave();
    });
  }
})();

/* Convergence asteroid belt — compact, responsive accretion simulation. */
document.querySelectorAll('.convergence-plan-asteroids .asteroid-system').forEach(system => {
  const card = system.closest('.convergence-plan-asteroids');
  const rocks = [...system.querySelectorAll('.asteroid-rock')];
  const world = system.querySelector('.asteroid-protoplanet');
  const moon = system.querySelector('.asteroid-satellite');
  if (!card || rocks.length < 6 || !world || !moon) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const smallScreen = window.matchMedia('(max-width: 640px)').matches;
  const lightMode = coarsePointer || smallScreen;
  const center = { x: 150, y: 110 };
  const moonOrbit = { rx: 103, ry: 73 };
  const mobileScene = mobileModeQuery.matches;
  // Mobile keeps the same collision sequence, but with fewer live nodes and a 20fps simulation.
  const maxDebris = lightMode ? 4 : 28;
  const frameInterval = lightMode ? 1000 / 20 : 0;
  const returnDuration = lightMode ? 520 : 620;
  const specs = [
    { a: .05, rx: 113, ry: 70, speed: .24, size: 1.0 },
    { a: .78, rx: 100, ry: 81, speed: -.19, size: .9 },
    { a: 1.56, rx: 119, ry: 61, speed: .28, size: 1.04 },
    { a: 2.28, rx: 105, ry: 74, speed: -.22, size: .84 },
    { a: 3.04, rx: 116, ry: 66, speed: .2, size: .96 },
    { a: 3.78, rx: 102, ry: 83, speed: -.25, size: 1.12 },
    { a: 4.53, rx: 120, ry: 72, speed: .17, size: .8 },
    { a: 5.36, rx: 108, ry: 59, speed: -.27, size: .92 }
  ];
  const palettes = [
    ['#a87864', '#e4b28b', '#533c3e'],
    ['#b77d64', '#f0c49a', '#604143'],
    ['#8c655d', '#dba080', '#3d303b'],
    ['#c18b6b', '#f6d0a4', '#6a4140']
  ];
  const fract = n => n - Math.floor(n);
  const rnd = (a, b = 0) => fract(Math.sin((a + 1) * 127.1 + (b + 1) * 78.233) * 43758.5453);
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

  let raf = 0;
  let frameTimer = 0;
  let idleRaf = 0;
  let active = false;
  let returning = false;
  let startedAt = performance.now();
  let lastFrame = startedAt;
  let hoverStarted = 0;
  let bodies = [];
  let debris = [];
  let collisions = 0;
  let worldMass = 0;
  let worldRadius = 7;
  let moonState = null;
  let debrisLayer = system.querySelector('.asteroid-debris-layer');

  if (!debrisLayer) {
    debrisLayer = document.createElement('div');
    debrisLayer.className = 'asteroid-debris-layer';
    debrisLayer.setAttribute('aria-hidden', 'true');
    system.appendChild(debrisLayer);
  }

  function idlePosition(i, seconds) {
    const spec = specs[i];
    const angle = spec.a + spec.speed * seconds;
    return {
      x: center.x + Math.cos(angle) * spec.rx,
      y: center.y + Math.sin(angle) * spec.ry,
      angle
    };
  }

  function paintRock(rock, x, y, rotation, scale = 1) {
    // Keep each rock anchored at the system centre and move it with transforms only.
    // This avoids per-frame left/top layout and lets the compositor do the work.
    rock.style.transform = 'translate(-50%,-50%) translate3d(' +
      (x - center.x).toFixed(1) + 'px,' +
      (y - center.y).toFixed(1) + 'px,0) rotate(' +
      rotation.toFixed(1) + 'deg) scale(' + scale.toFixed(3) + ')';
  }

  function scheduleFrame(callback) {
    if (lightMode) {
      frameTimer = window.setTimeout(() => {
        frameTimer = 0;
        raf = requestAnimationFrame(callback);
      }, frameInterval);
    } else {
      raf = requestAnimationFrame(callback);
    }
  }

  function cancelFrameLoop() {
    if (raf) cancelAnimationFrame(raf);
    if (frameTimer) window.clearTimeout(frameTimer);
    raf = 0;
    frameTimer = 0;
  }

  function resetWorld() {
    world.style.setProperty('opacity', '0', 'important');
    world.style.setProperty('visibility', 'hidden', 'important');
    world.style.setProperty('transform', 'translate(-50%,-50%) scale(.12) rotate(-18deg)', 'important');
    world.style.setProperty('filter', 'none', 'important');
    moon.style.setProperty('opacity', '0', 'important');
    moon.style.setProperty('visibility', 'hidden', 'important');
    moon.style.setProperty('width', '44px', 'important');
    moon.style.setProperty('height', '44px', 'important');
    moon.style.setProperty('filter', lightMode ? 'none' : 'drop-shadow(0 0 8px rgba(255,94,61,.3))', 'important');
    moon.style.left = '50%';
    moon.style.top = '50%';
    moon.style.transform = 'translate(-50%,-50%) scale(.2)';
    debrisLayer.replaceChildren();
    debris = [];
    worldMass = 0;
    worldRadius = 7;
    collisions = 0;
    moonState = null;
    system.classList.remove('is-live', 'is-returning', 'is-impact', 'all-accreted', 'impact-pulse', 'is-mobile-sim');
  }

  // Phone ASTEROIDS use only the CSS storyboard. No gravity, collision checks,
  // DOM debris creation or animation-frame physics is started on touch devices.
  if (mobileScene && !reduceMotion) {
    rocks.forEach((rock, i) => {
      rock.style.left = '50%';
      rock.style.top = '50%';
      rock.style.removeProperty('transform');
      rock.style.removeProperty('filter');
      rock.style.removeProperty('will-change');
      rock.style.opacity = '1';
      rock.style.setProperty('--mobile-rock-index', String(i));
    });
    const playMobileStory = () => {
      resetWorld();
      system.classList.add('is-mobile-sim');
      active = true;
    };
    const pauseMobileStory = () => {
      active = false;
      system.classList.remove('is-mobile-sim');
      resetWorld();
      rocks.forEach(rock => {
        rock.style.opacity = '1';
        rock.style.left = '50%';
        rock.style.top = '50%';
        rock.style.removeProperty('transform');
        rock.style.removeProperty('will-change');
      });
    };
    card.addEventListener('nothing:scene-play', playMobileStory);
    card.addEventListener('nothing:scene-pause', pauseMobileStory);
    card.addEventListener('nothing:scene-reset', pauseMobileStory);
    return;
  }

  function addImpactFlash(x, y, power = 1) {
    if (lightMode) {
      // Reuse the existing system pulse on phones instead of creating animated DOM nodes.
      // Skip flash DOM nodes, forced reflow and filter-heavy pulse on phones.
      return;
    }
    const flash = document.createElement('span');
    flash.className = 'asteroid-impact-pop';
    flash.style.left = x + 'px';
    flash.style.top = y + 'px';
    flash.style.setProperty('--impact-power', String(power));
    system.appendChild(flash);
    window.setTimeout(() => flash.remove(), 700);
    system.classList.remove('impact-pulse');
    void system.offsetWidth;
    system.classList.add('impact-pulse');
    window.setTimeout(() => system.classList.remove('impact-pulse'), 520);
  }

  function updateWorld() {
    const scale = clamp(.16 + Math.sqrt(worldMass) * .115, .16, 1.02);
    const opacity = clamp(.3 + worldMass * .14, .3, 1);
    world.style.setProperty('visibility', 'visible', 'important');
    world.style.setProperty('opacity', String(opacity), 'important');
    world.style.setProperty(
      'transform',
      'translate(-50%,-50%) scale(' + scale.toFixed(3) + ') rotate(' + (Math.sin(collisions * 1.7) * 2.4).toFixed(2) + 'deg)',
      'important'
    );
    world.style.setProperty(
      'filter',
      lightMode ? 'none' : ('drop-shadow(0 7px 9px rgba(0,0,0,.52)) drop-shadow(0 0 ' + (10 + scale * 13) + 'px rgba(255,77,48,.38)) brightness(' + (1.08 + Math.max(0, .2 - collisions * .025)) + ')'),
      'important'
    );
    worldRadius = 9 + scale * 25;
  }

  function createMoonSeed(x, y, impactAngle) {
    if (moonState) return;
    moonState = {
      x, y,
      angle: impactAngle + .62,
      radialStart: Math.hypot(x - center.x, (y - center.y) / .72),
      orbitRadius: Math.hypot(x - center.x, (y - center.y) / .72),
      age: 0,
      mass: 1,
      scale: .46,
      orbitSpeed: .72,
      rotation: 0
    };
    moon.style.setProperty('visibility', 'visible', 'important');
    moon.style.setProperty('opacity', '1', 'important');
    moon.style.setProperty('width', (44 * moonState.scale).toFixed(1) + 'px', 'important');
    moon.style.setProperty('height', (44 * moonState.scale).toFixed(1) + 'px', 'important');
    moon.style.setProperty('filter', lightMode ? 'none' : 'drop-shadow(0 0 8px rgba(255,108,65,.48))', 'important');
    moon.style.left = '50%';
    moon.style.top = '50%';
    moon.style.transform = 'translate(-50%,-50%) translate3d(' + (x-center.x) + 'px,' + (y-center.y) + 'px,0) rotate(19deg) scale(1)';
  }

  const shardShapes = [
    'polygon(14% 4%,75% 0,100% 35%,77% 91%,35% 100%,0 63%)',
    'polygon(30% 0,91% 15%,100% 68%,54% 100%,0 71%,8% 25%)',
    'polygon(4% 24%,56% 0,100% 31%,86% 83%,37% 100%,0 64%)',
    'polygon(21% 0,69% 8%,100% 53%,68% 100%,15% 84%,0 39%)',
    'polygon(0 18%,61% 0,100% 43%,79% 100%,25% 86%,9% 57%)'
  ];

  function createDebrisPiece(x, y, vx, vy, index, forceMoonLane = false) {
    const node = document.createElement('i');
    node.className = 'asteroid-debris';
    node.setAttribute('aria-hidden', 'true');
    const size = 3 + rnd(index, collisions + 2) * (lightMode ? 5.2 : 7.2);
    const color = palettes[Math.floor(rnd(index, collisions + 3) * palettes.length)];
    node.style.width = size.toFixed(1) + 'px';
    node.style.height = (size * (.58 + rnd(index, collisions + 4) * .62)).toFixed(1) + 'px';
    node.style.clipPath = shardShapes[Math.floor(rnd(index, collisions + 5) * shardShapes.length)];
    node.style.background = 'linear-gradient(135deg,' + color[1] + ',' + color[0] + ' 45%,' + color[2] + ')';
    node.style.boxShadow = lightMode ? 'none' : ('0 0 ' + (2 + size * .4) + 'px ' + color[0] + '77');
    if (lightMode) {
      node.style.filter = 'none';
      node.style.willChange = 'transform,opacity';
      node.style.left = '150px';
      node.style.top = '110px';
    }
    debrisLayer.appendChild(node);

    const theta = Math.atan2(y - center.y, (x - center.x) / .72);
    const orbitAngle = forceMoonLane && moonState
      ? moonState.angle + (rnd(index, collisions + 6) - .5) * .9
      : theta + (rnd(index, collisions + 7) - .5) * 1.1;
    const radius = forceMoonLane
      ? moonOrbit.rx + (rnd(index, collisions + 8) - .5) * 12
      : 72 + rnd(index, collisions + 9) * 38;
    const direction = rnd(index, collisions + 10) > .5 ? 1 : -1;

    return {
      el: node,
      x, y, vx, vy, size,
      mass: size * .012,
      age: 0,
      orbitAngle,
      orbitRadius: radius,
      orbitSpeed: direction * (.52 + rnd(index, collisions + 11) * .42),
      captured: false,
      forceMoonLane
    };
  }

  function createCollisionDebris(x, y, vx, vy, mass, bodyRadius) {
    collisions++;
    worldMass += mass;
    updateWorld();
    const impactAngle = Math.atan2(y - center.y, (x - center.x) / .72);
    if (!moonState) createMoonSeed(x, y, impactAngle);
    addImpactFlash(x, y, clamp(bodyRadius / 17, .7, 1.25));

    const count = lightMode
      ? 1 + Math.floor(rnd(collisions, 1) * 2)
      : 4 + Math.floor(rnd(collisions, 1) * 3);
    for (let k = 0; k < count && debris.length < maxDebris; k++) {
      const angle = rnd(collisions * 23 + k, 2) * Math.PI * 2;
      const speed = (lightMode ? 38 : 48) + rnd(collisions * 19 + k, 3) * 62;
      const tangent = (rnd(collisions * 13 + k, 4) - .5) * 34;
      const dirX = Math.cos(angle);
      const dirY = Math.sin(angle);
      const shardVx = vx * .22 + dirX * speed - dirY * tangent;
      const shardVy = vy * .22 + dirY * speed + dirX * tangent;
      debris.push(createDebrisPiece(
        x + dirX * 2,
        y + dirY * 2,
        shardVx,
        shardVy,
        collisions * 17 + k,
        k === 0
      ));
    }
  }

  function initBodies(now) {
    const seconds = (now - startedAt) / 1000;
    bodies = rocks.map((rock, i) => {
      const spec = specs[i];
      const pos = idlePosition(i, seconds);
      const dx = pos.x - center.x;
      const dy = pos.y - center.y;
      const length = Math.max(1, Math.hypot(dx, dy));
      const nx = dx / length;
      const ny = dy / length;
      const tangentX = -Math.sin(pos.angle) * spec.rx * spec.speed;
      const tangentY = Math.cos(pos.angle) * spec.ry * spec.speed;
      const radius = parseFloat(getComputedStyle(rock).width) * .3 || 11;
      const inward = 15 + rnd(i, 6) * 7;
      return {
        rock, i,
        x: pos.x, y: pos.y,
        vx: tangentX * .3 - nx * inward,
        vy: tangentY * .3 - ny * inward,
        radius,
        mass: radius * radius / 92,
        rotation: spec.a * 180 / Math.PI,
        spin: (rnd(i, 7) - .5) * 130,
        alive: true
      };
    });
  }

  function setMoonPosition(dt) {
    if (!moonState) return;
    const state = moonState;
    state.age += dt;
    if (state.age < .72) {
      const progress = state.age / .72;
      state.orbitRadius = lerp(state.radialStart, moonOrbit.rx, easeOut(clamp(progress, 0, 1)));
      state.angle += state.orbitSpeed * dt * (.5 + .5 * clamp(progress, 0, 1));
    } else {
      state.orbitRadius = moonOrbit.rx;
      state.angle += state.orbitSpeed * dt;
    }
    state.x = center.x + Math.cos(state.angle) * state.orbitRadius;
    state.y = center.y + Math.sin(state.angle) * moonOrbit.ry;
    state.rotation += dt * 32;
    // Size changes only when debris is absorbed; per-frame work is transform-only.
    moon.style.setProperty('transform',
      'translate(-50%,-50%) translate3d(' + (state.x-center.x).toFixed(1) + 'px,' +
      (state.y-center.y).toFixed(1) + 'px,0) rotate(' + (state.rotation + 29).toFixed(1) + 'deg) scale(1)',
      'important');
  }

  function updateBodies(dt, elapsed) {
    bodies.forEach(body => {
      if (!body.alive) return;
      const dx = center.x - body.x;
      const dy = center.y - body.y;
      const distance = Math.max(1, Math.hypot(dx, dy));
      const pull = 72 + Math.min(22, elapsed * 5);
      body.vx += (dx / distance * pull - dy / distance * 3.2) * dt;
      body.vy += (dy / distance * pull + dx / distance * 3.2) * dt;
      const damping = Math.pow(.993, dt * 60);
      body.vx *= damping;
      body.vy *= damping;
      body.x += body.vx * dt;
      body.y += body.vy * dt;
      body.rotation += body.spin * dt;
      paintRock(body.rock, body.x, body.y, body.rotation, 1);
    });

    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      if (!a.alive) continue;
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        if (!b.alive) continue;
        const distance = Math.hypot(b.x - a.x, b.y - a.y);
        if (distance < (a.radius + b.radius) * .76) {
          const totalMass = a.mass + b.mass;
          const x = (a.x * a.mass + b.x * b.mass) / totalMass;
          const y = (a.y * a.mass + b.y * b.mass) / totalMass;
          const vx = (a.vx * a.mass + b.vx * b.mass) / totalMass;
          const vy = (a.vy * a.mass + b.vy * b.mass) / totalMass;
          createCollisionDebris(x, y, vx, vy, totalMass, a.radius + b.radius);
          a.alive = false;
          b.alive = false;
          a.rock.style.opacity = '0';
          b.rock.style.opacity = '0';
          break;
        }
      }
    }

    bodies.forEach(body => {
      if (!body.alive) return;
      const distance = Math.hypot(body.x - center.x, body.y - center.y);
      if (distance < worldRadius + body.radius * .56) {
        createCollisionDebris(body.x, body.y, body.vx, body.vy, body.mass, body.radius);
        body.alive = false;
        body.rock.style.opacity = '0';
      }
    });
  }

  function updateDebris(dt) {
    debris = debris.filter(piece => {
      if (piece.captured) {
        piece.el.remove();
        return false;
      }
      piece.age += dt;
      if (piece.age < .34) {
        piece.x += piece.vx * dt;
        piece.y += piece.vy * dt;
        const damping = Math.pow(.976, dt * 60);
        piece.vx *= damping;
        piece.vy *= damping;
      } else {
        if (!piece.orbitLocked) {
          const dx = piece.x - center.x;
          const dy = (piece.y - center.y) / .72;
          const radius = Math.hypot(dx, dy);
          piece.orbitAngle = Math.atan2(dy, dx);
          piece.orbitRadius = clamp(piece.forceMoonLane ? piece.orbitRadius : radius, 70, 112);
          piece.orbitLocked = true;
        }
        piece.orbitAngle += piece.orbitSpeed * dt;
        let targetX = center.x + Math.cos(piece.orbitAngle) * piece.orbitRadius;
        let targetY = center.y + Math.sin(piece.orbitAngle) * piece.orbitRadius * .72;

        if (moonState && moonState.age > .35) {
          const moonDx = moonState.x - targetX;
          const moonDy = moonState.y - targetY;
          const moonDistance = Math.hypot(moonDx, moonDy);
          if (moonDistance < 48) {
            const moonAngle = Math.atan2((moonState.y - center.y) / .72, moonState.x - center.x);
            const delta = wrapAngle(moonAngle - piece.orbitAngle);
            const influence = 1 - moonDistance / 48;
            piece.orbitAngle += clamp(delta, -1.25 * influence * dt, 1.25 * influence * dt);
            piece.orbitRadius = lerp(piece.orbitRadius, moonOrbit.rx, .42 * influence * dt);
            targetX = center.x + Math.cos(piece.orbitAngle) * piece.orbitRadius;
            targetY = center.y + Math.sin(piece.orbitAngle) * piece.orbitRadius * .72;
          }
          if (moonDistance < 12 + piece.size * .3) {
            moonState.mass = Math.min(2.8, moonState.mass + piece.mass);
            moonState.scale = clamp(.46 + Math.sqrt(moonState.mass) * .075 - .075, .46, .64);
            const moonSize = 44 * moonState.scale;
            moon.style.setProperty('width', moonSize.toFixed(1) + 'px', 'important');
            moon.style.setProperty('height', moonSize.toFixed(1) + 'px', 'important');
            piece.el.remove();
            return false;
          }
        }
        const blend = 1 - Math.exp(-dt * 5.5);
        piece.x = lerp(piece.x, targetX, blend);
        piece.y = lerp(piece.y, targetY, blend);
      }

      const spin = piece.age * piece.orbitSpeed * 110;
      piece.el.style.transform = 'translate(-50%,-50%) translate3d(' +
        (piece.x-center.x).toFixed(1) + 'px,' +
        (piece.y-center.y).toFixed(1) + 'px,0) rotate(' + spin.toFixed(1) + 'deg)';
      if (piece.age < .12) {
        piece.el.style.opacity = String(piece.age / .12);
      } else if (!piece.fadedIn) {
        piece.el.style.opacity = '1';
        piece.fadedIn = true;
      }
      return true;
    });
  }

  function frame(now) {
    if (!active) return;
    const dt = clamp((now - lastFrame) / 1000, 0, lightMode ? .085 : .04);
    lastFrame = now;
    try {
      const elapsed = (now - hoverStarted) / 1000;
      updateBodies(dt, elapsed);
      setMoonPosition(dt);
      updateDebris(dt);
      if (worldMass > 0 && bodies.every(body => !body.alive)) {
        system.classList.add('all-accreted');
      }
    } catch (error) {
      console.error('Asteroid simulation frame failed:', error);
      leave();
      return;
    }
    scheduleFrame(frame);
  }

  function enter() {
    if (reduceMotion || active) return;
    cancelFrameLoop();
    returning = false;
    resetWorld();
    active = true;
    hoverStarted = performance.now();
    lastFrame = hoverStarted;
    system.classList.add('is-live');
    system.classList.remove('all-accreted');
    initBodies(hoverStarted);
    bodies.forEach(body => {
      body.rock.style.opacity = '1';
      if (lightMode) {
        body.rock.style.willChange = 'transform,opacity';
        body.rock.style.filter = 'none';
      }
      paintRock(body.rock, body.x, body.y, body.rotation, 1);
    });
    scheduleFrame(frame);
  }

  function finishReturn() {
    returning = false;
    resetWorld();
    const seconds = (performance.now() - startedAt) / 1000;
    rocks.forEach((rock, i) => {
      const position = idlePosition(i, seconds);
      rock.style.opacity = '1';
      paintRock(rock, position.x, position.y, seconds * specs[i].speed * 42 + i * 37, specs[i].size);
    });
    bodies = [];
    raf = 0;
  }

  function leave() {
    if (!active || returning) return;
    cancelFrameLoop();
    active = false;
    if (mobileScene) {
      returning = false;
      system.classList.remove('is-live','is-returning','all-accreted','impact-pulse');
      resetWorld();
      const seconds = (performance.now() - startedAt) / 1000;
      rocks.forEach((rock,i) => {
        const position = idlePosition(i,seconds);
        rock.style.opacity = '1';
        rock.style.willChange = 'auto';
        rock.style.filter = 'none';
        paintRock(rock,position.x,position.y,seconds*specs[i].speed*42+i*37,specs[i].size);
      });
      bodies=[];
      return;
    }
    returning = true;
    system.classList.remove('is-live', 'all-accreted', 'impact-pulse');
    system.classList.add('is-returning');

    const started = performance.now();
    const seconds = (started - startedAt) / 1000;
    const from = rocks.map((rock, i) => ({
      x: center.x + Math.cos(i * Math.PI / 4) * (5 + (i % 3) * 2),
      y: center.y + Math.sin(i * Math.PI / 4) * (4 + (i % 2) * 2),
      rotation: bodies[i] ? bodies[i].rotation : i * 35
    }));
    const targets = rocks.map((rock, i) => idlePosition(i, seconds + .7));
    const worldScale = clamp(.16 + Math.sqrt(worldMass) * .115, .16, 1.02);
    const worldOpacity = worldMass > 0 ? clamp(.3 + worldMass * .14, .3, 1) : 0;
    const satelliteScale = moonState ? moonState.scale : .46;

    rocks.forEach((rock, i) => {
      rock.style.opacity = '0';
      paintRock(rock, from[i].x, from[i].y, from[i].rotation, .16);
    });

    function returnFrame(now) {
      if (!returning) return;
      const progress = clamp((now - started) / returnDuration, 0, 1);
      const eased = easeOut(progress);
      rocks.forEach((rock, i) => {
        const dx = targets[i].x - from[i].x;
        const dy = targets[i].y - from[i].y;
        const distance = Math.max(1, Math.hypot(dx, dy));
        const arc = Math.sin(progress * Math.PI) * (lightMode ? 7 : 11) * (i % 2 ? -1 : 1);
        const x = lerp(from[i].x, targets[i].x, eased) - (dy / distance) * arc;
        const y = lerp(from[i].y, targets[i].y, eased) + (dx / distance) * arc;
        const rotation = from[i].rotation + (i % 2 ? 1 : -1) * 150 * eased;
        const scale = specs[i].size * (.18 + .82 * smooth(progress));
        rock.style.opacity = String(.06 + .94 * smooth(clamp(progress / .72, 0, 1)));
        paintRock(rock, x, y, rotation, scale);
      });

      if (worldMass > 0) {
        const worldProgress = smooth(progress);
        world.style.setProperty('visibility', 'visible', 'important');
        world.style.setProperty('opacity', String(worldOpacity * (1 - worldProgress)), 'important');
        world.style.setProperty(
          'transform',
          'translate(-50%,-50%) scale(' + Math.max(.035, worldScale * (1 - worldProgress * .92)).toFixed(3) + ') rotate(' + (progress * 42) + 'deg)',
          'important'
        );
        world.style.setProperty('filter', 'drop-shadow(0 0 ' + (18 * (1 - progress)) + 'px rgba(255,92,55,.55))', 'important');
      }
      if (moonState) {
        moon.style.setProperty('opacity', String(1 - smooth(progress)), 'important');
        moon.style.setProperty('width', (44 * satelliteScale * (1 - progress * .3)).toFixed(1) + 'px', 'important');
        moon.style.setProperty('height', (44 * satelliteScale * (1 - progress * .3)).toFixed(1) + 'px', 'important');
      }
      debris.forEach(piece => {
        piece.el.style.opacity = String(1 - smooth(progress));
      });

      if (progress < 1) {
        scheduleFrame(returnFrame);
      } else {
        finishReturn();
      }
    }

    scheduleFrame(returnFrame);
  }

  let lastIdlePaint = 0;
  function idleFrame(now) {
    if (!active && !returning && (!frameInterval || now - lastIdlePaint >= frameInterval)) {
      lastIdlePaint = now;
      const seconds = (now - startedAt) / 1000;
      rocks.forEach((rock, i) => {
        const position = idlePosition(i, seconds);
        paintRock(rock, position.x, position.y, seconds * specs[i].speed * 42 + i * 37, specs[i].size);
      });
    }
    idleRaf = requestAnimationFrame(idleFrame);
  }

  if (!reduceMotion) {
    if (mobileScene) {
      card.addEventListener('nothing:scene-play', enter);
      card.addEventListener('nothing:scene-pause', leave);
    } else if (coarsePointer) {
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', 'Asteroid simulation');
      card.addEventListener('nothing:scene-close', leave);
      card.addEventListener('click', () => {
        if (active || returning) leave();
        else enter();
      });
    } else {
      idleRaf = requestAnimationFrame(idleFrame);
      card.addEventListener('pointerenter', enter);
      card.addEventListener('pointerleave', leave);
      card.addEventListener('focusin', enter);
      card.addEventListener('focusout', event => {
        if (!event.relatedTarget || !card.contains(event.relatedTarget)) leave();
      });
    }
  } else {
    rocks.forEach((rock, i) => {
      const position = idlePosition(i, 0);
      paintRock(rock, position.x, position.y, 0, specs[i].size);
    });
  }
  if (!reduceMotion && mobileScene) {
    const initialSeconds = 0;
    rocks.forEach((rock, i) => {
      const position = idlePosition(i, initialSeconds);
      rock.style.left = '50%';
      rock.style.top = '50%';
      rock.style.willChange = 'auto';
      rock.style.filter = 'none';
      paintRock(rock, position.x, position.y, i * 37, specs[i].size);
    });
    // Debris and the satellite share the same centre anchor; only transforms move them.
    moon.style.left = '50%';
    moon.style.top = '50%';
  }
});

/* CONVERGENCE PHONE MODE — autoplay only the illustration whose stage is actually on screen.
   One active scene at a time; leaving the viewport pauses/resets its simulation. */
(() => {
  if (!mobileModeQuery.matches || reduceMotion || !('IntersectionObserver' in window)) return;
  const stages=[...document.querySelectorAll('#experience-convergence .convergence-product-stage')];
  if(!stages.length)return;
  const ratios=new Map(stages.map(stage=>[stage,0]));
  let activeCard=null;
  let cycleTimer=0;
  function clearCycle(){window.clearTimeout(cycleTimer);cycleTimer=0;}
  function scheduleVisualLoop(card){
    if(!card || !card.matches('.convergence-plan-planet,.convergence-plan-star'))return;
    const visibleTime=card.classList.contains('convergence-plan-star')?4300:4100;
    cycleTimer=window.setTimeout(()=>{
      if(activeCard!==card)return;
      card.classList.add('is-touch-dismissed');
      card.classList.remove('is-mobile-playing');
      cycleTimer=window.setTimeout(()=>{
        if(activeCard!==card)return;
        card.classList.remove('is-touch-dismissed');
        card.classList.add('is-mobile-playing');
        scheduleVisualLoop(card);
      },950);
    },visibleTime);
  }
  function pauseActive(){
    if(!activeCard)return;
    clearCycle();
    activeCard.dispatchEvent(new Event('nothing:scene-pause'));
    activeCard.classList.remove('is-mobile-playing');
    activeCard.classList.add('is-touch-dismissed');
    activeCard=null;
  }
  function updateActive(){
    if(document.documentElement.getAttribute('data-design-mode')!=='7'){
      pauseActive();
      return;
    }
    const viewportHeight=window.innerHeight||800;
    let best=null,bestScore=0;
    stages.forEach(stage=>{
      const ratio=ratios.get(stage)||0;
      if(ratio<.18)return;
      const rect=stage.getBoundingClientRect();
      const centerDistance=Math.abs((rect.top+rect.height/2)-viewportHeight*.53)/viewportHeight;
      const score=ratio-centerDistance*.22;
      if(score>bestScore){bestScore=score;best=stage.closest('.convergence-plan');}
    });
    if(activeCard===best)return;
    if(activeCard){
      const currentStage=activeCard.querySelector('.convergence-product-stage');
      const currentRatio=ratios.get(currentStage)||0;
      if(currentRatio>.16 && bestScore<(currentRatio-.14))return;
    }
    pauseActive();
    if(best && bestScore>.13){
      activeCard=best;
      activeCard.classList.remove('is-touch-dismissed');
      activeCard.classList.add('is-mobile-playing');
      activeCard.dispatchEvent(new Event('nothing:scene-play'));
      scheduleVisualLoop(activeCard);
    }
  }
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>ratios.set(entry.target,entry.isIntersecting?entry.intersectionRatio:0));
    updateActive();
  },{root:null,rootMargin:'-10% 0px -12% 0px',threshold:[0,.18,.3,.45,.6,.75,.9,1]});
  stages.forEach(stage=>observer.observe(stage));
  let resizeTimer=0;
  window.addEventListener('resize',()=>{window.clearTimeout(resizeTimer);resizeTimer=window.setTimeout(updateActive,120);},{passive:true});
  window.addEventListener('scroll',updateActive,{passive:true});
  window.addEventListener('nothing:design-change',updateActive);
  window.addEventListener('pagehide',pauseActive);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseActive();else updateActive();});
  updateActive();
})();
