const assert = require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
require('../dist/sculpture.js');
const {paint,studies}=global.ColourStudies;
const mocks=()=>{
  class El {
    constructor(){this.dataset={};this.style={removeProperty(){},setProperty(){}};this.classList={add:()=>{},toggle:()=>{}};this.attr={};this.calls={}}
    getBoundingClientRect(){return{width:625,height:625,left:0,top:0}}
    addEventListener(key,callback){(this.calls[key]??=[]).push(callback)}
    fire(k,v={}){for(const cb of this.calls[k]||[])cb(v)}
    querySelector(q){return nodes[q]??=(new El)}
    querySelectorAll(q){return [prev,next]}
    setAttribute(k,v){this.attr[k]=v}
  }
  const nodes={},doc=new El(),win=new El(),prev=new El(),next=new El();
  prev.dataset.turn=-1;next.dataset.turn=1;
  const canvas=doc.querySelector('.paper-art'),btn=doc.querySelector('.play-motion');
  canvas.getContext=()=>({});
  const media=new El();
  media.matches=true;
  let time=0,count=0,n=0,task=null,art;
  const run=()=>{
    if(task){time+=40;const f=task;task=null;f(time)}
  };
  const ctx={document:doc,window:win,navigator:{},performance:{now:()=>time},matchMedia:()=>media,
    requestAnimationFrame:fn=>{task=fn;return ++count},ColourStudies:{studies,paint:(_,params)=>{n++;art=params}},
    ResizeObserver:class{observe(){}},IntersectionObserver:class{observe(){}}};
  ctx.location={hash:'#spectrum'};
  win.ColourStudies=ctx.ColourStudies;
  doc.querySelector('.study-track i').parentNode=new El();
  win.PrintProof=class {
    constructor(parent){this.el=parent.querySelector('.print-proof')}
    labelState(pressed){this.el.setAttribute('aria-pressed',String(pressed))}
    render(t,spread){this.el.spread=spread}
  };
  vm.runInNewContext(fs.readFileSync('dist/motion.js','utf8'),ctx);
  run();
  assert.equal(n,1);
  assert.equal(art.reveal,1);
  assert.equal(btn.attr['aria-label'],'Play animation');
  assert.equal(task,null);
  prev.fire('click');run();
  const bird=doc.querySelector('.print-proof');
  assert.equal(bird.spread,0);
  bird.fire('click');run();
  assert.equal(bird.attr['aria-pressed'],'true');assert.equal(bird.spread,1);assert.equal(task,null);
  bird.fire('keydown',{key:'ArrowLeft',preventDefault(){}});run();
  assert.equal(bird.spread,0);assert.equal(task,null);
  next.fire('click');run();
  next.fire('click');run();
  assert.equal(art.name,'Helix');assert.equal(task,null);
  canvas.fire('keydown',{key:'ArrowRight',preventDefault(){}});
  run();assert.ok(art.roll>.4);assert.equal(task,null);
  console.log('Reduced motion draws a single stable frame. The buttons and keyboard work without autoplay.');
  media.matches=false;media.fire('change');run();
  assert.equal(btn.attr['aria-label'],'Pause animation');assert.ok(task);
  canvas.fire('keydown',{key:'Enter',preventDefault(){}});run();
  assert.ok(art.wave>.9);
  for(let i=0;i<430;i++)run();
  assert.equal(art.name,'Bloom');
  prev.fire('click');prev.fire('click');
  for(let i=0;i<75;i++)run();
  assert.equal(art.name,'Spectrum');
  doc.fire('menu-visibility',{detail:true});run();assert.equal(task,null);
  doc.fire('menu-visibility',{detail:false});run();assert.ok(task);
  doc.hidden=true;doc.fire('visibilitychange');run();assert.equal(task,null);
  doc.hidden=false;doc.fire('visibilitychange');run();assert.ok(task);
  console.log('Autoplay, queued clicks, menu suspension, tab visibility and resume passed.');
};
mocks();
let peak=0;
const mark=(x,y)=>{
  assert.ok(Number.isFinite(x)&&Number.isFinite(y));
  peak=Math.max(peak,Math.abs(x-500),Math.abs(y-500));
};
const grad={addColorStop(){}};
const ctx={canvas:{width:1000,height:1000},moveTo:mark,lineTo:mark,clearRect(){},beginPath(){},closePath(){},stroke(){},fill(){},createLinearGradient(){return grad},createRadialGradient(){return grad}};
const {sin,cos}=Math;
const sample=(c,t,spin,offsetX,offsetY)=>({...c,
  phase:c.phase+sin(t*.65)*.68,
  yaw:c.yaw+sin(t*.7)*.119+offsetX,
  tilt:c.tilt+sin(t*.91)*.112+offsetY,
  twist:c.twist+sin(t)*.34+spin*.22,
  roll:c.roll+(1-cos(t*.56))*.194+spin
});
for(const [j,study] of studies.entries()){
  const max={rest:0,drag:0,morph:0};
  for(let i=0;i<100;i++){
    const t=i*.43;
    const base=sample(study,t,0,0,0);
    const to=sample(studies[(j+1)%3],t,0,0,0);
    peak=0; paint(ctx,base);max.rest=Math.max(max.rest,peak);
    peak=0; paint(ctx,sample(study,t,i*.145,.22*cos(t),.45*sin(t)));max.drag=Math.max(max.drag,peak);
    peak=0; paint(ctx,{...base,wave:i/100,origin:(i%17)/16});max.ripple=Math.max(max.ripple||0,peak);
    peak=0; paint(ctx,{...base,to,blend:i/100,direction:j%2?-1:1});max.morph=Math.max(max.morph,peak);
  }
  console.log(study.name,'maximum radius in 500px square half-extents',max);
  assert.ok(Object.values(max).every(v=>v<=499),'canvas bounds');
}
