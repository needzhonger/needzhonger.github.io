function populateFlecks(container) {
  const fragment = document.createDocumentFragment();
  const phase = Math.random();
  for (let index = 0; index < 18; index++) {
    const fleck = document.createElement('i');
    const period = 42 + Math.random() * 35;
    const angle = Math.random() * 180;
    const drift = Math.random() * 12 - 6;
    fleck.className = 'fleck';
    fleck.style.left = `${((index * .41 + phase) % 1) * 100}%`;
    fleck.style.setProperty('--size', `${2 + Math.random() * 4}px`);
    fleck.style.setProperty('--alpha', String(.21 + Math.random() * .25));
    fleck.style.setProperty('--period', `${period}s`);
    fleck.style.setProperty('--delay', `${-period * ((index * .618 + phase) % 1)}s`);
    fleck.style.setProperty('--bend', `${drift / 2 + 4}vw`);
    fleck.style.setProperty('--drift', `${drift}vw`);
    fleck.style.setProperty('--angle', `${angle}deg`);
    fleck.style.setProperty('--turn', `${angle + 95 + Math.random() * 170}deg`);
    fragment.appendChild(fleck);
  }
  container.appendChild(fragment);
}

function setupAtmosphere() {
  const scene = document.querySelector('.atmosphere');
  const container = scene.querySelector('.flecks');
  const preferStill = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const smallScreen = window.matchMedia('(max-width: 720px)');
  const connection = navigator.connection;
  let sampleRequest = 0;

  function update() {
    cancelAnimationFrame(sampleRequest);
    scene.toggleAttribute('data-paused', document.hidden);
    if (preferStill.matches || connection?.saveData) {
      scene.dataset.motion = 'still';
      return;
    }
    if (document.hidden) return;

    const lowPower = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
    scene.dataset.motion = smallScreen.matches || lowPower ? 'light' : 'full';
    if (!container.firstElementChild) populateFlecks(container);

    // Sample briefly on entry or a mode change. CSS handles the ongoing motion.
    let start;
    let frames = 0;
    function sample(time) {
      if (start === undefined) start = time;
      else frames++;
      const elapsed = time - start;
      if (elapsed < 1500) {
        sampleRequest = requestAnimationFrame(sample);
        return;
      }
      const fps = frames * 1000 / elapsed;
      if (fps < 18) scene.dataset.motion = 'still';
      else if (fps < 30) scene.dataset.motion = 'light';
    }
    sampleRequest = requestAnimationFrame(sample);
  }

  preferStill.addEventListener('change', update);
  smallScreen.addEventListener('change', update);
  connection?.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  update();
}

setupAtmosphere();

function showClickBloom(layer, x, y, light) {
  const bloom = document.createElement('span');
  bloom.className = 'click-bloom';
  bloom.style.left = `${x}px`;
  bloom.style.top = `${y}px`;
  const count = light ? 3 : 6;
  const startAngle = Math.random() * 360;
  for (let index = 0; index < count; index++) {
    const grain = document.createElement('i');
    grain.className = 'click-grain';
    const bearing = startAngle + (index + Math.random() * .4) * 360 / count;
    grain.style.setProperty('--bearing', `${bearing}deg`);
    grain.style.setProperty('--reach', `${(light ? 19 : 27) + Math.random() * 12}px`);
    grain.style.setProperty('--twist', `${Math.random() * 90 - 45}deg`);
    grain.style.setProperty('--size', `${2 + Math.random() * 2.5}px`);
    bloom.appendChild(grain);
  }
  if (layer.childElementCount >= 4) layer.firstElementChild.remove();
  layer.appendChild(bloom);
  window.setTimeout(() => bloom.remove(), 560);
}

function setupClickEffects() {
  const layer = document.querySelector('.click-effects');
  const scene = document.querySelector('.atmosphere');
  let press = null;

  function cancelPress() {
    press = null;
    document.removeEventListener('pointermove', checkDrag);
  }

  function checkDrag(event) {
    if (event.pointerId === press.id && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) {
      cancelPress();
    }
  }

  document.addEventListener('pointerdown', event => {
    cancelPress();
    if (!event.isPrimary || event.button !== 0 || scene.dataset.motion === 'still') return;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY };
    document.addEventListener('pointermove', checkDrag, { passive: true });
  }, { passive: true });

  document.addEventListener('pointerup', event => {
    if (press) checkDrag(event);
    document.removeEventListener('pointermove', checkDrag);
  }, { passive: true });
  document.addEventListener('pointercancel', cancelPress);
  document.addEventListener('dragstart', cancelPress);
  window.addEventListener('blur', cancelPress);

  document.addEventListener('click', event => {
    const isTap = press && event.detail > 0 && event.button === 0;
    cancelPress();
    const mode = scene.dataset.motion;
    if (isTap && mode !== 'still') {
      showClickBloom(layer, event.clientX, event.clientY, mode === 'light');
    }
  }, { passive: true });
}

setupClickEffects();
