(()=>{
 const section=document.querySelector('#another'),row=section.querySelector('.brands'),belt=row.parentElement,view=belt.parentElement;
 const toggle=section.querySelector('.brand-motion');
 const copy=row.cloneNode(true);
 copy.setAttribute('aria-hidden','true');
 const originals=[...row.querySelectorAll('a')];
 copy.querySelectorAll('a').forEach((link,i)=>{
   link.removeAttribute('data-zoom');link.tabIndex=-1;
   link.addEventListener('click',e=>{e.preventDefault();originals[i].click()});
 });
 belt.append(copy);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduce.matches,visible=false;
 function update(){
   section.classList.toggle('manual',paused);
   toggle.textContent=paused?'▶':'Ⅱ';
   toggle.setAttribute('aria-label',document.documentElement.lang==='en'?(paused?'Play brand carousel':'Pause brand carousel'):(paused?'Chạy dải logo':'Dừng dải logo'));
   belt.style.animationPlayState=visible&&!paused&&!document.hidden?'running':'paused';
 }
 toggle.onclick=()=>{
   const pos=paused?view.scrollLeft:view.getBoundingClientRect().left-belt.getBoundingClientRect().left;
   paused=!paused;update();
   if(paused)view.scrollLeft=pos%row.offsetWidth;
   else {view.scrollLeft=0;const animation=belt.getAnimations()[0];if(animation)animation.currentTime=pos/row.offsetWidth*98000}
 };
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(section);
 document.addEventListener('visibilitychange',update);
 reduce.addEventListener('change',()=>{paused=reduce.matches;update()});
 row.addEventListener('focusin',e=>{
   if(e.target.matches(':focus-visible')){
     paused=true;update();e.target.scrollIntoView({block:'nearest',inline:'nearest'});
   }
 });
 update();
})();
