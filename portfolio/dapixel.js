(() => {
  // One on-demand player for the whole gallery.
  let active, delay;
  function reset() {
    clearTimeout(delay);
    if (!active) return;
    const video = active.querySelector('video');
    active.querySelector('button').hidden = false;
    active = null;
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
    }
  }
  const visibility = new IntersectionObserver(entries => {
    if (entries.some(e => !e.isIntersecting && e.target === active)) reset();
  });
  for (const slot of document.querySelectorAll('.dp-player')) {
    const button = slot.querySelector('button');
    function start(preview) {
      reset();
      active = slot;
      function play() {
        const video = document.createElement('video');
        video.playsInline = true;
        video.loop = true;
        video.controls = true;
        video.muted = preview;
        video.poster = button.querySelector('img').src;
        video.setAttribute('aria-label', slot.nextElementSibling.textContent.trim());
        const keyboard = !preview && button === document.activeElement;
        button.hidden = true;
        slot.append(video);
        if (keyboard) video.focus({preventScroll:true});
        video.src = slot.dataset.src;
        const fallback = () => { if (video.isConnected) reset(); };
        video.addEventListener('error',fallback,{once:true});
        video.play().catch(fallback);
      }
      if (preview) delay = setTimeout(play,180);
      else play();
    }
    slot.addEventListener('pointerenter',e => {
      if (e.pointerType === 'mouse' && slot !== active) start(true);
    });
    slot.addEventListener('pointerleave',e => {
      if (e.pointerType === 'mouse' && active === slot && !document.fullscreenElement) reset();
    });
    button.addEventListener('click',() => start(false));
    visibility.observe(slot);
  }
  document.addEventListener('keydown',e => {
    if (e.key !== 'Escape' || !active || document.fullscreenElement) return;
    const button = active.querySelector('button');
    const focused = active.contains(document.activeElement);
    reset();
    if (focused) button.focus({preventScroll:true});
  });
  document.addEventListener('visibilitychange',() => { if (document.hidden) reset(); });
  document.addEventListener('pointerdown',e => { if (active && !active.contains(e.target)) reset(); });
  window.addEventListener('pagehide',reset);

  const filters = document.querySelectorAll('[data-topic-filter]');
  const projects = document.querySelectorAll('#dp-grid [data-topic]');
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      reset();
      const topic = filter.dataset.topicFilter;
      for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
      for (const card of projects) card.hidden = topic !== 'all' && card.dataset.topic !== topic;
    });
  }

  for (const button of document.querySelectorAll('[data-clips]')) {
    const list = document.getElementById(button.dataset.clips);
    button.addEventListener('click', () => {
      reset();
      list.showModal();
      list.scrollTop = 0;
    });
    list.querySelector('.dp-bar button').addEventListener('click', () => list.close());
    list.addEventListener('click', e => { if (e.target === list) list.close(); });
  }
})();
