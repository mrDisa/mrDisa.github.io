(() => {
  'use strict';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const hero = document.querySelector('.hero');
  const art = document.querySelector('.hero-art');
  const products = [...document.querySelectorAll('.product')];
  const links = [...document.querySelectorAll('a[href="#products"], a[href="#svitok"], a[href="#lumyboo"], a[href="#focuselle"]')];
  let frame = 0;
  let revealObserver;
  let scenes = [];
  let heroTop = 0;
  let heroHeight = 1;

  // Cache layout on resize; scrolling only reads the viewport and updates transforms.
  function measure() {
    const y = window.scrollY;
    scenes = products.map((element, index) => {
      element.style.zIndex = String(index + 1);
      const marker = document.querySelector(`[data-product="${element.id}"]`);
      const top = marker.getBoundingClientRect().bottom + y;
      const height = element.offsetHeight;
      const pinTop = Math.min((window.innerHeight - height) / 2, window.innerHeight - height - 24);
      element.style.setProperty('--stack-top', `${pinTop}px`);
      return { element, top, height, pinTop, visual: element.querySelector('.product-visual') };
    });
    const rect = hero.getBoundingClientRect();
    heroTop = rect.top + y;
    heroHeight = rect.height;
    schedule();
  }

  function render() {
    frame = 0;
    const y = window.scrollY;
    const viewport = window.innerHeight;
    let active = null;
    const readingLine = y + viewport * .42;
    scenes.forEach((scene, index) => {
      if (readingLine >= scene.top) active = scene.element;
      const next = scenes[index + 1];
      const overlap = next && !reducedMotion.matches
        ? Math.max(0, Math.min(1, (viewport - (next.top - y)) / Math.max(1, viewport - (next?.pinTop ?? 24)))) : 0;
      scene.element.style.setProperty('--stack-scale', `${1 - overlap * .09}`);
      scene.element.style.setProperty('--stack-dim', `${overlap * .3}`);
      if (!reducedMotion.matches) {
        const entry = Math.max(0, Math.min(1, (viewport - (scene.top - y)) / Math.max(1, viewport - Math.max(24, scene.pinTop))));
        const hold = Math.max(0, Math.min(1, (y - scene.top + scene.pinTop) / (viewport * .6)));
        scene.element.style.setProperty('--card-tilt', `${overlap * -4}deg`);
        scene.element.style.setProperty('--demo-x', `${(1 - entry) * (index % 2 ? -65 : 65)}px`);
        scene.element.style.setProperty('--demo-y', `${(1 - entry) * 55 + 12 - hold * 28}px`);
        scene.element.style.setProperty('--demo-rotate', `${(1 - entry) * (index % 2 ? 7 : -7) + hold * -2}deg`);
        scene.element.style.setProperty('--demo-scale', `${.86 + entry * .14}`);
      }
      if (!reducedMotion.matches && scene.top < y + viewport && scene.top + scene.height > y) {
        const amount = Math.max(-1, Math.min(1, (scene.top + scene.height / 2 - y - viewport / 2) / viewport));
        scene.visual.style.setProperty('--visual-shift', `${amount * 18}px`);
        scene.visual.style.setProperty('--decor-shift', `${amount * -35}px`);
        scene.visual.style.setProperty('--ring-angle', `${amount * 100}deg`);
      }
    });
    if (readingLine > scenes.at(-1).top + scenes.at(-1).height) active = null;
    scenes.forEach(scene => scene.element.classList.toggle('is-active', scene.element === active));
    const inProducts = y + viewport * .65 > scenes[0].top && y < scenes.at(-1).top + scenes.at(-1).height + viewport * .6;
    document.body.classList.toggle('in-products', inProducts);
    if (active) {
      const palette = {svitok: '#637df5', lumyboo: '#a37ce8', focuselle: '#5fafe5'};
      document.documentElement.style.setProperty('--scene-glow', palette[active.id]);
      const subtitle = document.querySelector('.scene-subtitle');
      if (subtitle) subtitle.textContent = active.querySelector('.product-copy .eyebrow').textContent;
    }
    links.forEach(link => {
      if (active && link.hash === `#${active.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (!reducedMotion.matches && y < heroTop + heroHeight) {
      art.style.setProperty('--hero-shift', `${Math.min(y * .13, 90)}px`);
      art.style.setProperty('--hero-spread', `${Math.min(y * .1, 65)}px`);
      hero.style.setProperty('--hero-text-shift', `${y * .11}px`);
      art.style.setProperty('--orbit-angle', `${y * .13}deg`);
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function setupMotion() {
    revealObserver?.disconnect();
    document.documentElement.classList.remove('motion-ready');
    document.documentElement.classList.toggle('stack-ready', !reducedMotion.matches);
    requestAnimationFrame(measure);
    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach(element => element.classList.add('is-visible'));
      hero.classList.add('is-visible');
      schedule();
      return;
    }
    // Set up the observer before enabling hidden states, so unsupported JS never hides content.
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: .08, rootMargin: '0px 0px -24px 0px' });
    document.querySelectorAll('[data-reveal], .hero').forEach(element => revealObserver.observe(element));
    document.documentElement.classList.add('motion-ready');
    schedule();
  }

  document.querySelectorAll('.hero>div:first-child>*').forEach((element, index) => {
    element.dataset.reveal = '';
    element.style.setProperty('--reveal-delay', `${index * 85}ms`);
  });
  document.querySelectorAll('.about-person, .about-copy, .section-heading, .service-card, .work-step, .collection-heading, .product-visual, .product-copy>*, .contact, .footer').forEach(element => {
    element.dataset.reveal = '';
  });
  art.addEventListener('pointermove', event => {
    if (reducedMotion.matches || !finePointer.matches) return;
    const rect = art.getBoundingClientRect();
    art.style.setProperty('--pointer-x', `${((event.clientX - rect.left) / rect.width - .5) * 22}px`);
    art.style.setProperty('--pointer-y', `${((event.clientY - rect.top) / rect.height - .5) * 22}px`);
  });
  art.addEventListener('pointerleave', () => {
    art.style.setProperty('--pointer-x', '0px');
    art.style.setProperty('--pointer-y', '0px');
  });
  function visitProduct(hash, smooth = true) {
    const scene = hash === '#products' ? scenes[0] : scenes.find(item => `#${item.element.id}` === hash);
    if (!scene) return;
    window.scrollTo({top: scene.top - Math.max(24, scene.pinTop), behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant'});
  }
  links.forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    visitProduct(link.hash);
  }));
  window.addEventListener('hashchange', () => visitProduct(location.hash));
  window.addEventListener('load', () => {measure(); requestAnimationFrame(() => visitProduct(location.hash, false));});
  document.querySelectorAll('.product-details').forEach(details => details.addEventListener('toggle', measure));
  document.querySelectorAll('.product').forEach(product => {
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(product);
    // Keyboard focus must bring the original card back in front of the stack.
    product.addEventListener('focusin', () => {
      const scene = scenes.find(item => item.element === product);
      const next = scenes[scenes.indexOf(scene) + 1];
      if (scene && next && window.scrollY > next.top - 120) {
        window.scrollTo({top: scene.top - Math.max(24, scene.pinTop), behavior: 'instant'});
      }
    });
  });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('pageshow', () => {measure(); requestAnimationFrame(() => visitProduct(location.hash, false));});
  reducedMotion.addEventListener('change', setupMotion);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.querySelector('main'));
  setupMotion();
  measure();
})();
