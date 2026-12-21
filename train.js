const train=(()=>{
 const art=id=>'candidates/train-v1/'+id+'.png',room=MLC.worldAssets[5];
 room.token='雪国列车票';room.poster=art('postcard');
 const notes=[
 {name:'艾拉',role:'旅行作家',art:'cup',body:'我把返程票改签了。\n下一站没去过，一起下车？'},
 {name:'莱昂',role:'铁路摄影师',art:'peak',body:'过桥前记得看左边。\n我试过了，那扇窗不反光。'},
 {name:'亨利舅舅',role:'退休列车长',art:'compass',body:'开了三十年车，头一回睡过站！\n别笑，圣诞节就该睡个饱。'}
 ];
 function letter(i){
   const wish=['送你一张没有日期的车票。 \n想出发的那天，就是好日子。','小家伙挪了挪，给你腾了座。\n靠过去吧，它的毛还暖着呢。','你想要的信，我亲自送来啦。\n读完先别急着下车，看看雪吧。','快看窗外，山谷要亮起来了。\n这一次，星星也搭了你的车。'][i];
   return {title:'圣诞老人来信',signature:'圣诞老人',salutation:'亲爱的雪国旅人：',body:'我追了两座山才赶上这趟车。\n幸好，萨摩耶认出了我。\n'+wish};
 }
 function envelope(open,front,slip,sealed){
   for(const el of [open,front])el.style.cssText='width:100%;height:auto;bottom:0;left:0';
   front.style.clipPath='polygon(0 42%,39% 72%,50% 64%,61% 72%,100% 42%,100% 100%,0 100%)';
 }
 const messages={window:'列车驶过山口，北极光浮上了雪山。',case:'舅舅替你收好了那张车票。',cocoa:'热可可冒出了一颗小爱心。',print:'画里的列车也发车了。',rug:'地毯上的雪花一朵接一朵亮了。',dog:'它把耳朵竖起来，等你再摸一下。'};
 const at={};let dim,start;
 const ticket=new Image();
 // Build a seamless strip once from the glass only. The lamp silhouette starts at y=405.
 let vista;
 function panorama(base){
   const strip=document.createElement('canvas');
   strip.width=728;strip.height=181;
   const g=strip.getContext('2d');g.imageSmoothingEnabled=false;
   g.translate(-534,-282);
   g.drawImage(base,534,282,364,181,534,282,364,181);
   // Fill the small gap behind the table lamp with the neighbouring forest and snow.
   g.save();
   g.clip(new Path2D('M704 463L704 442 747 413 764 404 797 404 807 418 847 446 855 463Z'));
   g.drawImage(base,644,396,60,67,704,396,75,67);
   g.translate(1558,0);g.scale(-1,1);
   g.drawImage(base,644,396,60,67,704,396,76,67);
   g.restore();
   g.setTransform(-1,0,0,1,728,0);
   g.drawImage(strip,0,0,364,181,0,0,364,181);
   g.resetTransform();
   const fade=g.createLinearGradient(0,0,0,181);
   fade.addColorStop(0,'transparent');fade.addColorStop(.085,'black');
   fade.addColorStop(.92,'black');fade.addColorStop(1,'transparent');
   g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,728,181);
   return strip;
 }
 function reset(){
   vista=null;start=performance.now();dim=false;at.lamp=-Infinity;scene.classList.remove('night-rail');
   $('.rail-only.lamp').setAttribute('aria-pressed','false');
   for(const key in messages)at[key]=-Infinity;
   if(world!==5)return;
   ticket.src=room.key;
   for(const id of ['closed','open','santa',...notes.map(n=>n.art)])new Image().src=art(id);
 }
 function interact(key){
   const now=performance.now();
   if(now-at[key]<600)return;
   at[key]=now;
   if(key==='lamp'){
     dim=!dim;scene.classList.toggle('night-rail',dim);
     $('.rail-only.lamp').setAttribute('aria-pressed',String(dim));
   }
   $('#notice').textContent=key==='lamp'?(dim?'阅读灯亮了，车厢静了下来。':'阳光又铺满了座椅。'):messages[key];
   announce($('#notice').textContent);
   soundtrack.cue(({dog:'mail',cocoa:'bubble',lamp:'pop',case:'crank',window:'reveal'})[key]||'chime');
   window.resumeDetails();
 }
 // Keep the sloped top rail, rubber gasket and rounded sill stationary.
 const sidePane=new Path2D('M7 120L134 139L134 481Q133 517 99 519L35 520Q8 520 7 489Z');
 const snowMask=new Path2D('M495 289L938 289 952 318 1062 326 1062 457 860 462 800 398 760 398 700 458 466 458 448 383Z');
 snowMask.addPath(sidePane);
 // The roof panes project onto horizontal surfaces. Window light stays fixed;
 // only the occlusion by passing trees changes as the train moves.
 const pools=[
   [685,588,267,27,-.03,.23],
   [522,667,248,39,-.04,.17],
   [916,685,257,33,-.036,.15],
   [563,826,648,85,-.057,.24]
 ];
 function daylight(c,t,strength){
   if(strength<.01)return;
   for(const [x,y,w,h,slope,opacity] of pools){
     c.save();
     c.transform(1,slope,-.62,1,x+h*.31,y);
     c.scale(w,h);
     const falloff=c.createRadialGradient(.5,.5,.06,.5,.5,.5);
     falloff.addColorStop(0,'#fff7dc');falloff.addColorStop(.68,'#fff1ceae');falloff.addColorStop(1,'#fff6da00');
     c.fillStyle=falloff;
     const shade=(1+Math.sin(t*1.4+x*.004)+.45*Math.sin(t*3.1+x*.009))/2.45;
     c.globalAlpha=opacity*strength*(.54+.46*shade);
     c.fillRect(0,0,1,1);
     c.restore();
   }
 }
 function paint(c,now){
   c.clearRect(0,0,1672,941);
   const base=$('.scene-base');
   if(!base.complete||base.naturalWidth!==1671)return 100;
   const t=(now-start)/1000,age=k=>(now-at[k])/1000;
   const pulse=(k,d)=>Math.sin(Math.PI*Math.min(1,age(k)/d));
   const skyTime=(t+2)%32;
   const winterGlow=skyTime>24?.52*Math.sin(Math.PI*(skyTime-24)/8)**2:0;
   const aurora=Math.max(winterGlow,pulse('window',7)),steam=pulse('cocoa',3),spin=scene.classList.contains('spinning');
   function glow(x,y,r,a,color='255,197,91'){
     const g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,'rgba('+color+','+a+')');g.addColorStop(1,'rgba('+color+',0)');
     c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
   }
   function spark(x,y,s,a){
     c.globalAlpha=Math.max(0,a);c.fillStyle='#fff6c5';x=Math.round(x);y=Math.round(y);
     c.fillRect(x-s,y-3*s,2*s,6*s);c.fillRect(x-3*s,y-s,6*s,2*s);c.globalAlpha=1;
   }
   // Window mask follows curtain, luggage rail, upholstery and reading lamp.
   c.save();
   c.clip(new Path2D('M451 354 L489 272 630 284 646 253 943 282 955 313 1060 323 1064 460 970 466 951 511 799 512 797 502 852 502 852 462 830 434 799 421 790 402 770 402 759 421 730 434 707 462 707 502 766 502 766 512 670 512 654 475 625 462 466 462 445 391Z'));
   vista??=panorama(base);
   const offset=Math.floor((t*27+94)%728);
   for(let x=440-offset;x<1070;x+=728)c.drawImage(vista,x,282);
   if(aurora>.01){
     c.fillStyle='rgba(22,30,99,'+.68*aurora+')';c.fillRect(430,250,650,280);
     for(let x=445;x<1070;x+=4){
       const y=330+34*Math.sin(x*.012+t)+19*Math.sin(x*.027-t*.7);
       const g=c.createLinearGradient(x,y-80,x,y+18);
       g.addColorStop(0,'#6e74fa00');g.addColorStop(.72,'#55ffe6');g.addColorStop(1,'#acfde000');
       c.globalAlpha=aurora*(.54+.13*Math.sin(x*.33));c.fillStyle=g;c.fillRect(x,y-80,4,98);
     }
     c.globalAlpha=1;
   }
   c.restore();
   c.save();
   c.clip(sidePane);
   // Same world velocity as the main panorama, twice the apparent speed
   // for the closer pines. Leave a different stretch of track in view.
   const sideOffset=Math.floor((t*54+685)%1456);
   for(let x=6-sideOffset;x<135;x+=1456)c.drawImage(vista,x,124,1456,362);
   if(aurora>.01){
     c.fillStyle='rgba(22,30,99,'+.68*aurora+')';c.fillRect(5,118,132,404);
     glow(77,204,104,aurora*.33,'85,255,230');
   }
   c.restore();
   c.save();
   c.clip(snowMask);
   c.fillStyle='#fff';
   for(let i=0;i<84;i++){
     const s=i%3+2;
     c.globalAlpha=.5+.14*(i%4);
     c.fillRect(Math.round(1080-(i*197+t*s*30)%1080),Math.round((i*73+t*s*10)%520),s,s);
   }
   c.restore();
   // Wind in the scarf and blanket fringe, with fixed upper attachment points.
   function fringe(x,y,w,h,amp){
     for(let j=0;j<h;j+=2){
       const dx=Math.round(amp*Math.sin(Math.PI*j/h)**2);
       if(dx)c.drawImage(base,x,y+j,w,2,x+dx,y+j,w,2);
     }
   }
   fringe(254,394,96,176,4*Math.sin(t*2.3)+2*Math.sin(t*3.7));
   fringe(578,721,158,108,3*Math.sin(t*2.3-.9));
   fringe(307,134,95,96,3*Math.sin(t*2.3+.6));
   const pet=age('dog');
   const twitch=(t+3.8)%11.7;
   const ear=pet<1.3?5*Math.sin(pet*15)*(1-pet/1.3):
     twitch<1.2?5*Math.sin(twitch*14)*Math.sin(Math.PI*twitch/1.2):0;
   for(let i=0;i<45;i++){
     const d=Math.round(ear*Math.sin(i*.07));
     if(d)c.drawImage(base,1052,486+i,60,1,1052+d,486+i,60,1);
   }
   for(let i=0;i<93;i++){
     const d=Math.round((1+Math.sin(t*1.7))*1.5*Math.sin(i*Math.PI/93));
     if(d)c.drawImage(base,1106+i,582,1,69,1106+i,582-d,1,69);
   }
   const fade=Math.min(1,age('lamp')/.58);
   const level=dim?fade:1-fade;
   if(level>0){
     c.fillStyle='rgba(9,20,58,'+.48*level+')';
     c.fillRect(0,0,1672,941);
   }
   for(const [x,y] of [[236,135],[1409,148],[1485,163],[780,463]]){
     glow(x,y,74+20*level,.21+.2*level+.04*Math.sin(3*t+x),'255,215,148');
   }
   // The shade directs warm light down onto the table, not across the window.
   if(level>0){
     c.save();c.translate(789,593);c.scale(1,.26);
     glow(0,0,132,.42*level,'255,204,120');
     c.restore();
   }
   daylight(c,t,(1-level)*(1-aurora));
   for(const [i,[x,y]] of [[110,819],[339,65],[1180,589],[1381,705],[867,862]].entries()){
     const phase=(t+i*2.7)%14;
     if(phase<1.7)spark(x,y,4,.78*Math.sin(Math.PI*phase/1.7));
   }
   if(pet<2)for(let i=0;i<4;i++)spark(997+i*32,501-pet*39+i%2*20,3,pulse('dog',2));
   for(let i=0;i<20;i++){
     const u=(t*.55+i/20)%1;
     c.globalAlpha=(.44+steam*.55)*Math.sin(u*Math.PI);c.fillStyle='#fff';
     c.fillRect(881+Math.round(9*Math.sin(7*u+t)),538-Math.round(u*(58+48*steam)),6,5);
   }
   c.globalAlpha=1;
   if(steam>.01)for(let i=0;i<32;i++){
     const a=i*Math.PI/16;
     c.fillRect(881+19*Math.sin(a)**3,444-16*Math.cos(a)+6*Math.cos(2*a)+3*Math.cos(3*a)-steam*26,4*steam,4*steam);
   }
   if(playing){
     for(let i=0;i<8;i++)glow(1357+i*12,524,13,.4+.34*Math.sin(t*7+i));
     spark(1399+32*Math.sin(t*2),535,2,.95);
   }
   if(!scene.classList.contains('read'))spark(410,586,4,.55+.43*Math.sin(t*3));
   const pass=age('case');
   if(pass<3&&ticket.naturalWidth){
     const u=Math.min(1,pass*3,(3-pass)*3);
     c.save();c.translate(180,719-152*u);c.rotate(-.15+.06*Math.sin(t*5));c.globalAlpha=u;
     glow(0,0,150,.7);c.drawImage(ticket,-120,-80,240,160);c.restore();
   }
   for(let i=0;i<6;i++){
     const p=(age('print')<3?age('print'):(t+1)%9)-i*.16;
     if(p>=0&&p<2)glow(1438+i*15,385-i,17,Math.sin(Math.PI*p/2));
     const q=age('rug')-i*.21;
     if(q>=0&&q<1.5){
       const a=Math.sin(q*Math.PI/1.5);
       glow(585+i*105,882-i*5,78,a,'153,234,255');spark(585+i*105,882-i*5-q*43,5,a);
     }
   }
   // Snow falls inside the globe independently of the draw swirl.
   c.save();c.beginPath();c.arc(1574,536,65,0,Math.PI*2);c.clip();
   c.fillStyle='#fff';
   for(let i=0;i<23;i++){
     const y=(i*31+t*(19+i%5*5))%121;
     c.fillRect(Math.round(1514+i*47%119+6*Math.sin(i+t*1.3)),Math.floor(470+y),3,3);
   }
   c.restore();
   glow(1574,535,98,spin?.86:.18,'164,226,255');
   for(let i=0;i<(spin?36:10);i++){
     const a=i*2.4+t*(spin?10:.72),r=26+i%7*5;
     spark(1574+r*Math.cos(a),535+r*.82*Math.sin(a),spin?2:1,.86);
   }
   c.restore();return spin||pet<2||pass<3?32:55;
 }
 return {art,letter,notes,reset,paint,interact,envelope};
})();
