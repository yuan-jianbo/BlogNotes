(() => {
  'use strict';
  const panel = document.getElementById('mm-kitchen');
  if (!panel || panel.dataset.ready) return;
  const find = name => panel.querySelector('[data-mm="' + name + '"]');
  const task = find('task');
  const picture = find('picture');
  const play = find('play');
  const previous = find('previous');
  const next = find('next');
  const meter = find('meter');
  const dots = Array.from(find('rail').children);
  const list = Array.from(find('leaders').children);
  let frame = 0;
  let timer = null;
  let request = 0;

  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = frame === 6 ? '重播' : '播放';
  }

  function display(index) {
    frame = Math.max(0, Math.min(6, index));
    picture.style.backgroundPosition = (frame * 100 / 6) + '% 50%';
    picture.setAttribute('aria-label', task.selectedOptions[0].text + '，第 ' + (frame + 1) + ' 帧，共 7 帧');
    meter.textContent = (frame + 1) + ' / 7';
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === frame)));
    previous.disabled = frame === 0;
    next.disabled = frame === 6;
    if (frame === 6 || timer === null) stop();
  }

  function choose() {
    stop();
    const choice = task.selectedOptions[0];
    const ticket = ++request;
    const leaders = JSON.parse(choice.dataset.scores);
    find('goal').textContent = choice.dataset.goal;
    find('protocol').textContent = choice.dataset.protocol + ' · 每种策略 100 次';
    list.forEach((entry, i) => {
      const [name, value] = leaders[i];
      entry.querySelector('span').textContent = name;
      entry.querySelector('b').textContent = value + '%';
      entry.querySelector('i').style.width = value + '%';
    });
    display(0);
    picture.style.backgroundImage = 'none';
    picture.textContent = '正在加载关键帧…';
    play.disabled = true;
    const source = new Image();
    source.onload = () => {
      if (ticket !== request) return;
      picture.style.backgroundImage = 'url("' + source.src + '")';
      picture.textContent = '';
      play.disabled = false;
      panel.dataset.loaded = choice.value;
    };
    source.onerror = () => {
      if (ticket !== request) return;
      picture.textContent = '关键帧未能载入，仍可查看下方实验结果。';
    };
    source.src = choice.value;
  }

  play.addEventListener('click', () => {
    if (timer !== null) { stop(); return; }
    if (frame === 6) display(0);
    play.textContent = '暂停';
    timer = setInterval(() => display(frame + 1), 850);
  });
  previous.addEventListener('click', () => { stop(); display(frame - 1); });
  next.addEventListener('click', () => { stop(); display(frame + 1); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { stop(); display(i); }));
  task.addEventListener('change', choose);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
  panel.dataset.ready = 'true';
  choose();
})();
