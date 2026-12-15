'use strict';


(() => {
  const less=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(n,hi));
  const smooth=n=>n*n*(3-2*n);
  const digits=n=>String(n).padStart(2,'0');
  const $=(selector,parent=document)=>parent.querySelector(selector);
  const all=(selector,parent=document)=>Array.from(parent.querySelectorAll(selector));

  function projectDeck(root){
    const collection=$('.all-projects'), stack=$('.print-stack',root);
    const cards=all('.paper-print',stack);
    const controls=$('.deck-controls',root),buttons=all('button',controls);
    const [current,total]=all('.deck-readout span',controls);
    const bar=$('.deck-line i',root),live=$('[data-deck-live]',root);
    let items=[],cursor=0,position=0,velocity=0,frame=0,down=null;
    let last=0,began=0,skipClick=false,tiltX=0,tiltY=0,tx=0,ty=0;
    const wrap=n=>((n%items.length)+items.length)%items.length;
    const easeMotion=()=>!less.matches;
    function draw(ts){
      frame=0;
      if(items.length===0)return;
      const dt=last?clamp((ts-last)/1000,.001,.046):.0167;
      if(!began)began=ts;
      last=ts;
      if(!easeMotion()){
        position=cursor;velocity=tx=ty=tiltX=tiltY=0;
      }else if(!down?.drag){
        // The critically damped solution is independent of refresh rate.
        const delta=position-cursor,a=velocity+delta*13.8,k=Math.exp(-13.8*dt);
        position=cursor+(delta+a*dt)*k;
        velocity=(velocity-a*13.8*dt)*k;
        if(Math.abs(position-cursor)<.0006&&Math.abs(velocity)<.012){position=cursor;velocity=0}
      }
      const follow=1-Math.exp(-12*dt);
      tiltX+=(tx-tiltX)*follow;
      tiltY+=(ty-tiltY)*follow;
      const intro=less.matches?1:1-Math.pow(1-clamp((ts-began)/910),4);
      stack.style.transform=`rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      const n=items.length;
      for(const [i,card] of items.entries()){
        let d=wrap(i-position+n/2)-n/2;
        if(n===2){
          // With just two matches, one sits on each side of a fixed centre.
          const fraction=wrap(position);
          d=i-(fraction<=1?fraction:2-fraction);
        }
        const dist=Math.abs(d);
        if(dist>2.975){card.hidden=true;continue}
        if(card.hidden)card.hidden=false;
        const side=Math.sign(d);
        const fade=1-smooth(clamp(dist-2));
        const depth=clamp(dist/2)*2;
        const arc=dist<1?Math.sin(Math.PI*dist):0;
        const x=(Math.min(1,dist)*42.8+clamp(dist-1)*24+arc*19.5)*side;
        const y=(depth*7.8-5.2-arc*12)*intro;
        const z=-depth*65+arc*32-1;
        const turn=-1.6+side*(12.9*Math.min(1,dist)+clamp(dist-1)*6.5+arc*6);
        const angle=side*(depth*5+arc*13);
        const scale=.84+.16*intro-.13*depth;
        card.style.transform=`translate3d(${x*intro}%,${y}%,${z}px) rotateZ(${turn*intro}deg) rotateY(${angle}deg) scale(${scale})`;
        card.style.zIndex=String(320-Math.round(dist*100));
        card.style.opacity=fade;
        card.style.setProperty('--select',String(1-smooth(clamp(dist*1.75))));
        card.dataset.offset=String(Math.round(d));
      }
      if((!down?.drag&&position!==cursor)||intro<1||Math.abs(tiltX-tx)+Math.abs(tiltY-ty)>.01)request();
      else last=0;
    }
    function request(){if(!frame) frame=requestAnimationFrame(draw)}
    function activate(n,store=true){
      if(!items.length)return;
      const prev=cards.includes(document.activeElement);
      cursor=n;
      const chosen=items[wrap(cursor)];
      for(const card of items){
        const front=card===chosen;
        card.tabIndex=front?0:-1;
        card.setAttribute('aria-hidden',String(!front));
        if(front)card.hidden=false;
      }
      current.textContent=digits(wrap(cursor)+1);
      total.textContent=digits(items.length);
      live.textContent=`${chosen.dataset.deskTitle}, ${wrap(cursor)+1} of ${items.length}`;
      bar.style.transform=`translateX(${items.length===1?0:wrap(cursor)*400/(items.length-1)}%)`;
      if(store&&location.protocol!=='file:')history.replaceState({...history.state,desk:chosen.dataset.deskId},'');
      if(prev)chosen.focus({preventScroll:true});
      request();
    }
    function resolve(initial=false){
      const allowed=new Set(all('.project:not([hidden]) a',collection).map(a=>a.href));
      const earlier=items[wrap(cursor)]?.dataset.deskId;
      const key=initial?history.state?.desk:earlier;
      for(const a of cards){a.hidden=true;a.tabIndex=-1;a.setAttribute('aria-hidden','true')}
      items=cards.filter(a=>allowed.has(a.href));
      const empty=items.length===0;
      $('.deck-empty',stack).hidden=!empty;
      stack.classList.toggle('empty',empty);
      if(empty){
        current.textContent=total.textContent='00';
        live.textContent='No matching prints';
        bar.style.transform='scaleX(0)';
        stack.style.removeProperty('transform');
        tx=ty=tiltX=tiltY=0;
      }
      // The fan is a shortcut. The complete search results are always in the grid.
      const k=Math.max(items.findIndex(a=>a.dataset.deskId===key),0);
      buttons.forEach(b=>b.disabled=items.length<2);
      position=cursor=k;velocity=0;down=null;
      activate(k,false);
    }
    collection.addEventListener('collection-change',()=>resolve(false));
    for(const btn of buttons)btn.addEventListener('click',()=>{
      velocity=0;activate(cursor+Number(btn.dataset.deckStep));
    });
    root.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();velocity=0;
      if(e.key==='Home'||e.key==='End'){const target=e.key==='Home'?0:items.length-1;position=target;activate(target)}
      else activate(cursor+(e.key==='ArrowRight'?1:-1));
    });
    stack.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||items.length<2)return;
      skipClick=false;
      down={id:e.pointerId,x:e.clientX,y:e.clientY,start:position,time:e.timeStamp,last:e.clientX,drag:false};
    });
    stack.addEventListener('pointermove',e=>{
      if(!items.length)return;
      const box=stack.getBoundingClientRect();
      if(down?.id===e.pointerId){
        let dx=e.clientX-down.x;
        if(!down.drag&&Math.abs(dx)>7&&Math.abs(dx)>Math.abs(e.clientY-down.y)){
          stack.setPointerCapture(e.pointerId);down.drag=true;skipClick=true;
          stack.classList.add('dragging');tx=0;ty=0;
        }
        if(down.drag){
          const width=box.width*.55;
          if(!less.matches)position=down.start-clamp(dx/width,-2,2);
          velocity=clamp((down.last-e.clientX)*1000/(width*Math.max(10,e.timeStamp-down.time)),-8,8);
          down.last=e.clientX;down.time=e.timeStamp;request();
        }
      }else if(e.pointerType==='mouse'&&!less.matches){
        tx=(.5-(e.clientY-box.top)/box.height)*6;
        ty=((e.clientX-box.left)/box.width-.5)*10;
        request();
      }
    });
    function resetTilt(){tx=ty=0;request()}
    function release(e){
      if(!down||e.pointerId!==down.id)return;
      const start=down;down=null;
      if(!start.drag)return;
      stack.classList.remove('dragging');
      const dx=e.clientX-start.x;
      if(e.timeStamp-start.time>100)velocity=0;
      let target=Math.round(position);
      if(e.type==='pointerup'){
        if(Math.abs(dx)>stack.offsetWidth*.1||Math.abs(velocity)>1.65){
          target=Math.round(start.start)-Math.sign(dx)*Math.max(1,Math.round(Math.abs(position-start.start)));
        }
      }else velocity=0;
      activate(target);
      if(stack.hasPointerCapture(e.pointerId))stack.releasePointerCapture(e.pointerId);
    }
    for(const k of ['pointerup','pointercancel','lostpointercapture'])stack.addEventListener(k,release);
    stack.addEventListener('pointerleave',resetTilt);
    stack.addEventListener('dragstart',e=>e.preventDefault());
    stack.addEventListener('click',e=>{
      if(skipClick&&e.detail!==0){e.preventDefault();skipClick=false;return}
      const card=e.target.closest('.paper-print');
      if(!card||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      if(card!==items[wrap(cursor)]){
        e.preventDefault();
        const offset=Number(card.dataset.offset);
        activate(cursor+(offset||1));
      }
    });
    less.addEventListener('change',request);
    resolve(true);
  }
  const deck=$('[data-deck]');
  if(deck)projectDeck(deck);
})();

// Silently preview the actual press footage. Each chapter link starts the
// foreground player at its own cue. Allow the poster to stand on slow links.
(() => {
  const stage=document.querySelector('.process-film');
  if(!stage)return;
  const player=stage.querySelector('.press-film');
  const clock=stage.querySelector('.press-clock');
  const toggle=stage.querySelector('.press-toggle');
  const chapters=Array.from(stage.querySelectorAll('.press-chapters button'));
  const starts=chapters.map(b=>Number(b.dataset.time));
  const less=matchMedia('(prefers-reduced-motion: reduce)');
  let blocked=false,onScreen=false,requested=false,started=false;
  let allow=!less.matches&&!navigator.connection?.saveData, tick=0;
  function paint(){
    const t=player.currentTime;
    clock.textContent='00:'+String(Math.floor(t)).padStart(2,'0');
    for(const [i,b] of chapters.entries()){
      const finish=starts[i+1]||20;
      const elapsed=Math.max(0,Math.min(1,(t-starts[i])/(finish-starts[i])));
      b.classList.toggle('current',t>=starts[i]&&t<finish);
      b.style.setProperty('--chapter',elapsed);
    }
  }
  function frame(){tick=0;paint();if(!player.paused&&onScreen&&!blocked)tick=requestAnimationFrame(frame)}
  function status(){
    const live=!player.paused;
    toggle.classList.toggle('paused',!live);
    toggle.setAttribute('aria-label',live?'Pause workshop preview':player.ended?'Replay workshop preview':'Play workshop preview');
    if(!tick)frame();
  }
  let playRequest=0;
  async function sync(){
    const request=++playRequest;
    if(blocked||document.hidden||!onScreen||!allow){player.pause();return}
    if(player.ended&&!requested){allow=false;return}
    if(!player.paused)return;
    const src=await studioReel();
    if(request!==playRequest || blocked || document.hidden || !onScreen || !allow)return;
    if(player.src!==src)player.src=src;
    player.muted=true;
    player.play().then(()=>{started=true;requested=false}).catch(()=>status());
  }
  player.addEventListener('play',status);
  player.addEventListener('pause',status);
  player.addEventListener('ended',()=>{allow=false;requested=false;status()});
  player.addEventListener('error',()=>{toggle.hidden=true;clock.hidden=true});
  toggle.addEventListener('click',()=>{
    allow=player.paused;requested=allow;
    if(player.ended&&allow)player.currentTime=0;
    if(allow)onScreen=true;
    sync();
  });
  new IntersectionObserver(([entry])=>{
    onScreen=entry.intersectionRatio>=.23;
    if(!started && document.querySelector('.motion-paused'))allow=false;
    sync();
  },{threshold:[0,.23,.65]}).observe(stage);
  const setBlocked=()=>{
    blocked=Boolean(document.querySelector('.film-modal[open],.site-head.is-open'));
    sync();
  };
  document.addEventListener('reel',e=>{blocked=e.detail||Boolean(document.querySelector('.site-head.is-open'));sync()});
  document.addEventListener('menu-visibility',setBlocked);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  window.addEventListener('pagehide',()=>{++playRequest;player.pause()});
  less.addEventListener('change',()=>{if(less.matches){allow=false;sync()}});
  document.querySelector('.play-motion')?.addEventListener('click',e=>{
    if(!started)allow=!e.currentTarget.classList.contains('paused')&&!navigator.connection?.saveData;
  });
  if(location.hash==='#reel'&&less.matches)allow=false;
  paint();
})();
