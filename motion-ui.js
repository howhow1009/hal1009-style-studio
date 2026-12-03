/* Original, time-driven interface studies for the personal drawing studio. */
(() => {
  'use strict';
  const TAU=Math.PI*2, S=Math.sin, C=Math.cos, min=Math.min,max=Math.max;
  const cap=n=>max(0,min(n,1)), smooth=n=>{n=cap(n);return n*n*(3-2*n)};
  const ease=(n,a,b)=>smooth((n-a)/(b-a)), fraction=n=>n-Math.floor(n);
  const mix=(a,b,n)=>a+(b-a)*n;
  window.HalStudioUI=function (ctx,key,t,palette) {
    const [bg,ink,accent,second,cream]=palette, white='#fffaf2', muted='#cbd0c7', green='#267955',red='#a63a3a';
    const q=ease(t,.12,.35)*(1-ease(t,.74,.96)), phase=TAU*t, wave=.5-.5*C(phase);
    const idx=Math.min(2,Math.floor(t*3)), p=ease(t,.13,.76);
    const font='"PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif';
    function box(x,y,w,h,col,r=0){
      if(w<=.001||h<=.001)return;ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));ctx.fill();
    }
    function oval(x,y,rx,ry,col,ang=0){if(rx<=0||ry<=0)return;ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,ang,0,TAU);ctx.fill();}
    function dot(x,y,r,col){oval(x,y,r,r,col)}
    function line(a,b,col,width=2){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();}
    function poly(points,col){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=col;ctx.fill();}
    function word(s,x,y,sz=17,col=ink,align='left',weight=650){ctx.font=weight+' '+sz+'px '+font;ctx.fillStyle=col;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y);}
    function local(fn,x=0,y=0,scale=1,angle=0){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(angle);fn();ctx.restore();}
    function alpha(a,fn){if(a<.001)return;ctx.save();ctx.globalAlpha*=cap(a);fn();ctx.restore();}
    function clip(x,y,w,h,fn,r=0){if(w<=0||h<=0)return;ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,min(w/2,h/2,r));ctx.clip();fn();ctx.restore();}
    function label(s,x,y,w=120,col=accent,fg=white,h=34){box(x,y,w,h,col,h/2);word(s,x+w/2,y+h/2,15,fg,'center');}
    function tick(x,y,s=1,col=white){line([x-5*s,y],[x-1*s,y+4*s],col,3*s);line([x-1*s,y+4*s],[x+7*s,y-5*s],col,3*s);}
    function ring(x,y,r,col,angle=phase*2,part=.72){ctx.strokeStyle=col;ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.arc(x,y,r,angle,angle+TAU*part);ctx.stroke();}
    function cursor(x,y){poly([[x,y],[x+4,y+22],[x+10,y+15],[x+19,y+13]],white);poly([[x+2,y+3],[x+6,y+18],[x+10,y+13],[x+16,y+12]],ink);}
    function pic(x,y,w,h,n=0,drift=0){
      if(w<=1||h<=1)return;
      const sets=[[cream,accent,second,ink],['#d4ebe5','#d5894c','#648b81','#194d4a'],['#ffe2bc','#af695c','#be9868','#68546f'],['#cdd7ed','#cf8160','#788bb6','#454e72']];
      const cs=sets[(Math.abs(n)|0)%sets.length];
      clip(x,y,w,h,()=>{
        box(x,y,w,h,cs[0]);dot(x+w*(.68+.08*drift),y+h*.28,w*.10,cs[1]);
        poly([[x-w*.1,y+h],[x+w*.27+drift*8,y+h*.28],[x+w*.77,y+h],[x+w*1.1,y+h]],cs[2]);
        poly([[x+w*.2,y+h],[x+w*.78+drift*12,y+h*.48],[x+w*1.1,y+h*.83],[x+w*1.1,y+h]],cs[3]);
        for(let j=0;j<5;j++)line([x+w*(.04+.10*j),y+h],[x+w*(.12+.10*j),y+h*.77],cs[0],1.4);
      },5);
    }
    function noteRows(x,y,w=180,n=3,alt=0){for(let i=0;i<n;i++){dot(x+7,y+12+i*24,5,[accent,second,ink][(i+alt)%3]);box(x+20,y+9+i*24,w*(.51+.18*((i+alt)%3)),6,muted,3);}}
    function tinyCard(x,y,w,h,n){pic(x,y,w,h*.70,n);box(x,y+h*.76,w*(.46+.1*(n%3)),5,ink,2);box(x,y+h*.87,w*.65,4,muted,2);}
    function dim(a=.35){alpha(a,()=>box(36,43,408,208,ink));}
    function baseContent(){word('今日選集',74,81,21);tinyCard(74,106,142,106,0);noteRows(240,103,139,4);}
    function device(){box(0,0,480,280,bg);alpha(.12,()=>{for(let i=-80;i<500;i+=18)line([i,280],[i+90,0],ink,1);});box(41,29,406,228,'#00000023',15);box(36,23,408,228,white,14);line([36,48],[444,48],muted,1);[accent,second,muted].forEach((v,i)=>dot(55+i*10,36,2.8,v));box(184,33,112,5,'#e4e5df',3);}
    function photoCard(x,y,z,n=0){local(()=>{box(-84,-51,168,108,white,7);pic(-77,-45,154,81,n);box(-71,43,60,3,ink,2);},x,y,z);}
    function checkBox(x,y,on){box(x,y,20,20,on?green:muted,5);if(on)tick(x+10,y+10,.85);}
    function photoRow(y,j){tinyCard(64,y,96,65,j);word(['河畔步道','山間日記','午後庭院'][j%3],175,y+20,17);noteRows(175,y+30,157,1);}
    function gradient(x1,y1,x2,y2,stops){let g=ctx.createLinearGradient(x1,y1,x2,y2);stops.forEach(([offset,col])=>g.addColorStop(offset,col));return g;}
    function constellation(x,y,radio=0){for(let k=0;k<8;k++){let theta=k*TAU/8;dot(x+C(theta)*(15+radio*48),y+S(theta)*(15+radio*48),3*(1-radio),k%2?second:accent);}}
    function topBar(y=50,h=36){box(37,y,406,h,ink);word('白告選集',61,y+h/2,16,white);line([374,y+h/2-3],[404,y+h/2-3],white,2);line([374,y+h/2+4],[397,y+h/2+4],white,2);}
    function bodySlides(off=0){for(let i=-1;i<5;i++){let j=(i+9)%3;photoRow(80+i*77-off,j);}}
    function movingPath(u){return [240+128*S(TAU*u),153+40*S(2*TAU*u+.4)];}
    function fieldText(s){box(90,96,300,60,'#e4e7e0',12);box(92,98,296,56,white,10);word(s,109,126,19);}
    function button(s){label(s,157,116,166,ink,white,45);}
    device();
    clip(37,49,406,201,()=>{
    switch(key){
      case 'modal-dialog':case 'exit-intent-popup':
        baseContent();if(key==='exit-intent-popup')cursor(280,110-86*wave);dim(q*.43);
        alpha(q,()=>local(()=>{box(-102,-53,204,106,white,12);word(key==='modal-dialog'?'移除這張卡片？':'下次再來看看',0,-19,18,ink,'center');label(key==='modal-dialog'?'確認移除':'收藏選集',-47,10,94,ink);},240,146,.9+.1*q));break;
      case 'drawer':baseContent();dim(.20*q);box(-126+163*q,49,163,201,cream);word('工作台',-104+163*q,81,21);noteRows(-104+163*q,104,120,4);break;
      case 'bottom-sheet':baseContent();dim(.22*q);box(37,251-97*q,406,113,cream,17);box(218,261-97*q,44,4,muted,2);word('選集詳情',71,290-97*q,20);noteRows(69,306-97*q,160,1);break;
      case 'accordion':
        for(let i=0;i<3;i++){let y=71+i*40+(i>0?40*q:0);box(73,y,334,34,i?white:cream,5);word(['如何收藏風格？','如何搜尋？','如何分享？'][i],90,y+17,16);local(()=>{line([-5,-2],[0,3],ink);line([0,3],[5,-2],ink);},383,y+17,1,i===0?q*Math.PI:0);}
        clip(86,106,270,40*q,()=>word('點選卡片上的愛心即可收藏。',90,123,14));break;
      case 'dropdown-menu':word('所在區域',120,78);box(116,96,246,37,cream,6);word(t>.65?'北區':'選擇區域',132,115,16);word('⌄',338,110);clip(116,134,246,82*q,()=>{box(116,134,246,82,white,4);['北區','中區','南區'].forEach((s,i)=>{if(i===0)box(118,136,240,25,cream,3);word(s,134,149+25*i,15);});});break;
      case 'tooltip':dot(240,161,20,accent);word('？',240,160,22,white,'center');alpha(q,()=>{label('查看說明',183,97,114,ink);poly([[232,129],[249,129],[240,140]],ink);});cursor(299-54*q,171);break;
      case 'popover':label('詳情',99,129,88,accent);alpha(q,()=>{box(205,86,160,115,cream,12);poly([[205,128],[191,141],[205,153]],cream);word('風格資訊',224,109,17);box(224,130,97,5,muted,3);label('確定',224,151,63,ink,white,29);});break;
      case 'toast':baseContent();label('✓　已儲存',454-166*q,198,146,ink,white,36);break;
      case 'tabs':{
        const tx=79+107*(ease(t,.15,.29)+ease(t,.54,.68));['精選','風格','收藏'].forEach((s,i)=>word(s,112+107*i,88,17,ink,'center'));box(tx,108,69,4,accent,2);pic(77,122,323,99,idx);break;}
      case 'carousel':{
        const offset=(ease(t,.16,.37)+ease(t,.56,.75))*276;
        clip(102,67,276,131,()=>{for(let i=0;i<3;i++)pic(102+276*i-offset,67,274,131,i);});for(let i=0;i<3;i++)dot(226+14*i,215,4,idx===i?accent:muted);break;}
      case 'toggle-switch':word('接收更新通知',89,145,22);box(289,125,80,40,muted,20);alpha(q,()=>box(289,125,80,40,green,20));dot(309+40*q,145,16,white);break;
      case 'segmented-control':{
        const f=ease(t,.16,.32)+ease(t,.53,.68);box(116,68,249,36,cream,16);box(118+82*f,70,81,32,accent,14);['日','週','月'].forEach((s,i)=>word(s,159+i*82,86,15,i===Math.round(f)?white:ink,'center'));for(let i=0;i<7;i++){let h=27+39*(.5+.5*S(i*2+f));box(129+i*33,211-h,19,h,i%2?second:accent,3);}break;}
      case 'filter-chips':label('全選',81,72,78,ink);label(q>.5?'✓　風景':'風景',168,72,90,q>.5?green:second);for(let i=0;i<3;i++)alpha(i===1?1-q:1,()=>tinyCard(78+110*i-(i===2?110*q:0),127,93,81,i));break;
      case 'range-slider':{let l=116+48*wave,r=357-36*q;box(92,150,300,6,muted,3);box(l,150,r-l,6,accent,3);for(const [x,n] of [[l,Math.round(10+22*wave)],[r,Math.round(90-14*q)]]){dot(x,153,12,ink);label(String(n),x-21,103,42,accent,white,28);}break;}
      case 'stepper':{let n=1+Math.floor(t*4);box(125,109,230,72,cream,18);word('−',165,145,29,ink,'center');word('＋',312,145,27,ink,'center');word(String(n),240,144,32+7*S(Math.PI*fraction(t*4)),ink,'center');break;}
      case 'pagination':for(let i=0;i<3;i++)tinyCard(79+i*107,73,90,88,i+idx);dot(204+36*(ease(t,.17,.30)+ease(t,.50,.65)),196,16,accent);['1','2','3'].forEach((s,i)=>word(s,204+i*36,197,15,idx===i?white:ink,'center'));break;
      case 'hamburger-menu':topBar(49,42);box(353,51,76,38,ink);local(()=>{local(()=>line([-13,0],[13,0],white,2.8),0,-6*(1-q),1,q*Math.PI/4);alpha(1-q,()=>line([-13,0],[13,0],white,2.8));local(()=>line([-13,0],[13,0],white,2.8),0,6*(1-q),1,-q*Math.PI/4);},393,69);clip(37,91,406,135*q,()=>{box(37,91,406,135,cream);['首頁','作品','聯絡'].forEach((s,i)=>word(s,81,117+i*38,17));});break;
      case 'breadcrumbs':{let n=1+Math.floor(t*3);['首頁','課程','網頁設計'].slice(0,n).forEach((s,i)=>{word(s,84+i*96,109,17,i===n-1?ink:accent);if(i<n-1)word('›',150+i*96,108,21,muted);});word(['精選內容','課程總覽','網頁設計'][n-1],84,161,27);break;}
      case 'mega-menu':topBar(49,38);word('作品',225,68,14,white);clip(37,87,406,128*q,()=>{box(37,87,406,128,cream);['新作','館藏','設計'].forEach((v,i)=>{word(v,59+i*72,113,15);noteRows(57+i*72,131,53,2);});pic(285,107,130,77,1);});break;
      case 'step-indicator':for(let i=0;i<4;i++){let x=104+90*i;if(i<3)box(x,120,90,3,i<Math.floor(t*4)?accent:muted);dot(x,122,15,i<=Math.floor(t*4)?accent:muted);if(i<Math.floor(t*4))tick(x,122);else word(String(i+1),x,122,13,white,'center');word(['資訊','確認','付款','完成'][i],x,161,15,ink,'center');}break;
      case 'skeleton-screen':for(let i=0;i<3;i++){let y=77+i*48;box(82,y,41,34,muted,6);box(136,y+3,228-i*18,8,muted,4);box(136,y+20,140,5,muted,3);}alpha(.48,()=>box(51,68,374,162,gradient(45+420*t,0,145+420*t,0,[[0,'#ffffff00'],[.48,white],[1,'#ffffff00']])));break;
      case 'spinner':if(t<.74)ring(240,145,26,accent,phase*3);else{dot(240,145,28,green);tick(240,145,2);}break;
      case 'badge':{box(186,103,68,70,cream,25);word('鈴',220,138,27,ink,'center');if(t<.84){let r=15+4*S(Math.PI*cap((t-.4)*7));dot(256,103,r,accent);word(t>.42?'4':'3',256,103,16,white,'center');}break;}
      case 'empty-state':alpha(.25+.75*q,()=>{box(204,74,72,56,cream,9);line([211,122],[233,100],accent,3);line([233,100],[263,123],accent,3);dot(254,88,6,second);word('還沒有收藏',240,153,20,ink,'center');label('加入第一張',183,178,114,ink);});break;
      case 'parallax-scrolling':{pic(37,49,406,201,0,wave);for(let i=-1;i<7;i++){let x=35+i*96-37*wave;poly([[x-32,250],[x,168+9*S(i)],[x+42,250]],ink);}alpha(.88,()=>word('遠山散步',240,112-13*wave,31,white,'center'));break;}
      case 'fade-in-on-scroll':for(let i=0;i<3;i++){let v=ease(t,.07+i*.15,.35+i*.14)*(1-ease(t,.84,.99));alpha(v,()=>tinyCard(67+116*i,95+29*(1-v),103,98,i));}break;
      case 'sticky-header':bodySlides(100*wave);topBar(max(49,89-120*wave));if(wave>.35)alpha(.18,()=>box(37,85,406,4,ink));break;
      case 'pinning':pic(223,70,191,145,idx);word('三步看風景',68,94,18);word('0'+(idx+1),69,151,47,accent);word(['選擇路線','走進山林','記錄風景'][idx],68,200,15);break;
      case 'horizontal-scroll':for(let i=0;i<6;i++)tinyCard(64+142*i-310*wave,93,125,114,i);break;
      case 'scroll-snap':{let scroll=201*(ease(t,.18,.32)+ease(t,.57,.71));for(let i=0;i<3;i++){let y=49+i*201-scroll;pic(37,y,406,201,i);word(['曙光','午後','晚風'][i],78,y+49,27,ink);}break;}
      case 'scroll-progress-bar':bodySlides(153*wave);box(37,49,406,6,muted);box(37,49,406*wave,6,accent);break;
      case 'highlighter-animation':word('沿著海岸，',86,105,26);box(86,154,172*ease(t,.1,.71),16,'#f3d650');word('看見新風景。',86,151,28);break;
      case 'hover-lift':alpha(.12+.16*q,()=>box(148-4*q,105,192+8*q,100+4*q,ink,12));photoCard(240,151-14*q,1.05);cursor(336-47*q,188-13*q);break;
      case 'image-zoom-on-hover':clip(93,76,294,145,()=>local(()=>pic(-147,-72.5,294,145,2),240,148.5,1+.18*q),8);cursor(368-48*q,193);break;
      case 'cursor-follower':{let [x,y]=movingPath(t),[fx,fy]=movingPath(t-.055);dot(fx,fy,19,accent);cursor(x,y);break;}
      case 'magnetic-button':{let[x,y]=movingPath(t);const d=Math.hypot(x-240,y-147),factor=cap(1-d/140)*.32;label('聯絡我們',173+(x-240)*factor,124+(y-147)*factor,134,ink,white,46);cursor(x,y);break;}
      case 'ripple-effect':{button('送出');let v=fraction(t*1.5);clip(157,116,166,45,()=>alpha(1-v,()=>dot(260,138,130*v,second)),22);cursor(262,139);break;}
      case 'underline-animation':word('瀏覽作品',240,135,28,ink,'center');if(t<.52)box(184,162,112*ease(t,.12,.44),4,accent,2);else{let w=112*(1-ease(t,.6,.84));box(296-w,162,w,4,accent,2);}cursor(339-65*q,175);break;
      case 'before-after-slider':{let x=108+260*wave;pic(70,65,340,166,2);clip(70,65,x-70,166,()=>pic(70,65,340,166,1));box(x-1,65,3,166,white);dot(x,148,12,white);word('↔',x,148,14,ink,'center');break;}
      case 'preloader':baseContent();local(()=>{box(37,49,406,201,ink);word('讀取中',240,125,22,white,'center');word(Math.min(100,Math.round(t*148))+'%',240,170,30,cream,'center');},0,-202*ease(t,.69,.9));break;
      case 'lazy-loading':for(let i=0;i<3;i++){let x=71+i*114,y=95-12*wave;box(x,y,104,89,muted,5);alpha(ease(t,.15+i*.17,.38+i*.15),()=>pic(x,y,104,89,i));}break;
      case 'infinite-scroll':{const sc=85*ease(t,.1,.45)+35*ease(t,.71,.92);for(let i=0;i<4;i++){if(i<2||t>.64)photoRow(67+75*i-sc,i%3);}if(t<.64)ring(240,220-sc,11,accent,phase*4);break;}
      case 'page-transition':{const x=mix(-406,406,ease(t,.12,.8));pic(54,65,373,161,t<.46?0:2);box(37+x,49,406,201,accent);break;}
      case 'smooth-scroll':bodySlides(154*ease(t,.12,.69));topBar(49,33);break;
      case 'marquee':{box(37,103,406,88,ink);const labels=['散步','靈感','創作','日記'];for(let i=-1;i<9;i++){let x=62+i*112-448*t;word(labels[(i+8)%4],x,147,24,white);dot(x+72,147,4,second);}break;}
      case 'animated-gradient':{const x=245+125*S(phase),y=142+39*C(phase);let g=ctx.createRadialGradient(x,y,3,240,147,245);g.addColorStop(0,'#ffc37c');g.addColorStop(.5,palette[2]);g.addColorStop(1,'#36587c');box(37,49,406,201,g);break;}
      case 'floating-animation':local(()=>{box(-48,-72,96,144,ink,16);pic(-42,-60,84,107,1);box(-13,57,26,3,white,2);},240,148+9*S(phase));break;
      case 'timeline-on-scroll':{let h=147*p;box(112,71,3,149,muted,2);box(112,71,3,h,accent,2);['春季','夏季','秋季','冬季'].forEach((s,i)=>{let y=72+i*47;dot(113,y,6,h>=i*47?accent:muted);alpha(h>=i*47?1:.25,()=>{word(s,143,y,18);box(202,y-3,107+i*12,6,muted,3);});});break;}
      case 'scroll-text-reveal':{const s='讓好的設計　走進日常';[...s].forEach((ch,i)=>word(ch,79+(i%6)*48,111+Math.floor(i/6)*51,30,i<p*s.length?ink:muted,'center'));break;}
      case 'stacking-cards':for(let i=0;i<3;i++){const f=i?ease(t,.11+i*.19,.32+i*.18):1;const y=83+i*12+186*(1-f);box(90,y,300,119,[cream,second,ink][i],13);word(['觀察','構想','製作'][i],115,y+32,23,i===2?white:ink);pic(267,y+17,97,74,i);}break;
      case 'background-color-change':{const colors=['#ffedca','#243751','#c4deed'];box(37,49,406,201,colors[0]);alpha(ease(t,.14,.39),()=>box(37,49,406,201,colors[1]));alpha(ease(t,.56,.81),()=>box(37,49,406,201,colors[2]));word(['晨光','夜色','假日'][idx],240,148,32,idx===1?white:ink,'center');break;}
      case 'hide-on-scroll-header':bodySlides(90*wave);topBar(49-38*q);break;
      case 'scrollspy':for(let i=0;i<3;i++){word(['起點','途中','終點'][i],72,97+i*42,17,i===idx?accent:muted);if(i===idx)box(57,85+i*42,4,23,accent,2);}clip(159,58,264,183,()=>{for(let i=0;i<4;i++)tinyCard(175,75+i*96-105*p,223,82,i);});break;
      case 'back-to-top-button':{let sc=140*(ease(t,.03,.4)-ease(t,.59,.82));bodySlides(sc);alpha(cap(sc/50),()=>{dot(396,209,19,ink);word('↑',396,210,21,white,'center');});break;}
      case 'zoom-on-scroll':{let z=ease(t,.08,.73);pic(240-(85+118*z),150-(45+56*z),170+236*z,90+112*z,1);alpha(ease(t,.68,.85),()=>word('山的另一面',240,149,30,white,'center'));break;}
      case '3d-tilt':case 'holographic-card':{let theta=S(phase),foil=key==='holographic-card';ctx.save();ctx.translate(240,148);ctx.transform(1-.11*Math.abs(theta),.12*theta,.07*C(phase),1,0,0);clip(-119,-62,238,124,()=>{box(-119,-62,238,124,ink);if(foil){let grad=gradient(-200+theta*90,-60,200+theta*90,65,[[0,'#decdff'],[.22,'#94dcdd'],[.50,'#f4ca83'],[.69,'#e7a9ce'],[1,'#9ebee5']]);box(-119,-62,238,124,grad);}const x=90*theta;alpha(.26,()=>poly([[x-61,-70],[x-20,-70],[x+63,70],[x+21,70]],white));word('白告選集',-92,-18,22,foil?ink:white);word('會員卡',-92,29,14,foil?ink:cream);},12);ctx.restore();break;}
      case 'spotlight-hover':{box(84,75,312,146,ink,15);let[x,y]=movingPath(t),g=ctx.createRadialGradient(x,y,1,x,y,100);g.addColorStop(0,accent);g.addColorStop(1,'#ffffff00');clip(84,75,312,146,()=>box(84,75,312,146,g),15);word('此刻靈感',240,145,25,white,'center');cursor(x,y);break;}
      case 'image-swap-on-hover':pic(107,78,266,137,1);alpha(q,()=>pic(107,78,266,137,2));cursor(374-55*q,184);break;
      case 'text-roll-on-hover':{let s='閱讀選集';[...s].forEach((ch,i)=>{let x=135+i*53,f=ease(t,.16+i*.045,.42+i*.045)*(1-ease(t,.72,.95));clip(x-22,116,45,54,()=>{word(ch,x,143-55*f,32,ink,'center');word(ch,x,198-55*f,32,accent,'center');});});break;}
      case 'hover-image-reveal':{let y=83+62*wave;['山居','林間','海岸'].forEach((s,i)=>{word(s,80,88+i*44,22);line([80,110+i*44],[390,110+i*44],muted,1);});photoCard(273+30*S(phase),y+42,.64,idx);cursor(209+30*S(phase),y+12);break;}
      case 'floating-label':fieldText('');box(91,96,298,2,q>.3?accent:muted);box(111,89,67*q,15,white);word('聯絡人',113,125-29*q,17-5*q,q>.5?accent:ink);alpha(q,()=>word('林小姐',113,128,18));break;
      case 'inline-validation':{const valid=t>.58;fieldText(valid?'小林＠畫室．台灣':'小林＠');if(valid){dot(109,183,10,green);tick(109,183,.77);word('格式正確',130,183,15,green);}else word('請輸入完整信箱',109,183,15,red);break;}
      case 'loading-button':{let f=ease(t,.16,.34)*(1-ease(t,.68,.85));let w=164-116*f;box(240-w/2,119,w,48,t>.72?green:ink,24);if(t<.22)word('送出',240,143,17,white,'center');else if(t<.72)ring(240,143,12,white,phase*4);else word('✓　完成',240,143,17,white,'center');break;}
      case 'view-transition':{let f=ease(t,.22,.69);tinyCard(82,92,97,83,0);tinyCard(193,92,97,83,1);pic(304-243*f,92-23*f,96+263*f,58+69*f,2);alpha(f,()=>word('山中一日',62,221,19));break;}
      case 'lightbox':for(let i=0;i<3;i++)tinyCard(65+i*121,105,109,93,i);dim(.78*q);alpha(q,()=>{pic(113-14*q,86-10*q,254+28*q,132+14*q,t>.5?2:0);word('‹',76,149,30,white,'center');word('›',407,149,30,white,'center');});break;
      case 'hotspots':pic(72,65,335,166,0);for(const [x,y] of [[163,163],[303,115]]){alpha(1-fraction(t*2),()=>dot(x,y,8+18*fraction(t*2),white));dot(x,y,6,accent);}alpha(q,()=>label('觀景台',271,72,70,ink,white,26));break;
      case 'countdown-timer':{const n=14-Math.floor(t*7),v=fraction(t*7);word('活動倒數',240,95,17,ink,'center');['00','03',String(n).padStart(2,'0')].forEach((s,i)=>{let x=107+i*96;box(x,120,76,63,ink,9);clip(x,120,76,63,()=>word(s,x+38,152+(i===2?15*(1-ease(v,0,.5)):0),29,white,'center'));if(i<2)word('：',x+86,150,18,ink,'center');});break;}
      case 'animated-shape-divider':{box(37,49,406,201,accent);for(let j=0;j<2;j++){let pts=[[37,250]];for(let x=37;x<=449;x+=5)pts.push([x,158+j*18+17*S(x/61+(j?-1:1)*phase)]);pts.push([449,250]);poly(pts,j?white:cream);}break;}
      case 'like-button-animation':{let pulse=cap((t-.3)/.43);local(()=>{ctx.beginPath();ctx.moveTo(0,18);ctx.bezierCurveTo(-51,-12,-18,-42,0,-19);ctx.bezierCurveTo(18,-42,51,-12,0,18);ctx.fillStyle=t>.3?red:muted;ctx.fill();},217,150,1+.43*S(Math.PI*pulse));if(t>.3&&t<.73)constellation(217,145,pulse);word(t>.3?'13':'12',270,144,25);break;}
      case 'scroll-down-cue':{box(222,90,36,61,ink,18);box(225,93,30,55,white,16);alpha(1-t,()=>dot(240,101+31*t,3.5,accent));word('向下探索',240,180,16,ink,'center');break;}
      case 'background-video':pic(37,49,406,201,1,S(phase));for(let i=0;i<3;i++){let x=45+((i*136+t*150)%400);oval(x,71+i*10,25,5,'#fff8');}box(37,49,406,201,gradient(37,0,438,0,[[0,'#182c36be'],[1,'#182c3600']]));word('走進山林',70,148,28,white);break;
      case 'scrollytelling':{const labels=['清晨出門','午後休憩','夜幕低垂'];clip(55,60,156,171,()=>{for(let i=0;i<3;i++){let y=91+i*70-91*p;word(labels[i],72,y,18,idx===i?ink:muted);box(73,y+17,85,4,muted,2);}});pic(218,68,204,159,idx);break;}
      case 'image-sequence-on-scroll':{const f=Math.floor(t*36)/36,a=TAU*f;box(168,81,144,132,cream,13);box(211,92,59,115,second,11);oval(240,94,26,6,ink);clip(211,100,59,98,()=>{for(let i=0;i<8;i++){let ph=i*Math.PI/4+a;if(C(ph)>=0)box(239+27*S(ph),100,2+5*C(ph),98,accent);}if(C(a)>0)word('茶',240+18*S(a),148,18,ink,'center');},5);box(125,224,230,5,muted,3);box(125,224,230*f,5,accent,3);break;}
      case 'velocity-skew':{let y=35*S(phase),skew=.155*C(phase);for(let i=-1;i<3;i++)local(()=>{ctx.transform(1,0,skew,1,0,0);tinyCard(-134,-40,268,86,(i+6)%3);},239,104+i*105+y);break;}
      case 'multi-scroll':{let f=ease(t,.13,.40)+ease(t,.57,.83);for(let i=0;i<3;i++){let a=49+(i-f)*201,b=49+(f-i)*201;box(37,a,181,201,[cream,second,ink][i]);word(['晨光','秋林','晴山'][i],127,a+101,27,i===2?white:ink,'center');pic(218,b,225,201,i);}break;}
      case 'shrinking-header':bodySlides(80*wave);box(37+64*q,49+8*q,406-128*q,54-16*q,q>.48?ink:cream,25*q);word('白告選集',66+58*q,76,20-3*q,q>.48?white:ink);break;
      case 'reveal-footer':box(37,155,406,95,ink);word('聯絡我們',75,213,23,white);local(()=>{box(37,49,406,201,white);baseContent();},0,-108*q);break;
      case 'cover-flow':{let f=ease(t,.17,.52)+ease(t,.59,.91);for(const j of [0,1,2,3].sort((a,b)=>Math.abs(b-f)-Math.abs(a-f))){let d=j-f,x=240+d*100,scale=1/(1+.33*Math.abs(d)),w=119*scale/(1+.58*Math.abs(d)),h=112*scale;pic(x-w/2,149-h/2,w,h,j);alpha(.12,()=>pic(x-w/2,151+h/2,w,h*.23,j));}break;}
      case 'infinite-canvas':for(let iy=-2;iy<=3;iy++)for(let ix=-2;ix<5;ix++){let x=60+ix*122+48*S(phase),y=65+iy*87+33*C(phase);pic(x,y,108,72,(ix+7*iy+60)%4);}break;
      case 'dock-magnification':{let target=75+324*wave;box(64,146,352,64,cream,18);for(let j=0;j<6;j++){let center=96+j*57,offset=center-target,near=Math.exp(-offset*offset/1600);let x=center+Math.sign(offset)*13*near,r=17+12*near;box(x-r,180-2*r,2*r,2*r,[accent,second,ink][j%3],8);word(['畫','冊','表','圖','記','信'][j],x,180-r,14+4*near,white,'center');}cursor(target,185);break;}
      case 'image-trail':word('風景集',240,151,37,ink,'center');for(let i=7;i>=0;i--){let[x,y]=movingPath(t-.023*i);alpha(1-i/8,()=>photoCard(x,y,.30*(1-i/12),i%3));}cursor(...movingPath(t));break;
      case 'fluid-simulation':{box(37,49,406,201,ink);for(let i=24;i>=0;i--){let u=t-i*.007,[x,y]=movingPath(u);let a=i/25,r=10+17*a;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,['#ed944f','#bc65a4','#8995e7','#72daca','#f0cb64'][i%5]);g.addColorStop(1,'#ffffff00');alpha(1-a,()=>oval(x+8*S(i+phase),y+9*C(i*.8-phase),r,r,g));}cursor(...movingPath(t));break;}
      case 'scratch-to-reveal':{let f=ease(t,.1,.81);box(96,88,289,120,second,12);word('七折優惠',240,148,30,ink,'center');clip(96,88,289,120,()=>{const cols=28,rows=12;for(let iy=0;iy<rows;iy++)for(let ix=0;ix<cols;ix++){const order=(ix+.65*((iy%4)-1)+2*S(iy*1.1))/cols;if(order>f-.05)box(96+10.4*ix,88+10.1*iy,10.9,10.6,(ix+iy)%6?'#adbac1':'#c0cbd1');}},12);if(t<.83)cursor(97+285*f,146+41*S(phase*3));break;}
      case 'swipe-cards':{let f=fraction(t*2),d=ease(f,.27,.79)*(t<.5?1:-1);photoCard(240,151,.86+.14*Math.abs(d),t<.5?2:0);local(()=>{photoCard(0,0,1,t<.5?0:2);if(Math.abs(d)>.12)label(d>0?'喜歡':'略過',-37,-37,74,d>0?green:red,white,24);},240+d*296,147-18*Math.abs(d),1,d*.33);break;}
      case 'split-flap-display':{for(let i=0;i<4;i++){let a=fraction(t*4-i*.07),ch=['日月星光','春夏秋冬','山川風雨','東西南北'][i][Math.floor(fraction(t+i*.08)*4)];let x=77+i*85;box(x,100,75,88,ink,5);word(ch,x+37,145,31,cream,'center');alpha(.38,()=>box(x,101,75,42*(.5+.5*C(TAU*a)),accent));line([x,144],[x+75,144],white,1);}break;}
      case 'flip-animation':{let f=q;for(let j=0;j<6;j++){let x=95+(j%3)*96,y=89+Math.floor(j/3)*66;if(j%2){alpha(1-f,()=>local(()=>pic(-39,-25,78,50,j),x+39,y+25,1-.7*f));}else{let index=j/2;pic(mix(x,95+index*96,f),mix(y,89,f),78,50,j);}}break;}
      case 'liquid-glass':{pic(37,49,406,201,2,S(phase));const y=173+3*S(phase);clip(99,y,282,47,()=>{pic(17,30,455,228,2,S(phase));alpha(.38,()=>box(99,y,282,47,white));box(106,y+2,265,2,white,1);['圖集','靈感','我的'].forEach((s,i)=>word(s,148+i*91,y+23,15,ink,'center'));},23);break;}
      case 'fluted-glass':{pic(37,49,406,201,1,S(phase));for(let j=0;j<14;j++){let x=225+j*16;clip(x,49,16,201,()=>{ctx.save();ctx.translate(x+7,0);ctx.scale(.58,1);ctx.translate(-x-7+17*S(j*.72+phase),0);pic(40+11*S(phase),39,426,227,1,S(phase));ctx.restore();alpha(.37,()=>box(x,49,2.1,201,white));alpha(.14,()=>box(x+13,49,2.9,201,ink));});}break;}
      case 'liquid-metal':{box(37,49,406,201,ink);let grad=gradient(113+18*S(phase),100+39*C(phase),241-12*S(phase),195+3*C(phase),[[0,'#354751'],[.16,'#eefaf9'],[.29,'#8faec4'],[.39,'#23374c'],[.52,'#ffffff'],[.61,'#6994b5'],[.79,'#dfefec'],[1,'#647380']]);word('流　光',240,151,62,grad,'center',900);break;}
      case 'caustics':{box(37,49,406,201,gradient(37,49,443,250,[[0,'#2a929f'],[1,'#a0dfd6']]));for(let i=-1;i<12;i++)for(let j=-1;j<7;j++){const point=(a,b)=>[38+41*a+12*S(b*2+a*.8+phase),51+36*b+9*C(a*2+b*.7-phase)];alpha(.35+.12*S(i*3+j+phase),()=>{line(point(i,j),point(i+1,j),white,2.2);line(point(i,j),point(i,j+1),white,2.2);});}break;}
      case 'dappled-light':{box(37,49,406,201,'#e9ce9b');alpha(.40,()=>{ctx.save();ctx.shadowColor='#816341';ctx.shadowBlur=6;for(let i=0;i<70;i++){let x=45+((i*53)%395)+8*S(phase+i*.05),y=44+((i*79)%218)+6*C(phase+i*.11);oval(x,y,4+i%6,12+i%10,'#9e8762',S(i+phase*.25));}ctx.restore();});break;}
      case 'topographic-contour-lines':{box(37,49,406,201,cream);for(let j=1;j<=11;j++){ctx.beginPath();for(let k=0;k<=100;k++){let a=TAU*k/100,r=j*10+5*S(3*a+phase)+2*C(5*a+phase);let x=240+r*C(a)*1.59,y=148+r*S(a)*.77;if(k)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.closePath();ctx.strokeStyle=j%3===0?ink:accent;ctx.lineWidth=j%3===0?2.2:1.15;ctx.stroke();}break;}
      case 'halftone':{box(37,49,406,201,cream);for(let k=0;k<2;k++){ctx.save();ctx.translate(240,150);ctx.rotate(k===0?.15:-.15);for(let y=-154;y<155;y+=9)for(let x=-228;x<229;x+=9){const lum=.5+.5*S(x/48+phase+k)*C(y/38+phase*.7);dot(x,y,.6+lum*3.8,k?accent:ink);}ctx.restore();}break;}
      case 'crt-effect':{box(37,49,406,201,'#12242b');word('星際花園',237,151,36,'#9a437a','center');word('星際花園',244,151,36,'#679bb4','center');word('星際花園',240,151,36,'#a9e3ba','center');for(let y=49;y<251;y+=3)box(37,y,406,1,'#06121977');alpha(.19,()=>box(37,49+197*t,406,12,white));let g=ctx.createRadialGradient(240,150,69,240,150,226);g.addColorStop(0,'#00000000');g.addColorStop(1,'#000000bb');box(37,49,406,201,g);break;}
    }
    });
  };
})();
