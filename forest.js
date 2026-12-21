// V4, 1670 x 942. All moving patches sample the same decoded scene.
const forest=(()=>{
 const art=id=>'candidates/forest-v1/'+id+'.png';
 const w=window.MLC.worldAssets[3];
 w.token='林间新芽瓶';w.poster='assets/postcards/forest-wanderer.png';
 const notes=[
   {name:'蕨',role:'园艺师',art:'rabbit',body:'你上回夸过的那株小白花，\n我分了一盆，放在你窗边了。'},
   {name:'罗宾',role:'巡护员',art:'bird',body:'刚巡完山，发现一串鹿脚印！\n明早老地方见，我带热可可。'},
   {name:'榛果婆婆',role:'草药师',art:'hedgehog',body:'薄荷茶搁在桌上了，趁热喝。\n今晚的碗留着，婆婆明早洗。'}
 ];
 function letter(i){
   const wish=['明早摸摸外套口袋，\n有颗好运松果等着你。','把小鹿身旁的毯子裹好，\n就当我也抱了抱你。','山雀飞了好远才找到你，\n这封信，终于到了。','等风铃第三次响起，\n去看看树洞里藏着什么。'][i];
   return {title:'圣诞老人来信',salutation:'亲爱的森林漫游者：',signature:'圣诞老人',body:'我到树屋时，小鹿睡得正香。\n怕吵醒它，我把雪橇停在林外。\n'+wish};
 }
 let touch,bloom,spin,index,dim;
 const times={};
 function interact(key){
   const now=performance.now();
   if(now-times[key]<450)return;
   times[key]=now;
   if(key==='lantern'){
     dim=!dim;scene.classList.toggle('lamplit',dim);
     $('.lantern').setAttribute('aria-pressed',String(dim));
     soundtrack.cue('pop');tell(dim?'树屋点起了晚灯。':'阳光又洒满了书桌。');
   }else if(key==='tea'){
     soundtrack.cue('bubble');tell('榛果婆婆的薄荷茶，还是热的。');
   }else if(key==='breeze'){
     soundtrack.cue('mail');tell('一阵松木香从圆窗飘进来。');
   }else{
     soundtrack.cue('chime');tell('蕨送的小白花，正朝你点头。');
   }
 }
 function reset(){
   entered=performance.now();
   nature?.clearRect(0,0,1670,942);
   dim=false;scene.classList.remove('lamplit');
   $('.lantern').setAttribute('aria-pressed','false');
   for(const key of ['tea','breeze','blossom','lantern'])times[key]=-Infinity;
   touch=bloom=-Infinity;spin=null;index=-1;
   if(world===3)for(const id of ['closed','open','santa',...notes.map(n=>n.art)])new Image().src=art(id);
 }
 function tell(text){$('#notice').textContent=text;announce(text);window.resumeDetails?.()}
 function pet(){
   if(performance.now()-touch<1200)return;
   touch=performance.now();soundtrack.cue('mail');tell('小鹿轻轻动了动耳朵。');
 }
 function book(){
   if(!reduced&&performance.now()-bloom<1300)return;
   bloom=performance.now();index=(index+1)%3;soundtrack.cue('chime');
   times.blossom=bloom+950;
   tell(['图鉴里夹着一片蕨叶。','书页间飘出一缕松香。','一粒花粉落在小鹿鼻尖。'][index]);
 }
 // Native-size plant and animal pixels sit under the existing light layer.
 // Each band takes a fresh sample of the original, never of a previous frame.
 let nature,entered;
 function natureLayer(){
   const layer=document.createElement('canvas');
   layer.className='forest-life';layer.width=1670;layer.height=942;
   layer.setAttribute('aria-hidden','true');
   $('#detail').before(layer);
   const g=layer.getContext('2d');
   g.imageSmoothingEnabled=false;
   return g;
 }
 function wildlife(img,now,petAge,gust,flower){
   const g=nature??=natureLayer(),sec=(now-entered)/1000;
   const {sin,cos,PI,round}=Math;
   g.clearRect(0,0,1670,942);
   // Group adjacent rows/columns sharing an integer offset. Compress the
   // margins back to the boundary so the fixed background never doubles.
   function warp(x,y,w,h,vertical,offset){
     const n=vertical?w:h,span=vertical?h:w,edge=Math.floor(span*.23);
     function band(a,b,d){
       if(!d)return;
       function strip(s,len,dest,size){
         if(vertical)g.drawImage(img,x+a,y+s,b-a,len,x+a,y+dest,b-a,size);
         else g.drawImage(img,x+s,y+a,len,b-a,x+dest,y+a,size,b-a);
       }
       strip(0,edge,0,edge+d);
       strip(edge,span-2*edge,edge+d,span-2*edge);
       strip(span-edge,edge,span-edge+d,edge-d);
     }
     let start=0,last=0;
     for(let i=0;i<n;i++){
       const d=round(offset(i/n));
       if(last!==d){band(start,i,last);start=i;last=d}
     }
     band(start,n,last);
   }
   const pulse=(a,d)=>a>=0&&a<d?sin(PI*a/d)**2:0;
   const arc=u=>sin(PI*u)**2;
   // The breeze crosses from the round window to the postbox.
   function breeze(x,phase=0){
     const t=sec-x/495;
     return .68*sin(1.7*t+phase)+.32*sin(3.1*t+phase)+
       .48*pulse(t%8.5,3)+.95*pulse(gust*3.5-x/900,2.2);
   }
   const nod=pulse(flower*2.5,2.5);
   // Climbing ivy: the top stays pinned while the last leaves lag behind.
   warp(395,282,112,211,false,u=>sin(PI*u)*Math.sqrt(u)*14*breeze(445,-u*1.45));
   warp(775,162,72,93,false,u=>arc(u)*6*breeze(809,-u));
   // Stems pivot above the rim. Lower leaves follow the flower heads.
   for(const [x,y,w,h,amp,phase] of [
     [436,669,114,74,7,.8],[595,663,111,91,9,.35],[760,110,111,53,6,0],
     [1394,202,216,115,8,.9],[8,122,114,114,7,.65],[558,0,134,78,6,.4],
     [22,413,110,126,8,1.1],[1535,851,135,91,6,.9],
     [1501,544,112,102,6,.35],[788,389,78,64,4,1],[943,390,71,68,4,1.5]
   ]){
     const movement=amp*breeze(x,phase)+(x===760?nod*5*sin(flower*13):0);
     warp(x,y,w,h,false,u=>movement*arc(u));
   }
   // Caps lift in sequence; stems and the shelf remain planted.
   for(const [x,y,w,h,delay] of [[0,742,103,107,0],[58,800,93,86,.46],
     [95,524,79,54,1.04],[771,562,90,73,1.72]]){
     const beat=(sec+6.6-delay)%8.2;
     const rise=7*pulse(beat,1.5)+3*pulse(beat-1.48,.65)+1.8*(1+sin(sec*1.65-delay));
     warp(x,y,w,h,true,u=>-rise*arc(u));
   }
   const breath=(1-cos(sec*2*PI/4.25))/2;
   warp(247,725,92,61,true,u=>-7*breath*arc(u));
   const cycle=sec%17;
   const ear=Math.max(pulse(cycle-1.4,.42),pulse(cycle-7,.37),pulse(cycle-7.5,.31),
     pulse(cycle-13,.5),pulse(petAge,.34),pulse(petAge-.39,.38));
   warp(273,643,79,60,true,u=>-9*ear*arc(u));
   warp(355,607,59,59,false,u=>6*ear*arc(u));
   // A nod towards the letter, followed by a flick of the tail.
   const read=scene.classList.contains('read');
   const bird=(sec+.06)%(read?10.6:6.8);
   const peck=pulse(bird-.42,.57)+(read?0:.75*pulse(bird-1.13,.48));
   const fan=pulse(bird-1.68,.82)+pulse(bird-4.15,.65);
   // Peak displacement at the beak, diminishing toward the shoulder.
   warp(1394,335,78,65,true,u=>10*peck*arc(u**.56)+1.8*sin(sec*3.6)*arc(u));
   warp(1464,355,66,49,true,u=>-(8*fan+2*sin(sec*3.6))*arc(u));
   return ear>0||peck>0||fan>0;
 }
 function paint(c,now){
   c.clearRect(0,0,1672,941);
   const img=$('.scene-base');
   if(!img.complete||!img.naturalWidth)return 80;
   c.save();c.scale(1672/1670,941/942);
   const t=now/1000,age=(now-touch)/1000,wind=(now-bloom)/1000;
   const tau=Math.PI*2;
   function glow(x,y,r,a){
     const g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,'rgba(255,251,169,'+a+')');g.addColorStop(1,'rgba(255,172,39,0)');
     c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
   }
   function mote(x,y,a,s=3){
     c.globalAlpha=Math.max(0,a);c.fillStyle='#ffef91';
     x=Math.round(x);y=Math.round(y);
     c.fillRect(x-s*2,y-s/2,4*s,s);c.fillRect(x-s/2,y-s*2,s,s*4);
     c.fillStyle='#ffffef';c.fillRect(x-s,y-s,2*s,2*s);c.globalAlpha=1;
   }
   // Displace interior scanlines only; displacement tapers to zero at patch edges.
   function bend(x,y,width,height,amount,vertical=false){
     if(Math.abs(amount)<.5)return;
     const count=vertical?width:height;
     for(let i=0;i<count;i++){
       const d=Math.round(amount*Math.sin(Math.PI*i/count)**2);
       if(vertical)c.drawImage(img,x+i,y,1,height,x+i,y+d,1,height);
       else c.drawImage(img,x,y+i,width,1,x+d,y+i,width,1);
     }
   }
   if(age<2){
     glow(364,704,86,.45*(1-age/2));
     for(let i=0;i<3;i++)mote(365+20*i,695-age*43+i*8,Math.sin(age*Math.PI/2),3);
   }
   const gust=(now-times.breeze)/3500,flower=(now-times.blossom)/2500,tea=(now-times.tea)/4500;
   const quick=wildlife(img,now,age,gust,flower);
   if(gust<1){
     for(let i=0;i<12;i++){
       const u=(gust*1.4-i*.035);
       if(u<=0||u>=1)continue;
       const x=150+u*1030,y=440+90*Math.sin(i*7+u*6)-u*150;
       c.save();c.translate(x,y);c.rotate(4*u+i);c.globalAlpha=Math.sin(u*Math.PI);
       c.fillStyle=i%2?'#aac842':'#ffe079';
       c.fillRect(-9,-2,18,5);c.fillRect(-5,-5,11,10);
       c.fillStyle='#68732b';c.fillRect(-9,0,14,2);c.restore();
     }
   }
   if(wind<1)for(let i=0;i<7;i++){
     const u=wind-i*.044;
     if(u>0&&u<1)mote(692+127*u-84*Math.sin(u*Math.PI),570-424*u,.98-i*.12,4);
   }
   if(flower>=0&&flower<1){
     const power=Math.sin(Math.PI*flower);
     glow(819,148,124,power*.85);
     for(let i=0;i<9;i++){
       const a=i*tau/9+flower,r=24+flower*105;
       mote(819+Math.cos(a)*r,148+Math.sin(a)*r,power,3);
     }
   }
   for(let i=0;i<3;i++){
     const u=(t*.46+i/3)%1;
     const heat=tea<1?1-tea:0;
     c.globalAlpha=(.28+.58*heat)*Math.sin(u*Math.PI);c.fillStyle='#fffde1';
     for(let j=0;j<10;j++){
       const y=u*(52+57*heat)+j*2;
       c.fillRect(Math.round(573+i*12+Math.sin(y*.1+t*2)*y*.17),Math.round(587-y),4,3);
     }
   }
   c.globalAlpha=1;
   if(dim)for(const [x,y] of [[147,375],[287,160],[466,231],[499,520],[1241,95],[1114,552]])glow(x,y,176,.78);
   if(playing||gust<1)for(let i=0;i<3;i++)bend(1089+i*28,345,27,111,(gust<1?5:3)*Math.sin(t*3.4+i*2));
   if(playing)bend(1102,452,59,61,5*Math.sin(t*3.4));
   for(const [i,[x,y]] of [[147,375],[287,160],[466,231],[499,520],[1241,95],[959,351],[1010,362],[1058,355],[1114,552],[556,524]].entries())
     glow(x,y,i<5?97:42,.36+.14*Math.sin(t*3.1+i)+.075*Math.cos(t*7+i*2));
   for(let i=0;i<19;i++){
     const f=(t*.096+i*.371)%1;
     const x=(i%2?90:1040)+(i*83%202)+14*Math.sin(t+i);
     mote(x,558-f*260,Math.sin(Math.PI*f)*.73,i%3+1);
   }
   if(!scene.classList.contains('read'))mote(1435,532,.6+.4*Math.sin(t*3),4);
   if(wind<2.8){
     glow(697,578,134,.5*Math.sin(wind/2.8*Math.PI));
     for(let i=0;i<12;i++){
       const u=(wind-i*.065)/2;
       if(u>0&&u<1)mote(690+Math.sin(i*7+u*4)*115*u-(index===2?280*u:0),568-155*Math.sin(u*2.5)+(index===2?220*u*u:0),Math.sin(Math.PI*u),i%4+2);
     }
   }
   if(scene.classList.contains('spinning')){
     spin??=now;const u=Math.min(1,(now-spin)/630);
     const a=tau*(1-(1-u)**2);
     c.save();c.translate(1032,544);c.beginPath();c.arc(0,0,22,0,tau);c.clip();c.rotate(a);
     c.drawImage(img,1009,521,46,46,-23,-23,46,46);c.restore();
     glow(895,526,130,.77*u);mote(1032+15*Math.cos(a),544+15*Math.sin(a),.9,3);
     for(let i=0;i<4;i++)mote(895+41*Math.cos(a+i*Math.PI/2),524+26*Math.sin(a+i*Math.PI/2),.9,5);
   }else spin=null;
   c.restore();return quick||spin!==null||age<1||wind<2.8||gust<1||flower<1?34:playing?55:65;
 }
 return {notes,art,letter,paint,reset,pet,book,interact};
})();
