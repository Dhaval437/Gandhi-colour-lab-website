'use strict';
const frame=document.querySelector('iframe');
const result=document.querySelector('#result');
const output=document.querySelector('#out');
let ok=0,fail=0,contexts=0,doc,win;
const failures=[];
const print=t=>output.textContent+=t+'\n';
const test=(pass,t)=>{
  if(pass) {ok++;return}
  fail++;
  failures.push(t);
  if(fail<36)print('FAIL '+t);
};
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
const el=s=>doc.querySelector(s);
const all=s=>Array.from(doc.querySelectorAll(s));
const click=s=>el(s).click();
const input=(s,value)=>{el(s).value=value;el(s).dispatchEvent(new Event('input',{bubbles:true}))};
const key=(s,k)=>el(s).dispatchEvent(new KeyboardEvent('keydown',{key:k,code:k,bubbles:true}));
const scroll=top=>win.scrollTo({top,behavior:'instant'});
async function load(path,w=1280,h=720){
  frame.width=w; frame.height=h;
  const ready=new Promise(resolve=>frame.onload=resolve);
  frame.src=path.replace(/^index\.html/,'/').replace(/^([\w-]+)\.html/,'/$1');
  await ready;
  win=frame.contentWindow;doc=frame.contentDocument;
  win.addEventListener('error',e=>test(false,path+' script '+e.message));
  doc.addEventListener('securitypolicyviolation',e=>test(false,path+' blocked '+e.violatedDirective+' '+e.blockedURI));
  await doc.fonts.ready;
  await tick();
}
function layout(label){
  contexts++;
  const root=doc.documentElement;
  const w=root.clientWidth;
  test(root.scrollWidth<=w+1,label+' horizontal overflow '+root.scrollWidth+' > '+w);
  test(el('main') && all('h1').length===1,label+' page landmarks');
  const excluded='.loose-prints, .paper-print, .process-print, dialog:not([open]), .year-reel,.skip, .sr-only, [hidden]';
  const texts=all('h1,h2,h3,h4,button,summary,a,p,label,address,dt,dd,figcaption');
  const bounds=[];
  for(const node of texts){
    if(node.closest(excluded)) continue;
    const r=node.getBoundingClientRect();
    if(r.width<1||r.height<1)continue;
    if(r.left < -6 || r.right>w+6)bounds.push(node.tagName+' '+node.textContent.trim().slice(0,28));
  }
  test(!bounds.length,label+' text or control offscreen '+bounds.join(' / '));
  if(el('.cover')){
    const a=el('.cover-bar').getBoundingClientRect();
    const b=el('.study-switch').getBoundingClientRect();
    const rights=all('.cover h1 .line');
    const scene=el('.print-proof').getBoundingClientRect();
    const moving=el('.proof-caption').getBoundingClientRect();
    const buttons=el('.cover-links').getBoundingClientRect();
    test(scene.width>175&&scene.height>147,label+' ink sheets collapsed '+Math.round(scene.width));
    test(moving.bottom<b.top+2,label+' ink action and controls '+Math.round(moving.bottom)+' '+Math.round(b.top));
    test(moving.right<w+1&&moving.left>0,label+' ink action offscreen');
    const mobile=scene.left<buttons.left+15;
    if(mobile)test(scene.top+scene.height*.13>=buttons.bottom-5,label+' print overlaps contact controls');
    test(rights.every(line=>line.scrollWidth<=line.clientWidth+2),label+' title clip '+rights.map(l=>l.scrollWidth+'/'+l.clientWidth));
    const info=el('.study-info').getBoundingClientRect();
    test(info.right<=b.left+1,label+' controls overlap');
    const r1=el('.cover-links .button').getBoundingClientRect(),r2=el('.cover-links .reel-button').getBoundingClientRect();
    if(r2.top>r1.bottom)print('Note '+label+' CTA rows');
    if(b.bottom>win.innerHeight+1)print('Note '+label+' controls below fold at '+Math.round(b.bottom));
    test(a.width+1>=b.width+info.width,label+' controls too wide');
  }
  if(el('.case-layout')){
    test(el('.case-heading h1').scrollWidth<=el('.case-heading h1').clientWidth+4,label+' project title width');
  }
}
async function interactions() {
  await load('index.html');
  const pause=el('.play-motion');
  test(el('.kinetic').dataset.mode==='print'&&el('.proof-paper img')?.naturalWidth>0,'kingfisher initialised');
  test(el('.study-name').textContent==='Kingfisher'&&el('.study-total').textContent==='04','four artworks');
  const files=all('.proof-paper img');
  await Promise.all(files.map(img=>img.decode()));
  test(files.length===5&&files.every(img=>img.naturalWidth>0),'all five proof textures load');
  const surface=doc.createElement('canvas');
  const gl=surface.getContext('webgl');
  if(gl){
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const item of files)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,item);
    test(gl.getError()===gl.NO_ERROR,'local texture pack is valid for graphics');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  await tick();
  print('Opening renderer '+(el('.print-proof').classList.contains('dimensional')?'3D mesh':'CSS sheets'));
  if(!pause.classList.contains('paused'))pause.click();
  await wait(100);
  test(pause.classList.contains('paused'),'art pause');
  click('.print-proof');await tick();
  test(el('.print-proof').getAttribute('aria-pressed')==='true'&&el('.proof-caption').textContent.trim()==='Combine inks','separation');
  key('.print-proof','ArrowLeft');await tick();
  test(el('.print-proof').getAttribute('aria-pressed')==='false'&&el('.proof-caption').textContent.trim()==='Separate inks','registration');
  click('[data-turn="1"]');await tick();
  test(el('.study-name').innerText==='Spectrum'&&el('.kinetic.is-ready')&&el('.print-proof').inert,'first paper study after print');
  click('[data-turn="1"]');
  test(el('.study-name').innerText==='Helix','second paper study');
  click('[data-turn="1"]');
  test(el('.study-name').innerText==='Bloom','third paper study');
  click('[data-turn="1"]');
  test(el('.study-name').innerText==='Kingfisher','wrap to kingfisher');
  click('[data-turn="1"]');
  test(el('.study-name').innerText==='Spectrum','first paper study');
  key('.paper-art','ArrowLeft');
  test(el('.kinetic.has-turned'),'keyboard rotation');
  key('.paper-art','Space');await tick();
  test(!pause.classList.contains('paused'),'keyboard motion toggle');
  click('[data-turn="1"]');
  await wait(1650);
  test(el('.study-name').innerText==='Helix','motion transition completed');
  const v=el('.film-modal video');v.muted=true;
  click('[data-film]');
  const start=performance.now();while(v.currentTime<.1 && performance.now()-start<5000)await wait(66);
  test(el('.film-modal').open&&v.currentTime>0&&v.duration>19.85,'studio film playback');
  test(v.seekable.length>0&&v.seekable.end(0)>=19.85,'chapter seeking even on a full response');
  print('Reel '+v.videoWidth+'×'+v.videoHeight+' '+v.duration.toFixed(2)+' s');
  v.currentTime=11.48;await wait(220);
  test(el('[data-clip]').textContent.includes('RKC'),'synchronised film captions');
  click('[data-dismiss]');await tick();
  test(!el('.film-modal').open&&v.paused,'film closes and pauses');
  scroll(el('#reel').getBoundingClientRect().top+win.scrollY);await tick();
  const preview=el('.press-film');
  click('[data-time="10.1"]');await wait(270);
  test(el('.film-modal').open&&v.currentTime>=10&&v.currentTime<13&&preview.paused,'studio reel opens selected chapter and suspends backdrop');
  click('[data-dismiss]');await tick();
  // The small QA iframe may keep autoplay off. Exercise the explicit play
  // control before comparing the two players' lazily assigned sources.
  if(preview.paused)click('.press-toggle');
  const began=performance.now();
  while((preview.paused||!preview.videoWidth)&&performance.now()-began<2200)await wait(50);
  test(!preview.paused&&preview.src===v.src&&v.src.startsWith('blob:'),'shared reel source');
  for(const link of all('.press-chapters button')){
    link.click();await wait(230);
    const cue=Number(link.dataset.time);
    test(!v.paused&&Math.abs(v.currentTime-cue)<1,'direct chapter '+cue);
    click('[data-dismiss]');await tick();
  }
  if(!preview.paused)click('.press-toggle');
  test(preview.paused,'workshop preview pauses');
  for(const entry of all('.home-services .service')){
    entry.querySelector('summary').click();await tick();
    test(entry.open&&el('.service-sampler .current')?.dataset.visual===entry.dataset.service,'desktop filmstrip '+entry.id);
  }
  await load('index.html',390,844);
  for(const entry of all('.home-services .service')){
    entry.querySelector('summary').click();await tick();
    const example=entry.querySelector('.service-example');
    test(entry.open&&example&&win.getComputedStyle(example).display==='block','mobile service '+entry.id);
  }
  await load('work.html',390,844);
  click('.menu-toggle');
  test(!el('#mobile-menu').hidden&&el('main').inert,'mobile navigation opens');
  key('#mobile-menu a','Escape');
  test(el('#mobile-menu').hidden&&!el('main').inert,'mobile navigation closes');
  const projects=all('.all-projects .project a').map(a=>a.getAttribute('href'));
  test(projects.length===19,'19 projects');
  const front=()=>el('.paper-print[aria-hidden=false]');
  const first=front();
  click('[data-deck-step="1"]');
  test(front()!==first&&front().dataset.deskId==='industrial-sign','advance print stack');
  key('.print-stack','ArrowLeft');
  test(front()===first&&front().tabIndex===0,'keyboard returns stack');
  key('.print-stack','End');
  test(el('.deck-readout span').textContent==='19','skip to last print');
  key('.print-stack','Home');
  test(front()===first,'first print');
  for(const f of all('[data-filter]')){
    f.click();const shown=all('.project:not([hidden])');
    test(shown.some(item=>item.querySelector('a').href===front()?.href)&&Number(el('.deck-readout span:last-child').textContent)===shown.length,'print stack matches '+f.dataset.filter);
    test(shown.length>0&&(f.dataset.filter==='All'||shown.every(a=>a.dataset.cat===f.dataset.filter)),'filter '+f.dataset.filter);
  }
  click('[data-filter="All"]');click('button[data-layout="list"]');
  test(el('.all-projects').dataset.layout==='list','list toggle');
  click('#toggle-search');
  input('#work-find','Warkari');
  test(all('.project:not([hidden])').some(n=>n.textContent.includes('Warkari')),'work search');
  input('#work-find','no_such_project_here');
  test(!el('#no-work').hidden&&!front()&&!el('.deck-empty').hidden&&el('[data-deck-step]').disabled,'search empty state and stack');
  click('#reset-work');
  test(all('.project:not([hidden])').length===19&&el('#work-search').hidden,'reset search');
  click('button[data-layout="grid"]');
  test(el('.all-projects').dataset.layout==='grid','grid toggle');
  await load('work-warkari-miniatures.html',390,844);
  click('[data-main-photo]');const image=el('.photo-full').src;
  click('[data-zoom]');
  test(el('.viewer').classList.contains('zoomed')&&el('[data-zoom]').getAttribute('aria-label')==='Zoom out','zoom image');
  key('.viewer','ArrowRight');
  test(el('.photo-full').src===image,'zoomed pan keeps photo');
  key('.viewer','0');
  test(!el('.viewer').classList.contains('zoomed'),'keyboard resets zoom');
  key('.viewer','ArrowRight');
  test(el('.viewer').open&&el('.photo-full').src!==image,'next expanded picture');
  click('[data-zoom]');
  click('[data-picture="-1"]');
  test(!el('.viewer').classList.contains('zoomed'),'previous resets zoom');
  test(el('.photo-full').src===image,'return to first picture');
  click('[data-dismiss]');
  test(!el('.viewer').open,'close picture');
  await load('services.html#service-3d',1366,768);
  test(el('#service-3d').open&&el('.service-visual.current').dataset.visual==='3d','service deep link');
  input('#service-find','AI');await tick();
  test(all('.service:not([hidden])').length===1&&el('#service-ai').open,'AI service search');
  input('#service-find','laser');await tick();
  test(el('#service-laser').open&&!el('#service-ai').open,'laser service search');
  input('#service-find','q9q9q9');
  test(!el('#service-empty').hidden,'service empty state');
  click('#reset-service');await tick();
  for(const entry of all('.service')){
    el('#'+entry.id+' summary').click();
    await tick();
    test(entry.open&&all('.service[open]').length===1&&el('.service-visual.current').dataset.visual===entry.dataset.service,'accordion '+entry.id);
  }
  for(const entry of all('[data-example]')){
    entry.click();
    test(!all('.example')[+entry.dataset.example].hidden&&all('.example:not([hidden])').length===1,'workflow '+entry.dataset.example);
  }
  for(const [w,h] of [[1366,768],[390,844],[320,640]]){
    await load('services.html',w,h);await wait(120);
    const area=el('.print-story'),story=el('.print-sticky');
    print('Print sequence '+w+' '+(area.classList.contains('tracked')?'scroll and buttons':'buttons'));
    for(const [i,b] of all('[data-step-btn]').entries()){
      if(area.classList.contains('tracked'))scroll(area.getBoundingClientRect().top+win.scrollY+(area.offsetHeight-story.offsetHeight)*[.065,.5,.935][i]);
      else b.click();
      await tick();await tick();
      test(b.getAttribute('aria-pressed')==='true'&&el('[data-step][aria-hidden=false]').dataset.step===String(i),'stage '+i+' on '+w);
      const control=el('.paint-window input');
      test(control.disabled===(i!==1),'paint is reachable only on stage two '+w);
      if(i===1){
        input('.paint-window input','37');await tick();
        test(el('.paint-window').style.getPropertyValue('--colour')==='37%'&&control.getAttribute('aria-valuetext')==='37% in colour','manually revealing paint '+w);
      }
      test(el('[data-step-caption][aria-hidden=false]').dataset.stepCaption===String(i),'stage caption '+w+' '+i);
    }
  }
  await load('studio.html');
  click('[data-photo]');click('[data-zoom]');
  test(el('.viewer').open&&el('.viewer').classList.contains('zoomed')&&el('.photo-full').src.includes('official-team.webp'),'full team zoom');
  click('[data-dismiss]');
  for(const [index,li] of all('[data-milestone]').entries()){
    scroll(win.scrollY+li.getBoundingClientRect().top+li.getBoundingClientRect().height*.28-win.innerHeight*.47);
    await tick();await tick();
    test(li.classList.contains('lit'),'milestone '+index);
  }
  await load('industry.html');
  for(const [i,a] of all('[data-application]').entries()){
    a.focus({preventScroll:true});
    test(a.classList.contains('lit')&&el('[data-application-photo][aria-hidden=false]').dataset.applicationPhoto===String(i),'industry link '+i);
  }
  await load('contact.html?project=warkari-miniatures',390,844);
  const form=el('#brief');
  test(!form.checkValidity(),'blank form prevented');
  test(el('[name=service]').value==='3d'&&!el('#reference-field').hidden,'project-linked enquiry');
  input('[name=customer]','Studio Test');
  input('[name=company]','Sample & Co.');
  input('[name=details]','Two pieces, 18 cm. कृपया रंग सांगा. <print> & mount');
  form.requestSubmit();await tick();
  test(!el('#draft').hidden&&form.hidden,'review draft');
  const text=el('[data-message]').textContent;
  test(!el('[data-message] print')&&text.includes('Warkari miniatures')&&text.includes('<print>'),'escaped draft and project name');
  test(new URL(el('#whatsapp').href).searchParams.get('text')===text,'WhatsApp text round trips');
  test(el('#compose').href.startsWith('mailto:gclphaltan@gmail.com?')&&new URL(el('#compose').href).searchParams.get('body')===text,'email text round trips');
  click('#edit-brief');
  test(!form.hidden&&el('[name=details]').value.includes('18 cm'),'edit preserves brief');
  await load('contact.html?service=industry');
  test(el('[name=service]').value==='industry','industry deep link');
  click('#include-reference');
  test(!el('#reference-field').hidden&&el('#include-reference').hidden,'manual reference field');
  const menu=el('[name=project]');
  for(const opt of Array.from(menu.options).slice(1)){
    menu.value=opt.value;
    menu.dispatchEvent(new Event('change',{bubbles:true}));
    test(el('[name=service]').value===opt.dataset.category && !!opt.dataset.category, 'reference '+opt.value);
  }
  print('Interactions complete. No messages sent.');
  return projects;
}
async function run(){
  await tick();
  if(location.search.includes('motion')) {
    await load('index.html#spectrum',1440,900);
    frame.style.transform='scale(.45)';
    frame.style.top='40%';
    await wait(1750);
    const scene=el('.paper-art'),ctx=scene.getContext('2d');
    const r=scene.getBoundingClientRect();
    print('Canvas backing and displayed CSS sizes '+[scene.width,scene.height,Math.round(r.width),Math.round(r.height)].join(' / '));
    const pace=async(ms)=>{
      const begin=performance.now();let prev=begin, times=[];
      while(performance.now()-begin<ms){
        await new Promise(r=>win.requestAnimationFrame(r));
        const now=performance.now();
        times.push(now-prev);prev=now;
      }
      times.sort((a,b)=>a-b);
      return 'RAF '+Math.round(times.length*1000/(performance.now()-begin))+' per second, p95 '+Math.ceil(times[Math.floor(times.length*.95)])+' ms';
    };
    print('Idle motion '+await pace(2000));
    click('[data-turn="1"]');
    print('Changing sheets '+await pace(1570));
    test(el('.study-name').innerText==='Helix','morph');
    const pixelTest=()=>{
      const len=scene.width;
      const edges=[[0,0,len,1],[0,0,1,len],[0,len-1,len,1],[len-1,0,1,len]];
      return edges.every(box=>!ctx.getImageData(...box).data.some((n,i)=>i%4===3&&n>20));
    };
    for(let i=0;i<4;i++){
      click('[data-turn="1"]');
      await wait(1670);
      const study=el('.study-name').innerText;
      test(study===['Bloom','Kingfisher','Spectrum','Helix'][i],study+' transition '+i);
      if(study==='Kingfisher'){
        test(!el('.print-proof').inert&&el('.art-view').inert,'interactive print receives focus');
        click('.print-proof');await wait(880);
        test(el('.print-proof').getAttribute('aria-pressed')==='true','animated separation');
        click('.print-proof');await wait(780);
        test(el('.print-proof').getAttribute('aria-pressed')==='false','animated registration');
      }else test(pixelTest(),study+' art outside canvas');
    }
    const shot=()=>{
      const d=ctx.getImageData(scene.width/2-70,scene.height/2-180,120,120).data;
      return d.reduce((s,v,i)=>(s+v*(i%513))%123456789,0);
    };
    click('.play-motion');
    await wait(200);
    const before=shot();
    await wait(160);
    test(shot()===before,'pause holds position');
    click('.play-motion');
    await wait(420);
    test(shot()!==before,'resume after pause');
    scroll(win.innerHeight*2);
    await wait(200);
    const left=shot();await wait(200);
    test(shot()===left,'suspended offscreen');
    scroll(0);await wait(390);
    test(shot()!==left,'resume from scroll');
    print('Animation and suspension checks complete');
    result.textContent='Finished · '+ok+' passed · '+fail+' failed';
    frame.remove();return;
  }
  const projects=await interactions();
  const sizes=[[320,640],[360,740],[375,667],[390,844],[428,926],[540,820],[699,924],[700,914],[760,1024],[768,1024],[820,1180],[900,795],[980,875],[981,800],[1024,768],[1024,1366],[1180,740],[1280,720],[1366,768],[1440,900],[1920,1080],[2560,1440]];
  const pathList=['index.html','work.html','services.html','industry.html','studio.html','contact.html',...projects];
  for (const [j,path] of pathList.entries()){
    result.innerText='Checking '+(j+1)+' / '+pathList.length+' · '+path;
    await load(path);
    const selected=j<6?sizes:sizes.filter(([w])=>[320,390,768,981,1280,1920].includes(w));
    if(el('.play-motion') && !el('.play-motion.paused'))click('.play-motion');
    const defs=doc.createElement('link');
    defs.rel='stylesheet';defs.href='/qa.css';
    await new Promise(resolve=>{defs.onload=resolve;doc.head.append(defs)});
    const imgs=all('img[src]');
    for(const img of imgs)img.loading='eager';
    await Promise.all(imgs.map(img=>img.decode().catch(()=>{})));
    test(imgs.every(i=>i.naturalWidth>0),path+' images decode');
    const addresses=all('a[href^="mailto:"]');
    test(addresses.length>=2&&addresses.every(a=>a.textContent.trim()==='gclphaltan@gmail.com'&&a.href==='mailto:gclphaltan@gmail.com'),path+' studio email');
    for(const [w,h] of selected){
      frame.width=w;frame.height=h;
      await tick();
      layout(path+' '+w+'x'+h);
    }
  }
  frame.remove();
  result.textContent=`Finished · ${contexts} page sizes · ${ok} passed · ${fail} failed`;
}
run().catch(error=>{print(error.stack);result.textContent='Stopped '+error.message});
