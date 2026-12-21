// Gingerbread V9. All patches sample the approved 1670 × 942 scene.
const ginger=(()=>{
 const art=id=>'candidates/ginger-v1/'+id+'.png',room=MLC.worldAssets[4];
 room.token='圣诞姜饼人';room.poster='assets/postcards/ginger-dream.png';
 const notes=[
   {name:'糖糖',role:'烘焙师',art:'cupcake',body:'今天烤了多一盘姜饼，\n最漂亮的那块归你，碎掉的归我！'},
   {name:'可可',role:'甜品店店员',art:'cake',body:'试做的蛋糕有点歪，但很好吃。\n快乐不必长得完美。'},
   {name:'玛莎奶奶',role:'长辈',art:'tea',body:'糖可以少放一点，\n对自己的温柔可别省。圣诞快乐。'}
 ];
 function letter(i){
   const wish=['我把一颗幸运星藏进了糖罐。\n愿你在小事里也能遇见好运。','奶油绵羊挨着你坐了下来。\n这个暖乎乎的拥抱，算我一份。','手上沾了面粉，字写得有些歪。\n还好，想念一个字也没落下。','听，烤炉叮的一声！\n多出来的那块姜饼正在朝你笑。'][i];
   return {title:'圣诞老人来信',signature:'圣诞老人',salutation:'亲爱的冬日甜梦师：',body:'我循着肉桂香，找到了这间小屋。\n糖糖说，第一盘姜饼要留给你。\n'+wish};
 }
 function envelope(open,front,slip,sealed){
   for(const el of [open,front])el.style.cssText='width:100%;height:auto;bottom:0;left:0';
   front.style.clipPath='polygon(0 36%,39% 67%,50% 60%,61% 67%,100% 36%,100% 100%,0 100%)';
 }
 const messages={oven:'叮！第一盘面包出炉啦。',whisk:'奶油打好了，给你留一小勺。',snow:'窗外的雪越下越大了。',garland:'小星星把整串糖霜都点亮了。',mug:'玛莎奶奶给你多加了两颗棉花糖。',mat:'姜饼人悄悄眨了眨眼。',sheep:'小羊蹭了蹭你，铃铛也响了。'};
 const sweets=[[573,478,'草莓奶油蛋糕'],[679,485,'橙香蛋糕卷'],[780,482,'糖霜星星'],[536,561,'樱桃布丁'],[635,562,'迷你姜饼屋'],[717,565,'草莓纸杯蛋糕'],[795,564,'黄油星星']];
 let at,dim,pick;
 function reset(){
   dim=false;pick=-1;at={};scene.classList.remove('sugar-dusk');
   $('.sugar-only.lights').setAttribute('aria-pressed','false');
   if(world===4)for(const id of ['closed','open','santa',...notes.map(n=>n.art)])new Image().src=art(id);
 }
 function interact(key){
   const now=performance.now();
   if(now-at[key]<450)return;
   at[key]=now;
   let text=messages[key];
   if(key==='lights'){
     dim=!dim;scene.classList.toggle('sugar-dusk',dim);
     $('.sugar-only.lights').setAttribute('aria-pressed',String(dim));
     text=dim?'糖霜小夜灯亮了。':'天光又照进了小屋。';
   }
   if(key==='cakes'){pick=(pick+1)%sweets.length;text='可可推荐：'+sweets[pick][2]+'。'}
   soundtrack.cue(({sheep:'chime',oven:'reveal',whisk:'bubble',mug:'bubble',lights:'pop',snow:'mail'})[key]||'chime');
   $('#notice').textContent=text;announce(text);window.resumeDetails();
 }
 const panes=new Path2D('M710 337 L710 298 Q710 264 724 229 H816 V337 Z M737 209 Q769 162 815 146 V209Z M836 140 Q895 117 955 139 V331 H836Z M976 151 Q1032 173 1055 209 H976Z M976 230 H1065 L1080 275 V336 H976Z M838 357 H892 V385 L855 418 V442 H838Z M990 357 H1080 V445 H1028 V410 L991 390Z M1517 258 Q1522 204 1566 182 V250Z M1587 180 Q1626 189 1637 243 L1587 249Z M1517 283 L1567 274 V341 H1517Z M1587 270 L1640 264 V338 H1587Z M1517 363 H1566 V440 H1517Z M1587 359 H1640 V440 H1587Z');
 function paint(c,now){
   c.clearRect(0,0,1672,941);
   const base=$('.scene-base');
   if(!base.complete||base.naturalWidth!==1670)return 90;
   const t=now/1000,age=k=>(now-(at[k]??-Infinity))/1000;
   const pulse=(k,d)=>Math.sin(Math.PI*Math.min(1,age(k)/d));
   const spin=scene.classList.contains('spinning'),pi=Math.PI;
   c.save();c.scale(1672/1670,941/942);
   function glow(x,y,r,a,rgb='255,188,68'){
     const g=c.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');
     c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
   }
   function star(x,y,s,a){
     x=Math.round(x);y=Math.round(y);s=Math.round(s);
     c.globalAlpha=Math.max(0,Math.min(1,a));c.fillStyle='#fffac9';
     c.fillRect(x-s,y-3*s,s*2,s*6);c.fillRect(x-3*s,y-s,s*6,s*2);c.globalAlpha=1;
   }
   // Warp interior rows only; return to the untouched silhouette at both boundaries.
   function sway(x,y,w,h,amp,up=false){
     if(Math.abs(amp)<.5)return;
     const n=up?w:h;
     for(let i=0;i<n;i++){
       const d=Math.round(amp*Math.sin(pi*i/n)**2);
       if(!d)continue;
       if(up)c.drawImage(base,x+i,y,1,h,x+i,y+d,1,h);
       else c.drawImage(base,x,y+i,w,1,x+d,y+i,w,1);
     }
   }
   const pet=age('sheep'),ring=pulse('sheep',1.75),bake=pulse('oven',3),stir=pulse('whisk',1.8);
   const spinTime=t*9;
   sway(254,689,88,82,-1.8*(1+Math.sin(t*1.42)),true);
   sway(330,685,62,80,ring*6*Math.sin(pet*11));
   sway(404,766,60,58,(ring*8+1.5)*Math.sin(t*10));
   sway(377,466,62,83,stir*12*Math.sin(t*19));
   const ornaments=[[64,240,94,116],[132,212,48,52],[216,163,88,96],[303,104,93,108],[1198,302,76,88]];
   for(const [i,[x,y,w,h]] of ornaments.entries()){
     const d=(2.4+pulse('garland',3)*5)*Math.sin(t*(1.6+i*.12)+i*1.7);
     sway(x-w/2,y-h/2-13,w,h+19,d);
   }
   if(playing)for(let i=0;i<3;i++)sway(1070+62*i,534,62,95,5*Math.sin(t*5+i*2));
   if(spin){
     c.save();c.translate(938,590);c.beginPath();c.arc(0,0,25,0,2*pi);c.clip();c.rotate(spinTime);
     c.drawImage(base,911,563,54,54,-27,-27,54,54);c.restore();
     sway(880,456,124,76,6*Math.sin(t*28));
   }
   const u=Math.min(1,age('lights')/.75),shade=dim?u:1-u;
   if(shade){c.fillStyle='rgba(65,12,37,'+shade*.44+')';c.fillRect(0,0,1670,942)}
   c.save();c.clip(panes);
   // Different depths share the gust but not the speed. Clip both windows
   // before drawing so snow stays behind the panes and candy dispenser.
   const snow=pulse('snow',6);
   const wind=14*Math.sin(t*.85)+snow*32*Math.sin(t*2.2);
   for(let i=0;i<184;i++){
     const side=i%4===0,near=i%3===1;
     const y=116+(i*97+t*((near?65:32)+i%17))%342;
     const span=side?158:404;
     const x=Math.round((side?1500:694)+(i*83+span+wind*(near?1:.55)+9*Math.sin(i+t*1.8))%span);
     const size=near?6:3+i%2,sy=Math.round(y);
     c.globalAlpha=(i<118?1:snow)*(near?.96:.74);
     if(near){
       c.fillStyle='#8092be';c.fillRect(x-1,sy+2,size+2,size);
       c.fillStyle='#fffdf3';c.fillRect(x-2,sy+1,size+4,4);
       c.fillRect(x+1,sy-2,4,size+4);
     }
     c.fillStyle='#fff';c.fillRect(x,sy,size,size);
   }
   c.globalAlpha=1;
   for(const [x,y] of [[772,294],[921,253],[1016,281]])glow(x,y,23,.5+.4*Math.sin(t*2+x));
   if(snow>.01)for(let i=0;i<6;i++)star(715+(i*85+t*48)%370,180+i*33,3,snow);
   c.restore();
   for(const [i,[x,y]] of ornaments.entries()){
     const flash=Math.max(0,Math.cos(t*1.6-i*1.4))**5;
     glow(x,y,55,.15+.46*flash);
     const elapsed=age('garland')-i*.18;
     if(elapsed>=0&&elapsed<1.4)star(x,y,7,Math.sin(pi*elapsed/1.4));
   }
   for(const [x,y] of [[584,247],[1454,233],[1163,425],[749,380],[1320,328]]){
     glow(x,y,92+shade*40,.36+.11*Math.sin(t*3.2+x)+.07*Math.sin(t*5.2+y)+.28*shade);
   }
   for(let i=0;i<7;i++){
     const f=(t*(.62+.09*(i%3))+i*.43)%1;
     glow(153+i*17,438-f*32,20+9*f,(.54+bake*.33)*Math.sin(pi*f),'255,239,95');
   }
   glow(211,444,141,.21+bake*.46+.09*Math.sin(t*6)+.06*Math.cos(t*9));
   // Let the heat travel from the loaf tops to the little bell.
   for(let i=0;i<3;i++){
     const rise=Math.max(0,(age('oven')-.22*i)/1.55);
     if(rise<1){
       const x=149+i*51;
       glow(x,445,38,.53*Math.sin(pi*rise));
       for(let j=0;j<10;j++){
         c.globalAlpha=.67*Math.sin(pi*rise)*(1-j/11);
         c.fillStyle='#fff4cf';
         c.fillRect(Math.round(x+7*Math.sin(j*.42+rise*7)),Math.round(435-47*rise-3*j),5,4);
       }
       c.globalAlpha=1;
     }
   }
   const bell=1.95-age('oven');
   if(bell>0&&bell<.65)star(253,311,5,Math.sin(pi*bell/.65));
   glow(433,789,29,.18+.45*ring);
   star(439,785,3,Math.max(0,Math.sin(t*1.5))**14+ring*.5);
   for(let i=0;i<3;i++){
     const f=(t*.49+i/3)%1;
     c.fillStyle='#fff9eb';c.globalAlpha=(.45+.5*pulse('mug',3))*Math.sin(f*pi);
     for(let j=0;j<11;j++){
       const y=f*(57+38*pulse('mug',3))+2*j;
       c.fillRect(Math.round(1471+11*i+6*Math.sin(y*.15+t*2)),Math.round(577-y),4,4);
     }
   }
   c.globalAlpha=1;
   function sprinkle(x,y,p){
     if(p<.01)return;
     for(let j=0;j<7;j++)star(x+Math.sin(j*5)*(24+p*38),y-50*p+Math.cos(j*5)*24,2+j%2,p);
   }
   sprinkle(206,419,bake);sprinkle(385,542,stir);sprinkle(431,717,ring);
   sprinkle(1476,548,pulse('mug',3));
   if(pick>=0){
     const [x,y]=sweets[pick],p=pulse('cakes',2.4);
     glow(x,y,66,.72*p);sprinkle(x,y,p);
   }
   if(!scene.classList.contains('read'))star(1321,397,4,.5+.48*Math.sin(t*2.4));
   if(playing)for(let i=0;i<3;i++)glow(1102+62*i,577,47,.4+.29*Math.sin(t*5+i*2));
   glow(937,493,102,spin?.79:.16+.13*Math.cos(t*2),'255,211,171');
   if(spin)for(let j=0;j<7;j++)star(937+64*Math.cos(spinTime+j),493+37*Math.sin(spinTime+j),3,.95);
   const wave=pulse('mat',2.2);
   if(wave>.01){
     glow(796,843,103,.58*wave);
     if(age('mat')<.65){c.fillStyle='#ffab48';c.fillRect(771,799,17,11);c.fillStyle='#753821';c.fillRect(772,805,15,3)}
     sprinkle(795,825,wave);
   }
   // The two hanging lights answer the sugar garland in sequence.
   for(const [i,x] of [1308,1642].entries()){
     const wave=age('garland')-1-i*.32;
     const a=wave>=0&&wave<1.6?Math.sin(wave*pi/1.6):0;
     const y=i?151:82;
     glow(x,y,30,.22+.13*Math.sin(t*2+i)+a*.5);
     star(x,y,3+2*a,.44+.28*Math.cos(t*2+i)+a*.5);
   }
   const shine=(t%7)/7;
   if(shine<.28)star(514+330*shine/.28,441,4,Math.sin(shine*pi/.28));
   c.restore();
   return spin||ring>.01||stir>.01?32:playing?48:67;
 }
 return {art,notes,letter,envelope,reset,interact,paint};
})();
