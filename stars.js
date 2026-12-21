// Scene 02, V2. All positions are in the original 1672 × 941 coordinate space.
const starCamp=(()=>{
 const w=window.MLC.worldAssets[1];
 w.token='星象罗盘';
 w.poster='assets/postcards/stars-stargazer.png';
 // Candidate correspondence, independent of the approved hearth copy.
 const notes=[
   {role:'守灯人',name:'诺拉',body:'我在最矮的树枝上留了一盏灯。\n晚一点回来，也能找到帐篷。'},
   {role:'星图绘制师',name:'阿澈',body:'星图右边还空着一小块。\n等你来了，我们一起给它起名。'},
   {role:'塔罗收藏家',name:'弥尔',body:'今夜替你翻到了一张星星。\n把它带在身边，慢慢走也没关系。'}
 ];
 function letter(i){
   const wishes=['愿那颗迟到的星星，\n在你最需要的夜里送来好运。','如果今晚有一点冷，\n让这片星光替我抱一抱你。','这封信绕过了半个冬天，\n只为告诉你，有人惦记着你。','明晚再看一眼同一片天空吧，\n会有一颗新星向你眨眼。'];
   return {title:'圣诞老人来信',salutation:'亲爱的占星师：',signature:'圣诞老人',
     body:'我经过你的帐篷时，\n白狐正枕着一颗星星睡觉。\n\n'+wishes[i]};
 }
 let touched,observed,spin,noticeTimer,trail,sleepStart;
 let charm,meteor,tent,lit,skyStart;
 function explore(key){
   const now=performance.now();
   if(key==='charm'){
     if(now-charm<750)return;
     charm=now;tell('星星和月亮，轻轻合奏了一小节。');soundtrack.cue('chime');
   }else if(key==='tent'){
     if(now-tent<480)return;
     tent=now;lit=!lit;$('.sky-tent').setAttribute('aria-pressed',String(lit));
     tell(lit?'帐篷里亮起了一盏晚安灯。':'留一点暗，陪白狐看星星。');soundtrack.cue('pop');
   }else{
     if(now-meteor<2400)return;
     meteor=now;tell('流星经过了，悄悄许个愿吧。');soundtrack.cue('reveal');
   }
   window.resumeDetails?.();
 }
 const paths=[
   ['北斗七星',[[873,88],[970,121],[1025,186],[1114,207],[1182,275],[1285,239],[1260,166],[1114,207]]],
   ['仙后座',[[878,85],[987,214],[1104,112],[1230,216],[1340,69]]],
   ['冬季大三角',[[990,246],[1106,54],[1318,180],[990,246]]]
 ];
 function reset(){
   skyStart=sleepStart=performance.now();
   charm=meteor=tent=-Infinity;lit=false;$('.sky-tent').setAttribute('aria-pressed','false');
   touched=observed=-Infinity;spin=null;trail=-1;clearTimeout(noticeTimer);
 }
 function tell(text){
   clearTimeout(noticeTimer);
   const notice=$('#notice');notice.textContent=text;
   noticeTimer=setTimeout(()=>{if(notice.textContent===text)notice.textContent=''},4000);
 }
 function observe(){
   if(!reduced&&performance.now()-observed<1300)return;
   observed=performance.now();trail=(trail+1)%paths.length;
   tell('今晚看见了'+paths[trail][0]+'。');soundtrack.cue('reveal');
 }
 function pet(){
   if(performance.now()-touched<900)return;
   touched=performance.now();window.resumeDetails?.();tell('白狐把一颗星星送进了你的梦里。');soundtrack.cue('mail');
 }
 // Local deformations in the original 260 × 175 cushion crop. Each strip
 // includes its silhouette and tapers to the untouched pixels at the edges.
 function sleepingFox(c,now){
   const base=$('.scene-base');
   if(!base.complete||base.naturalWidth!==1672)return false;
   const t=(now-sleepStart)/1000,pet=(now-touched)/1000;
   const pulse=(age,d)=>age>=0&&age<d?Math.sin(Math.PI*age/d)**2:0;
   const breath=(1-Math.cos(t*2*Math.PI/4.2))*.5;
   const cycle=t%19.7;
   const flick=Math.max(pulse(cycle-2.4,.38),pulse(cycle-9.1,.3),
     pulse(cycle-9.53,.24),pulse(cycle-16,.42),pulse(pet,.36),pulse(pet-.42,.27));
   const tail=Math.max(pulse(t%13.3-5,1.65),pulse(pet-.14,1.2));
   const x0=425,y0=630;
   function patch(x,y,w,h,dx,dy){
     c.drawImage(base,x0+x,y0+y,w,h,x0+x+dx,y0+y+dy,w-dx,h-dy);
   }
   // Back rises above the curled tail; leave the eyes and muzzle still.
   for(let x=52;x<126;x+=2){
     const lift=Math.round(6*breath*Math.sin(Math.PI*(x-52)/74));
     const top=61+Math.round(.007*(x-101)**2);
     if(lift)patch(x,top,2,96-top,0,-lift);
   }
   // Shift just the tips away from the centre, anchored at each ear base.
   for(const [x,y,dir] of [[127,28,-1],[179,45,1]]){
     for(let j=0;j<32&&flick>0;j++){
       const sway=Math.round(7*flick*(1-j/32));
       if(!sway)continue;
       const left=x+dir*sway;
       c.drawImage(base,x0+x,y0+y+j,35,1,x0+left,y0+y+j,35,1);
     }
   }
   if(tail>0)for(let x=102;x<166;x+=2){
     const lift=Math.round((pet<1.5?7:4)*tail*Math.sin(Math.PI*(x-102)/64));
     const top=98+Math.round(Math.max(0,x-125)*.64);
     if(lift)patch(x,top,2,154-top,0,-lift);
   }
   return flick>0||tail>0;
 }
 // Wind travels left to right. Re-sample the original foliage, pinning
 // both side seams and the root of each stem to the still background.
 const branches=[
   [5,32,151,84,9,true],[610,0,180,108,8,true],
   [9,595,142,103,9,false],[329,848,228,90,13,false],
   [1214,805,176,133,12,false],[1514,651,156,141,7,false]
 ];
 const drifts=[[55,721],[212,822],[433,884],[1232,889],[1380,844],[1496,777],[1588,660]];
 function campWind(c,t){
   const base=$('.scene-base');
   if(!base.complete||base.naturalWidth!==1672)return;
   const wind=u=>.68*Math.sin(u*1.56)+.24*Math.sin(u*2.81)+.18*Math.sin(u*.54);
   c.save();
   c.imageSmoothingEnabled=false;
   for(const [x,y,w,h,amplitude,hanging] of branches){
     const phase=t-x/950;
     for(let j=0;j<h;j+=3){
       const v=j/h,tip=hanging?v:1-v;
       const dx=Math.round(amplitude*wind(phase-tip*.22)*Math.sin(Math.PI*tip)**.7*tip*1.48);
       if(!dx)continue;
       const mid=w/2,row=y+j,height=Math.min(3,h-j);
       c.drawImage(base,x,row,mid,height,x,row,mid+dx,height);
       c.drawImage(base,x+mid,row,mid,height,x+mid+dx,row,mid-dx,height);
     }
   }
   // Snow falls at the forest edges, leaving the constellations clear.
   for(let i=0;i<66;i++){
     const p=(t/(6+i%7)+i*.618034)%1;
     const x=(i%2?1290:0)+(i*137)%380+36*Math.sin(t*.85+i)+18*wind(t);
     const size=2+i%4;
     c.globalAlpha=.8*Math.sin(p*Math.PI);
     c.fillStyle=i%3?'#fff9ef':'#c6dbff';
     c.fillRect(Math.round(x),Math.round(55+745*p),size,size);
   }
   // Loose powder lifts in short, staggered gusts beside the cushion.
   for(const [x,y] of drifts){
     const u=t-x/950;
     for(let i=0;i<12;i++){
       const p=((u+8.05-i*.085)%4.028)/1.94;
       if(p>=1)continue;
       c.globalAlpha=.86*Math.sin(Math.PI*p);
       c.fillStyle=i%2?'#fffdfa':'#deeaff';
       c.fillRect(Math.round(x-30+i*5+p*(68+i*4)),Math.round(y-6-(20+i%5*9)*Math.sin(Math.PI*p)-p*8),3+i%3,3);
     }
   }
   c.restore();
 }
 function paint(c,now){
   const t=now/1000;
   c.clearRect(0,0,1672,941);
   const moving=sleepingFox(c,now);
   const twinkle=(now-charm)/1000;
   const shooting=(now-meteor)/1000;
   const elapsed=(now-skyStart)/1000;
   campWind(c,elapsed);
   const warm=Math.min(1,(now-tent)/700);
   const lamp=lit?warm:1-warm;
   glow(410,523,156,.07+lamp*(.56+.055*Math.sin(t*3)));
   glow(482,609,88,lamp*.32);
   for(const [i,[x,y]] of [[311,210],[501,222],[566,157]].entries()){
     const beat=twinkle-i*.21,echo=(now-observed)/1000-1.25-i*.18;
     const ring=a=>a>=0&&a<1.16?Math.sin(a*Math.PI/1.16):0;
     const a=Math.max(ring(beat),ring(echo));
     glow(x,y,63,.12+a*.71);
     if(a>0){
       for(let j=0;j<5;j++){
         const theta=j*1.257+t*1.5;
         spark(x+Math.cos(theta)*(25+a*37),y+Math.sin(theta)*(25+a*37),2,a);
       }
     }
   }
   // Short trails high above the campsite; leave the telescope's constellation clear.
   const pass=shooting<3?shooting:(elapsed+11)%17;
   if((now-observed)>4500||shooting<3){
     for(let i=0;i<(shooting<3?3:1);i++)for(let j=0;j<20;j++){
       const p=(pass-i*.5-j*.015)/1.15;
       if(p<=0||p>=1)continue;
       const x=1460-i*107-p*457,y=36+i*20+p*174;
       const a=Math.sin(Math.PI*p)*(1-j/20);
       if(j===0){glow(x,y,30,.55*a);spark(x,y,3,a)}
       else{c.globalAlpha=a;c.fillStyle='#ffedb6';c.fillRect(Math.round(x),Math.round(y),7,3);c.globalAlpha=1}
     }
   }
   function glow(x,y,r,alpha){
     const light=c.createRadialGradient(x,y,0,x,y,r);
     light.addColorStop(0,'rgba(255,223,123,'+alpha+')');light.addColorStop(1,'rgba(255,168,51,0)');
     c.fillStyle=light;c.fillRect(x-r,y-r,r*2,r*2);
   }
   function spark(x,y,s,a=1){
     x=Math.round(x);y=Math.round(y);s=Math.max(1,Math.round(s));
     c.globalAlpha=Math.max(0,Math.min(1,a));c.fillStyle='#ffd660';
     c.fillRect(x-s,y-4*s,2*s,8*s);c.fillRect(x-3*s,y-s,6*s,2*s);
     c.fillStyle='#fffbe1';c.fillRect(x-s,y-s,s*2,s*2);c.globalAlpha=1;
   }
   for(const [i,[x,y]] of [[199,684],[1358,718],[414,159],[406,494],[565,157],[311,210],[721,384]].entries()){
     glow(x,y,i<4?94:68,.29+.14*Math.sin(2.6*t+i)+.07*Math.cos(5*t+i));
   }
   for(const [i,[x,y]] of [[676,132],[975,173],[1396,83],[1447,201],[892,64],[988,242],[1309,54],[145,207],[413,44],[1106,455],[716,279],[1251,332],[631,760]].entries()){
     const a=(1+Math.sin(t*1.7+3.7*i))*.5;
     spark(x,y,1+3*a,a*a);
   }
   if(!scene.classList.contains('read'))spark(1456,515,3+Math.sin(t*3),.9);
   if(playing){
     glow(1109,535,65,.35+.12*Math.cos(t*3));
     for(let i=0;i<6;i++){
       const phase=t*1.4+i*Math.PI/3;
       spark(1109+Math.cos(phase)*51,535+Math.sin(phase)*30,2,.7+.3*Math.sin(phase));
     }
   }
   if(scene.classList.contains('spinning')){
     spin??=now;const p=Math.min(1,(now-spin)/650);
     for(let i=0;i<16;i++){
       const a=p*8-i*.16;spark(720+87*Math.cos(a),380+72*Math.sin(a),4-i/6,1-i/16);
     }
     glow(720,380,132,p*.9);
   }else spin=null;
   const dream=(now-touched)/1900;
   const sleep=(now-sleepStart)/1000;
   const warmth=.5-.5*Math.cos(sleep*2*Math.PI/4.2);
   glow(632,758,39,.08+.23*warmth);
   if(dream>=1){
     // A tiny trail from the cushion star drifts above the sleeping fox.
     for(let i=0;i<3;i++){
       const p=((sleep+7-.55*i)%7)/3.8;
       if(p<1)spark(628+24*Math.sin(p*3)+7*i,743-97*p,1.1+1.4*p,.86*Math.sin(p*Math.PI));
     }
   }
   if(dream<1){
     for(let i=0;i<5;i++){
       const u=dream-i*.09;if(u<0)continue;
       spark(631+u*92+Math.sin(u*8+i)*18,755-175*u,3.5-i*.5,Math.sin(dream*Math.PI));
     }
     glow(613,747,86,.34*Math.sin(dream*Math.PI));
   }
   const age=(now-observed)/1000;
   if(age<5){
     const points=paths[trail][1],alpha=Math.min(1,5-age,age*5);
     c.save();
     c.translate(1100,155);c.scale(1,.5);
     const night=c.createRadialGradient(0,0,100,0,0,410);
     night.addColorStop(0,'rgba(7,13,62,'+alpha*.67+')');
     night.addColorStop(1,'rgba(7,13,62,0)');
     c.fillStyle=night;c.fillRect(-410,-410,820,820);c.restore();
     glow(1314,330,94,Math.max(0,.68-age));
     for(let i=0;i<points.length;i++){
       const [x,y]=points[i],p=age*(points.length-1)/1.3-i;
       if(p<0)break;
       if(i+1<points.length){
         const [xx,yy]=points[i+1];
         for(let j=0;j<Math.min(1,p);j+=.025){
           c.fillStyle='rgba(255,236,171,'+alpha*.9+')';
           c.fillRect(Math.round(x+(xx-x)*j),Math.round(y+(yy-y)*j),5,5);
         }
       }
       glow(x,y,30,alpha*.64);spark(x,y,4,alpha);
     }
   }
   return shooting<3||pass<1.55||twinkle<1.6||moving||spin!==null||dream<1||age<1.5?34:55;
 }
 return {notes,letter,reset,paint,pet,observe,explore};
})();
