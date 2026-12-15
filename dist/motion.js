(() => {
  'use strict';
  const stage = document.querySelector('.kinetic');
  if (!stage || !window.ColourStudies) return;
  const canvas=stage.querySelector('.paper-art'), view=stage.querySelector('.art-view');
  const ctx=canvas.getContext('2d',{alpha:true});
  const {studies,paint}=window.ColourStudies;
  const poster=stage.querySelector('.art-poster');
  const pause=document.querySelector('.play-motion');
  const title=document.querySelector('.study-name');
  const counter=document.querySelector('.study-index');
  const track=document.querySelector('.study-track i'), progress=track.parentNode;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.querySelector('.cover');
  const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
  const {sin,cos,abs}=Math;
  const soft=x=>x*x*(3-2*x);
  const prefersStill=()=>reduced.matches||Boolean(navigator.connection?.saveData);
  let paused=prefersStill(), visible=true, obscured=false, timer=0;
  let index=0, time=0, lastFrame=0, intro=paused?1:0;
  let scroll=0, yaw=0, tilt=0, spin=0, wave=0, point=.5;
  let targetYaw=0,targetTilt=0,targetSpin=0,inertia=0;
  let spread=paused?0:1,layer=0,proofHand=null,hand=null;
  let transition=null,queued=null,dwell=0;
  let cycle=!paused,hovering=false,keyboard=false;
  const interval=11300;
  const artCount=studies.length+1;
  const wrap=n=>(n+artCount)%artCount;
  const nowVisible=()=>visible&&!document.hidden&&!obscured;
  const proof=new window.PrintProof(stage,wake);
  const picture=proof.el;
  const name=n=>n===0?'Kingfisher':studies[n-1].name;
  function draw(){
    const t=time*.00047;
    const shift=scroll*.77;
    const from=transition?.from??index,to=transition?.to??index;
    const crossing=(from===0)!==(to===0);
    const pct=transition?.phase??0;
    const artAmount=crossing?soft(clamp(((from===0?pct:1-pct)-.27)/.73)):index===0?0:1;
    const deckExit=crossing?soft(clamp((from===0?pct:1-pct)/.65)):0;
    const entering=index===0 || from===0||to===0;
    if(entering){
      picture.style.opacity=String(1-soft(clamp((deckExit-.55)/.45)));
      if(deckExit<1)proof.render(t,spread,yaw,tilt,intro,deckExit,scroll);
    }else picture.style.removeProperty('opacity');
    if(crossing)view.style.opacity=String(soft(clamp(artAmount*1.9)));
    else view.style.removeProperty('opacity');
    if(artAmount>.001 && ctx){
      const scene = current=>({
        ...current,
        phase:current.phase+sin(t*.65)*.68+shift,
        yaw:current.yaw+sin(t*.7)*.119+yaw*.26,
        tilt:current.tilt+sin(t*.91)*.112+tilt*.22-shift*.41,
        twist:current.twist+sin(t)*.34+shift*.82+spin*.22-.92*(1-artAmount),
        roll:current.roll+(1-cos(t*.56))*.194+spin+shift*.35-(1-artAmount)*1.15,
        zoom:current.zoom*(.67+.33*artAmount)*(1-scroll*.065),
        reveal:artAmount, wave:wave, origin:point
      });
      const model=scene(studies[(from||to)-1]);
      if(transition&&!crossing)paint(ctx,{...model,to:scene(studies[to-1]),blend:pct,direction:transition.sign});
      else paint(ctx,model);
      stage.classList.add('is-ready');
    }
    const held=paused||!cycle||keyboard||hovering||layer===1;
    progress.classList.toggle('still',held);
    track.style.setProperty('--elapsed',held?'1':String(clamp(dwell/interval)));
  }
  function setMode(n){
    index=n;
    const study=studies[n-1];
    if(study){
      poster.src='art/'+study.name.toLowerCase()+'.webp';
      poster.alt=study.name+' paper sculpture';
    }
    const nextMode=study?String(n-1):'print';
    stage.dataset.mode=root.dataset.mode=nextMode;
    picture.inert=n!==0;
    view.inert=n===0;
    counter.textContent=String(index+1).padStart(2,'0');
    title.textContent=name(index);
    track.style.transform=`translateX(${index*100}%)`;
    updateButton();
  }
  function frame(now) {
    timer=0;
    if (!nowVisible())return;
    const elapsed=lastFrame?Math.max(0,Math.min(75,now-lastFrame)):16.7;
    const active=proofHand||hand||wave||transition||intro<1||abs(targetSpin-spin)>.005||abs(layer-spread)>.0005;
    if(lastFrame&&elapsed<(active?13:30)){wake();return}
    lastFrame=now;
    const settle=reduced.matches||paused?1:1-Math.exp(-elapsed/(hand||proofHand?35:144));
    if(!paused&&!hand&&!proofHand){
      intro=clamp(intro+elapsed/1560);
      time+=elapsed;
      targetSpin+=inertia*elapsed;
      inertia*=Math.exp(-elapsed/300);
      if(wave>0)wave=Math.max(0,wave-elapsed/1220);
      if(cycle&&!transition&&!hovering&&!keyboard&&scroll<.2&&intro>=1&&layer===0){
        dwell+=elapsed;
        if(dwell>interval)begin(wrap(index+1),1);
      }
    }
    if(transition){
      transition.phase=clamp(transition.phase+elapsed/transition.span);
      if(transition.phase>=.5 && index!==transition.to)setMode(transition.to);
      if(transition.phase>=1){
        transition=null;
        delete stage.dataset.transition;
        const next=queued;queued=null;
        if(next!==null && next!==index)begin(next,wrap(next-index)===1?1:-1);
      }
    }
    spin+=(targetSpin-spin)*settle;
    yaw+=(targetYaw-yaw)*settle;
    tilt+=(targetTilt-tilt)*settle;
    if(intro<1 && !proofHand)spread=1-soft(clamp((intro-.11)/.79));
    else if(!proofHand){
      spread+=(layer-spread)*settle;
      if(abs(spread-layer)<.0003)spread=layer;
    }
    draw();
    if(!paused||transition||abs(layer-spread)>.0004)wake();
  }
  function wake(){
    if(!timer&&nowVisible())timer=requestAnimationFrame(frame);
  }
  function resize(){
    const width=canvas.clientWidth||canvas.getBoundingClientRect().width;
    const size=Math.min(1670,Math.ceil(width*Math.max(1.65,window.devicePixelRatio||1)));
    if(size>0&&canvas.width!==size){canvas.width=canvas.height=size;lastFrame=0;wake()}
  }
  function updateButton(){
    pause.classList.toggle('paused',paused);
    pause.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    canvas.setAttribute('aria-label',`${index?name(index):name(1)}, a paper sculpture. Drag or press the arrow keys to rotate. Press Enter to ripple or Space to ${paused?'play':'pause'}.`);
    root.classList.toggle('motion-paused',paused);
  }
  function toggle(force) {
    paused=force??!paused;
    cycle=!paused;
    dwell=0; inertia=0;
    if(paused){
      intro=1;
      if(transition)setMode(queued??transition.to);
      queued=null;
      transition=null;
      delete stage.dataset.transition;
      targetSpin=spin;targetYaw=yaw;targetTilt=tilt;wave=0;
    }
    lastFrame=0;updateButton();wake();
  }
  function begin(to,sign){
    if(to===index)return;
    intro=1;dwell=0;targetSpin=targetYaw=targetTilt=inertia=wave=0;
    if(!index||!to){layer=0;proof.labelState(false)}
    if(paused||reduced.matches){
      transition=null;
      spin=tilt=yaw=0;
      setMode(to);
    }else{
      transition={from:index,to,phase:0,span:!to||!index?1170:1390,sign};
      stage.dataset.transition='true';
    }
    lastFrame=0;wake();
  }
  function move(direction){
    cycle=false;
    const next=wrap((queued??transition?.to??index)+direction);
    if(transition){queued=next;return}
    begin(next,direction);
  }
  for (const el of [stage,document.querySelector('.study-controls')]){
    el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hovering=true});
    el.addEventListener('pointerleave',()=>{hovering=false});
    el.addEventListener('focusin',e=>{keyboard=e.target.matches(':focus-visible')});
    el.addEventListener('focusout',()=>{keyboard=false});
  }
  pause.addEventListener('click',()=>toggle());
  document.querySelectorAll('[data-turn]').forEach(btn=>btn.addEventListener('click',()=>move(Number(btn.dataset.turn))));
  reduced.addEventListener('change',()=>{scroll=0;targetTilt=targetYaw=tilt=yaw=0;toggle(prefersStill())});
  // An ink split is a deliberate action, so hold this scene until it is recombined.
  const separate=value=>{
    intro=1;
    layer=value;
    proof.labelState(layer===1);
    dwell=0;wake();
  };
  let ignoreClick=false;
  picture.addEventListener('click',e=>{
    if(!transition&&(!ignoreClick||e.detail===0))separate(1-layer);
    ignoreClick=false;
  });
  picture.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||transition)return;
    ignoreClick=false;
    proofHand={x:e.clientX,y:e.clientY,start:spread,id:e.pointerId,drag:false};
    picture.setPointerCapture(e.pointerId);
  });
  picture.addEventListener('pointermove',e=>{
    const rect=picture.getBoundingClientRect();
    if(proofHand&&e.pointerId===proofHand.id){
      const dist=Math.abs(e.clientX-proofHand.x);
      if(dist>6)proofHand.drag=true;
      if(proofHand.drag){
        ignoreClick=true;
        spread=clamp(proofHand.start+(layer?-1:1)*dist/(rect.width*.41));
        intro=1;wake();
      }
    }
    if(e.pointerType==='mouse'&&!paused&&!reduced.matches){
      targetYaw=clamp((e.clientX-rect.left)/rect.width*2-1,-1,1);
      targetTilt=clamp((e.clientY-rect.top)/rect.height*2-1,-1,1);
      wake();
    }
  });
  function releaseProof(e){
    if(!proofHand||proofHand.id!==e.pointerId)return;
    const hold=proofHand;proofHand=null;
    if(hold.drag){
      const threshold=Math.abs(spread-hold.start)>.2;
      separate((e.type==='pointerup'&&threshold)?1-layer:layer);
    }
    if(picture.hasPointerCapture(e.pointerId))picture.releasePointerCapture(e.pointerId);
  }
  for(const kind of ['pointerup','pointercancel','lostpointercapture'])picture.addEventListener(kind,releaseProof);
  picture.addEventListener('pointerleave',()=>{targetTilt=targetYaw=0;wake()});
  picture.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();separate(e.key==='ArrowRight'?1:0);
    }
  });
  function ripple(origin){
    if(paused||reduced.matches)return;
    point=origin;wave=1;wake();
  }
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();ripple(.5);return}
    if(e.code==='Space'){e.preventDefault();toggle();return}
    if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    cycle=false;
    stage.classList.add('has-turned');
    targetSpin+=(e.key==='ArrowLeft'?-1:1)*.33;
    wake();
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    cycle=false;
    canvas.setPointerCapture(e.pointerId);
    hand={moved:false,id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp,angle:targetSpin,lastX:e.clientX};
    inertia=0;
    wake();
  });
  canvas.addEventListener('pointermove',e=>{
    const bounds=canvas.getBoundingClientRect();
    if(hand && hand.id===e.pointerId){
      const dx=(e.clientX-hand.x)/bounds.width;
      const dy=(e.clientY-hand.y)/bounds.height;
      if (Math.abs(dx)+Math.abs(dy)>.012) {hand.moved=true;stage.classList.add('has-turned')}
      targetSpin=hand.angle+dx*4.7;
      targetTilt=clamp(-dy*1.4,-.48,.4);
      inertia=clamp((e.clientX-hand.lastX)*.003/Math.max(5,e.timeStamp-hand.at),-.004,.004);
      hand.at=e.timeStamp;
      hand.lastX=e.clientX;
    }else if(e.pointerType==='mouse' && !paused && !reduced.matches){
      targetYaw=((e.clientX-bounds.left)/bounds.width-.5)*1.66;
      targetTilt=((e.clientY-bounds.top)/bounds.height-.5)*-1.42;
    }
    if(!hand && e.pointerType==='mouse') {
      stage.style.setProperty('--tip-x',clamp((e.clientX-bounds.left)*100/bounds.width,24,76)+'%');
      stage.style.setProperty('--tip-y',clamp((e.clientY-bounds.top)*100/bounds.height+9,15,87)+'%');
    }
    wake();
  });
  function release(e) {
    if(!hand || hand.id!==e.pointerId) return;
    if(!hand.moved && e.type==='pointerup'){
      const r=canvas.getBoundingClientRect();ripple((e.clientX-r.left)/r.width);
    }
    if (paused || reduced.matches || e.timeStamp-hand.at>92) inertia=0;
    if(canvas.hasPointerCapture(hand.id)) canvas.releasePointerCapture(hand.id);
    hand=null;
    targetTilt=targetYaw=0;
    wake();
  }
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('lostpointercapture',release);
  canvas.addEventListener('pointerleave',()=>{if(!hand){targetYaw=targetTilt=0;wake()}});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    lastFrame=0;
    wake();
  }).observe(root);
  document.addEventListener('visibilitychange',()=>{lastFrame=0;wake()});
  document.addEventListener('reel',e=>{obscured=e.detail;lastFrame=0;wake()});
  document.addEventListener('menu-visibility',e=>{obscured=e.detail;lastFrame=0;wake()});
  window.addEventListener('scroll',()=>{
    if (!paused && !reduced.matches) scroll=clamp(window.scrollY/root.clientHeight,0,1);
  },{passive:true});
  if(location.hash==='#spectrum')setMode(1);else setMode(0);
  resize();
  wake();
})();
