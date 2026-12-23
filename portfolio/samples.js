(() => {
  let active, timer;
  function stop(){
    clearTimeout(timer);
    if(!active) return;
    const clip=active.querySelector('video');
    if(clip){
      clip.pause();
      clip.removeAttribute('src');
      clip.load();
      clip.remove();
    }
    active.classList.remove('playing');
    active.setAttribute('aria-pressed','false');
    active=null;
  }
  const visibility=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.target===active && !entry.isIntersecting)) stop();
  });
  for(const tile of document.querySelectorAll('.sample')){
    function preview(delay){
      stop();
      active=tile;
      timer=setTimeout(()=>{
        const clip=document.createElement('video');
        clip.muted=true;
        clip.playsInline=true;
        clip.loop=true;
        clip.addEventListener('playing',()=>{
          if(tile===active) {
            tile.classList.add('playing');
            tile.setAttribute('aria-pressed','true');
          }
        });
        tile.append(clip);
        clip.src=tile.dataset.src;
        clip.play().catch(()=>{if(clip.isConnected) stop()});
      },delay);
    }
    tile.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') preview(180)});
    tile.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse' && active===tile) stop()});
    tile.addEventListener('click',()=>active===tile && tile.classList.contains('playing')?stop():preview(0));
    visibility.observe(tile);
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  document.addEventListener('click',e=>{if(!e.target.closest('.sample'))stop()});
  window.addEventListener('pagehide',stop);
  for(const b of document.querySelectorAll('[data-list]')){
    const modal=document.getElementById(b.dataset.list);
    b.onclick=()=>modal.showModal();
    modal.querySelector('button').onclick=()=>modal.close();
    modal.addEventListener('click',e=>{
      if(e.target===modal || e.target.closest('[data-video]'))modal.close();
    },true);
  }
})();
