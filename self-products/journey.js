(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const word = document.querySelector('.scene-word');
  const art = document.querySelector('.hero-art');
  const cards = [...document.querySelectorAll('.product')];
  const layer = document.createElement('div');
  layer.className = 'icon-journey';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  word.textContent = '';
  const items = cards.map((card, index) => {
    const source = document.querySelector(`.hero-app[href="#${card.id}"]`);
    const icon = document.createElement('div');
    icon.className = 'travelling-icon';
    const image = source.querySelector('img').cloneNode();
    image.alt = '';
    icon.append(image);
    icon.style.setProperty('--float-delay', `${index * -1.6}s`);
    layer.append(icon);
    const name = document.createElement('span');
    name.className = 'scene-name';
    name.textContent = card.querySelector('h2').textContent;
    word.append(name);
    return {card, source, icon, name, marker: document.querySelector(`[data-product="${card.id}"]`), smallIcon: card.querySelector('.app-icon'), index};
  });
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => {const t = clamp(value); return t * t * (3 - 2 * t);};
  const mix = (a, b, t) => a + (b - a) * t;
  let frame = 0;
  let visualY = window.scrollY;
  let lastTime = 0;
  let end = 0;
  let contactTop = 0;
  const subtitle = document.querySelector('.scene-subtitle');

  function measure() {
    const y = window.scrollY;
    const artRect = art.getBoundingClientRect();
    items.forEach(item => {
      item.top = item.marker.getBoundingClientRect().bottom + y;
      item.height = item.card.offsetHeight;
      item.pin = Math.min((innerHeight - item.height) / 2, innerHeight - item.height - 24);
      item.sourceX = artRect.left + item.source.offsetLeft + item.source.offsetWidth / 2;
      item.sourceY = artRect.top + y + item.source.offsetTop + item.source.offsetHeight / 2;
      item.sourceSize = item.source.offsetWidth;
    });
    const section = document.querySelector('.products').getBoundingClientRect();
    end = section.bottom + y;
    contactTop = (document.querySelector('.work-section') || document.querySelector('.contact')).getBoundingClientRect().top + y;
    schedule();
  }

  function render(time) {
    frame = 0;
    const delta = Math.min(64, lastTime ? time - lastTime : 16);
    lastTime = time;
    visualY = reduced.matches ? scrollY : mix(visualY, scrollY, 1 - Math.exp(-delta / 85));
    if (Math.abs(visualY - scrollY) < .1) visualY = scrollY;
    const vh = innerHeight;
    const wide = innerWidth >= 1100;
    // Finish the product scene before the next content section enters the viewport.
    // Use real scroll for this boundary so fast jumps cannot leave delayed text over it.
    const stageExit = smooth((contactTop - scrollY - vh * .85) / (vh * .15));
    const stageEntry = smooth((visualY + vh * .65 - items[0].top) / (vh * .35));
    if (subtitle) subtitle.style.opacity = String(stageEntry * stageExit * .7);
    const cardRects = items.map(item => item.card.getBoundingClientRect());
    items.forEach((item, index) => {
      const next = items[index + 1];
      // Names enter and leave along the same scroll timeline as their product.
      const entering = smooth((vh * .92 - (item.top - visualY)) / Math.max(1, vh * .92 - Math.max(24, item.pin)));
      const leaving = next ? smooth((vh * .68 - (next.top - visualY)) / Math.max(1, vh * .68 - Math.max(24, next.pin))) : smooth((visualY - (end - vh)) / (vh * .65));
      const alpha = entering * (1 - leaving) * stageExit;
      item.name.style.opacity = String(alpha);
      item.name.style.transform = reduced.matches ? 'none' : `translate3d(${(1 - entering) * 100 - leaving * 100}px,${(1 - entering) * 65 - leaving * 45}px,0) scale(${.9 + entering * .1 - leaving * .05})`;
      if (reduced.matches) {
        item.source.style.opacity = '';
        item.smallIcon.style.opacity = '';
        item.icon.style.opacity = '0';
        return;
      }
      const start = Math.max(0, item.sourceY - vh * .62);
      const lift = smooth((visualY - start) / (vh * .5));
      const arrive = smooth((vh * .92 - (item.top - visualY)) / Math.max(1, vh * .92 - Math.max(24, item.pin)));
      const departureY = item.sourceY - start;
      const railX = wide ? innerWidth - 60 : innerWidth - 45;
      const railY = vh * .24 + index * (wide ? 94 : 67);
      const rect = cardRects[index];
      const dockSize = wide ? 84 : 64;
      const dockX = wide ? rect.left - 34 : Math.min(innerWidth - 38, rect.right + 5);
      const dockY = wide ? rect.top + Math.min(rect.height * .3, 195) : Math.max(vh * .27, Math.min(vh * .6, rect.top + 175));
      const flightX = mix(item.sourceX, railX, lift);
      const flightY = mix(departureY, railY, lift) - Math.sin(lift * Math.PI) * 65;
      // A curved second leg carries each original icon from the hero orbit to its card.
      const x = mix(flightX, dockX, arrive) + Math.sin(arrive * Math.PI) * (wide ? 90 : -28);
      const targetY = mix(flightY, dockY, arrive) - Math.sin(arrive * Math.PI) * 65;
      const size = mix(mix(item.sourceSize, wide ? 62 : 58, lift), dockSize, arrive);
      const angle = mix([-12, 10, -3][index], -9 + index * 3, lift) + Math.sin(arrive * Math.PI) * -16;
      const past = next ? smooth((vh * .7 - (next.top - visualY)) / (vh * .5)) : smooth((visualY - (end - vh * .7)) / (vh * .45));
      const opacity = Math.min(1, lift * 30) * (1 - past) * (wide ? 1 : smooth(arrive * 3)) * stageExit;
      item.icon.style.width = `${size}px`;
      item.icon.style.height = `${size}px`;
      item.icon.style.transform = `translate3d(${x - size / 2}px,${targetY - size / 2}px,0) rotate(${angle}deg)`;
      item.icon.style.opacity = String(opacity);
      // Keep the phone's hero orbit intact; its icons must remain visible until a product approaches.
      item.source.style.opacity = (wide ? lift > .002 : arrive > .01) ? '0' : '';
      item.smallIcon.style.opacity = '0';
    });
    if (visualY !== scrollY) schedule();
  }
  function schedule() {if (!frame) frame = requestAnimationFrame(render);}
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', measure, {passive: true});
  window.addEventListener('load', measure);
  window.addEventListener('pageshow', () => {visualY = scrollY; measure();});
  reduced.addEventListener('change', measure);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(art);
    cards.forEach(card => observer.observe(card));
  }
  measure();
})();
