(() => {
  'use strict';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const panelAnimations = new WeakMap();
  function animatePanel(panel, open) {
    const from = panel.hidden ? 0 : panel.getBoundingClientRect().height;
    panelAnimations.get(panel)?.cancel();
    panel.hidden = false;
    if (reducedMotion.matches) {panel.hidden = !open; return;}
    const to = open ? panel.getBoundingClientRect().height : 0;
    panel.style.overflow = 'hidden';
    const animation = panel.animate([
      {height: `${from}px`, opacity: open ? 0 : 1, transform: open ? 'translateY(-6px)' : 'none'},
      {height: `${to}px`, opacity: open ? 1 : 0, transform: open ? 'none' : 'translateY(-6px)'}
    ], {duration: 350, easing: 'cubic-bezier(.2,.8,.2,1)'});
    panelAnimations.set(panel, animation);
    animation.finished.then(() => {
      if (panelAnimations.get(panel) !== animation) return;
      panel.hidden = !open;
      panel.style.overflow = '';
      panelAnimations.delete(panel);
    }).catch(() => {});
  }
  document.querySelectorAll('.product-details').forEach(details => {
    const summary = details.querySelector('summary');
    let targetOpen = details.open;
    let animation;
    summary.addEventListener('click', event => {
      event.preventDefault();
      targetOpen = !targetOpen;
      const from = details.getBoundingClientRect().height;
      animation?.cancel();
      if (reducedMotion.matches) {details.open = targetOpen; return;}
      details.open = true;
      const to = targetOpen ? details.getBoundingClientRect().height : summary.getBoundingClientRect().height;
      details.style.overflow = 'hidden';
      animation = details.animate([{height: `${from}px`}, {height: `${to}px`}], {
        duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)'
      });
      animation.finished.then(() => {details.open = targetOpen; details.style.overflow = '';}).catch(() => {});
    });
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('button, .button, summary');
    if (!button || reducedMotion.matches) return;
    button.animate([{scale: '1'}, {scale: '.96', offset: .25}, {scale: '1.025', offset: .65}, {scale: '1'}], {
      duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)'
    });
    const feedback = button.closest('.app-demo')?.querySelector('.demo-feedback');
    if (feedback) feedback.animate([{opacity: .3, translate: '0 4px'}, {opacity: 1, translate: '0 0'}], {
      duration: 400, easing: 'ease-out'
    });
  });
  // Preview interactions are temporary and stay on this page.
  const verse = document.querySelector('#verse-save');
  verse.addEventListener('click', () => {
    const saved = verse.getAttribute('aria-pressed') !== 'true';
    verse.setAttribute('aria-pressed', String(saved));
    verse.textContent = saved ? 'Стих сохранён' : 'Сохранить стих';
    document.querySelector('#verse-feedback').textContent = saved ? 'В приложении здесь будет ваша коллекция стихов.' : 'Попробуйте сохранить этот стих.';
  });
  const word = document.querySelector('#reader-word');
  const translation = document.querySelector('#word-translation');
  word.addEventListener('click', () => {
    const open = word.getAttribute('aria-expanded') !== 'true';
    word.setAttribute('aria-expanded', String(open));
    animatePanel(translation, open);
  });
  const save = document.querySelector('#word-save');
  save.addEventListener('click', () => {
    const saved = save.getAttribute('aria-pressed') !== 'true';
    save.setAttribute('aria-pressed', String(saved));
    save.textContent = saved ? 'В словаре' : 'Добавить в словарь';
    document.querySelector('#word-feedback').textContent = saved ? 'Первое слово в вашем демо-словаре: quiet.' : 'Нажмите на выделенное слово.';
  });
  const toggle = document.querySelector('#timer-toggle');
  const digits = document.querySelector('#timer-digits');
  const feedback = document.querySelector('#timer-feedback');
  let sessionMinutes = 25;
  let remaining = sessionMinutes * 60;
  let deadline = 0;
  let interval;
  function update() {
    if (deadline) remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    digits.textContent = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
    toggle.closest('.timer-demo').style.setProperty('--timer-progress', `${remaining / (sessionMinutes * 60) * 100}%`);
    if (!remaining) {
      clearInterval(interval);
      deadline = 0;
      toggle.closest('.timer-demo').classList.remove('is-running');
      toggle.textContent = 'Ещё один интервал';
      feedback.textContent = 'Интервал завершён. Время отдохнуть.';
    }
  }
  toggle.addEventListener('click', () => {
    if (deadline) {
      update();
      deadline = 0;
      clearInterval(interval);
      toggle.closest('.timer-demo').classList.remove('is-running');
      toggle.textContent = 'Продолжить';
      feedback.textContent = 'На паузе. Можно продолжить в своём темпе.';
    } else {
      if (!remaining) remaining = sessionMinutes * 60;
      deadline = Date.now() + remaining * 1000;
      interval = setInterval(update, 250);
      toggle.closest('.timer-demo').classList.add('is-running');
      toggle.textContent = 'Пауза';
      feedback.textContent = 'Таймер идёт. Одна задача, всё внимание.';
      update();
    }
  });
  document.querySelectorAll('[data-minutes]').forEach(preset => preset.addEventListener('click', () => {
    clearInterval(interval);
    deadline = 0;
    sessionMinutes = Number(preset.dataset.minutes);
    remaining = sessionMinutes * 60;
    document.querySelectorAll('[data-minutes]').forEach(button => button.setAttribute('aria-pressed', String(button === preset)));
    toggle.closest('.timer-demo').classList.remove('is-running');
    toggle.textContent = 'Начать фокус';
    feedback.textContent = `Интервал ${sessionMinutes} минут. Можно начинать.`;
    update();
  }));
  document.querySelector('#timer-reset').addEventListener('click', () => {
    clearInterval(interval);
    deadline = 0;
    remaining = sessionMinutes * 60;
    toggle.closest('.timer-demo').classList.remove('is-running');
    toggle.textContent = 'Начать фокус';
    feedback.textContent = 'Попробуйте запустить рабочий интервал.';
    update();
  });
})();
