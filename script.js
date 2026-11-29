// Nothing AI — small interactions that make the universe feel alive.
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

// Letter orbit: pointer-reactive letters, with each word kept together for clean wrapping.
const orbitSelector = '.hero h1, .intro h2, .plans h2, .manifesto-big, .final-cta h2, .nav-links a, .nav-cta, .button, .plan-link, .arrow-link, .text-link';
const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (!reduceMotion && hasFinePointer) {
  document.querySelectorAll(orbitSelector).forEach(el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.nodeValue.split(/(\\s+)/).forEach(part => {
        if (/^\\s+$/.test(part)) { fragment.appendChild(document.createTextNode(part)); return; }
        const word = document.createElement('span'); word.className = 'orbit-word';
        for (const char of part) {
          const letter = document.createElement('span');
          letter.className = 'char-orbit'; letter.textContent = char; word.appendChild(letter);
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
        if (distance >= radius) { letter.style.transform = ''; letter.classList.remove('is-near'); return; }
        const strength = 1 - distance / radius, angle = Math.atan2(dy, dx), tangent = angle + Math.PI / 2;
        const push = strength * (isDisplay ? 15 : 9), radial = strength * 5;
        const x = Math.cos(tangent) * push + Math.cos(angle) * radial;
        const y = Math.sin(tangent) * push + Math.sin(angle) * radial;
        letter.style.transform = `translate3d(${x}px,${y}px,0) rotate(${strength * 17 * (dx >= 0 ? 1 : -1)}deg) scale(${1 - strength * .16})`;
        letter.classList.add('is-near');
      });
    });
    el.addEventListener('pointerleave', () => letters.forEach(letter => { letter.style.transform = ''; letter.classList.remove('is-near'); }));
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

// Subtle 3D tilt on desktop pricing cards.
if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.plan-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const r = card.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width;
      const y = (event.clientY - r.top) / r.height;
      card.style.setProperty('--mx', (x * 100) + '%');
      card.style.setProperty('--my', (y * 100) + '%');
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-5px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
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

/* Random planetary captures: variable entry sides, shatter, then elliptical spiral-in. */
const singularityCard = document.querySelector('.black-card');
const singularityStage = singularityCard?.querySelector('.singularity-system');
const singularityLayer = singularityStage?.querySelector('.singularity-visitors');
if (singularityCard && singularityStage && singularityLayer && !reduceMotion && typeof Element.prototype.animate === 'function') {
  let singularityHovered = false;
  let nextCaptureTimer = null;
  const randomBetween = (min, max) => min + Math.random() * (max - min);
  const planetPalettes = [
    { name: 'planet-ice', light: '#dcffff', main: '#51d9ef', dark: '#176bba', glow: '#55dfff' },
    { name: 'planet-ruby', light: '#ffe0e9', main: '#ff527b', dark: '#8c164f', glow: '#ff477f' },
    { name: 'planet-gold', light: '#fff2b0', main: '#ffad35', dark: '#9c4a19', glow: '#ffb13b' }
  ];

  function shatterPlanet(x, y, approachAngle, palette) {
    const impact = document.createElement('div');
    impact.className = 'singularity-impact';
    impact.style.setProperty('--planet-light', palette.light);
    impact.style.setProperty('--planet-main', palette.main);
    impact.style.setProperty('--planet-dark', palette.dark);
    impact.style.setProperty('--planet-glow', palette.glow);
    singularityLayer.appendChild(impact);

    const flash = document.createElement('span');
    flash.className = 'singularity-shatter-flash';
    flash.style.left = x + 'px';
    flash.style.top = y + 'px';
    impact.appendChild(flash);

    const stageRect = singularityStage.getBoundingClientRect();
    const centerX = stageRect.width / 2;
    const centerY = stageRect.height / 2;
    const orbitStart = approachAngle + randomBetween(-0.18, 0.18);
    const direction = Math.random() < 0.5 ? 1 : -1;
    const progressStops = [0, 0.12, 0.28, 0.46, 0.64, 0.82, 1];
    const radiusX = [0, 66, 56, 42, 28, 13, 0];
    const radiusY = [0, 42, 36, 27, 18, 9, 0];
    const particles = [];

    for (let i = 0; i < 10; i++) {
      const shard = document.createElement('i');
      shard.className = 'singularity-shard';
      shard.style.setProperty('--planet-light', palette.light);
      shard.style.setProperty('--planet-main', palette.main);
      shard.style.setProperty('--planet-dark', palette.dark);
      shard.style.setProperty('--planet-glow', palette.glow);
      shard.style.setProperty('--shard-size', randomBetween(2.5, 5.2) + 'px');
      const phase = orbitStart + i * 0.055 + randomBetween(-0.08, 0.08);
      const burstX = x + randomBetween(-8, 8);
      const burstY = y + randomBetween(-8, 8);
      const frames = progressStops.map((progress, index) => {
        const angle = phase + direction * progress * Math.PI * 2.25;
        const px = index === 0 ? burstX : centerX + radiusX[index] * Math.cos(angle);
        const py = index === 0 ? burstY : centerY + radiusY[index] * Math.sin(angle);
        return {
          left: px + 'px',
          top: py + 'px',
          opacity: index === 0 ? 1 : (index === progressStops.length - 1 ? 0 : 1),
          transform: 'translate(-50%,-50%) rotate(' + (progress * direction * 720) + 'deg) scale(' + (1 - progress * 0.82) + ')',
          offset: progress
        };
      });
      impact.appendChild(shard);
      const animation = shard.animate(frames, { duration: randomBetween(1180, 1480), easing: 'linear', fill: 'forwards' });
      particles.push(animation.finished.catch(() => {}));
    }
    Promise.all(particles).then(() => impact.remove());
  }

  function launchPlanet() {
    const bounds = singularityStage.getBoundingClientRect();
    const width = bounds.width;
    const height = bounds.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const angle = randomBetween(0, Math.PI * 2);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const edgeX = (width / 2 + 24) / Math.max(Math.abs(cos), 0.001);
    const edgeY = (height / 2 + 24) / Math.max(Math.abs(sin), 0.001);
    const distance = Math.min(edgeX, edgeY);
    const startX = centerX + cos * distance;
    const startY = centerY + sin * distance;
    const impactAngle = angle + randomBetween(-0.16, 0.16);
    const impactX = centerX + Math.cos(impactAngle) * 51;
    const impactY = centerY + Math.sin(impactAngle) * 33;
    const sideBend = randomBetween(-22, 22);
    const middleX = (startX + impactX) / 2 - sin * sideBend;
    const middleY = (startY + impactY) / 2 + cos * sideBend;
    const palette = planetPalettes[Math.floor(Math.random() * planetPalettes.length)];
    const flyby = document.createElement('div');
    flyby.className = 'singularity-flyby';
    const planet = document.createElement('span');
    planet.className = 'singularity-planet ' + palette.name;
    planet.style.setProperty('--planet-size', randomBetween(13, 21) + 'px');
    flyby.appendChild(planet);
    singularityLayer.appendChild(flyby);

    const flight = planet.animate([
      { left: startX + 'px', top: startY + 'px', opacity: 0, transform: 'translate(-50%,-50%) scale(.48) rotate(-35deg)' },
      { left: middleX + 'px', top: middleY + 'px', opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(110deg)', offset: 0.58 },
      { left: impactX + 'px', top: impactY + 'px', opacity: 1, transform: 'translate(-50%,-50%) scale(1.08) rotate(210deg)' }
    ], { duration: randomBetween(900, 1250), easing: 'cubic-bezier(.42,.02,.62,.98)', fill: 'forwards' });

    flight.onfinish = () => {
      flyby.remove();
      shatterPlanet(impactX, impactY, impactAngle, palette);
    };
  }

  function scheduleCapture(delay) {
    if (!singularityHovered) return;
    nextCaptureTimer = window.setTimeout(() => {
      if (!singularityHovered) return;
      launchPlanet();
      scheduleCapture(randomBetween(2100, 3900));
    }, delay);
  }

  singularityCard.addEventListener('pointerenter', () => {
    if (singularityHovered) return;
    singularityHovered = true;
    scheduleCapture(randomBetween(500, 1100));
  });
  singularityCard.addEventListener('pointerleave', () => {
    singularityHovered = false;
    window.clearTimeout(nextCaptureTimer);
  });
}
