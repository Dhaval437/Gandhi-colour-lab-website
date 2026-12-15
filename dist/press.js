// A physical colour proof. All distances are fractions of the stage width.
// The vertex mesh bends a sheet around a moving cylinder without stretching
// the printed texture. Browsers with no WebGL keep the same poses on rigid cards.
(() => {
  'use strict';
  const clamp = n => Math.max(0, Math.min(1,n));
  const smooth = n => n*n*(3-2*n);
  const mix=(a,b,k)=>a+k*(b-a);
  const {cos,sin,PI} = Math;
  const vertex=`
    precision highp float;
    attribute vec2 aUV;
    uniform vec4 uPose;
    uniform vec4 uTurn;
    uniform float uShade;
    varying vec2 uv;
    varying vec3 normal;
    varying vec3 pos;
    mat2 turn(float a){ return mat2(cos(a),sin(a),-sin(a),cos(a)); }
    void main(){
      uv = (aUV-.5)*(1.+.32*uShade)+.5;
      vec2 sheet = (uv-.5)*vec2(1.,.711538462);
      vec2 axis = vec2(cos(uTurn.w), sin(uTurn.w));
      float q = dot(axis,sheet);
      float bend = max(.001,uTurn.z);
      float arc = bend*q;
      vec3 p = vec3(sheet + axis*(sin(arc)/bend-q), (1.-cos(arc))/bend);
      vec3 n = vec3(-axis*sin(arc),cos(arc));
      mat2 pitch=turn(uTurn.x);
      mat2 yaw=turn(uTurn.y);
      mat2 roll=turn(uPose.w);
      p.yz=pitch*p.yz;
      p.xz=yaw*p.xz;
      p.xy=roll*p.xy;
      n.yz=pitch*n.yz;
      n.xz=yaw*n.xz;
      n.xy=roll*n.xy;
      normal = n;
      p *= uPose.z;
      p.xy+=uPose.xy + uShade*vec2(.008,.024);
      float depth=1.-p.z*.33;
      pos=p;
      gl_Position=vec4(p.x*1.6,-p.y*1.92,0.,depth);
    }`;
  const fragment=`
    precision highp float;
    varying vec2 uv;
    varying vec3 pos;
    varying vec3 normal;
    uniform sampler2D uImage;
    uniform sampler2D uPrint;
    uniform float uKey;
    uniform float uShade;
    uniform float uAlpha;
    void main(){
      if(uShade>.5) {
        vec2 edge=max(abs(uv-.5)-vec2(.478),vec2(0.));
        float distance2=dot(edge,edge);
        float a=(.20*exp(-distance2*240.)+.19*exp(-distance2*790.))*uAlpha;
        gl_FragColor=vec4(0.,.019*a,.012*a,a);
        return;
      }
      vec3 sampleInk = texture2D(uImage,uv).rgb;
      if(uKey>.0) sampleInk=mix(sampleInk,texture2D(uPrint,uv).rgb,uKey);
      vec3 n=normalize(normal);
      vec3 sun=normalize(vec3(-.32,-.53,1.));
      vec3 eye=normalize(vec3(0.,0.,3.)-pos);
      vec3 halfLight=normalize(sun+eye);
      float light=.81+.22*max(0.,dot(n,sun));
      float satin=pow(max(0., dot(n,halfLight)),50.)*.054;
      float sheen=pow(1.-max(0.,dot(n,eye)),2.)*.16;
      vec3 tint=sampleInk*light+vec3(1.,.976,.94)*(satin+sheen);
      gl_FragColor=vec4(tint*uAlpha,uAlpha);
    }`;
  function glRenderer(canvas, images){
    const gl=canvas.getContext('webgl',{alpha:true,depth:false,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
    if(!gl)return null;
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(type);
      gl.shaderSource(s,source);
      gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
      gl.deleteShader(s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const at=name=>gl.getUniformLocation(program,'u'+name);
    const uniforms={};
    for(const key of ['Pose','Turn','Shade','Alpha','Key']) uniforms[key]=at(key);
    const points=[],indices=[];
    const across=44,down=30;
    for(let j=0;j<=down;j++)for(let i=0;i<=across;i++){
      points.push(i/across,j/down);
      const k=i+j*(across+1);
      if(i<across&&j<down)indices.push(k,k+1,k+across+1,k+1,k+across+2,k+across+1);
    }
    for(const [target,data] of [[gl.ARRAY_BUFFER,new Float32Array(points)],[gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices)]]){
      gl.bindBuffer(target,gl.createBuffer());
      gl.bufferData(target,data,gl.STATIC_DRAW);
    }
    const v=gl.getAttribLocation(program,'aUV');
    gl.enableVertexAttribArray(v);
    gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(at('Image'),0);gl.uniform1i(at('Print'),1);
    const textures=images.map(img=>{
      const tex=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      return tex;
    });
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,textures[4]);
    gl.activeTexture(gl.TEXTURE0);
    const draw=shade=>{
      gl.uniform1f(uniforms.Shade,shade);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    };
    return {
      frame(){
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      },
      sheet(layer,p){
        gl.bindTexture(gl.TEXTURE_2D,textures[layer]);
        gl.uniform4f(uniforms.Pose,p.x,p.y,p.width,p.angle);
        gl.uniform4f(uniforms.Turn,p.pitch,p.yaw,p.curl,p.axis);
        gl.uniform1f(uniforms.Key,layer===3?p.colour:0);
        gl.uniform1f(uniforms.Alpha,p.alpha);
        draw(1);draw(0);
      }
    };
  }
  function rigidRenderer(cards){
    return {frame(){},sheet(i,p){
      const card=cards[i];
      const style=card.style;
      style.transform=`translate3d(${p.x*100}%,${p.y*100/.71153846}%,0) rotateZ(${p.angle}rad) rotateY(${-p.yaw}rad) rotateX(${p.pitch}rad) scale(${p.width})`;
      style.opacity=p.alpha;
      if(i===3)card.lastElementChild.style.opacity=p.colour;
    }};
  }
  class PrintProof {
    constructor(parent, invalidate) {
      this.el=parent.querySelector('.print-proof');
      this.label=this.el.querySelector('.proof-caption span');
      this.canvas=this.el.querySelector('canvas');
      this.cards=[...this.el.querySelectorAll('.proof-paper')];
      this.fallback=rigidRenderer(this.cards);
      this.paint=this.fallback;
      this.invalidate=invalidate;
      this.images=[...this.el.querySelectorAll('img')];

      this.disableGL=()=>{
        this.paint=this.fallback;
        this.el.classList.remove('dimensional');
        invalidate();
      };
      this.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.disableGL()});
      this.canvas.addEventListener('webglcontextrestored',()=>this.enableGL());
      const size=()=>{
        this.w=this.canvas.clientWidth;
        const width=Math.min(1728,Math.ceil(this.w*Math.max(1.55,Math.min(2.3,devicePixelRatio))));
        if(width>0&&width!==this.canvas.width){
          this.canvas.width=width; this.canvas.height=Math.round(width/1.2);invalidate();
        }
      };
      const fit=()=>{
        if(!parent.clientHeight)return;
        const room=Math.max(188,parent.clientHeight*1.16-26);
        parent.style.setProperty('--sheet-limit',Math.round(room)+'px');
        size();
      };
      fit();
      new ResizeObserver(fit).observe(parent);
      new ResizeObserver(size).observe(this.canvas);
      const ready=Promise.all(this.images.map(async img=>{await img.decode();return img}));
      ready.then(images=>{
        this.images=images;
        this.enableGL();
      }).catch(this.disableGL);
    }
    enableGL(){
      try{
        const gl=glRenderer(this.canvas,this.images);
        if(gl){this.paint=gl;this.invalidate()}
      }catch{this.disableGL()}
    }
    labelState(open){
      const text=open?'Combine inks':'Separate inks';
      this.label.textContent=text;
      this.el.setAttribute('aria-label',text);
      this.el.setAttribute('aria-pressed',String(open));
    }
    render(t,spread,x,y,entrance,exit,scroll){
      const wobble=sin(t*.94);
      this.paint.frame();
      const paperAngle=[-.185,.16,.063,-.082];
      for(const i of [0,1,2,3]){
        const dir=i%2?1:-1,row=i>=2?1:-1;
        const stack=i-1.5;
        const delay=clamp((entrance-.062*i)/.814);
        const arrive=1-Math.pow(1-delay,3);
        const s = smooth(clamp((spread-(3-i)*.037)/.889));
        const edge=sin(s*PI),leave=smooth(clamp((exit-.06*(3-i))/.82));
        const float=(.008*wobble-.004*cos(t*1.7+i));
        const expand=sin(arrive*PI)*.053;
        const shift=.4*clamp(1-arrive);
        const width=mix(.758+.009*i,.422,s)*(1-.36*leave-.085*shift)*(1-.04*scroll);
        const ax=mix(stack*.002,.226*dir,s)+.004+x*(.02+.004*stack)+dir*(.086*shift+.043*edge)+.11*leave;
        const ay=mix(-stack*.008,.166*row,s)-.01+float+y*.019+(.15*shift+.04*row*edge)-.06*scroll-.045*leave;
        const angle=mix(paperAngle[i],[-.066,.054,.035,-.042][i],s)+.024*sin(t+i*.3)+x*.04+shift*(dir*.61-.56)+expand*dir+leave*(1.28+.1*i)+scroll*.18;
        const p={
          width,x:ax,y:ay,angle,
          pitch:mix(-.19,-.067,s)+.04*sin(t*1.1)+y*.18+shift*.52+row*.14*edge+leave*.5,
          yaw:mix(-.135,-.045,s)+.052*cos(t*.91)+x*.22+dir*edge*.35+leave*1.05,
          curl:mix(.54,.18,s)+.12*sin(t*1.6+.22*i)+shift*.94+.41*edge+.54*leave,
          axis:-.64+.38*cos(t*.7)+i*.1+.25*x,
          alpha:1-smooth(clamp(leave*1.25-.25)),colour:1-smooth(clamp((s-.035)*1.84))
        };
        this.paint.sheet(i,p);
      }
      this.el.classList.toggle('dimensional',this.paint!==this.fallback);
    }
  }
  window.PrintProof=PrintProof;
})();
