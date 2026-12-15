/* A small perspective renderer for the studio's moving paper studies.
   Positions and lighting are computed in object space, in sheet widths. */
(function (scope) {
  'use strict';
  const turn = Math.PI * 2;
  const {sin,cos,max,min,pow} = Math;
  const clamp = n => min(1,max(0,n));
  const over = (a,b,k) => a+(b-a)*k;
  const mix = (a,b,k) => [over(a[0],b[0],k),over(a[1],b[1],k),over(a[2],b[2],k)];
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const normalized = a => {
    const size = Math.hypot(...a);
    return a.map(v=>v/size);
  };
  const cross = (a,b) => [
    a[1]*b[2]-a[2]*b[1],
    a[2]*b[0]-a[0]*b[2],
    a[0]*b[1]-a[1]*b[0]
  ];
  const palettes = [
    ['2abdb7','46e1b5','b0e778','ffe348','ffab21','ff6425','ff3849','ff196c','f21c86','c428a3','823cda','443ad1','234ff8','248fff','27cbf4'],
    ['fece66','ff9644','ff662a','ff4538','ff2464','f21181','c4198f','8b1e96','4d26bc','422bbb','bd489f','ff8e7d'],
    ['54ffad','0cd4a6','03bac1','07a8ed','2462ff','3932e4','7946ec','c084ff','77d4ff','5de4e0','acfedc','dcfdad']
  ].map(ramp=>ramp.map(c=>[0,2,4].map(i=>parseInt(c.slice(i,i+2),16))));
  function ink(palette, t){
    const i = ((t%1+1)%1)*palette.length;
    return mix(palette[Math.floor(i)%palette.length],palette[(Math.floor(i)+1)%palette.length],i%1);
  }
  function colour(rgb, exposure=1, shine=0) {
    const ch = c => Math.round(min(255, c*exposure+shine));
    return `rgb(${ch(rgb[0])},${ch(rgb[1])},${ch(rgb[2])})`;
  }
  function basis(pitch,yaw,roll) {
    const a = cos(pitch), b = sin(pitch), c = cos(yaw), d = sin(yaw), e = cos(roll), f = sin(roll);
    return ([x,y,z]) => {
      const u=c*x+d*z, v=b*d*x+a*y-b*c*z;
      return [u*e-v*f,u*f+v*e,b*y+a*(c*z-d*x)];
    };
  }
  function corners(centre,xAxis,yAxis,width,height) {
    return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
      centre[0]+u*xAxis[0]*width+v*yAxis[0]*height,
      centre[1]+u*xAxis[1]*width+v*yAxis[1]*height,
      centre[2]+u*xAxis[2]*width+v*yAxis[2]*height
    ]);
  }
  function study(mode, u, phase, twist, style) {
    const a = u*turn, x = cos(a), y = sin(a);
    if (mode === 1) {
      const h = (u-.5)*2;
      const t = 2.1*h + .4*sin(phase+2*h) + twist;
      return {
        centre: [.33*sin(2*h+phase*.35),.23*cos(h*2+phase*.35),h*1.46],
        xAxis: [cos(t),sin(t),0], yAxis: [-sin(t),cos(t),0],
        width: 1.26, height: 1.02, hue: .84*u+.02
      };
    }
    const bloom = mode === 2;
    const ripple = bloom ? cos(5*a+phase) : sin(2*a+phase);
    const r = bloom ? 1.05+.115*ripple : (style.radius??1.24)+.075*ripple;
    const bend = bloom ? .23*sin(5*a+phase)+.22 : (style.turns??.5)*a + .38*sin(a+phase) + .06;
    const t = bend+twist, s=sin(t), c=cos(t);
    return {
      centre: [r*x,r*y,bloom ? .32*ripple : (style.height??.36)*cos(2*a+phase)],
      xAxis: [c*x,c*y,s], yAxis:[-s*x,-s*y,c],
      width:bloom ? .87+.14*ripple : (style.width??.7), height:bloom ? .52+.16*ripple : (style.depth??.62), hue:u+(style.hue??.01)
    };
  }
  function polygon(ctx,p) {
    ctx.beginPath();
    ctx.moveTo(...p[0]);
    for(let i=1;i<p.length;i++) ctx.lineTo(...p[i]);
    ctx.closePath();
  }
  const sun = normalized([-.47,.78,.53]);
  const rim = normalized([.92,.5,-.1]);
  const halfLight = normalized([sun[0],sun[1],sun[2]+1]);
  function shine(n) {
    return pow(max(0,dot(n,halfLight)),13)*57 + pow(max(0,dot(n,rim)),8)*22;
  }
  function shade(n) {
    return .56+.46*max(0,dot(n,sun))+.28*max(0,dot(n,rim))+.12*max(0,n[2]);
  }
  // Orient a sheet with an orthonormal basis. A quaternion interpolation keeps the
  // sheets rigid as they move from one sculpture to the next, even edge-on.
  function orientation(x,y) {
    const z=cross(x,y),trace=x[0]+y[1]+z[2];
    if(trace>0) return normalized([y[2]-z[1],z[0]-x[2],x[1]-y[0],1+trace]);
    if(x[0]>y[1]&&x[0]>z[2])return normalized([1+x[0]-y[1]-z[2],y[0]+x[1],z[0]+x[2],y[2]-z[1]]);
    if(y[1]>z[2])return normalized([y[0]+x[1],1+y[1]-x[0]-z[2],z[1]+y[2],z[0]-x[2]]);
    return normalized([z[0]+x[2],z[1]+y[2],1+z[2]-x[0]-y[1],x[1]-y[0]]);
  }
  function turnSheet(x1,y1,x2,y2,k) {
    const q=orientation(x1,y1),r=orientation(x2,y2);
    const sign=dot(q,r)+q[3]*r[3]<0?-1:1;
    const [a,b,c,d]=normalized(q.map((v,i)=>over(v,sign*r[i],k)));
    return [[1-2*(b*b+c*c),2*(a*b+c*d),2*(a*c-b*d)],
            [2*(a*b-c*d),1-2*(a*a+c*c),2*(b*c+a*d)]];
  }
  const base = [[-.7,-.26,.37],[-1.12,.06,.33],[-.48,-.25,.22]];
  const basisFor = s => basis(base[s.mode][0]+s.tilt,base[s.mode][1]+s.yaw,base[s.mode][2]+s.roll);
  const dims=[1.06,1.04,1.02];
  function paint(ctx, settings) {
    const {width:w, height:h} = ctx.canvas;
    const {mode=0,phase=0,yaw=0,tilt=0,twist=0,roll=0,zoom=1,reveal=1,count=138} = settings;
    const {to,blend=0,direction=1} = settings;
    const rotate = basisFor({mode,tilt,yaw,roll});
    const next = to && basisFor(to);
    const deck = [], palette = palettes[mode];
    const mag = min(w,h)*.218*(to?over(dims[mode]*zoom,dims[to.mode]*to.zoom,blend)*(1-.085*sin(Math.PI*blend)):dims[mode]*zoom);
    const perspective = ([x,y,z]) => {
      const scale = mag/(1-z*.073);
      return [w*.5+x*scale,h*.5-y*scale];
    };
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<count;i++) {
      const u=i/count, obj=study(mode,u,phase,twist,settings);
      let centre=rotate(obj.centre);
      let xAxis=rotate(obj.xAxis), yAxis=rotate(obj.yAxis);
      const angle=u*turn;
      let depth=mode===1?centre[2]:rotate([cos(angle),sin(angle),0])[2];
      let rgb=ink(palette,obj.hue+.028*sin(phase));
      let topFace=mode===1?1:0;
      if(to) {
        const offset=(direction<0?1-u:u)*.24;
        const stage=clamp((blend-offset)/.76);
        const k=stage*stage*stage*(stage*(stage*6-15)+10);
        const target=study(to.mode,u,to.phase,to.twist,to);
        const pen=next(target.centre);
        const arc=sin(Math.PI*k)*.32*direction;
        centre=mix(centre,pen,k);
        const x=centre[0],y=centre[1];
        centre[0]=cos(arc)*x-sin(arc)*y;
        centre[1]=sin(arc)*x+cos(arc)*y;
        [xAxis,yAxis]=turnSheet(xAxis,yAxis,next(target.xAxis),next(target.yAxis),k);
        obj.width=over(obj.width,target.width,k);
        obj.height=over(obj.height,target.height,k);
        depth=over(depth,to.mode===1?pen[2]:next([cos(angle),sin(angle),0])[2],k);
        topFace=over(topFace,to.mode===1?1:0,k);
        rgb=mix(rgb,ink(palettes[to.mode],target.hue+.028*sin(to.phase)),k);
      }
      // Tapping a sculpture sends a travelling flex through its stack of sheets.
      // Measure the wave from the hit point in projected space, then rotate the
      // local sheet axes together to avoid stretching the original stock.
      if(settings.wave>0&&!to){
        const age=1-settings.wave;
        const r=Math.abs(centre[0]-(settings.origin-.5)/.218);
        const d=r-age*5.8;
        const kick=Math.exp(-4.2*d*d)*sin(Math.min(1,age*7)*Math.PI/2)*Math.min(1,settings.wave*3);
        const tau=kick*.27,tc=cos(tau),ts=sin(tau);
        const oldX=xAxis;
        xAxis=xAxis.map((v,j)=>v*tc+yAxis[j]*ts);
        yAxis=yAxis.map((v,j)=>v*tc-oldX[j]*ts);
        centre[2]+=.16*kick;
        centre[1]+=.065*kick;
      }
      const front = cross(xAxis,yAxis);
      const facing = front[2]-.073*dot(centre,front) < 0 ? -1:1;
      const normal=front.map(k=>k*facing);
      const appear = clamp(1-(1-reveal)*1.36+.36*cos(u*turn+2.2)*(1-reveal));
      const scale = .15+.85*appear;
      const points=corners(centre,xAxis,yAxis,obj.width*scale,obj.height*scale);
      const thickness=mode===1?.009:.010;
      const near=[], far=[];
      for (const p of points) {
        near.push(perspective(p.map((v,k)=>v+normal[k]*thickness)));
        far.push(perspective(p.map((v,k)=>v-normal[k]*thickness)));
      }
      deck.push({near,far,normal,xAxis,yAxis,centre,depth,u,rgb,topFace,last:topFace>.38&&i===count-1});
    }
    deck.sort((a,b)=>a.depth-b.depth);
    const edgeWidth = mag*.0026;
    ctx.lineJoin = 'round';
    for(const page of deck){
      const {near,far,normal,xAxis,yAxis,rgb,centre,last}=page;
      const sideNormals = [yAxis.map(v=>-v),xAxis,yAxis,xAxis.map(v=>-v)];
      const bounced = .98 + centre[1]*.06;
      for(let j=0;j<4;j++){
        const side = sideNormals[j];
        if (side[2]-.073*dot(centre,side)<0) continue;
        const k=(j+1)%4;
        const specular=shine(side);
        const edge=shade(side)*bounced;
        const along=ctx.createLinearGradient(...near[j],...near[k]);
        along.addColorStop(0,colour(rgb,edge*.92,specular*.6+6));
        along.addColorStop(.38,colour(rgb,edge*1.22,specular+14));
        along.addColorStop(1,colour(rgb,edge*.92,specular*.55+10));
        polygon(ctx,[near[j],near[k],far[k],far[j]]);
        ctx.fillStyle=along;
        ctx.fill();
      }
      const illumination=shade(normal)*bounced;
      const specular=shine(normal);
      const middle=perspective(centre);
      const size=mag*(.91+.65*page.topFace)/(1-centre[2]*.073);
      const gradient=last ? ctx.createLinearGradient(...near[0],...near[2]) : ctx.createRadialGradient(...middle,0,...middle,size);
      const stops=last ? [[0,.72],[.5,1],[1,1.2]] : [[0,.24],[.38,.41],[.64,.72],[.91,1.04],[1,1.24]];
      for(const [at,factor] of stops) {
        gradient.addColorStop(at,colour(rgb,illumination*factor, specular*factor*.6));
      }
      polygon(ctx,near);
      ctx.fillStyle=gradient;
      ctx.fill();
      ctx.lineWidth=edgeWidth;
      ctx.strokeStyle=colour(rgb,illumination*1.26,15+specular*.8);
      ctx.stroke();
    }
  }
  const studies = [
    {name:'Spectrum',mode:0,tilt:.08,yaw:.02,twist:.35,phase:2.8,zoom:.854,roll:.54,count:164,hue:.28,width:.77,depth:.57},
    {name:'Helix',mode:1,tilt:.085,yaw:0,twist:0,phase:.84,zoom:.83,roll:.2,count:164},
    {name:'Bloom',mode:2,tilt:.04,yaw:.23,twist:0,roll:.03,phase:.6,zoom:.78,count:164}
  ];
  scope.ColourStudies = {paint,studies};
})(globalThis);
