// Midnight study V5. Runtime effects use original scene coordinates, never move the base.
const midnight=(()=>{
 const room=window.MLC.worldAssets[2];
 const folder='assets/magic-candidate/';
 room.token='紫晶魔杖';
 room.poster='assets/postcards/magic-winter.png';
 const scroll=folder+'magic-letter_blank.png';
 const notes=[
   {name:'菲恩',role:'魔药师',body:'新配方失败了三次，第四次终于\n闻起来像肉桂。给你留了一瓶！'},
   {name:'艾薇',role:'古书修复师',body:'我在旧书里夹了一枚书签，\n愿你总有时间读喜欢的故事。'},
   {name:'阿尔伯特爷爷',role:'长辈',body:'魔法再厉害，也不如好好睡一觉。\n今晚把烦恼交给壁炉吧。'}
 ];
 function letter(i){
   const endings=['愿你的每一次小尝试，都遇到一点幸运的魔法。','愿你卸下坚强的盔甲，在信任的人身边自在休息。','真正的魔法也许是你仍愿意相信生活有新的可能。','把未知当成未拆封的魔法书，翻开便是新的旅程。'];
   return {title:'来自午夜魔法屋的信',salutation:'亲爱的冬日魔法师：',signature:'圣诞老人',
     body:'我在旧魔法书的夹页里发现了你的名字，墨迹还带着一点星光。\n'+endings[i]};
 }
 // Use the supplied sheet as a native texture atlas; the three views share a bottom anchor.
 function piece(type){
   // Preserve the illustrated edges at 1:1. Only repeat the blank band between them.
   if(type==='note'){
     const note=document.createElement('div');
     note.className='note';
     const height=742*2/3;
     const strip=(y,h,top,flip=false)=>{
       const part=document.createElement('i');
       part.className='parchment';
       Object.assign(part.style,{top:100*top/height+'%',height:100*h/height+'%',
         backgroundSize:1536/742*100+'% '+1024/h*100+'%',
         backgroundPosition:686/(1536-742)*100+'% '+y/(1024-h)*100+'%',
         transform:flip?'scaleY(-1)':'none'});
       note.append(part);
     };
     strip(25,121,0);
     const step=(height-267)/8;
     for(let i=0;i<8;i++)strip(146-step,step+.9,121+i*step,i%2===0);
     strip(146,146,height-146);
     return note;
   }
   const [x,y,w,h]={
     sealed:[686,430,336,244],open:[1083,339,349,347]
   }[type];
   const el=document.createElement('div');
   el.className='parchment '+type;
   el.style.backgroundSize=1536/w*100+'% '+1024/h*100+'%';
   el.style.backgroundPosition=x/(1536-w)*100+'% '+y/(1024-h)*100+'%';
   return el;
 }
 function unfold(x,y,paper,prop){
   const back=piece('open'),front=piece('open'),seal=piece('sealed');
   const sheet=paper.firstChild.cloneNode();
   front.classList.add('pocket');
   prop.replaceChildren(back,sheet,front,seal);
   const move=(el,frames)=>el.animate(frames,{duration:2950,fill:'both'});
   move(prop,[{transform:'translate('+x+'px,'+y+'px) scale(.15) rotate(-10deg)',easing:'ease-out'},
     {transform:'translateY(-4vh)',offset:.24},{transform:'translateY(-4vh)',offset:.4},
     {transform:'translateY(12vh)',opacity:1,offset:.63},{transform:'translateY(36vh)',opacity:0,offset:.8},{opacity:0}]);
   move(seal,[{opacity:1,offset:.32},{opacity:0,offset:.4},{opacity:0}]);
   for(const side of [back,front])move(side,[{opacity:0},{opacity:0,offset:.32},{opacity:1,offset:.4}]);
   move(sheet,[{opacity:0},{opacity:0,translate:'0 30%',offset:.51},
     {opacity:1,translate:'0 23%',offset:.54},{translate:'0 -16%',opacity:1,offset:.62},
     {translate:'0 -27%',opacity:0,offset:.67},{opacity:0}]);
   const scale=prop.offsetWidth*.76/paper.offsetWidth;
   move(paper,[{opacity:0},{opacity:0,offset:.58,transform:'scale('+scale+')',clipPath:'inset(0 0 35%)'},
     {opacity:1,offset:.66,transform:'scale('+scale+')',clipPath:'inset(0 0 35%)',easing:'ease-out'},
     {opacity:1,offset:.94,transform:'none',clipPath:'inset(0%)'},{opacity:1}]);
   return move(paper.querySelector('article'),[{opacity:0},{opacity:0,offset:.79},{opacity:1}]);
 }
 const timing={brew:340};
 let brewAt=-Infinity;
 function brew(){
   brewAt=performance.now();soundtrack.cue('bubble');
 }
 let owl,spell,spellIndex,timeout,vials,gem,castle,hue;
 const colors=['166,109,255','93,221,246','255,145,98'];
 function explore(key){
   const now=performance.now();
   if(key==='gem'){
     if(now-gem<900)return;
     gem=now;hue=(hue+1)%colors.length;
     tell(['紫晶把月光送进了坩埚。','坩埚里漾起一圈冰蓝。','魔药变成了暖暖的琥珀色。'][hue]);
     soundtrack.cue('chime');
   }else if(key==='vials'){
     if(now-vials<900)return;
     vials=now;tell('嘘，瓶子里藏着一串小气泡。');soundtrack.cue('bubble');
   }else{
     if(now-castle<1600)return;
     castle=now;tell('远处城堡的窗灯，正一盏盏回应你。');soundtrack.cue('reveal');
   }
   window.resumeDetails?.();
 }
 const spells=[['金色萤火','#ffd069'],['紫晶星屑','#ebacff'],['冬夜初雪','#c6edff']];
 function reset(){
   vials=gem=castle=brewAt=-Infinity;hue=-1;
   clearTimeout(timeout);owl=spell=-Infinity;spellIndex=-1;
   if(world===2)for(const file of [scroll,folder+'stationery.png',...room.gifts])new Image().src=file;
 }
 function tell(s){
   const n=$('#notice');n.textContent=s;clearTimeout(timeout);
   timeout=setTimeout(()=>{if(n.textContent===s)n.textContent=''},3600);
 }
 function cast(){
   if(performance.now()-spell<850)return;
   spell=performance.now();spellIndex=(spellIndex+1)%3;
   tell('书页亮起了：'+spells[spellIndex][0]);soundtrack.cue('reveal');
 }
 function pet(){
   if(performance.now()-owl<850)return;
   owl=performance.now();tell(scene.classList.contains('read')?'雪鸮眨眨眼，向你道了晚安。':'雪鸮望向了右边的魔法帽邮箱。');soundtrack.cue('mail');
 }
 // Each band pins the stalk and the outer seam, moving just the leaf tips.
 const leaves=[
   [9,18,116,96,6],[65,75,106,98,8],[393,155,69,86,6],
   [94,443,106,90,6],[357,443,102,92,6],
   [1503,14,117,73,6],[1577,103,90,113,8],[1612,197,60,76,5],
   [16,801,96,80,6],[82,842,108,90,7]
 ];
 function breathe(c,t){
   const base=$('.scene-base');
   if(!base.complete||!base.naturalWidth)return;
   const sx=base.naturalWidth/1672;
   c.save();
   c.imageSmoothingEnabled=false;
   for(const [x,y,w,h,amp] of leaves){
     const u=t-x/770-y/600;
     for(let j=0;j<h;j+=3){
       const v=j/h,phase=u-v*.22;
       const wind=.72*Math.sin(phase*1.55)+.36*Math.sin(phase*2.7+y);
       const dx=Math.round(amp*wind*Math.sin(Math.PI*v)**2);
       if(!dx)continue;
       const mid=Math.floor(w/2),row=y+j,n=Math.min(3,h-j);
       c.drawImage(base,x*sx,row,mid*sx,n,x,row,mid+dx,n);
       c.drawImage(base,(x+mid)*sx,row,(w-mid)*sx,n,x+mid+dx,row,w-mid-dx,n);
     }
   }
   // A draft catches the free edge of the right page, not the spine.
   const turn=t%7.8;
   if(turn<2.7){
     for(let x=668;x<742;x+=2){
       const v=(x-668)/74;
       const p=Math.max(0,(turn-.32*(1-v))/2.38);
       if(p>=1)continue;
       const lift=Math.round(12*Math.sin(Math.PI*p)**2*Math.sin(Math.PI*v)**.8);
       if(!lift)continue;
       c.drawImage(base,x*sx,477,2*sx,30,x,477,2,30-lift);
       c.drawImage(base,x*sx,507,2*sx,50,x,507-lift,2,50+lift);
     }
   }
   c.restore();
 }
 function paint(c,now){
   c.clearRect(0,0,1672,941);
   const t=now/1000,brewing=scene.classList.contains('spinning'),age=(now-spell)/1000,bird=(now-owl)/1000;
   function glow(x,y,r,a,rgb='255,176,64'){
     const g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');
     c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
   }
   function spark(x,y,s,color,a){
     x=Math.round(x);y=Math.round(y);c.fillStyle=color;c.globalAlpha=Math.min(1,Math.max(0,a));
     c.fillRect(x-3*s,y-s,6*s,2*s);c.fillRect(x-s,y-4*s,2*s,8*s);c.globalAlpha=1;
   }
   const crystal=(now-gem)/1000,bubbles=(now-vials)/1000,reply=(now-castle)/1000;
   const pulse=(x,d)=>x>=0&&x<d?Math.sin(Math.PI*x/d):0;
   breathe(c,t);
   // A silver reflection passes across the three facets in succession.
   const sweep=(t+.3)%5.8;
   if(sweep<2.6 && crystal>2){
     c.save();
     c.beginPath();
     for(const [x,y] of [[46,317],[71,336],[73,309],[94,279],[111,309],[112,340],[138,315],[138,342],[116,366],[66,366],[46,344]])c.lineTo(x,y);
     c.closePath();c.clip();
     c.globalCompositeOperation='screen';
     for(let y=278;y<368;y+=3){
       const x=Math.round(3+sweep*72+(332-y)*.54);
       c.fillStyle='#91edff66';c.fillRect(x-9,y,20,3);
       c.fillStyle='#fff6ffd9';c.fillRect(x,y,5,3);
     }
     c.restore();
     for(const [i,[x,y]] of [[55,326],[94,282],[133,322]].entries()){
       const a=pulse(sweep-.32-i*.58,.83);
       if(a){glow(x,y,43,.6*a,'135,216,255');spark(x,y,Math.ceil(4*a),'#f6ffff',a)}
     }
   }
   // The printed stars lift off the book; a deliberate spell takes priority.
   if(age>3&&!brewing){
     for(const [i,[x,y]] of [[647,532],[711,533]].entries()){
       const p=((t+5.8-i*1.25)%7.8)/3.65;
       if(p>=1)continue;
       const a=Math.sin(Math.PI*p);
       glow(x,y,56,.42*a);
       spark(x,y,3,'#fffec2',a);
       for(let j=0;j<5;j++){
         const q=p-j*.035;
         if(q<=0)continue;
         const xx=x+Math.sin(q*7)*13+(i?-38:23)*q,yy=y-115*q;
         if(!j)glow(xx,yy,31,.62*a,'255,196,91');
         spark(xx,yy,j?1:3,j?'#ffcd76':'#fffad6',a*(1-j*.17));
       }
     }
   }
   // A tiny planet passes behind the brass rings of the armillary.
   const angle=t*.86,depth=Math.sin(angle);
   const ox=557+59*Math.cos(angle),oy=399+22*depth-14*Math.cos(angle);
   const light=.56+.43*depth;
   glow(ox,oy,29,.8*light,'255,209,113');
   spark(ox,oy,depth>0?3:2,'#fffcc5',light);
   for(const [i,[x,y]] of [[494,568],[531,548]].entries()){
     const pop=pulse(bubbles-i*.2,2.6);
     glow(x,y,34,.14+pop*.5,'221,135,255');
     for(let j=0;j<7;j++){
       const p=(t*(.64+j*.08)+i*.39+j*.47)%1;
       const bx=Math.round(x+Math.sin(p*6+i*4+j)*(6+pop*13));
       const by=Math.round(y+6-p*(23+pop*74));
       c.globalAlpha=Math.sin(p*Math.PI)*(j<2?.9:pop);
       c.fillStyle='#cc91ff';c.fillRect(bx-3,by-3,7,7);
       c.fillStyle='#fff7fa';c.fillRect(bx-2,by-2,3,3);c.globalAlpha=1;
     }
   }
   glow(91,335,58,.21+.12*Math.cos(t*2.4),'175,109,255');
   if(crystal<4.5){
     const color=colors[hue];
     glow(91,335,85,pulse(crystal,1.45)*.8,color);
     for(let j=0;j<20;j++){
       const p=(crystal-j*.024)/1.23;
       if(p<=0||p>=1)continue;
       const x=91+786*p,y=335+p*118-214*Math.sin(Math.PI*p);
       glow(x,y,23,.54*(1-j/20),color);
       spark(x,y,j?1:3,'#fffbdf',1-j/20);
     }
     glow(877,447,123,pulse(crystal-1,3.5)*.86,color);
   }
   for(const [i,[x,y]] of [[1025,354],[1053,305],[1075,332],[1132,332],[1151,276],[1167,333],[1195,332],[1217,330]].entries()){
     const answer=pulse(reply-i*.19,1.65);
     glow(x,y,20+17*answer,.17+.15*Math.sin(t*1.65+i)+.59*answer);
     if(answer>.2)spark(x,y,2,'#fff5ae',answer);
   }
   // Clip the snowfall to each window pane, keeping the stone mullions dry.
   for(let i=0;i<43;i++){
     const x=909+i*67%371,y=201+(i*83+t*(15+i%8))%264;
     if(x%100<10||x%100>89||x>1171&&y>387)continue;
     c.fillStyle='#fff7f9ae';c.fillRect(x,Math.round(y),3,3);
   }
   for(const [i,[x,y]] of [[184,344],[229,368],[690,381],[728,352],[764,381],[1103,515],[1380,69],[1429,117],[32,779]].entries()){
     const f=Math.sin(t*6+i*3)+Math.cos(t*11+i);
     glow(x,y,40,.36+f*.11);c.fillStyle='#fff5ad';c.fillRect(x-3,y-5+Math.round(f*2),6,10);
   }
   glow(267,649,152,.34+.08*Math.sin(t*6));glow(497,134,78,.19+.1*Math.cos(t*3));
   for(let i=0;i<10;i++){
     const p=(t*.61+i*.27)%1;
     c.fillStyle=i%2?'#ffcb48cb':'#fff8aebe';
     c.fillRect(Math.round(206+i*31%113+7*Math.sin(t*4+i)),Math.round(670-88*p),5,Math.round(23*(1-p)+3));
   }
   for(const [i,[x,y]] of [[552,129],[653,90],[745,132],[810,76],[1098,60],[95,321],[1468,452]].entries()){
     spark(x,y,3,'#fffbdc',.48+.46*Math.sin(t*2+i*2));
   }
   if(!scene.classList.contains('read'))glow(1472,529,59,.42+.19*Math.sin(3*t));
   if(playing)for(let i=0;i<7;i++){
     const p=(t*.8+i/7)%1,x=1209+i*12;
     c.fillStyle='rgba(255,248,174,'+(1-p)+')';
     c.fillRect(x,483,3,110-i*9);
     spark(x,476+p*(120-i*9),2,'#fff5bc',Math.sin(p*Math.PI));
   }
   if(brewing){
     const u=Math.min(1,(now-brewAt)/timing.brew);
     for(let i=0;i<12;i++){
       const a=u*5+i*Math.PI/6;
       spark(877+Math.cos(a)*(113-u*81),464-90*u+Math.sin(a)*29,3,i%2?'#ffdf82':'#fff1fd',1-u*.85);
     }
   }
   glow(877,448,brewing?159:86,brewing?.72:.29,'221,118,255');
   for(let i=0;i<(brewing?12:8);i++){
     const p=(t*(brewing?1.6:.33)+i*.273)%1;
     spark(875+Math.sin(p*8+i*2)*57,462-169*p,brewing?3:2,i%2?'#fff0a2':'#efa3ff',Math.sin(Math.PI*p));
   }
   const blink=bird<.19||t%6.7<.14;
   if(blink){
     for(const x of [339,365]){
       c.fillStyle='#ffefc7';c.fillRect(x-7,290,14,14);
       c.fillStyle='#472235';c.fillRect(x-6,298,12,3);
     }
   }
   if(bird<2)for(let i=0;i<12;i++){
     const p=(bird-i*.035)/1.45;
     if(p>0&&p<1)spark(365+p*1106,298+231*p-265*Math.sin(p*Math.PI),i<2?3:1,'#ffeda6',1-p*.6);
   }
   if(age<3){
     glow(670,546,126,.53*(1-age/3));
     for(let i=0;i<37;i++){
       const p=(age-i*.028)/2;
       if(p>0&&p<1)spark(671+Math.sin(i*2.4)*470*p,542-p*(160+i*79%324),i%3+1,spells[spellIndex][1],Math.sin(p*Math.PI));
     }
   }
   return brewing?25:crystal<2||bubbles<3||reply<3||age<3||bird<2?40:60;
 }
 return {reset,paint,pet,cast,explore,notes,letter,scroll,piece,unfold,brew,timing};
})();
