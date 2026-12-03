/* Original motion studies for the personal visual archive. All shapes and timelines
   below are drawn locally; nothing is embedded from an upstream catalogue. */
(() => {
  "use strict";
  const W=480,H=280,TAU=2*Math.PI, {sin,cos,abs,min,max,floor,pow}=Math;
  const palettes=[
    ['#f6ddbf','#322d35','#d76446','#326f6c','#fff4da'],
    ['#f3b9a4','#382c4b','#884c82','#ffdb80','#fff2dd'],
    ['#122f35','#102329','#9dd6ab','#fbac75','#f1ebbf'],
    ['#f2c453','#2c335c','#d54c42','#47729b','#fff0c3'],
    ['#e1e0d5','#1f4948','#589681','#e6a33e','#fff9eb'],
    ['#afa7ce','#33334e','#6a4a85','#ffab81','#ffecc6'],
    ['#edcfbd','#173f3e','#b34f39','#dca63a','#f6f1dd'],
    ['#253c54','#142d43','#76bcb4','#ef8570','#f8dc9b']
  ];
  function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
  const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mod=x=>x-floor(x), smooth=t=>{t=clamp(t);return t*t*(3-2*t)},wave=t=>.5-.5*cos(TAU*t);
  function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function ell(c,x,y,rx,ry,col,rot=0){c.beginPath();c.ellipse(x,y,max(.001,rx),max(.001,ry),rot,0,TAU);c.fillStyle=col;c.fill()}
  function stroke(c,pts,col,w=2,close=false){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()}
  function poly(c,pts,col){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
  function text(c,s,x,y,size,col,weight=800,align='center'){c.fillStyle=col;c.font=weight+' '+size+'px "PingFang TC","Noto Sans TC",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
  function drawIn(c,x,y,angle,sx,sy,fn){c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);fn();c.restore()}
  function fan(c,x,y,r,colors){for(let i=0;i<6;i++){const a=i*TAU/6;ell(c,x+r*.38*cos(a),y+r*.38*sin(a),r*.60,r*.28,colors[i%colors.length],a)}ell(c,x,y,r*.18,r*.18,colors.at(-1))}
  function mark(c,sz,p){const [bg,ink,a,b,light]=p;for(let i=0;i<4;i++)drawIn(c,0,0,i*Math.PI/2,1,1,()=>{c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-sz*.05,-sz*.85,sz*.82,-sz*.96,sz*.86,-sz*.90);c.bezierCurveTo(sz*.91,-sz*.15,sz*.48,0,0,0);c.fillStyle=[a,b,light,ink][i];c.fill()});ell(c,0,0,sz*.1,sz*.1,b)}
  function plate(c,p){rect(c,0,0,W,H,p[0]);c.save();c.globalAlpha=.17;for(let x=18;x<W;x+=20)for(let y=14;y<H;y+=20)rect(c,x,y,1.4,1.4,p[1]);c.restore()}
  function gradient(c,x,y,r,from,to){let g=c.createRadialGradient(x-r*.3,y-r*.45,r*.02,x,y,r);g.addColorStop(0,from);g.addColorStop(1,to);return g}
  function unit(c,key,t,p){
    const hover=key.startsWith('hover-');let k=key.replace(/^(hover|animate)-/,'');
    const exit=/Out/.test(k),entry=/In/.test(k)&&k!=='jackInTheBox',travel=exit||entry;
    let f=clamp((t-.12)/.62);if(exit)f=1-f;
    let e=smooth(f),d=1-e;let x=0,y=0,sx=1,sy=1,angle=0,skew=0,alpha=1,pivotX=0,pivotY=0;
    const signX=/Left/.test(k)?-1:/Right/.test(k)?1:0,signY=/Top/.test(k)?-1:/Bottom/.test(k)?1:/Down/.test(k)?(exit?1:-1):/Up/.test(k)?(exit?-1:1):0;
    const s=sin(t*TAU),pulse=wave(t),beat=pow(abs(sin(t*TAU)),5)*(t<.5?1:.65);
    if(travel){
      const dist=/Big|slide|lightSpeed/.test(k)?310:125;
      x=signX*dist*d;y=signY*dist*.73*d;
      if(/^fade|zoom|rotate|roll|back|bounce|lightSpeed|flip/.test(k))alpha=clamp(f*2);
      if(k.startsWith('zoom'))sx=sy=.08+.92*e;
      if(k.startsWith('back'))sx=sy=.55+.45*smooth(f*2-.65);
      if(k.startsWith('bounce')){const b=sin(f*3.5*Math.PI)*pow(1-f,1.8);x+=signX*b*95;y+=(signY||(!signX?-1:0))*b*75;if(!signX&&!signY)sx=sy=.25+.75*e+.35*b}
      if(k.startsWith('rotate')){
        x=y=0;pivotX=signX*56;pivotY=/Down/.test(k)?56:/Up/.test(k)?-56:0;
        angle=(signX||1)*(pivotY<0?-1:1)*d*(signX?1.65:2.8)
      }
      if(k.startsWith('roll')){const side=exit?1:-1;angle=side*d*5.2;x=side*d*310}
      if(k.startsWith('lightSpeed'))skew=-signX*(.86*d-.25*sin(Math.PI*f)*sin(f*Math.PI*2));
      if(k.startsWith('flip')){const z=cos(d*Math.PI/2)+.08*sin(f*Math.PI*3)*sin(f*Math.PI);if(k.endsWith('X'))sy=z;else sx=z;skew=.25*d}
      if(!exit&&t>.91)alpha*=clamp((1-t)/.09);if(exit&&t<.07)alpha*=t/.07;
    }else{
      switch(k.toLowerCase()){
      case 'grow':sx=sy=1+.42*pulse;break;case 'shrink':sx=sy=1-.40*pulse;break;
      case 'pulse':sx=sy=1+.15*wave(t*2);break;case 'push':sx=sy=1-.32*pow(pulse,5);break;
      case 'pop':sx=sy=1+.38*pow(pulse,5);break;case 'rotate':angle=.42*pulse;break;
      case 'float':y=-31*pulse;break;case 'sink':y=31*pulse;break;case 'skew':skew=.4*pulse;break;
      case 'buzz':x=5*sin(TAU*t*12)*pulse;break;case 'wobble-horizontal':x=27*sin(t*TAU*3)*pulse;break;
      case 'wobble-vertical':y=27*sin(t*TAU*3)*pulse;break;case 'wobble':x=30*s;angle=.18*sin(t*TAU*2);break;
      case 'flash':alpha=1-.7*pow(abs(sin(t*TAU)),4);break;case 'bounce':y=-65*abs(s);sx=1+.17*pow(1-abs(s),5);sy=1/sx;break;
      case 'rubberband':sx=1+.38*sin(t*TAU*2)*pulse;sy=1/sx;break;case 'shakex':x=20*sin(t*TAU*4)*pulse;break;
      case 'shakey':y=19*sin(t*TAU*4)*pulse;break;case 'headshake':angle=.26*sin(t*TAU*3)*pulse;x=13*sin(t*TAU*3)*pulse;break;
      case 'swing':angle=.53*s;x=45*s;y=15*(1-cos(angle));break;case 'tada':sx=sy=1+.22*pulse;angle=.27*sin(t*TAU*4)*pulse;break;
      case 'jello':skew=.45*sin(t*TAU*3)*pulse;sy=1+.14*s;break;case 'heartbeat':sx=sy=1+.30*beat;break;
      case 'flip':sx=cos(t*TAU);skew=.2*s;break;
      case 'hinge':pivotX=-53;pivotY=-53;angle=1.04*(1-Math.exp(-5*t)*cos(18*t));y=255*smooth((t-.65)/.25);alpha=1-smooth((t-.75)/.15);break;
      case 'jackinthebox':sx=sy=.1+.9*min(1,t*2)+.18*sin(t*TAU*2)*pulse;angle=.38*sin(t*TAU*2)*(1-t);alpha=clamp(t*6)*clamp((1-t)*8);break;
      }
    }
    plate(c,p);ell(c,240,218,max(10,48-.23*abs(y)),5,p[3]);
    if(hover){c.save();c.globalAlpha=.18;ell(c,240,146,94,94,p[4]);c.restore()}
    c.save();c.globalAlpha=clamp(alpha);c.translate(240+x+pivotX,140+y+pivotY);c.rotate(angle);c.translate(-pivotX,-pivotY);c.transform(sx,0,skew,sy,0,0);mark(c,64,p);c.restore()
  }
  function spinner(c,k,t,p){
    const a=t*TAU;plate(c,p);
    switch(k){
    case 'chase':case 'circle':case 'circle-fade':case 'swing':{let n=k==='swing'?2:k==='chase'?6:12;
      for(let i=0;i<n;i++){let ph=i/n,theta=k==='chase'?a+TAU*ph+.52*sin(a+ph*TAU):TAU*ph+(k==='swing'?a:0);
        let v=wave(t-ph);c.globalAlpha=k==='circle-fade'?.15+.85*v:1;
        ell(c,240+63*cos(theta),140+63*sin(theta),k==='swing'?14+10*v:5+9*v,k==='swing'?14+10*v:5+9*v,i%3===0?p[3]:p[1])}c.globalAlpha=1;break}
    case 'plane':drawIn(c,240,140,a*.5,cos(a),.65+.35*abs(sin(a)),()=>rect(c,-46,-46,92,92,p[1]));break;
    case 'pulse':case 'bounce':for(let i=0;i<(k==='bounce'?2:1);i++){let u=mod(t+i*.5);c.globalAlpha=.9*(1-u);const r=k==='bounce'?75*wave(u):85*u;ell(c,240,140,r,r,p[i?3:1])}c.globalAlpha=1;break;
    case 'wave':for(let i=0;i<5;i++){let h=25+86*wave(t-i*.11);rect(c,176+i*27,140-h/2,16,h,i===2?p[3]:p[1])}break;
    case 'flow':for(let i=0;i<3;i++){let r=10+12*wave(t-i*.14);ell(c,184+i*56,140,r,r,p[i+1])}break;
    case 'grid':for(let i=0;i<9;i++){let r=(.3+.7*wave(t-(i%3+floor(i/3))*.12))*24;rect(c,200+40*(i%3)-r/2,100+40*floor(i/3)-r/2,r,r,p[i%3+1])}break;
    case 'fold':for(let i=0;i<4;i++)drawIn(c,240,140,Math.PI/4+i*Math.PI/2,1,1,()=>poly(c,[[0,0],[0,-53],[53*wave(t-i*.25),-53],[53,0]],p[1+i%3]));break;
    case 'wander':for(let i=0;i<3;i++){const pos=mod(t+i*.25)*4,corner=[[193,94],[287,94],[287,186],[193,186]],s=floor(pos),u=smooth(mod(pos)),v=corner[s],w=corner[(s+1)%4];drawIn(c,v[0]+(w[0]-v[0])*u,v[1]+(w[1]-v[1])*u,u*Math.PI*.5,1,1,()=>rect(c,-15,-15,30,30,p[1+i]))}break;
    }
  }
  function ridge(c,y,delta,phase,amp,col){let pts=[[-450,450]];for(let i=-450;i<=950;i+=8){let x=i+delta;pts.push([i,y+amp*(.55*cos(x/86+phase)+.29*sin(x/41+phase)+.16*cos(x/22))])}pts.push([950,450]);poly(c,pts,col)}
  function gondola(c,x,y,scale,p,v){
    drawIn(c,x,y,.055*sin(v*TAU),scale,scale,()=>{
      stroke(c,[[0,-3],[-2,15],[0,22]],p[1],4);c.beginPath();c.roundRect(-28,21,56,39,9);c.fillStyle=p[2];c.fill();c.strokeStyle=p[1];c.lineWidth=2.5;c.stroke();
      for(let i=0;i<3;i++){rect(c,-22+i*16,27,12,12,p[4]);poly(c,[[-22+i*16,39],[-10+i*16,29],[-10+i*16,39]],p[3])}
      rect(c,-22,45,44,2,p[1]);ell(c,0,-4,4,4,p[1]);stroke(c,[[-18,62],[18,62]],p[1],3);
    })
  }
  function mountainScene(c,move,fore,t,p,focus=0,subject=.5,pitch=0){
    const sky=c.createLinearGradient(0,-80,0,220);sky.addColorStop(0,p[3]);sky.addColorStop(1,p[0]);rect(c,-700,-600,1900,1220,sky);
    const sx=340-move*.12;ell(c,sx,69,30,30,p[4]);c.save();if(focus>0)c.filter='blur('+Math.round(focus*6)+'px)';
    ridge(c,145+pitch,move*.28,4,38,p[2]);ridge(c,166+pitch*.75,move*.55,2.5,25,p[1]);
    rect(c,-600,181+pitch*.55,1800,240,p[3]);c.globalAlpha=.37;
    for(let i=0;i<21;i++){const x=mod(i*.364+t*.036)*650-85;stroke(c,[[x,190+(i%9)*4],[x+12+i%5*4,190+(i%9)*4]],p[4],1.25)}
    c.restore();
    const cableY=67+pitch*.25;stroke(c,[[-600,cableY-72],[1100,cableY+132]],p[1],2);
    const tx=115-fore*.8;stroke(c,[[tx,400],[tx+4,83],[tx-12,68]],p[1],5);stroke(c,[[tx-20,62],[tx+17,77]],p[1],4);
    const gx=85+subject*300-fore*.2;gondola(c,gx,cableY+gx*.12,1.12,p,t);
    c.save();if(focus<0)c.filter='blur('+Math.round(-focus*5)+'px)';ridge(c,248-pitch*.1,fore*.95,1.3,24,p[2]);c.restore();
    for(let i=-1;i<11;i++){let x=i*84-(fore%84);let y=260+7*sin(i*3.2);poly(c,[[x-13,y+9],[x,y-24],[x+12,y+9]],p[1]);poly(c,[[x-10,y-4],[x,y-36],[x+9,y-4]],p[1]);rect(c,x-1.6,y+5,3,16,p[1])}
  }
  function camera(c,k,t,p){
    const s=sin(TAU*t),v=wave(t),u=smooth(t), alternate=[p[3],p[1],p[2],p[0],p[4]];
    let z=1,angle=0,x=0,y=0,near=0,far=0,pitch=0,time=t,subject=.5+.31*s,focus=0,expose=false;
    switch(k){
    case 'pan':far=s*148;near=far;subject=.53;break;case 'tilt':y=-45*s;pitch=25*s;break;
    case 'dolly-in':z=1+.6*v;near=85*v;far=20*v;break;case 'zoom-in':z=1+.85*v;subject=.5;break;
    case 'tracking-shot':near=s*145;far=s*106;subject=.5+s*.08;break;
    case 'orbit-arc-shot':near=153*s;far=-68*s;z=1+.08*v;pitch=10*cos(t*TAU);break;
    case 'crane-up':y=40*v;pitch=-48*v;z=1+.13*v;break;
    case 'dolly-zoom-vertigo':z=1+.6*v;far=120*v;near=-75*v;subject=.4-v*.18;pitch=-50*v;break;
    case 'rack-focus':focus=s;subject=.5;break;case 'handheld':x=5*sin(t*TAU*3);y=3*cos(t*TAU*4);angle=.023*s;break;
    case 'fpv-drone-shot':z=1+.75*v;angle=.16*s;near=172*s;far=78*s;y=30*cos(t*TAU);break;
    case 'dutch-angle':angle=-.23-.07*s;z=1.25;break;
    case 'slow-motion':subject=.2+.57*u;time=t*.45;break;
    case 'speed-ramp':subject=.15+.73*(.12*t+.88*smooth((t-.26)*2.7));break;
    case 'time-lapse':time=mod(floor(t*32)/32*3);subject=.1+.8*time;break;
    case 'freeze-frame':time=t<.35?t:t<.72?.35:t-.37;subject=.16+time;break;
    case 'jump-cut':x=[-38,0,54][floor(t*3)];z=[1,1.35,1.7][floor(t*3)];break;
    case 'match-cut':subject=.5;z=1+.1*s;expose=t>.5;break;
    case 'whip-pan':far=near=420*smooth((t-.29)/.22)-420*smooth((t-.73)/.22);break;
    case 'cross-dissolve':case 'wipe':case 'smash-cut':case 'j-cut':case 'l-cut':break;
    case 'pedestal':y=54*s;break;case 'barrel-roll':angle=TAU*t;z=1.15;break;
    case 'hyperlapse':near=420*floor(t*22)/22;far=near*.5;z=1+v*.25;break;
    case 'long-take':near=54*s;far=40*s;subject=.15+.70*u;break;
    case 'steadicam':near=80*s;far=57*s;y=4*sin(t*TAU*2);break;
    case 'follow-shot':near=75*v;far=44*v;z=1+.45*v;subject=.58+v*.18;break;
    case 'locked-off-shot':subject=.05+.90*t;break;
    case 'fly-through':z=1+.9*v;far=95*s;near=180*s;pitch=30*v;break;
    case 'low-angle':pitch=64;y=-13;z=1.2;subject=.5+.1*s;break;
    case 'high-angle':pitch=-75;y=44;z=1.15;break;
    case 'pov-shot':near=120*s;far=82*s;y=4*sin(t*TAU*3);angle=.035*s;break;
    case 'over-the-shoulder':z=1.12;x=44;break;
    case 'birds-eye-view':pitch=-115;y=78;near=70*s;break;
    case 'deep-focus':subject=.15+.7*t;far=33*s;break;
    case 'establishing-shot':z=.85+.12*v;far=40*s;break;
    case 'extreme-close-up':z=3.6+.35*v;y=96;subject=.5+.04*s;break;
    case 'insert-shot':z=t>.4&&t<.7?3.5:1;y=z>1?90:0;subject=.5;break;
    case 'morph-cut':z=1+.55*v;subject=.33+.34*v;expose=t>.5;break;
    case 'cutaway':z=t>.36&&t<.73?1.65:1;x=z>1?-150:0;expose=z>1;break;
    case 'cross-cutting':expose=floor(t*6)%2===1;x=expose?-80:45;break;
    case 'bullet-time':subject=.5;time=.3;near=160*s;far=-90*s;z=1.2+.12*v;break;
    case 'montage':{let idx=floor(t*5);z=[1,.85,1.8,1.35,2.25][idx];x=[0,20,-120,64,36][idx];expose=idx%2===0;break}
    }
    function scene(variant){drawIn(c,240+x,140+y,angle,z,z,()=>{c.translate(-240,-140);mountainScene(c,far+(variant?90:0),near,time,variant?alternate:p,focus,subject,pitch)})}
    scene(expose);
    if(k==='cross-dissolve'||k==='wipe'){c.save();if(k==='wipe'){c.beginPath();c.rect(0,0,W*v,H);c.clip()}else c.globalAlpha=v;scene(true);c.restore()}
    if(k==='smash-cut'&&t>.46&&t<.88){drawIn(c,240,140,0,2.2,2.2,()=>{c.translate(-240,-110);scene(true)})}
    if(k==='j-cut'||k==='l-cut'){if(t>.5)scene(true);let sound=t>(k==='j-cut'?.30:.70);for(let i=0;i<46;i++){let h=3+18*abs(sin((i+(sound?12:2)*t)*.7))*abs(cos(i*.5));rect(c,20+i*9,251-h/2,5,h,sound?p[3]:p[4])}}
    if(k==='fade-to-black'){c.save();c.globalAlpha=v;rect(c,0,0,W,H,'#121414');c.restore()}
    if(k==='iris-out'){c.beginPath();c.rect(-1,-1,W+2,H+2);c.arc(240,140,max(.1,300*(1-v)),0,TAU,true);c.fillStyle=p[1];c.fill('evenodd')}
    if(k==='over-the-shoulder'){ell(c,51,126,35,44,p[1]);ell(c,47,257,95,97,p[1])}
    if(k==='pov-shot'){stroke(c,[[14,93],[14,54],[53,54]],p[4],2);stroke(c,[[465,192],[465,231],[427,231]],p[4],2)}
    if(k==='time-lapse'){c.save();c.globalAlpha=.3*v;rect(c,0,0,W,H,p[1]);c.restore()}
  }
  function field(c,t,p,k){
    const a=t*TAU, wavefield=k==='wavefield', radial=k==='generative-particles';
    rect(c,0,0,W,H,radial?'#092d33':'#1c213e');
    if(radial){for(let i=1;i<300;i++){
      let u=i/300,phi=i*2.39996+a+.63*sin(TAU*u-a),r=Math.sqrt(u)*173;
      const x=240+1.24*r*cos(phi),y=140+.68*r*sin(phi);
      stroke(c,[[x+4*sin(phi),y-3*cos(phi)],[x,y]],i%7===0?'#fdc883':i%3===0?'#63adac':'#c5e5ba',.7+2.7*u)
    }}else if(wavefield){
      for(let j=0;j<19;j++)for(let i=0;i<37;i++){let u=i/36,v=j/18;
        const x=(u-.5)*(340+115*v)+240+27*sin(a+2*v), y=59+v*160+29*sin(u*7+a+v*2)+12*cos(u*11-a-v*3);
        ell(c,x,y,1+2.3*v,1+1.5*v,j%4===0?'#f6be96':j%4===1?'#a9d1db':'#9e9deb')
      }
    }else for(let i=0;i<150;i++){let age=mod(t+i*.618),r=pow(age,.7)*175,phi=i*2.39996;
      c.globalAlpha=sin(age*Math.PI);ell(c,240+r*cos(phi),140+r*.67*sin(phi)+age*age*22,1+(1-age)*4,1+(1-age)*4,[p[2],p[3],p[4]][i%3])}
    c.globalAlpha=1
  }
  function pulseShape(c,t,p,k){
    let a=t*TAU;plate(c,p);
    if(k==='shape-morph'){c.save();c.translate(240,140);let pts=[];
      for(let i=0;i<=140;i++){let th=TAU*i/140;let square=1/max(abs(cos(th)),abs(sin(th))),flower=1+.28*cos(th*5);
        let f=wave(t),g=wave(t+.3);let r=65*(1+f*(square-1)+g*.77*(flower-1));pts.push([cos(th+a*.2)*r,sin(th+a*.2)*r])}
      poly(c,pts,p[1]);c.scale(.7,.7);poly(c,pts,p[2]);c.scale(.45,.45);poly(c,pts,p[4]);c.restore();return}
    if(k==='liquid-motion'||k==='liquid-transition'){for(let j=0;j<4;j++){let pts=[[-2,H]];for(let x=-2;x<490;x+=5){let z=14*sin(x/67+a+j*.75)+7*cos(x/34-a+j);pts.push([x,90+j*37+z+(k==='liquid-transition'?80*cos(a):0)])}pts.push([490,H]);poly(c,pts,[p[4],p[3],p[2],p[1]][j])}
      for(let i=0;i<6;i++){let u=mod(t+i*.25);ell(c,58+i*70,83-42*sin(Math.PI*u),2+5*(1-u),4+5*(1-u),p[2])}return}
    if(k==='burst'||k==='shatter'||k==='exploded-view'){
      const u=k==='exploded-view'?wave(t):t;let n=k==='exploded-view'?6:28;
      for(let i=0;i<n;i++){const th=i*2.39996,rr=k==='exploded-view'?u*43:u*110*(.65+i%3*.23),x=240+(k==='exploded-view'?(i-2.5)*rr:cos(th)*rr),y=140+(k==='exploded-view'?(i-2.5)*(-8-u*2):sin(th)*rr);
        if(k==='exploded-view')poly(c,[[x-27,y],[x,y-17],[x+27,y],[x,y+17]],[p[1],p[2],p[3]][i%3]);
        else if(k==='shatter')drawIn(c,x,y,u*th,1,1,()=>poly(c,[[-13,-7],[14,-12],[4,18]],[p[1],p[2],p[3]][i%3]));
        else stroke(c,[[x,y],[x+cos(th)*(10+13*(1-u)),y+sin(th)*(10+13*(1-u))]],[p[1],p[2],p[3]][i%3],4*(1-u)+1)
      }return}
    if(k==='line-draw'||k==='line-boil'||k==='cel-drawn'){const u=k==='line-draw'?clamp(t*1.4):1,step=floor(t*12);for(let j=0;j<4;j++){
      let pts=[];for(let i=0;i<=floor(u*150);i++){let th=i*TAU/150;
        let r=(58+18*sin(5*th+0.12*sin(a))+6*cos(2*th))*(1-.17*j);let off=k==='line-draw'?0:2.3*sin(th*20+step*.9+j);
        pts.push([240+cos(th)*(r+off),140+sin(th)*(r+off)])}
      if(pts.length)stroke(c,pts,[p[1],p[2],p[3],p[1]][j],j?2:4)}return}
    if(k==='repeater'||k==='kaleidoscope'){const n=k==='kaleidoscope'?12:8;for(let i=0;i<n;i++){const th=TAU*i/n;
      drawIn(c,240+cos(th+a*.25)*58,140+sin(th+a*.25)*58,th+a,1,1,()=>{poly(c,[[-10,0],[0,-36],[18,3],[0,19]],[p[1],p[2],p[3]][i%3]);ell(c,0,-18,4,4,p[4])})}return}
    if(['shape-transition','mask-transition','mask-reveal','blinds-transition','cube-transition','page-curl','push-transition','split-screen','pixelate','light-sweep','glitch','flip','stagger','zoom-through','parallax'].includes(k)){
      let u=wave(t);const basic=(shift,alt=false)=>drawIn(c,240+shift,140,a*.13,1,1,()=>mark(c,77,alt?[p[3],p[1],p[4],p[2],p[0]]:p));
      basic(0);
      if(k==='light-sweep'){c.save();c.globalAlpha=.5;let x=t*700-180;poly(c,[[x,0],[x+36,0],[x+142,H],[x+102,H]],p[4]);c.restore()}
      if(k==='glitch')for(let i=0;i<6;i++){let yy=66+mod(i*.52+t)*138;rect(c,140+27*sin(a*5+i),yy,115+i%3*25,3+i%7,p[i%3+1])}
      if(k==='stagger'){plate(c,p);for(let i=0;i<5;i++){let u=smooth((t-i*.085)*3)*clamp((1-t)*9);drawIn(c,82+i*78,178-48*u,u*1.2,u,u,()=>mark(c,33,p))}}
      if(k==='flip'){plate(c,p);drawIn(c,240,140,0,cos(a),1,()=>mark(c,77,p))}
      if(k==='zoom-through'){plate(c,p);for(let i=0;i<6;i++){let r=12*pow(1.85,i+mod(t));c.strokeStyle=p[i%3+1];c.lineWidth=3+i;c.strokeRect(240-r,140-r*.64,r*2,r*1.28)}}
      if(k==='parallax'){mountainScene(c,45*sin(a),125*sin(a),t,p);return}
      if(k==='pixelate'){let step=5+floor(25*u);for(let y=50;y<225;y+=step)for(let x=150;x<330;x+=step){let dx=x-240,dy=y-140;if(dx*dx+dy*dy<4800)rect(c,x,y,step,step,p[1+(abs(floor(dx/step)+floor(dy/step))%3)])}}
      if(['cube-transition','page-curl','push-transition'].includes(k)){plate(c,p);if(k==='cube-transition'){drawIn(c,160+100*u,140,0,1-u*.9,1,()=>mark(c,70,p));drawIn(c,310-75*u,140,0,.1+.9*u,1,()=>mark(c,70,[p[0],p[3],p[1],p[2],p[4]]))}else if(k==='page-curl'){basic(0);let x=W*(1-u);poly(c,[[x,0],[W,0],[W,H],[x+50,H]],p[3]);poly(c,[[x,0],[x+50,H],[x-30,H*.55]],p[4])}else{basic(-W*u);basic(W*(1-u),true)}}
      if(['shape-transition','mask-transition','mask-reveal','split-screen','blinds-transition'].includes(k)){
        c.save();c.beginPath();if(k==='shape-transition')c.arc(240,140,u*310,0,TAU);
        else if(k==='blinds-transition')for(let i=0;i<9;i++)c.rect(0,i*32,W,32*u);
        else c.rect(0,0,k==='split-screen'?240+80*sin(a):W*u,H);c.clip();rect(c,0,0,W,H,p[3]);basic(0,true);c.restore()
      }return}
    let u=wave(t),x=240,y=140,sx=1,sy=1,angle=0;
    switch(k){
    case 'pop-in':sx=sy=max(.01,1-Math.exp(-7*t)*cos(13*t));break;
    case 'easing':x=95+290*smooth(u);break;case 'overshoot':x=98+278*(1-Math.exp(-5*t)*cos(t*10));break;
    case 'squash-and-stretch':y=173-65*abs(sin(a));sx=1+.33*cos(a*2);sy=1/sx;break;
    case 'motion-trail':for(let i=7;i>0;i--){let a2=a-i*.16;c.globalAlpha=(8-i)*.066;drawIn(c,240+99*sin(a2),140-36*cos(a2),a2,.65,.65,()=>mark(c,47,p))}c.globalAlpha=1;x+=99*sin(a);y-=36*cos(a);angle=a;sx=sy=.65;break;
    case 'impact-shake':x+=16*sin(a*6)*Math.exp(-5*t);angle=.15*sin(a*8)*Math.exp(-5*t);break;
    case 'anticipation':x+=t<.3?-40*smooth(t/.3):t<.7?-40+155*smooth((t-.3)/.4):115*(1-smooth((t-.7)/.3));break;
    case 'follow-through':for(let i=6;i>0;i--){let a2=a-i*.18;ell(c,240+103*sin(a2)-i*6,140+22*cos(a2)+i*4,14-i,14-i,p[i%3+1])}x+=103*sin(a);y+=22*cos(a);sx=sy=.5;break;
    case 'bounce':y=184-98*abs(sin(a));break;case 'wiggle':x+=15*sin(a*5);angle=.23*sin(a*3);break;
    case 'pulse':sx=sy=.8+.36*wave(t*2);break;case 'motion-path':x+=132*cos(a);y+=51*sin(a);angle=.4*sin(a);break;
    case 'ping-pong-loop':x=104+272*(1-abs(2*t-1));break;case 'stop-motion-style':x+=95*sin(floor(t*9)/9*TAU);angle=.5*cos(floor(t*9)/9*TAU);break;
    }
    drawIn(c,x,y,angle,sx,sy,()=>mark(c,64,p))
  }
  function letterScene(c,k,t,p){
    const a=t*TAU,s='好時光',words=['拾光','日常','一起'];plate(c,p);
    if(k==='count-up'){text(c,String(floor(100*smooth(clamp(t*1.25)))).padStart(2,'0'),240,142,105,p[1]);return}
    if(k==='typewriter'){let n=floor(t*5);text(c,s.slice(0,n),240,140,67,p[1]);if(floor(t*10)%2===0)rect(c,243+min(n,3)*32,108,3,62,p[3]);return}
    if(k==='kinetic-type'||k==='kinetic-typography'){
      let step=floor(t*3),u=mod(t*3);const active=words[step];
      if(k==='kinetic-typography'){Array.from(active).forEach((ch,i)=>{let reveal=smooth(u*6-i*.6);drawIn(c,191+i*95,142+(1-reveal)*(i?89:-89),.18*(1-reveal)*(i?1:-1),.7+.3*reveal,1,()=>text(c,ch,0,0,76,p[1+i]));});return}
      c.save();c.beginPath();c.rect(83,64,314,150);c.clip();
      text(c,active,232,137+128*(1-smooth(u*4)),84,p[1]);rect(c,89,196,302*u,7,p[2]);c.restore();return
    }
    if(k==='text-mask'){c.save();c.font='900 105px "PingFang TC",sans-serif';c.textAlign='center';c.textBaseline='middle';
      let g=c.createLinearGradient(125+50*sin(a),0,346+50*sin(a),0);for(let i=0;i<=8;i++)g.addColorStop(i/8,p[1+i%3]);c.fillStyle=g;c.fillText('白告',240,140);c.restore();return}
    if(k==='text-scramble'){let idx=floor(t*14),chars='春日山光雲映晴心';let st=Array.from(s,(ch,i)=>t>(i+1)*.23?ch:chars[(i+idx)%chars.length]).join('');text(c,st,240,140,72,p[1]);for(let i=0;i<3;i++){const active=t<(i+1)*.23;rect(c,138+i*73,193,53,active?4:2,active?p[2]:p[3])}return}
    if(k==='variable-font-animation'){drawIn(c,240,140,0,.65+.55*wave(t),1,()=>text(c,'相伴',0,0,83,p[1],floor(300+600*wave(t))));return}
    Array.from('與你一起').forEach((ch,i)=>{let phase=(i-1.5)*.54;let path=k==='text-on-a-path';const x=path?240+104*sin(phase+.42*sin(a)):105+i*90;const y=path?204-76*cos(phase+.42*sin(a)):140+28*sin(a+i*.9);drawIn(c,x,y,path?phase*.54+.2*sin(a):0,1,1,()=>text(c,ch,0,0,54,p[i===2?2:1]))})
  }
  function feature(c,k,t,p){
    let a=t*TAU,s=sin(a),u=wave(t);
    if(k==='wavefield'||k==='generative-particles'){field(c,t,p,k);return}
    if(k==='kinetic-type'){letterScene(c,k,t,p);return}
    if(k==='shape-morph'||k==='cel-drawn'||k==='liquid-motion'||k==='line-draw'){pulseShape(c,t,p,k);return}
    if(k==='cut-paper'){
      rect(c,0,0,W,H,'#faf1da');
      const frame=Math.floor(t*16)/16*TAU;
      ell(c,344,66,26,26,'#d35b42');ridge(c,174,15*s,1,24,'#acbbb3');ridge(c,195,24*s,2,16,'#86a7a4');
      drawIn(c,237+14*sin(frame),177+3*cos(frame),.045*sin(frame),1,1,()=>{
        c.shadowColor='rgba(49,67,62,.23)';c.shadowOffsetX=3;c.shadowOffsetY=4;
        poly(c,[[-76,-5],[79,-5],[54,15],[-48,15]],'#285856');
        poly(c,[[-2,-105],[-3,-13],[-67,-13]],'#e68e70');poly(c,[[3,-85],[56,-13],[3,-13]],'#f3cf89');
        stroke(c,[[0,-106],[0,-7]],'#54483e',2)});
      for(let j=0;j<3;j++)stroke(c,[[66+j*129,224+3*cos(frame+j)],[111+j*129,224+3*cos(frame+j)]],'#527779',2);
      return
    }
    if(k==='ink-liquid'){
      rect(c,0,0,W,H,'#e2eee9');
      for(let j=0;j<5;j++){let cx=108+j*64+10*cos(a+j),cy=138+28*sin(a+j);let points=[];
        for(let i=0;i<=100;i++){let th=TAU*i/100,rad=(28+7*j)*(1+.14*sin(3*th+a+j)+.11*cos(4*th-a+j));points.push([cx+rad*cos(th),cy+rad*sin(th)])}
        poly(c,points,['#aac9c0','#79b0a6','#428c87','#216a70','#124857'][j]);
        stroke(c,points.slice(56,68),'#e5f1d6',3)
      }return
    }
    if(k==='cel-character'){
      rect(c,0,0,W,H,'#f4ead2');let fr=Math.floor(t*12)/12*TAU;
      drawIn(c,240+8*sin(fr),150+5*sin(fr),.04*sin(fr),1,1,()=>{
        const body=[];
        for(let i=0;i<=100;i++){let th=TAU*i/100,r=1+.018*cos(th*13+fr*3);body.push([58*r*cos(th),42*r*sin(th)])}
        poly(c,body,'#e8a255');stroke(c,body,'#4b4639',3.2,true);
        let wing=12*sin(fr);poly(c,[[-16,3],[-50,-35+wing],[-40,10],[0,18]],'#cd7654');
        poly(c,[[50,-12],[76,-2],[50,3]],'#7c6652');ell(c,32,-15,4,4,'#302d2c');
        stroke(c,[[-14,41],[-17,58],[-25,60]],'#4b4639',3);stroke(c,[[18,40],[21,55],[12,57]],'#4b4639',3);
      });return
    }
    if(k==='paper-collage'){
      rect(c,0,0,W,H,'#f6e9ca');ell(c,347,73,37,37,'#e57752');
      for(let i=0;i<3;i++)drawIn(c,100+140*i,257,.09*sin(a+i),1,1,()=>{
        c.shadowColor='#765c574d';c.shadowOffsetX=3;c.shadowOffsetY=5;c.shadowBlur=7;
        let col=['#34554d','#b76f82','#377c72'][i];
        stroke(c,[[0,0],[-2,-53],[7,-112]],'#534f40',4);
        poly(c,[[0,-37],[-29,-45],[-45,-79],[-22,-73]],col);poly(c,[[-1,-61],[16,-96],[42,-103],[35,-80]],col);
        for(let j=0;j<8;j++)drawIn(c,7,-108,j*TAU/8+.12*cos(a+i),1,1,()=>poly(c,[[0,2],[-9,-15],[-8,-36],[5,-42],[12,-19]],[['#df9658','#ffbd72'],['#a2849d','#d2acbe'],['#e47665','#f3a38c']][i][j%2]));
        ell(c,7,-108,12,12,'#70544c')
      });return}
    if(k==='clay-stop'||k==='character-states'){
      const frame=k==='clay-stop'?floor(t*10)/10:t;let step=wave(frame);
      rect(c,0,0,W,H,k==='clay-stop'?'#efd8bd':'#c5dfca');
      ell(c,242,219,73,9,'#d1bca1');let yy=146-(k==='clay-stop'?11*step:0);
      let skin=k==='clay-stop'?gradient(c,236,yy,68,'#ffe3ae','#d18762'):'#e59f71';
      ell(c,240,yy,66,60,skin,-.04);ell(c,183,yy+10,15,21,'#c88c68',-.45);ell(c,296,yy+11,15,21,'#d89d71',.45);
      for(let j of [-1,1]){ell(c,240+j*29,yy+58,20,12,'#a47761');ell(c,240+j*24,yy-6,4.8,max(1,7*(1-.94*pow(wave(t*2),16))),'#483c34');ell(c,240+j*37,yy+9,8,4,'#e69478')}
      stroke(c,[[236,yy+9],[241,yy+12+3*step],[247,yy+9]],'#725447',2.8);
      drawIn(c,238,yy-58,.12*s,1,1,()=>{ell(c,-7,-8,6,15,'#658968',-.5);ell(c,8,-9,7,18,'#789c70',.58)});return}
    if(k==='surreal-space'){rect(c,0,0,W,H,'#1e2637');for(let i=9;i>=0;i--){
      let f=pow(.78,i-mod(t)),cx=244+16*sin(i*.36+a),cy=139+11*cos(i*.39+a);
      c.save();c.translate(cx,cy);c.rotate(.04*i+.04*s);c.strokeStyle=['#f9c09f','#9b969b','#636c8a'][i%3];c.lineWidth=3+9*f;c.strokeRect(-223*f,-121*f,446*f,242*f);c.restore()
    }return}
    if(k==='double-exposure'){rect(c,0,0,W,H,'#f2dfbe');c.save();c.beginPath();c.moveTo(147,253);c.quadraticCurveTo(202,228,205,199);c.bezierCurveTo(155,167,162,84,205,50);c.bezierCurveTo(257,7,318,36,315,85);c.lineTo(333,119);c.lineTo(315,126);c.quadraticCurveTo(321,166,287,166);c.lineTo(290,203);c.lineTo(339,253);c.closePath();c.clip();mountainScene(c,56*s,83*s,t,['#ddbba2','#42564e','#658a7c','#eaa279','#ffe1a8']);c.restore();return}
    if(k==='audio-graphics'){rect(c,0,0,W,H,'#1c333b');for(let i=0;i<44;i++){let h=(24+69*pow(abs(sin(i*.17+a)),1.4)+28*abs(cos(i*.54-a*2)))*sin(Math.PI*(i+.5)/44);rect(c,42+i*9,140-h*.77,5,h,['#9cbfa2','#e1ce92','#de8e74'][floor(i/7)%3])}return}
    if(k==='brand-modules'||k==='bauhaus'){rect(c,0,0,W,H,p[0]);for(let j=0;j<2;j++)for(let i=0;i<4;i++){let u=wave(mod(t-(i+j)*.085));drawIn(c,105+i*90,95+j*90,u*Math.PI/2,1,1,()=>{
      if((i+j)%3===0)mark(c,39,p);else if((i+j)%3===1){poly(c,[[-36,36],[-36,-36],[36,36]],p[1]);ell(c,17,-18,16,16,p[3])}else for(let k=0;k<4;k++)rect(c,-30+k*18,-33,8,66,p[1+k%3])})}return}
    if(k==='pixel'){rect(c,0,0,W,H,'#2d334b');let tile=12,bx=168+floor(s*2)*tile,by=80-floor(u*2)*tile;const sprite=['...aa....','..aaaa...','.aabbaa..','.aaccaa..','..addaa..','..aaaa...','.aabba...','..a..a...'];let colors={a:'#f4b477',b:'#ffd8a2',c:'#273846',d:'#e67d79'};sprite.forEach((r,j)=>[...r].forEach((d,i)=>{if(colors[d])rect(c,bx+i*tile,by+j*tile,tile,tile,colors[d])}));for(let i=0;i<42;i++)rect(c,i*12,216+(i%4===1?12:0),12,13,i%2?'#8bb58e':'#739673');return}
    if(k==='hud'||k==='synthwave'){rect(c,0,0,W,H,'#19263e');const col=k==='hud'?'#72e7d1':'#cb89d0';
      if(k==='synthwave')ell(c,240,96,50,50,'#f4a37c');
      for(let i=-6;i<7;i++)stroke(c,[[240+i*10,136],[240+i*87,290]],col,1.2);
      for(let i=0;i<10;i++){let yy=136+pow(mod(i/10+t*.2),2)*153;stroke(c,[[0,yy],[W,yy]],col,1.2)}
      if(k==='hud'){for(let j=1;j<=4;j++){c.beginPath();c.arc(240,116,j*19,a+j,a+j+Math.PI*1.65);c.strokeStyle=j%2?col:'#e3bd8c';c.lineWidth=j===3?3:1.3;c.stroke()}stroke(c,[[240,116],[240+65*cos(a),116+65*sin(a)]],col,2)}return}
    if(k==='isometric'||k==='render'){rect(c,0,0,W,H,p[0]);for(let j=0;j<3;j++)for(let i=0;i<3;i++){let x=240+(i-j)*41,y=125+(i+j)*22,sz=20,h=24+38*wave(t-(i+j)*.15);poly(c,[[x-40,y-h],[x,y-h-sz],[x+40,y-h],[x,y-h+sz]],p[4]);poly(c,[[x-40,y-h],[x,y-h+sz],[x,y+sz],[x-40,y]],p[2]);poly(c,[[x+40,y-h],[x,y-h+sz],[x,y+sz],[x+40,y]],p[1])}if(k==='render')ell(c,244,52-12*u,28,28,gradient(c,244,52-12*u,28,p[4],p[3]));return}
    if(k==='aurora'){let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#7c96b4');g.addColorStop(.5+.18*s,'#d8c8d7');g.addColorStop(1,'#91b7a1');rect(c,0,0,W,H,g);for(let j=0;j<3;j++){c.save();c.translate(135+j*96,136+j*6);c.rotate(-.27+.07*s);c.fillStyle='rgba(255,255,255,.23)';c.strokeStyle='rgba(255,255,255,.75)';c.beginPath();c.roundRect(-57,-55,114,110,20);c.fill();c.stroke();c.restore()}return}
    if(k==='captions'){plate(c,p);const u=.88+.16*wave(t*2);drawIn(c,240,140,-.09+.03*s,u,u,()=>{for(let i=0;i<14;i++){let th=i*TAU/14,r1=82,r2=110+11*(i%3);stroke(c,[[cos(th)*r1,sin(th)*r1*.62],[cos(th)*r2,sin(th)*r2*.62]],p[2],5)}text(c,'好精彩',3,6,59,p[1]);text(c,'好精彩',0,0,59,p[4])});return}
    if(k==='sticker'){plate(c,p);drawIn(c,240,140,s*.12,.85+.08*u,.85+.08*u,()=>{for(let i=0;i<9;i++)ell(c,41*cos(i*TAU/9),41*sin(i*TAU/9),35,35,p[4]);fan(c,0,0,69,[p[2],p[3],p[2],p[1]])});return}
    plate(c,p);drawIn(c,240,140,a*.15,1,1,()=>mark(c,69,p))
  }
  const mgTypes=['flat','line-draw','isometric','render','cel-character','cut-paper','ink-liquid','shape-morph','bauhaus','synthwave','','aurora','','','','','','captions','sticker','pixel','','hud'];
  const imageCache=new Map();
  function posterFor(id){if(!imageCache.has(id)){const im=new Image();im.decoding='async';window.HalStudioImages.load(im,id);imageCache.set(id,im)}return imageCache.get(id)}
  function lemo(c,id,t,p,im){
    const k=id.slice(5),a=t*TAU,s=sin(a),u=wave(t),is=(re)=>re.test(k);
    if(k==='living-screencast'){feature(c,'pixel',t,p);rect(c,36,37,101,4,'#eecc86');rect(c,36,49,74,3,'#a3c8b0');return}
    if(!im?.naturalWidth){feature(c,is(/ink|sketch|chalk|line|marker|pen/)?'line-draw':is(/paper|collage|cut/)?'paper-collage':is(/glass/)?'aurora':is(/pixel|game/)?'pixel':is(/tech|security|hud|radar|circuit/)?'hud':'brand-modules',t,p);return}
    const iw=im.naturalWidth,ih=im.naturalHeight;let z=1.025+.046*u,x=4*s,y=2*cos(a),ang=0;
    if(is(/silent-film|newsreel|scratch-film|backrooms/)){let j=floor(t*20);x=2*sin(j*9);y=2.4*cos(j*5);ang=.007*sin(j*11)}
    if(is(/isometric|lowpoly|diorama|tilt-shift|toy|3d|hd-2d/)){z=1.08;x=12*s;y=5*cos(a)}
    if(is(/flat-space|desktop-flythrough|glass-product|map-explainer/)){z=1+.17*u;x=0;y=0}
    if(is(/cel-anime|rubber-hose|microgame|shadow-puppet|pop-art|pictogram|game-show/)){x=7*sin(floor(t*9)/9*TAU);y=4*cos(floor(t*9)/9*TAU)}
    const size=max(W/iw,H/ih)*z, w=iw*size,h=ih*size;
    drawIn(c,240+x,140+y,ang,1,1,()=>c.drawImage(im,-w/2,-h/2,w,h));
    c.save();
    if(k==='watercolor'||k==='ink-wash'){
      const wash=k==='watercolor'?'#faf3de':'#f8f1dd';
      for(let j=0;j<9;j++){
        const cx=57+j*49,cy=107+35*sin(j*1.8),r=52+24*cos(j*.8);
        const fade=1-smooth((t-j*.06)*2.65);
        if(fade<=0)continue;
        c.globalAlpha=fade*.70;const pigment=c.createRadialGradient(cx,cy,5,cx,cy,r*1.6);
        pigment.addColorStop(0,wash);pigment.addColorStop(.55,wash);pigment.addColorStop(1,'transparent');
        ell(c,cx,cy,r*1.6,r*1.6,pigment);
      }
    }else if(is(/crayon-book|marker-paper|sketchnote|whiteboard|stick-explainer|one-line|urban-sketch|colored-pencil|ipad-sketch|chalkboard|woodcut|engraving|pen-plotter|impasto|instruction-manual|hardcore-info/)){
      const coords=[];for(let i=0;i<floor(110*t);i++){let q=i/110;coords.push([70+331*q,172-49*sin(q*Math.PI)+14*sin(q*TAU*2)])}
      if(coords.length){c.globalAlpha=.72;stroke(c,coords,k==='chalkboard'?'#eee4c9':p[1],k==='impasto'?5:k==='watercolor'?8:2);let [ex,ey]=coords.at(-1);ell(c,ex,ey,3,3,p[3])}
    }else if(is(/newsreel|silent-film|scratch-film|printed-long-take|backrooms|archive-lighttable/)){
      let f=floor(16*t);c.globalAlpha=.11+.04*cos(f*8);for(let i=0;i<4;i++){let xx=mod((i+f)*.183)*W;stroke(c,[[xx,1],[xx+1,279]],p[4],1)}
      for(let i=0;i<20;i++)ell(c,mod(f*.37+i*.618)*W,mod(f*.13+i*.73)*H,1.2,.8,p[1]);
    }else if(is(/teardown|assembly-line|precise-mechanism|blueprint|iso-infographic|engineering|briefing-board|dataviz|data-physical|spreadsheet|transit-map/)){
      c.globalAlpha=.8;for(let i=0;i<4;i++){let q=smooth(clamp(t*2-i*.23));if(q<.02)continue;let xx=96+i*94,yy=191-i%2*48;stroke(c,[[xx,yy],[xx+25*q,yy-32*q],[xx+50*q,yy-32*q]],p[4],2);ell(c,xx,yy,4,4,p[3])}
    }else if(is(/pointillism|microscope|firefly|lidar|flow-field|oscilloscope|neon-tubes|circuit-board|pip-simulation/)){
      for(let i=0;i<34;i++){let phi=i*2.39996,r=12+3*i,xx=240+1.7*r*cos(phi+a*.31),yy=140+.83*r*sin(phi+.33*sin(a));c.globalAlpha=.22+.7*wave(t*2+i*.17);if(k==='flow-field')stroke(c,[[xx-13,yy+5],[xx,yy]],p[4],1.3);else ell(c,xx,yy,2+i%3,2+i%3,p[4])}
    }else if(is(/radar|documentary|xray|hologram|satellite|thermal|holographic/)){
      c.globalAlpha=.22;let y0=H*t;let g=c.createLinearGradient(0,y0-55,0,y0);g.addColorStop(0,'transparent');g.addColorStop(1,'#b3f3cb');rect(c,0,y0-55,W,55,g);stroke(c,[[0,y0],[480,y0]],'#e7ffe9',3)
    }else if(is(/gilded|glass|stained|lantern|paper-popup|stained|illumination|art-deco|white-model/)){
      let xx=-120+t*710,g=c.createLinearGradient(xx-50,0,xx+80,0);g.addColorStop(0,'transparent');g.addColorStop(.55,'rgba(255,239,176,.35)');g.addColorStop(1,'transparent');poly(c,[[xx-65,0],[xx+70,0],[xx+139,H],[xx,H]],g)
    }else if(is(/countdown/)){text(c,String(3-floor(t*3)),239,137,83,p[4]);}
    else if(is(/caption-news|news-package|dark-keynote|text-flash|swiss-motion/)){
      const words=['此刻','相聚','時光'];let i=floor(t*3),z=mod(t*3);rect(c,30,194,166*smooth(z*6),49,p[1]);c.globalAlpha=clamp(z*7);text(c,words[i],55,219,26,p[4],750,'left')
    }else if(is(/risograph|silkscreen|dossier|paper|vintage-collage|manga|kino-montage|visual-investigation|comic-history/)){
      c.globalAlpha=.22;let sl=56+234*u;let sw=w?20:0;c.drawImage(im,iw*sl/W,0,iw*sw/W,ih,sl+9*s,2,sw,H)
    }else if(is(/game|pixel|ascii|one-bit/)){
      c.globalAlpha=.1;for(let i=0;i<H;i+=5)rect(c,0,i+floor(t*5),W,1,'#102514')
    }else if(is(/telestrator|map|sketch/)){stroke(c,[[83,185],[156,169],[191+132*u,95+44*s]],p[4],4);ell(c,191+132*u,95+44*s,7,7,p[3])}
    else if(k==='double-exposure'){c.globalAlpha=.26*u;c.drawImage(im,10*s,-3,W,H)}
    c.restore()
  }
  function render(c,card,t,p,im){
    let id=card.id,k;
    if(id.startsWith('lemo-'))return lemo(c,id,t,p,im);
    if(id.startsWith('hover-')||id.startsWith('animate-'))return unit(c,id,t,p);
    if(id.startsWith('spin-'))return spinner(c,id.slice(5),t,p);
    if(id==='study-particles')return feature(c,'wavefield',t,p);
    if(id.startsWith('motion-style-'))return feature(c,id.slice(13),t,p);
    if(id.startsWith('mg-'))return feature(c,mgTypes[Number(id.slice(3,5))-1],t,p);
    if(/^motion-camera2?-/.test(id))return camera(c,id.replace(/^motion-camera2?-/,'') ,t,p);
    if(/^motion-(ui|lp[23]?)-/.test(id)&&typeof window.HalStudioUI==='function'){k=id.replace(/^motion-(ui|lp[23]?)-/,'');window.HalStudioUI(c,k,t,p);return}
    k=id.replace(/^motion-motion2?-/,'');
    if(/^(text-|typewriter|count-up|kinetic-typography|wave-text|variable-font)/.test(k))return letterScene(c,k,t,p);
    if(k==='particles')return field(c,t,p,k);
    return pulseShape(c,t,p,k)
  }
  const previews=new Map();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,last=0;
  function paint(item){
    const c=item.ctx,canvas=c.canvas,el=item.host,r=el.getBoundingClientRect();
    if(r.width<=0||r.height<=0)return;
    const scale=min(window.devicePixelRatio||1,1.6,920/r.width);
    const w=max(1,Math.round(r.width*scale)),h=max(1,Math.round(r.height*scale));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    c.save();c.setTransform(w/W,0,0,h/H,0,0);try{render(c,item.card,mod(item.time/item.period),item.p,item.im)}finally{c.restore()}
  }
  function shouldRun(it){return it.visible&&!it.paused&&!document.hidden&&(!reduced.matches||it.manual)}
  function tick(now){
    frame=0;if(!last)last=now;let dt=now-last;
    if(dt>=40){
      last=now;for(const [el,it] of previews){if(!el.isConnected){it.dispose();continue}if(shouldRun(it)){it.time+=min(dt,100);paint(it)}}
    }
    for(const it of previews.values())if(shouldRun(it)){frame=requestAnimationFrame(tick);break}
  }
  function schedule(){if(!frame){last=0;frame=requestAnimationFrame(tick)}}
  const watch=new IntersectionObserver(entries=>{for(const e of entries){const it=previews.get(e.target);if(it){it.visible=e.isIntersecting;if(it.visible)paint(it)}}schedule()});
  const sizing=new ResizeObserver(entries=>{for(const e of entries){const it=previews.get(e.target);if(it)paint(it)}});
  reduced.addEventListener('change',schedule);document.addEventListener('visibilitychange',schedule);
  function mount(host,card){
    if(!host||!card||!card.id)throw new TypeError('動畫預覽缺少卡片資料');
    previews.get(host)?.dispose();
    const canvas=document.createElement('canvas');canvas.setAttribute('role','img');canvas.setAttribute('aria-label',(card.title||'風格')+'動態示意');
    Object.assign(canvas.style,{display:'block',width:'100%',height:'100%',position:'absolute',inset:'0',pointerEvents:'none'});
    if(getComputedStyle(host).position==='static')host.style.position='relative';
    host.append(canvas);
    const ctx=canvas.getContext('2d',{alpha:false}),seed=hash(card.id),period=card.id.startsWith('spin-')?2200:card.id.startsWith('motion-camera')?5400:4000;
    const im=card.id.startsWith('lemo-')&&card.id!=='lemo-living-screencast'?posterFor(card.id):null;
    const it={ctx,host,card,p:palettes[seed%palettes.length],period,time:period*.34,visible:false,paused:false,manual:false,im};
    const afterImage=()=>{if(previews.get(host)===it)paint(it)};
    function dispose(){watch.unobserve(host);sizing.unobserve(host);if(previews.get(host)===it)previews.delete(host);im?.removeEventListener('load',afterImage);canvas.remove()}
    it.dispose=dispose;previews.set(host,it);
    if(im&&(!im.complete||!im.naturalWidth))im.addEventListener('load',afterImage,{once:true});
    watch.observe(host);sizing.observe(host);paint(it);schedule();
    return {pause(){it.paused=true},play(){it.manual=true;it.paused=false;schedule()},destroy:dispose};
  }
  window.HalStudioMotion={mount};
})();
