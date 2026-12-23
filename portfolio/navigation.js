(() => {
  const links = [...document.querySelectorAll('#main-nav a')];
  if (document.body.classList.contains('case')) {
    links.find(a => a.hash === '#projects')?.setAttribute('aria-current','location');
    return;
  }
  const sections = links.map(a => document.querySelector(a.hash));
  const header = document.querySelector('.site-nav');
  const contact = document.querySelector('#contact');
  let pending = false;
  function update() {
    pending = false;
    const line = header.getBoundingClientRect().bottom + 24;
    let active = 0;
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= line) active = i;
    });
    if (contact?.getBoundingClientRect().top <= line || scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = -1;
    links.forEach((a,i) => {
      if (i === active && !a.hasAttribute('aria-current')) a.setAttribute('aria-current','location');
      else if (i !== active) a.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }
  for (const event of ['scroll','resize','pageshow','load']) addEventListener(event,schedule,{passive:true});
  update();
})();
