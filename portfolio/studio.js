(()=>{
 const home=document.querySelector('#home'), slides=document.querySelector('#slides');
 const portraits=document.querySelector('#portraits'), studio=document.querySelector('#studio');
 const film=studio.querySelector('video'), toggle=document.querySelector('#studio-switch');
 const motion=studio.querySelector('.motion'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let laps=0;
 film.loop=false;
 let active=false, visible=false, paused=reduced.matches, start=null;
 function sync(){
   if(!active || !visible || paused || document.hidden){film.pause();return}
   if(!film.src)film.src=film.dataset.file;
   film.play().catch(()=>{});
 }
 function select(show,remember=true){
   const changed=active!==show;
   active=show;
   if(changed){
     laps=0;
     if(active){
       paused=reduced.matches;
       if(film.readyState)film.currentTime=0;
     }
   }
   if(active&&!film.poster){
     film.poster='./portfolio/work/studio.webp?v=2';
     studio.style.setProperty('--studio-still','url("'+film.poster+'")');
   }
   home.classList.toggle('studio-active',active);
   portraits.inert=active;
   studio.inert=!active;
   studio.setAttribute('aria-hidden',String(!active));
   toggle.setAttribute('aria-expanded',String(active));
   if(remember){
     const url=new URL(location.href);
     if(active)url.searchParams.set('slide','studio');
     else url.searchParams.delete('slide');
     history.replaceState(history.state,'',url);
   }
   sync();
   if(changed)home.dispatchEvent(new Event('slidechange'));
 }
 home.addEventListener('portraitscomplete',()=>{
   if(!active&&visible&&!document.hidden&&!reduced.matches)select(true,false);
 });
 film.addEventListener('ended',()=>{
   if(!active)return;
   if(++laps===2&&!reduced.matches){
     select(false,false);
     return;
   }
   film.currentTime=0;sync();
 });
 film.addEventListener('error',()=>{if(active)select(false,false)});
 toggle.addEventListener('click',()=>{
   select(!active);
   if(slides.getBoundingClientRect().top < -2) slides.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
 });
 motion.onclick=()=>{paused=!paused;sync()};
 film.onplaying=()=>{motion.textContent='Ⅱ'};
 film.onpause=()=>{motion.textContent='▶'};
 home.addEventListener('keydown',e=>{
   if(e.target.closest('header') || e.altKey || e.metaKey || e.ctrlKey)return;
   if(['ArrowRight','ArrowLeft'].includes(e.key)){
     select(e.key==='ArrowRight');toggle.focus({preventScroll:true});
   }
 });
 slides.addEventListener('touchstart',e=>{
   start=e.touches.length===1?e.touches[0]:null;
 },{passive:true});
 slides.addEventListener('touchcancel',()=>{start=null});
 slides.addEventListener('touchend',e=>{
   if(!start)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
   start=null;
   if(Math.abs(dx)>Math.max(44,1.5*Math.abs(dy))&&active===(dx>0)){
     if(e.cancelable)e.preventDefault();
     select(!active);
   }
 },{passive:false});
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(slides);
 reduced.addEventListener('change',()=>{paused=reduced.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 const restore=()=>select(new URLSearchParams(location.search).get('slide')==='studio',false);
 window.addEventListener('popstate',restore);
 restore();
})();
