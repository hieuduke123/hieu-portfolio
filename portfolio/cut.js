(()=>{
 const button=document.querySelector('#cut'), video=button.querySelector('video');
 function stop(){video.pause()}
 function play(){
   if(!video.hasAttribute('src'))video.src=video.dataset.src;
   video.play().catch(stop)
 }
 button.onpointerenter=e=>{
   if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData)play()
 };
 button.onpointerleave=e=>{if(e.pointerType==='mouse')stop()};
 document.querySelectorAll('[data-reel]').forEach(link=>link.addEventListener('click',stop));
 button.onblur=stop;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 new IntersectionObserver(([entry])=>{if(entry.intersectionRatio<.25)stop()},{threshold:.25}).observe(button);
})();
