// Hearth · scene pixels remain the source for every moving object.
(()=>{
 const canvas=$('#detail'),ctx=canvas.getContext('2d'),base=$('.scene-base');
 ctx.imageSmoothingEnabled=false;
 let timer,last=-1,start=0,spinStart=0,hover='',active=false;
 const times=new Map();
 const spots={
   globe:[504,370,113,117,'摇一摇水晶球','bubble'],
   key:[621,425,110,85,'让钥匙引路','reveal'],
   bells:[610,10,155,154,'轻摇花环铃铛','chime'],
   tree:[823,75,178,330,'点亮圣诞树','chime'],
   fire:[588,268,180,154,'添一把炉火','bubble'],
   window:[252,52,248,247,'看窗外的流星','chime'],
   lantern:[67,447,108,115,'点亮屋内灯笼','pop']
 };
 const buttons=[];
 const at=(k,t)=>t-(times.get(k)??-100);
 const pulse=(age,length)=>age<0||age>length?0:Math.sin(Math.PI*age/length);
 for(const [id,[x,y,w,h,label,sound]] of Object.entries(spots)){
   const button=document.createElement('button');
   button.className='hit hearth-'+id;button.hidden=true;
   button.setAttribute('aria-label',label);
   Object.assign(button.style,{left:x/11.52+'%',top:y/6.48+'%',width:w/11.52+'%',height:h/6.48+'%'});
   button.onclick=()=>{
     const now=performance.now()/1000;
     if(world!==0||page!=='room'||busy||dialog.open||at(id,now)<.65)return;
     times.set(id,now);soundtrack.cue(sound);announce(label);frame();
   };
   button.onpointerenter=e=>{if(e.pointerType==='mouse')hover=id};
   button.onpointerleave=()=>{hover=''};
   scene.append(button);buttons.push(button);
 }
 window.catFrame=()=>last;
 window.petCat=()=>{
   const now=performance.now()/1000;
   if(!reduced&&at('pet',now)>.7){times.set('pet',now);frame()}
 };
 function glow(x,y,r,power){
   if(power<=0)return;
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'rgba(255,207,95,'+Math.min(1,power)+')');
   g.addColorStop(1,'rgba(255,115,12,0)');
   ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 function star(x,y,s,a){
   if(a<=0)return;
   ctx.globalAlpha=Math.min(1,a);ctx.fillStyle='#ffe18c';
   x=Math.round(x);y=Math.round(y);s=Math.round(s);
   ctx.fillRect(x-s,y-1,2*s,2);ctx.fillRect(x-1,y-s,2,2*s);
   ctx.fillStyle='#fffad8';ctx.fillRect(x-2,y-2,4,4);ctx.globalAlpha=1;
 }
 // A local displacement tapers to zero at the paper-thin boundaries.
 // Work at native resolution; the face, paws and striped tail never move.
 function nativePatch(...rect){
   ctx.save();ctx.resetTransform();ctx.drawImage(base,...rect);ctx.restore();
 }
 function sleep(t){
   const age=at('pet',t),cycle=(t-start)%17;
   const lift=Math.round(3*(1-Math.cos((t-start)*Math.PI/2.1)));
   const twitch=Math.max(...[age,age-.32,cycle-5,cycle-13.7].map(a=>pulse(a,.29)));
   last=lift+7*Math.round(4*twitch);
   for(let x=502;x<615;x+=2){
     const dy=Math.round(lift*Math.sin(Math.PI*(x-502)/114));
     if(!dy)continue;
     const top=753+Math.round((x-574)**2*.008);
     const bottom=x>572?815:836;
     nativePatch(x,top,2,bottom-top,x,top-dy,2,bottom-top+dy);
   }
   if(twitch)for(let y=782;y<812;y++){
     const dx=Math.round(6*twitch*(812-y)/30);
     nativePatch(614,y,30,1,614-dx,y,30,1);
   }
   if(age>1.6)for(let i=0;i<3;i++){
     const p=((Math.min(t-start,age)+6-i*.68)%6)/3;
     if(p>1)continue;
     ctx.globalAlpha=.87*Math.min(1,(age-1.6)*1.6)*Math.sin(p*Math.PI);
     const s=1+Math.round(p),x=Math.round(500+24*p+3*Math.sin(p*7)),y=Math.round(555-46*p);
     ctx.fillStyle='#ffefc1';
     for(let j=0;j<5;j++)ctx.fillRect(x+(j===0||j===4?0:4-j)*s,y+j*s,j===0||j===4?5*s:s,s);
     ctx.globalAlpha=1;
   }
   return twitch>0;
 }
 function turn(x,y,r,aspect,angle){
   ctx.save();ctx.resetTransform();ctx.translate(x,y);ctx.scale(1,aspect);
   ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();
   ctx.rotate(angle);ctx.scale(1,1/aspect);ctx.translate(-x,-y);
   ctx.drawImage(base,x-r,y-r,2*r,2*r,x-r,y-r,2*r,2*r);ctx.restore();
 }
 const bulbs=[[919,101],[914,149],[935,166],[969,221],[916,246],[952,257],[938,312],[911,349],[864,370],[880,231],[984,262],[986,342],[874,404]];
 function lights(t){
   const ring=at('bells',t),wave=Math.min(at('tree',t),ring-.6<0?99:ring-.6);
   for(const [i,[x,y]] of bulbs.entries()){
     const beat=pulse(wave-(409-y)/290,1.35);
     const a=((1+Math.cos(t*2.35+i*4))/2)**4;
     glow(x,y,i?25+beat*15:55,.12+.5*a+.75*beat);
     star(x,y,(i?5:13)+5*a+beat*9,a+.95*beat);
   }
   for(const [i,[x,y]] of [[635,72],[634,116],[679,149],[744,115],[747,70]].entries()){
     const a=.5+.38*Math.sin(t*2.7+i*2)+pulse(ring-i*.1,1.6);
     glow(x,y,26,a*.55);star(x,y,5+a*5,a);
   }
   for(const x of [673,709]){
     glow(x,85,34,pulse(ring,1.8)*.8);
     for(let i=0;i<4;i++){
       const p=(ring-i*.22)/1.25;
       star(x+(x<690?-1:1)*p*52,94+p*58,6,pulse(p,1));
     }
   }
   const lamp=pulse(at('lantern',t),5);
   for(const [x,y] of [[124,510],[204,145],[805,190],[1105,77],[762,197]]){
     glow(x,y,64+lamp*42,.3+.12*Math.sin(t*4+x)+lamp*.4);
     glow(x,y,22,.3+.14*Math.sin(t*6+y)+lamp*.4);
   }
 }
 function winter(t){
   const sky=at('window',t),storm=pulse(sky,5);
   ctx.save();ctx.setTransform(1,0,0,1,0,0);
   ctx.clip(new Path2D($('#window-clip path').getAttribute('d')));
   ctx.scale(1672/1152,941/648);
   for(let i=0;i<105;i++){
     const p=(i*.618+t*(.1+.024*(i%4)))%1;
     const x=252+(i*47)%250+8*Math.sin(t+i),y=39+p*270;
     ctx.fillStyle='rgba(255,251,230,'+(.7*(i<54?1:storm))+')';
     ctx.fillRect(Math.round(x),Math.round(y),i%3?2:3,3);
   }
   for(let j=0;j<20;j++){
     const p=(sky-j*.013)/1.3;
     if(p>0&&p<1)star(466-186*p,49+117*p,j?2:8,(1-j/20)*Math.sin(p*Math.PI));
   }
   for(const [x,y] of [[339,278],[428,202],[433,266]])glow(x,y,26,.23+.13*Math.sin(t*2+x)+.5*storm);
   ctx.restore();
   const a=at('globe',t),intensity=pulse(a,4);
   ctx.save();ctx.beginPath();ctx.arc(561,423,44,0,Math.PI*2);ctx.clip();
   for(let i=0;i<68;i++){
     const u=t*.16+i*.618;
     const x=561+((i*37)%82-41)*Math.cos(intensity*3)+Math.sin(i+5*a)*intensity*29;
     const y=379+88*(u%1)-Math.sin(a*3+i)*intensity*26;
     ctx.globalAlpha=i<16?.85:intensity;ctx.fillStyle='#fff9e2';
     ctx.fillRect(Math.round(x),Math.round(y),2+i%2,2+i%2);
   }
   ctx.globalAlpha=1;glow(564,444,27,.18+.75*intensity);ctx.restore();
   const k=at('key',t);
   star(702,446,10,Math.max(0,Math.cos(t*1.3))**12);
   for(let i=0;i<12;i++){
     const u=(k-i*.05)/1.55;
     if(u>=0&&u<=1)star(647+427*u,480-256*u-110*Math.sin(u*Math.PI),i?3:9,1-i*.075);
   }
   glow(1073,223,52,pulse(k-1.35,1.6)*.9);
   if(!scene.classList.contains('read'))star(1098,206,9,.45+.45*Math.cos(t*2.7));
 }
 function fire(t){
   const rush=pulse(at('fire',t),3.6);
   for(let x=879;x<1095;x+=6){
     const top=440+Math.round(Math.abs(x-985)*.36),h=539-top;
     const dy=Math.round(10*Math.sin(t*7+x*.085)+6*Math.sin(t*12+x*.14)+rush*14);
     nativePatch(x,top,6,h,x,top-dy,6,h+dy);
   }
   for(const [x,y] of [[842,221],[882,247]]){
     const dy=Math.round(5*Math.sin(t*8+x)+3*Math.cos(t*5));
     nativePatch(x-11,y-44,22,44,x-11,y-44-dy,22,44+dy);
     glow(x/1.451,y/1.451-12,35,.42+.18*Math.sin(t*8+x));
   }
   const flick=.32+.08*Math.sin(t*7)+.065*Math.sin(t*11)+rush*.38;
   glow(678,365,128,flick);glow(680,352,59,flick);
   for(let i=0;i<26;i++){
     const p=(i*.735+t*(.48+i%4*.11))%1;
     ctx.globalAlpha=Math.sin(p*Math.PI)*(i<8?.93:rush);
     ctx.fillStyle=i%2?'#ffb438':'#fff299';
     ctx.fillRect(Math.round(623+i*37%110+6*Math.sin(i+p*6)),Math.round(370-(67+rush*28)*p),2,4);
   }
   ctx.globalAlpha=1;
 }
 function frame(){
   clearTimeout(timer);
   const here=page==='room'&&world===0;
   if(here!==active){
     active=here;$('#music-mark').style.display=here?'none':'';buttons.forEach(b=>b.hidden=!here);
     hover='';times.clear();start=performance.now()/1000;last=-1;
   }
   if(page!=='room'||document.hidden)return;
   if(!here){
     last=-1;
     if(reduced)ctx.clearRect(0,0,1672,941);
     else timer=setTimeout(frame,(world===4?ginger:world===5?train:world===3?forest:world===2?midnight:starCamp).paint(ctx,performance.now()));
     return;
   }
   ctx.clearRect(0,0,1672,941);
   if(reduced){last=-1;return}
   if(!base.complete||!base.naturalWidth)return;
   const t=performance.now()/1000;
   ctx.save();ctx.scale(1672/1152,941/648);
   const ear=sleep(t);
   fire(t);lights(t);winter(t);
   if(playing){
     turn(184,484,64,.185,t*3.1);
     glow(143,261,74,.17+.1*Math.sin(t*5));
     for(const [i,[x,y]] of [[201,307],[218,242],[202,205]].entries()){
       const q=(1+Math.cos(t*4-i*2))/2;
       glow(x,y,23,q*.75);star(x-7,y+6,5,q);
     }
   }
   const spin=scene.classList.contains('spinning');
   if(!spin)spinStart=0;
   else{
     if(!spinStart)spinStart=t;
     turn(1527,627,27,1,Math.PI*2*(1-(1-Math.min(1,(t-spinStart)/.63))**2));
   }
   if(hover){
     const [x,y,w,h]=spots[hover];
     glow(x+w/2,y+h/2,Math.min(75,w*.65),.32);
   }
   ctx.restore();
   timer=setTimeout(frame,ear||spin||at('pet',t)<.7?33:playing||[...times.values()].some(v=>t-v<5)?50:75);
 }
 window.resumeDetails=frame;
 base.addEventListener('load',()=>{if(world===0)frame()});
 // A direct room link can enter before this script installs resumeDetails.
 if(page==='room')frame();
})();
