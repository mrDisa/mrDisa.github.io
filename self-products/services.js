(() => {
  'use strict';
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.service-card, .product').forEach(card => {
    const project = card.classList.contains('product');
    const tiltX = project ? '--project-tilt-x' : '--tilt-x';
    const tiltY = project ? '--project-tilt-y' : '--tilt-y';
    const strength = project ? 3 : 5;
    let frame = 0;
    let pointer;
    function update() {
      frame = 0;
      if (!pointer) return;
      const rect = card.getBoundingClientRect();
      const x = Math.max(0, Math.min(rect.width, pointer.x - rect.left));
      const y = Math.max(0, Math.min(rect.height, pointer.y - rect.top));
      card.style.setProperty('--light-x', `${x}px`);
      card.style.setProperty('--light-y', `${y}px`);
      if (!reduced.matches) {
        card.style.setProperty(tiltX, `${(y / rect.height - .5) * -strength}deg`);
        card.style.setProperty(tiltY, `${(x / rect.width - .5) * strength}deg`);
      }
    }
    card.addEventListener('pointermove', event => {
      if (!fine.matches || event.pointerType === 'touch') return;
      pointer = {x: event.clientX, y: event.clientY};
      card.classList.add('is-pointed');
      if (!frame) frame = requestAnimationFrame(update);
    });
    function reset() {
      pointer = null;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      card.classList.remove('is-pointed');
      card.style.setProperty(tiltX, '0deg');
      card.style.setProperty(tiltY, '0deg');
    }
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);
    fine.addEventListener('change', reset);
    reduced.addEventListener('change', reset);
  });
})();
