/* Scroll effects follow the native page position. No wheel or touch events are intercepted. */
(() => {
  'use strict';
  const $=(s,root=document)=>root.querySelector(s);
  const list=(s,root=document)=>[...root.querySelectorAll(s)];
  const cap=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
  const smooth=t=>t*t*(3-2*t);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const header=$('.site-head');
  const cover=$('.cover');
  const edge=$('.edge-stack');
  const plant=$('.plant-photo');
  const chapter=$('.print-story');
  const milestones=list('[data-milestone]');
  const history=$('.history');
  const applications=list('[data-application]');
  const views=list('[data-application-photo]');
  const applicationBody=$('.application-body');
  const onScreen=r=>r.bottom>=0 && r.top<innerHeight;
  const html=document.documentElement;
  html.classList.add('with-chapters');
  let previous=0, scrollId=0, activeYear=-1, activeApp=-1, hoverApp=false;

  function nav(y) {
    const diff=y-previous;
    if(Math.abs(diff)<6 && y>10 && header.classList.contains('pinned')===(y>12))return;
    if(header.classList.contains('is-open'))return;
    header.classList.toggle('pinned',y>12);
    if(y<100 || diff<0)header.classList.remove('is-resting');
    else if(y>165 && diff>0)header.classList.add('is-resting');
    previous=y;
  }
  header.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible'))header.classList.remove('is-resting');
  });
  function showApplication(which){
    if(activeApp===which)return;
    activeApp=which;
    views.forEach((box,i)=>box.setAttribute('aria-hidden',String(i!==which)));
    applications.forEach((link,i)=>link.classList.toggle('lit',i===which));
    $('.application-label span:first-child').textContent='0'+(which+1)+' / 04';
    $('.application-label span:last-child').textContent=applications[which].dataset.projectName;
  }
  for(const [i,link] of applications.entries()){
    link.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse')return;
      hoverApp=true;showApplication(i);
    });
    link.addEventListener('pointerleave',()=>{hoverApp=false});
    link.addEventListener('focus',()=>showApplication(i));
  }
  function closestChapter(items,offset){
    const line=innerHeight*offset;
    let best=Infinity,selected=0;
    for(const [i,el] of items.entries()){
      const {top,height}=el.getBoundingClientRect();
      const delta=Math.abs(top+height*.28-line);
      if(delta<best){selected=i;best=delta}
    }
    return selected;
  }
  function timeline(){
    const box=$('.milestones');
    const rect=box.getBoundingClientRect();
    if(!onScreen(rect))return;
    const index=closestChapter(milestones,.36);
    if(index!==activeYear){
      history.style.setProperty('--year',index);
      milestones.forEach((li,i)=>li.classList.toggle('lit',i===index));
      activeYear=index;
    }
    box.style.setProperty('--ruler',reduced.matches?1:cap((innerHeight*.36-rect.top)/rect.height));
  }

  function cards(){
    for(const target of list('.tile-image')){
      const plus=$('.tile-plus',target);
      target.addEventListener('pointermove',e=>{
        if(!fine.matches||reduced.matches||target.clientWidth<180)return;
        const r=target.getBoundingClientRect();
        const x=cap(e.clientX-r.left,50,r.width-50);
        const y=cap(e.clientY-r.top,50,r.height-50);
        plus.style.setProperty('--move-x',x-plus.offsetLeft-plus.offsetWidth/2+'px');
        plus.style.setProperty('--move-y',y-plus.offsetTop-plus.offsetHeight/2+'px');
      });
      target.addEventListener('pointerleave',()=>{
        plus.style.removeProperty('--move-x');plus.style.removeProperty('--move-y');
      });
    }
  }
  cards();

  let updateDeck=()=>{},measureDeck=()=>{};
  if(chapter){
    const prints=list('[data-step]',chapter);
    const stories=list('[data-step-caption]',chapter);
    const buttons=list('[data-step-btn]',chapter);
    const stack=$('.process-layout',chapter);
    const sticky=$('.print-sticky',chapter);
    let current=-1, manual=0, tracked=false;
    const frame=$('.paint-window',chapter), slider=$('input',frame);
    let reveal=0, hand=false;
    function setColour(value){
      const snapped=Math.round(cap(value,0,100));
      frame.style.setProperty('--colour',snapped+'%');
      if(Number(slider.value)!==snapped)slider.value=String(snapped);
      slider.setAttribute('aria-valuetext',snapped+'% in colour');
    }
    function unveil(){
      cancelAnimationFrame(reveal);
      if(hand)return;
      if(reduced.matches){setColour(71);return}
      let first=0;
      function coat(now){
        if(hand||current!==1)return;
        if(!first)first=now;
        const t=cap((now-first-120)/1030);
        setColour(7+64*smooth(t));
        if(t<1&&!reduced.matches)reveal=requestAnimationFrame(coat);
        else setColour(71);
      }
      setColour(7);
      reveal=requestAnimationFrame(coat);
    }
    for(const ev of ['pointerdown','keydown','input'])slider.addEventListener(ev,()=>{
      hand=true;
      cancelAnimationFrame(reveal);
      setColour(Number(slider.value));
    });
    if('IntersectionObserver' in window){
      const start=new IntersectionObserver(entries=>{
        if(!entries[0].isIntersecting)return;
        chapter.classList.add('in-view');
        start.disconnect();
      },{threshold:.3});
      start.observe(sticky);
    }
    function announce(index){
      if(current===index)return;
      current=index;
      slider.disabled=current!==1;
      if(index===1)unveil();
      else cancelAnimationFrame(reveal);
      prints.forEach((picture,i)=>{
        picture.inert=i!==index;
        picture.setAttribute('aria-hidden',String(i!==index));
        buttons[i].setAttribute('aria-pressed',String(i===index));
        stories[i].setAttribute('aria-hidden',String(i!==index));
      });
    }
    function render(amount) {
      const position=cap(amount*2.7-.35,0,2);
      announce(Math.round(position));
      for(const [i,photo] of prints.entries()){
        const departed=cap(position-i);
        const travel=smooth(departed);
        const behind=cap(i-position,0,2);
        const push=Math.sin(travel*Math.PI);
        const lift=travel*.55+push*.45;
        const twist=(i%2?2:-2.5)+behind*3.3-travel*21;
        const x=-travel*39-push*5+behind*2;
        const y=-lift*33-travel*13+behind*1.3;
        const z=behind*-14+push*52;
        photo.style.transform=`translate3d(${x}%,${y}%,${z}px) rotateZ(${twist}deg) rotateY(${-23*push}deg) rotateX(${6*push}deg)`;
        photo.style.opacity=String(1-smooth(cap((departed-.2)/.52)));
      }
    }
    measureDeck=()=>{
      const height=stack.getBoundingClientRect().height;
      tracked=!reduced.matches && innerHeight>610 && height+62<=innerHeight;
      chapter.classList.toggle('tracked',tracked);
      if(!tracked){
        prints.forEach(print=>{print.style.removeProperty('transform');print.style.removeProperty('opacity')});
        announce(manual);
      }
    };
    updateDeck=()=>{
      if(!tracked)return;
      const r=chapter.getBoundingClientRect();
      if(!onScreen(r))return;
      render(cap(-r.top/Math.max(1,r.height-sticky.offsetHeight)));
    };
    for(const [i,btn] of buttons.entries()){
      btn.addEventListener('click',()=>{
        manual=i;
        if(!tracked){announce(i);return}
        const r=chapter.getBoundingClientRect();
        const destination=scrollY+r.top+(r.height-sticky.offsetHeight)*(i*.435+.065);
        window.scrollTo({top:destination,behavior:reduced.matches?'instant':'smooth'});
      });
    }
    new ResizeObserver(()=>{measureDeck();schedule()}).observe(stack);
  }
  function paintPage(){
    scrollId=0;
    const y=Math.max(0,scrollY);
    nav(y);
    if(cover && y<cover.offsetHeight+60) {
      const amount=reduced.matches?0:cap(y/innerHeight);
      cover.style.setProperty('--rise',amount);
      edge.style.setProperty('--spread',reduced.matches?'6%':(smooth(cap(amount*2.55))*7.4)+'%');
    }
    if(plant)plant.style.setProperty('--pan',reduced.matches?0:cap(y/innerHeight));
    if(history)timeline();
    if(applicationBody && !hoverApp && onScreen(applicationBody.getBoundingClientRect())){
      showApplication(closestChapter(applications,.46));
    }
    updateDeck();
  }
  function schedule(){if(!scrollId)scrollId=requestAnimationFrame(paintPage)}
  function measure(){measureDeck();schedule()}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  reduced.addEventListener('change',measure);
  document.fonts.ready.then(measure);
  measure();
})();
