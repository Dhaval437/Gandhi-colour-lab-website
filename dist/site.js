'use strict';

const select = (query, parent = document) => parent.querySelector(query);
const all = (query, parent = document) => [...parent.querySelectorAll(query)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const parameters = new URLSearchParams(location.search);

function navigation() {
  const head = select('.site-head');
  const toggle = select('.menu-toggle');
  const sheet = select('#mobile-menu');
  function setOpen(open) {
    head.classList.toggle('is-open',open);
    sheet.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    select('main').inert = open;
    select('footer').inert = open;
    document.dispatchEvent(new CustomEvent('menu-visibility',{detail:open}));
    if (open) select('a',sheet).focus({preventScroll:true});
    else toggle.focus({preventScroll:true});
  }
  toggle.addEventListener('click',()=>setOpen(sheet.hidden));
  head.addEventListener('keydown',event=>{
    if(sheet.hidden) return;
    if(event.key==='Escape') setOpen(false);
    if(event.key==='Tab'){
      const first=select('.brand',head);
      const last=all('a',sheet).at(-1);
      if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus()}
      if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus()}
    }
  });
  matchMedia('(min-width:981px)').addEventListener('change',e=>{if(e.matches&&!sheet.hidden) setOpen(false)});
  window.addEventListener('pageshow',()=>{if(!sheet.hidden) setOpen(false)});
}

function transitions() {
  const targets=all('[data-reveal]');
  if('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer=new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if(!entry.isIntersecting) continue;
        entry.target.classList.add('arrived');
        observer.unobserve(entry.target);
      }
    },{rootMargin:'0px 0px 0px 0px'});
    for (const el of targets) {
      if(el.getBoundingClientRect().top<innerHeight) el.classList.add('arrived');
      else observer.observe(el);
    }
    document.documentElement.classList.add('animating');
    document.addEventListener('focusin',event=>event.target.closest('[data-reveal]')?.classList.add('arrived'));
  }
  const depth = all('[data-depth]');
  if (depth.length) {
    let rendering=false;
    function update() {
      rendering=false;
      for(const img of depth){
        const bounds=img.parentElement.getBoundingClientRect();
        if(bounds.top>=innerHeight || bounds.bottom<=0)continue;
        const progress=(innerHeight-bounds.top)/(innerHeight+bounds.height);
        img.style.transform=reducedMotion.matches?'none':`translate3d(0,${(progress-.5)*13}%,0)`;
      }
    }
    function queue() {
      if (!rendering) { rendering=true;requestAnimationFrame(update) }
    }
    window.addEventListener('scroll',queue,{passive:true});
    window.addEventListener('resize',queue);
    reducedMotion.addEventListener('change',queue);
    update();
  }
  const caseCover=select('[data-main-photo]');
  let departing=null;
  function shareLink(origin){
    const tile=select('.tile-image,.next-image,span',origin);
    if(!tile)return;
    if(departing && tile!==departing)departing.style.viewTransitionName='';
    if(caseCover)caseCover.style.viewTransitionName='none';
    departing=tile;
    tile.style.viewTransitionName='work-image';
    origin.classList.add('turning-page');
    origin.closest('.project')?.classList.add('arrived');
  }
  function clear(){
    if(departing){
      departing.style.viewTransitionName='';
      departing.closest('a')?.classList.remove('turning-page');
      departing=null;
    }
    if(caseCover)caseCover.style.viewTransitionName='';
  }
  function pick(url) {
    if(!url)return;
    const links=all('.project a,.next-work a,.paper-print').filter(a=>a.href===url&&!a.hidden&&a.getAttribute('aria-hidden')!=='true');
    return links.find(a=>a===document.activeElement)||links.find(a=>{
      const r=a.getBoundingClientRect();
      return r.bottom>0&&r.top<innerHeight;
    });
  }
  if('onpageswap' in window){
    document.addEventListener('click',event=>{
      if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0||reducedMotion.matches)return;
      const origin=event.target.closest('.project a,.next-work a,.paper-print');
      if(origin){
        const links=all('.project a,.next-work a,.paper-print');
        if(location.protocol!=='file:') history.replaceState({...history.state,printIndex:links.indexOf(origin)},'');
        shareLink(origin);
      }
    });
    window.addEventListener('pageswap',event=>{
      if(event.viewTransition)event.viewTransition.ready.catch(()=>{});
      if(reducedMotion.matches)event.viewTransition?.skipTransition();
      if(!event.viewTransition||reducedMotion.matches){clear();return}
      const origin=pick(event.activation?.entry?.url);
      if(origin&&!departing)shareLink(origin);
      event.viewTransition.finished.then(clear,clear);
    });
    window.addEventListener('pagereveal',event=>{
      if(event.viewTransition)event.viewTransition.ready.catch(()=>{});
      if(reducedMotion.matches)event.viewTransition?.skipTransition();
      if(!event.viewTransition||reducedMotion.matches){clear();return}
      const source=window.navigation?.activation?.from?.url;
      const stored=Number.isInteger(history.state?.printIndex)?all('.project a,.next-work a,.paper-print')[history.state.printIndex]:null;
      const origin=(stored&&(!source||stored.href===source))?stored:(!caseCover&&pick(source));
      if(origin)shareLink(origin);
      event.viewTransition.finished.then(clear,clear);
    });
  }
}

function modal(dialog) {
  select('[data-dismiss]',dialog).addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()});
}
// Pages can return the whole MP4 to a range request. Use one verified
// in-memory copy for the backdrop and the dialog so every cue is seekable.
// Nothing is requested until the film is viewed or explicitly opened.
const studioReel = (() => {
  let pending;
  return () => {
    if (pending) return pending;
    const source = select('.film-modal video source');
    const direct = source.src;
    if (!window.fetch || !URL.createObjectURL) return Promise.resolve(direct);
    pending = fetch(direct, {
      mode:'same-origin', credentials:'omit', redirect:'error', integrity:source.dataset.digest
    }).then(async response=>{
      if (!response.ok || !response.headers.get('content-type')?.startsWith('video/mp4')) {
        throw new Error('Studio film unavailable');
      }
      return URL.createObjectURL(await response.blob());
    }).catch(()=>{
      pending = null;
      return direct; // Keep native playback on browsers without object URL support.
    });
    return pending;
  };
})();

function filmPlayer() {
  const dialog=select('.film-modal');
  if(!dialog) return;
  const video=select('video',dialog);
  const label=select('[data-clip]',dialog);
  const clips=[[0,'Large-format printing'],[3.8,'Cutting reflective vinyl'],[10.1,'RKC roadside panels'],[12.6,'Wari procession standees'],[14.87,'Ganesh procession standees']];
  modal(dialog);
  const chapter = time=>clips.findLast(([at])=>at<=time)?.[1] || clips[0][1];
  let generation=0;
  all('[data-film]').forEach(btn=>btn.addEventListener('click',async()=>{
    const request=++generation;
    const cue=Number(btn.dataset.time)||0;
    document.dispatchEvent(new CustomEvent('reel',{detail:true}));
    dialog.showModal();
    label.textContent='Loading · '+chapter(cue);
    video.controls=false;
    const src=await studioReel();
    if(!dialog.open || request!==generation) return;
    if(video.src!==src)video.src=src;
    const seek=()=>{
      if(!dialog.open || request!==generation)return;
      video.controls=true;
      video.currentTime=cue;
      label.textContent=chapter(cue);
    };
    if(video.readyState>=1)seek();
    else video.addEventListener('loadedmetadata',seek,{once:true});
    video.play().catch(()=>{
      if(dialog.open && request===generation) video.controls=true;
    });
  }));
  video.addEventListener('timeupdate',()=>{
    if(dialog.open && video.controls)label.textContent=chapter(video.currentTime);
  });
  video.addEventListener('error',()=>{
    label.textContent='Please reopen the film to try again.';
    video.controls=true;
  });
  dialog.addEventListener('close',()=>{
    ++generation;
    video.pause();
    document.dispatchEvent(new CustomEvent('reel',{detail:false}));
  });
}

function accordion() {
  const services=all('.service');
  if(!services.length) return;
  const search=select('#service-find');
  const empty=select('#service-empty');
  const stage=select('.catalogue-visuals, .service-sampler');
  const film=select('.strip-track');
  const cells=stage?all('[data-visual]',stage):[];
  const showPicture=id=>{
    if (!stage) return;
    const index=cells.findIndex(el=>el.dataset.visual===id);
    if(index<0||cells[index].classList.contains('current'))return;
    cells.forEach(el=>{
      el.classList.toggle('current',el.dataset.visual===id);
      el.setAttribute('aria-hidden',String(el.dataset.visual!==id));
    });
    if(film){
      film.style.setProperty('--frame',String(index));
      select('figcaption span',stage).textContent=cells[index].dataset.short;
      select('figcaption span:last-child',stage).textContent=String(index+1).padStart(2,'0')+' / '+String(cells.length).padStart(2,'0');
    }
  };
  let cue=0;
  function restoreSample(){
    clearTimeout(cue);
    const opened=services.find(entry=>entry.open);
    if(opened)showPicture(opened.dataset.service);
  }
  const directory=select('.service-directory');
  directory.addEventListener('pointerleave',restoreSample);
  directory.addEventListener('focusout',e=>{if(!directory.contains(e.relatedTarget))restoreSample()});
  for(const entry of services){
    const trigger=select('summary',entry);
    trigger.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse'||innerWidth<=760)return;
      clearTimeout(cue);
      cue=setTimeout(()=>showPicture(entry.dataset.service),65);
    });
    trigger.addEventListener('pointerleave',()=>clearTimeout(cue));
    trigger.addEventListener('focus',()=>{
      if(trigger.matches(':focus-visible'))showPicture(entry.dataset.service);
    });
    entry.addEventListener('toggle',()=>{
      clearTimeout(cue);
      if(!entry.open) return;
      services.forEach(other=>{if(other!==entry) other.open=false});
      showPicture(entry.dataset.service);
      if(stage)compactPicture(entry);
    });
  }
  function compactPicture(entry){
    if(!entry||!stage||!matchMedia('(max-width:760px)').matches||select('.service-example',entry))return;
    const source=select('[data-visual="'+entry.dataset.service+'"]',stage);
    if(!source)return;
    const item=source.cloneNode(true);
    item.className='service-example';
    item.removeAttribute('aria-hidden');
    item.removeAttribute('data-visual');
    item.removeAttribute('data-short');
    if(entry.dataset.service==='ai')item.classList.add('art-sample');
    select('.service-inner',entry).prepend(item);
  }
  matchMedia('(max-width:760px)').addEventListener('change',()=>compactPicture(services.find(d=>d.open)));
  if(!search)return;
  const status=select('#service-found');
  const reset=select('#reset-service');
  function filter() {
    const term=search.value.toLowerCase().trim();
    const synonyms={photo:'photo framing picture passport restoration retouching album',laser:'acrylic cutting cnc engraving signs name plate laser barcodes',print:'cards paper invitation business pamphlet flyers documents',technical:'maps copies scans engineering cad plan architecture',gifts:'photo gifts sublimation tshirt merch t shirt',signage:'billboard nameplate hoarding lightbox banner shop signage stickers flex boards',ai:'ai for organisations workflow artificial intelligence office automation data business', '3d':'3-d 3 d printing miniature 3d printing model prototype'};
    const matches=services.filter(el=>{
      const haystack=el.textContent.toLowerCase()+' '+synonyms[el.dataset.service];
      el.hidden=!term.split(/\s+/).every(word=>word==='ai'?el.dataset.service==='ai':haystack.includes(word));
      if(el.hidden) el.open=false;
      return !el.hidden;
    });
    empty.hidden=matches.length!==0;
    reset.hidden=term.length===0;
    status.textContent=term.length?`${matches.length} ${matches.length===1?'service':'services'} found`:'';
    if(matches.length===1) matches[0].open=true;
    if(!matches.some(el=>el.open))showPicture(matches[0]?.dataset.service||'photo');
  }
  function goToService() {
    const entry=services.find(el=>'#'+el.id===location.hash);
    if(!entry) return;
    search.value='';filter();
    entry.open=true;
    showPicture(entry.dataset.service);
    requestAnimationFrame(()=>entry.scrollIntoView({block:'start',behavior:'instant'}));
  }
  search.addEventListener('input', filter);
  reset.addEventListener('click',()=>{search.value='';filter();search.focus()});
  window.addEventListener('hashchange',goToService);
  goToService();
}

navigation();
transitions();
filmPlayer();
accordion();

function archive() {
  const collection=select('.all-projects');
  if(!collection)return;
  const search=select('#work-find');
  const searchRow=select('#work-search');
  const searchButton=select('#toggle-search');
  const filters=all('[data-filter]');
  const cards=all('.project',collection);
  const views=all('button[data-layout]');
  let category=filters.find(f=>f.dataset.filter===parameters.get('category'))?.dataset.filter||'All';
  let view=parameters.get('view')==='list'?'list':'grid';
  search.value=parameters.get('q')?.slice(0,90)||'';
  function showSearch(open) {
    searchButton.setAttribute('aria-expanded',String(open));
    searchRow.hidden=!open;
    if(open) search.focus({preventScroll:true});
    else { search.value='';searchButton.focus({preventScroll:true}) }
  }
  function apply(refresh=false) {
    const query=search.value.trim().toLowerCase();
    const previous=new Map();
    const animate=refresh&&!reducedMotion.matches;
    if(animate) {
      for(const card of cards) {
        if(card.hidden)continue;
        const img=select('.tile-image',card);
        const rect=img.getBoundingClientRect();
        if(rect.bottom>0&&rect.top<innerHeight)previous.set(card,rect);
        for(const running of img.getAnimations())running.cancel();
      }
    }
    for(const item of views) item.setAttribute('aria-pressed',String(item.dataset.layout===view));
    for(const item of filters) item.setAttribute('aria-pressed',String(item.dataset.filter===category));
    collection.dataset.layout=view;
    let count=0;
    for(const card of cards) {
      const visible=(category==='All'||card.dataset.cat===category)&&query.split(/\s+/).every(term=>card.dataset.keywords.includes(term));
      card.hidden=!visible;
      if(visible) count++;
    }
    select('#count').textContent=`${count} ${count===1?'project':'projects'}`;
    select('#no-work').hidden=count>0;
    collection.dispatchEvent(new Event('collection-change'));
    if (!refresh) return;
    if(animate){
      let n=0;
      const ease='cubic-bezier(.18,.75,.15,1)';
      for(const card of cards){
        if(card.hidden)continue;
        const img=select('.tile-image',card);
        const next=img.getBoundingClientRect();
        if(next.bottom<0||next.top>innerHeight)continue;
        card.classList.add('arrived');
        const prior=previous.get(card);
        if(prior && prior.width && next.width) {
          const x=prior.left-next.left,y=prior.top-next.top;
          const sx=prior.width/next.width,sy=prior.height/next.height;
          if(Math.abs(x)+Math.abs(y)+Math.abs(1-sx)>.01)
            img.animate([{transform:`translate(${x}px,${y}px) scale(${sx},${sy})`,transformOrigin:'0 0'},{transform:'none',transformOrigin:'0 0'}],{duration:490,easing:ease});
        }else img.animate([{opacity:0,transform:'translateY(20px) scale(.973)'},{opacity:1,transform:'none'}],{duration:465,delay:Math.min(n,5)*47,fill:'backwards',easing:ease});
        select('.tile-caption',card).animate([{opacity:.1,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:350,delay:n*36,fill:'backwards',easing:ease});
        n++;
      }
    }
    if(location.protocol!=='file:') {
      const url=new URL(location.href);
      for(const [key,value] of Object.entries({category:category==='All'?'':category,view:view==='grid'?'':view,q:search.value.trim()})) {
        if(value) url.searchParams.set(key,value);
        else url.searchParams.delete(key);
      }
      history.replaceState(history.state,'',url);
    }
  }
  for(const btn of filters)btn.addEventListener('click',()=>{category=btn.dataset.filter;apply(true)});
  for(const btn of views)btn.addEventListener('click',()=>{view=btn.dataset.layout;apply(true)});
  searchButton.addEventListener('click',()=>{showSearch(searchRow.hidden);apply(true)});
  select('#close-search').addEventListener('click',()=>{showSearch(false);apply(true)});
  select('#reset-work').addEventListener('click',()=>{category='All';showSearch(false);apply(true);filters[0].focus()});
  search.addEventListener('input',()=>apply(true));
  search.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();showSearch(false);apply(true)}});
  if(search.value) showSearch(true);
  apply();
}

function pictureViewer() {
  const dialog=select('.viewer');
  if(!dialog)return;
  const pictures=all('[data-photo]');
  const image=select('.photo-full',dialog);
  const stage=select('.photo-stage',dialog);
  const zoom=select('[data-zoom]',dialog);
  const count=select('.photo-count',dialog);
  const label=select('[data-photo-name]',dialog);
  const clamp=(amount,limit)=>Math.max(-limit,Math.min(limit,amount));
  let showing=0, scale=1, x=0, y=0, hand=null, anim=null;
  let rangeX=0,rangeY=0;
  const zoomed=()=>scale>1;
  // Bound movement to the visible, fitted photograph, excluding letterbox space.
  function measure(){
    const w=stage.clientWidth,h=stage.clientHeight;
    const fit=image.naturalWidth?Math.min(w/image.naturalWidth,h/image.naturalHeight):0;
    rangeX=Math.max(0,(image.naturalWidth*fit*scale-w)/2);
    rangeY=Math.max(0,(image.naturalHeight*fit*scale-h)/2);
  }
  function pan(px,py){
    x=clamp(px,rangeX);
    y=clamp(py,rangeY);
    image.style.transform=`translate3d(${x}px,${y}px,0) scale(${scale})`;
  }
  function magnify(on,event){
    scale=on?(stage.clientWidth<620?2.7:2.15):1;
    dialog.classList.toggle('zoomed',on);
    zoom.setAttribute('aria-label',on?'Zoom out':'Zoom in');
    zoom.title=on?'Zoom out (−)':'Zoom in (+)';
    stage.title=on?'Drag to move · Click to zoom out':'Click to zoom in';
    measure();
    const rect=stage.getBoundingClientRect();
    // Prioritise the selected point, whilst keeping the edge of the print in frame.
    const px=on&&event?rect.left+rect.width/2-event.clientX:0;
    const py=on&&event?rect.top+rect.height/2-event.clientY:0;
    pan(px*scale,py*scale);
  }
  function endDrag(){
    stage.classList.remove('panning');
    if(hand&&stage.hasPointerCapture(hand.id))stage.releasePointerCapture(hand.id);
    hand=null;
  }
  function show(at,dir=0) {
    endDrag();
    anim?.cancel();
    stage.classList.add('swapping');
    showing=(at+pictures.length)%pictures.length;
    const original=select('img',pictures[showing]);
    image.alt=original.alt;
    image.src=original.src;
    magnify(false);
    label.textContent=(original.getAttribute('src')?.startsWith('media/feature-')?'Studio visualisation · ':'')+original.alt;
    if(count)count.textContent=String(showing+1).padStart(2,'0')+' / '+String(pictures.length).padStart(2,'0');
    // Flush the reset before permitting another zoom on the new photograph.
    stage.getBoundingClientRect();
    stage.classList.remove('swapping');
    if(!reducedMotion.matches && dir){
      anim=stage.animate([
        {opacity:.17,transform:`translateX(${dir*3}%)`},
        {opacity:1,transform:'translateX(0)'}
      ],{duration:410,easing:'cubic-bezier(.16,.78,.21,1)'});
    }
  }
  modal(dialog);
  const refit=()=>{if(dialog.open&&zoomed()){measure();pan(x,y)}};
  image.addEventListener('load',refit);
  new ResizeObserver(refit).observe(stage);
  for(const btn of pictures)btn.addEventListener('click',()=>{
    show(Number(btn.dataset.photo));
    dialog.showModal();
  });
  const change=dir=>{if(pictures.length>1)show(showing+dir,dir)};
  all('[data-picture]',dialog).forEach(btn=>btn.addEventListener('click',()=>change(Number(btn.dataset.picture))));
  zoom.addEventListener('click',()=>magnify(!zoomed()));
  dialog.addEventListener('close',()=>{endDrag();magnify(false);anim?.cancel()});
  dialog.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const key=e.key;
    if(['+','=','-','0'].includes(key)){e.preventDefault();magnify(key==='+'||key==='=');return}
    if(!key.startsWith('Arrow'))return;
    const horizontal=key==='ArrowLeft'||key==='ArrowRight';
    const sign=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
    if(zoomed()){
      e.preventDefault();
      pan(x-(horizontal?sign*stage.clientWidth*.15:0),y-(horizontal?0:sign*stage.clientHeight*.15));
    }else if(horizontal){e.preventDefault();change(sign)}
  });
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||hand)return;
    hand={x:e.clientX,y:e.clientY,ox:x,oy:y,id:e.pointerId,moved:false};
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    if(hand?.id!==e.pointerId)return;
    const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
    hand.moved=hand.moved||Math.hypot(dx,dy)>6;
    if(zoomed()&&hand.moved){
      stage.classList.add('panning');
      pan(hand.ox+dx,hand.oy+dy);
    }
  });
  stage.addEventListener('pointerup',e=>{
    if(hand?.id!==e.pointerId)return;
    const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
    const tap=!hand.moved&&Math.hypot(dx,dy)<9;
    endDrag();
    if(tap)magnify(!zoomed(),e);
    else if(!zoomed()&&Math.abs(dx)>47&&Math.abs(dx)>Math.abs(dy)*1.3)change(-Math.sign(dx));
  });
  for(const k of ['pointercancel','lostpointercapture'])stage.addEventListener(k,e=>{
    if(e.pointerId===hand?.id)endDrag();
  });
}
function examples() {
  const group=all('[data-example]');
  const panels=all('.example');
  for(const tab of group)tab.addEventListener('click',()=>{
    group.forEach(btn=>btn.setAttribute('aria-pressed',String(tab===btn)));
    panels.forEach((panel,i)=>panel.hidden=i!==Number(tab.dataset.example));
  });
}

function projectBrief() {
  const form=select('#brief');
  if(!form)return;
  const {customer,company,details,project,service}=form.elements;
  const draft=select('#draft');
  const validOption=(field,key)=>[...field.options].some(opt=>opt.value===key&&key);
  const descriptor=select('#reference-field');
  const addRef=select('#include-reference');
  addRef.addEventListener('click',()=>{
    descriptor.hidden=false;
    addRef.hidden=true;
    project.focus({preventScroll:true});
  });
  if(validOption(service,parameters.get('service'))) service.value=parameters.get('service');
  if(validOption(project,parameters.get('project'))) {
    project.value=parameters.get('project');
    descriptor.hidden=false;
    addRef.hidden=true;
    service.value=project.selectedOptions[0].dataset.category;
  }
  project.addEventListener('change',()=>{
    if(project.value)service.value=project.selectedOptions[0].dataset.category;
  });
  service.addEventListener('change',()=>{
    if(project.selectedOptions[0].dataset.category!==service.value)project.value='';
  });
  const copy=select('#copy-brief');
  const status=select('[role=status]',draft);
  const defaultHint=status.textContent;
  const message=select('[data-message]',draft);
  for(const field of [customer,details]){
    field.addEventListener('input',()=>field.setCustomValidity(''));
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    for(const field of [customer,details]) {
      if(!field.value.trim()){
        field.setCustomValidity(field===customer?'Enter your name.':'Add a few details about your project.');
        field.reportValidity();
        return;
      }
    }
    const from=customer.value.trim()+(company.value.trim()?' from '+company.value.trim():'');
    const interests=service.selectedOptions[0].textContent;
    const parts=['Hello Gandhi Colour Lab,','I’m '+from+'.',service.value==='other'?'I’d like help choosing a service.':'I’d like to discuss '+interests+'.'];
    if(project.value)parts.push('Project reference: '+project.selectedOptions[0].textContent);
    parts.push('',details.value.trim());
    const text=parts.join('\n');
    message.textContent=text;
    select('#whatsapp').href='https://wa.me/918686467575?text='+encodeURIComponent(text);
    const email=select('a[href^="mailto:"]',select('.contact-ways')).href;
    select('#compose').href=email+'?subject='+encodeURIComponent('Project enquiry — '+interests)+'&body='+encodeURIComponent(text);
    select('span',copy).textContent='Copy text';
    status.textContent=defaultHint;
    form.hidden=true;
    draft.hidden=false;
    select('h2',draft).focus({preventScroll:true});
    requestAnimationFrame(()=>draft.closest('.brief-area').scrollIntoView({block:'start'}));
  });
  select('#edit-brief').addEventListener('click',()=>{
    form.hidden=false;draft.hidden=true;
    details.focus();
  });
  copy.addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(message.textContent);
      select('span',copy).textContent='Copied';
      status.textContent='Your enquiry has been copied.';
    }catch{
      const range=document.createRange();
      range.selectNodeContents(message);
      const selection=window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      status.textContent='The text is selected. Use Copy on your device.';
    }
  });
}
archive();
pictureViewer();
examples();
projectBrief();
