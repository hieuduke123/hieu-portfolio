(() => {
  let current, timer;
  function stop() {
    clearTimeout(timer);
    current?.querySelector('iframe')?.remove();
    current = null;
  }
  const observer = new IntersectionObserver(entries => {
    if (entries.some(e => e.target === current && !e.isIntersecting)) stop();
  });
  for (const box of document.querySelectorAll('.movie')) {
    const link = box.nextElementSibling;
    const button = box.querySelector('button');
    const id = new URL(link.href).pathname.split('/').pop();
    function play(delay) {
      if (box === current && box.querySelector('iframe')) return;
      stop();
      current = box;
      timer = setTimeout(() => {
        const frame = document.createElement('iframe');
        frame.title = link.innerText;
        frame.allow = 'autoplay; fullscreen; encrypted-media';
        frame.src = 'https://www.tiktok.com/player/v1/' + id + '?autoplay=1&muted=1&loop=1&rel=0';
        box.append(frame);
      }, delay);
    }
    box.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') play(220);
    });
    box.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse' && current === box) stop();
    });
    button.addEventListener('click', () => play(0));
    observer.observe(box);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
  window.addEventListener('pagehide', stop);
})();
