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


/* Convergence Gas Giant — staggered surface ejection, gradual dissolve, capture and reformation. */
(() => {
  const card = document.querySelector('#experience-convergence .convergence-plan-giant');
  const system = card?.querySelector('.giant-system');
  const field = system?.querySelector('.gas-particle-field');
  const atmosphere = system?.querySelector('.gas-one');
  const core = system?.querySelector('.giant-core');
  if (!card || !system || !field || !atmosphere || !core) return;

  const COUNT = 72;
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

  card.addEventListener('pointerenter',enter);
  card.addEventListener('pointerleave',leave);
  card.addEventListener('focusin',enter);
  card.addEventListener('focusout',event=>{
    if(!event.relatedTarget||!card.contains(event.relatedTarget))leave();
  });
})();

/* Convergence asteroid belt: quiet orbital drift, accelerating accretion, one captured moon. */
document.querySelectorAll('.convergence-plan-asteroids .asteroid-system').forEach(system => {
  const card=system.closest('.convergence-plan-asteroids');
  const rocks=[...system.querySelectorAll('.asteroid-rock')];
  const world=system.querySelector('.asteroid-protoplanet');
  const moon=system.querySelector('.asteroid-satellite');
  if(!card||!rocks.length||!world||!moon)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const specs=[
    {a:.05,rx:113,ry:70,speed:.24,size:1.0},
    {a:.78,rx:100,ry:81,speed:-.19,size:.9},
    {a:1.56,rx:119,ry:61,speed:.28,size:1.04},
    {a:2.28,rx:105,ry:74,speed:-.22,size:.84},
    {a:3.04,rx:116,ry:66,speed:.2,size:.96},
    {a:3.78,rx:102,ry:83,speed:-.25,size:1.12},
    {a:4.53,rx:120,ry:72,speed:.17,size:.8},
    {a:5.36,rx:108,ry:59,speed:-.27,size:.92}
  ];
  const start=performance.now();
  let hovering=false,collided=false,raf=0,hoverStart=0;
  const center={x:150,y:110};
  const missIndex=6;
  function placeRock(i,t){
    const spec=specs[i],rock=rocks[i];
    const angle=spec.a+spec.speed*t;
    const x=center.x+Math.cos(angle)*spec.rx;
    const y=center.y+Math.sin(angle)*spec.ry;
    rock.style.left=x+'px';
    rock.style.top=y+'px';
    rock.style.transform='translate(-50%,-50%) rotate('+(t*spec.speed*42+i*37)+'deg) scale('+spec.size+')';
  }
  function tick(now){
    const seconds=(now-start)/1000;
    const elapsed=hovering?(now-hoverStart)/1000:0;
    rocks.forEach((rock,i)=>{
      const spec=specs[i];
      if(!hovering){
        placeRock(i,seconds);
        rock.style.opacity='1';
        return;
      }
      if(collided){
        rock.style.opacity='0';
        return;
      }
      const delay=i*.115;
      const p=Math.max(0,Math.min(1,(elapsed-delay)/1.12));
      if(i===missIndex){
        const angle=spec.a+spec.speed*seconds;
        const x=center.x+Math.cos(angle)*spec.rx;
        const y=center.y+Math.sin(angle)*spec.ry;
        const orbitAngle=angle+Math.PI*1.4*p;
        const radius=spec.rx*(1-.48*p);
        rock.style.left=(x+(center.x+Math.cos(orbitAngle)*radius-x)*p)+'px';
        rock.style.top=(y+(center.y+Math.sin(orbitAngle)*radius*.72-y)*p)+'px';
        rock.style.transform='translate(-50%,-50%) rotate('+(seconds*90+i*37)+'deg) scale('+(spec.size*(1-.28*p)) +')';
        rock.style.opacity='1';
      }else{
        const angle=spec.a+spec.speed*seconds;
        const x=center.x+Math.cos(angle)*spec.rx;
        const y=center.y+Math.sin(angle)*spec.ry;
        const pull=1-Math.pow(1-p,2.4);
        const wobble=Math.sin(p*Math.PI*3+i*1.7)*(1-p)*12;
        rock.style.left=(x+(center.x-x)*pull+Math.cos(angle+1.2)*wobble)+'px';
        rock.style.top=(y+(center.y-y)*pull+Math.sin(angle+1.2)*wobble)+'px';
        rock.style.transform='translate(-50%,-50%) rotate('+(seconds*spec.speed*180+i*57+p*220)+'deg) scale('+(spec.size*(1-.32*pull))+')';
        rock.style.opacity=String(1-.28*pull);
      }
    });
    if(hovering&&!collided&&elapsed>2.02){
      collided=true;
      system.classList.add('is-colliding');
      rocks.forEach((rock,i)=>{if(i!==missIndex)rock.style.opacity='0';});
      const satellite=rocks[missIndex];
      satellite.style.opacity='0';
      // The escaped fragment is caught into a close orbit after the main body forms.
      window.setTimeout(()=>{moon.style.opacity='1';},1050);
    }
    if(collided){
      const angle=seconds*.72;
      const rx=75,ry=48;
      moon.style.left=(center.x+Math.cos(angle)*rx)+'px';
      moon.style.top=(center.y+Math.sin(angle)*ry)+'px';
      moon.style.transform='translate(-50%,-50%) rotate('+(angle*180/Math.PI+25)+'deg) scale(1)';
    }
    raf=requestAnimationFrame(tick);
  }
  function enter(){
    if(reduced||hovering)return;
    hovering=true;collided=false;hoverStart=performance.now();
    system.classList.remove('is-colliding');
    world.style.opacity='0';world.style.transform='translate(-50%,-50%) scale(.12) rotate(-18deg)';
    moon.style.opacity='0';moon.style.left='50%';moon.style.top='50%';
    rocks.forEach(rock=>{rock.style.opacity='1';});
  }
  function leave(){
    hovering=false;collided=false;
    system.classList.remove('is-colliding');
    world.style.opacity='0';world.style.transform='translate(-50%,-50%) scale(.12) rotate(-18deg)';
    moon.style.opacity='0';moon.style.left='50%';moon.style.top='50%';
    rocks.forEach((rock,i)=>{rock.style.opacity='1';placeRock(i,(performance.now()-start)/1000);});
  }
  card.addEventListener('pointerenter',enter);
  card.addEventListener('pointerleave',leave);
  card.addEventListener('focusin',enter);
  card.addEventListener('focusout',event=>{if(!event.relatedTarget||!card.contains(event.relatedTarget))leave();});
  if(!reduced){
    const frame=now=>{tick(now);};
    raf=requestAnimationFrame(frame);
  }else{
    rocks.forEach((rock,i)=>placeRock(i,0));
  }
});
