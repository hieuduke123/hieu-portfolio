(() => {
  const trio = document.querySelector('.trio');
  const poses = [...trio.querySelectorAll('.pose')];
  const title = document.querySelector('#profile');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const home = document.querySelector('#home');
  let visible = false;
  let timer;
  let step = 0;

  function reset() {
    title.classList.remove('signing');
    poses.forEach(el => el.classList.remove('spotlight'));
  }
  function blocked() {
    return home.classList.contains("studio-active") || !visible || document.hidden || reduce.matches ||
      document.querySelector('#dh-cut,dialog[open],#main-nav.open') ||
      trio.querySelector('.lit,:focus-visible');
  }
  function tick() {
    reset();
    if (blocked()) return;
    const rest = step === poses.length;
    if (rest) title.classList.add('signing');
    else poses[step].classList.add('spotlight');
    step = rest ? 0 : step + 1;
    timer = setTimeout(rest ? () => {
      reset();
      if(!blocked()) home.dispatchEvent(new Event('portraitscomplete'));
    } : tick, rest ? 1550 : 2150);
  }
  function sync() {
    clearTimeout(timer);
    step=0;
    reset();
    if (!blocked()) timer = setTimeout(tick, 1100);
  }
  home.addEventListener('slidechange',()=>{step=0;sync()});
  let lastMove=0;
  trio.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&performance.now()-lastMove>180){
      lastMove=performance.now();
      sync();
    }
  },{passive:true});
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    sync();
  }, {threshold:[0,.25]}).observe(trio);
  for (const event of ['pointerenter','pointerleave','focusin','focusout','pointerdown']) {
    trio.addEventListener(event, sync);
  }
  const observer = new MutationObserver(records => {
    if (records.some(r => !poses.includes(r.target) ||
        (r.oldValue || '').split(' ').includes('lit') !== r.target.classList.contains('lit'))) sync();
  });
  for (const node of [...poses, document.documentElement,document.querySelector('dialog'),document.querySelector('#main-nav')]) {
    observer.observe(node,{attributes:true,attributeOldValue:true,attributeFilter:['class','open']});
  }
  reduce.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  window.addEventListener('pagehide',()=>{clearTimeout(timer);reset()});
})();
