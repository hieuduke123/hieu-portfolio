(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (new URLSearchParams(location.search).get("slide") === "studio" || motion.matches || document.hidden || scrollY || (location.hash && location.hash !== '#home') ||
      performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
  const home = document.querySelector('#home');
  const main = document.querySelector('main');
  const en = new URLSearchParams(location.search).get('lang') === 'en';
  const intro = document.createElement('div');
  intro.id = 'dh-cut';
  const shots = ['left','right','middle'].map((side,i) => {
    const photo = home.querySelector('#photo-' + side);
    const box = photo.closest('svg').getAttribute('viewBox');
    return '<svg class="cut-shot cut-' + side + '" style="--beat:' + (810 + i*255) +
      'ms" viewBox="' + box + '"><use href="#photo-' + side + '"/></svg>';
  });
  intro.innerHTML = `
    <div class="cut-art" aria-hidden="true">
      <div class="cut-record"><div class="cut-label"></div></div>
      <div class="cut-poster">
        <div class="cut-type">PORTFOLIO</div>
        ${shots.join('')}
        <div class="cut-tag"></div>
      </div>
      <div class="cut-time">DH &nbsp; / &nbsp; VOL. 01</div>
      <div class="cut-progress"></div>
    </div>
    <button type="button">${en ? 'Skip intro' : 'Bỏ qua'} &nbsp; ↗</button>`;
  const letters = home.querySelector('.letters').cloneNode(true);
  letters.removeAttribute('class');
  letters.querySelector('defs').remove();
  intro.querySelector('.cut-type').replaceChildren(letters);
  const mark = home.querySelector('.brand svg').cloneNode(true);
  mark.removeAttribute('class');
  intro.querySelector('.cut-label').append(mark);
  const tag = home.querySelector('.signature').cloneNode(true);
  tag.removeAttribute('class');
  tag.querySelector('defs').remove();
  intro.querySelector('.cut-tag').append(tag);

  const events = new AbortController();
  const options = {signal: events.signal};
  const done = () => {
    clearTimeout(timeout);
    events.abort();
    const restore = intro.contains(document.activeElement);
    intro.remove();
    main.inert = false;
    if (restore) home.querySelector('.brand').focus({preventScroll:true});
    document.documentElement.classList.remove('dh-playing');
  };
  const timeout = setTimeout(done, 3300);
  intro.querySelector('button').onclick = done;
  intro.addEventListener('animationend', e => {
    if (e.animationName === 'dh-tear') done();
  }, options);
  window.addEventListener('keydown', e => {
    if (['Escape','Enter',' ','Tab'].includes(e.key)) {
      e.preventDefault();
      done();
    }
  }, options);
  for (const name of ['wheel','touchmove','hashchange','pagehide']) {
    window.addEventListener(name, done, {...options, passive:true});
  }
  motion.addEventListener('change', done, options);
  document.body.append(intro);
  main.inert = true;
  intro.querySelector('button').focus({preventScroll:true});
  document.documentElement.classList.add('dh-playing');
})();
