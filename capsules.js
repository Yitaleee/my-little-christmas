// V1: keep the handoff's pivot and 480 × 420 units. The caller owns the deck.
const capsules=(()=>{
 const root='assets/capsules/';
 const devices={hearth:'knob',stars:'orrery',magic:'cauldron',forest:'hollow',gingerbread:'candy',train:'globe'};
 const cache=new Map();
 let active;
 async function load(src){
   const img=new Image();img.src=src;
   await img.decode();return img;
 }
 function preload(id){
   if(!cache.has(id)){
     const manifest=location.protocol==='file:'?Promise.resolve({"cell":256,"pivot":[128,155],"baseline":245,"columns":["closed","upper","lower"],"worlds":{"hearth":{"title":"炉火小屋","row":0,"frames":{"closed":{"file":"hearth/closed.png","box":[16,11,224,234]},"upper":{"file":"hearth/upper.png","box":[16,11,224,182]},"lower":{"file":"hearth/lower.png","box":[19,133,218,112]}}},"magic":{"title":"午夜魔法屋","row":1,"frames":{"closed":{"file":"magic/closed.png","box":[16,11,224,234]},"upper":{"file":"magic/upper.png","box":[16,11,224,182]},"lower":{"file":"magic/lower.png","box":[19,133,218,112]}}},"stars":{"title":"星河秘境","row":2,"frames":{"closed":{"file":"stars/closed.png","box":[16,11,224,234]},"upper":{"file":"stars/upper.png","box":[16,11,224,182]},"lower":{"file":"stars/lower.png","box":[19,133,218,112]}}},"forest":{"title":"森林隐居所","row":3,"frames":{"closed":{"file":"forest/closed.png","box":[16,11,224,234]},"upper":{"file":"forest/upper.png","box":[16,11,224,182]},"lower":{"file":"forest/lower.png","box":[19,133,218,112]}}},"train":{"title":"雪国列车","row":4,"frames":{"closed":{"file":"train/closed.png","box":[16,11,224,234]},"upper":{"file":"train/upper.png","box":[16,11,224,182]},"lower":{"file":"train/lower.png","box":[19,133,218,112]}}},"gingerbread":{"title":"圣诞姜饼屋","row":5,"frames":{"closed":{"file":"gingerbread/closed.png","box":[16,11,224,234]},"upper":{"file":"gingerbread/upper.png","box":[16,11,224,182]},"lower":{"file":"gingerbread/lower.png","box":[19,133,218,112]}}}}}):fetch(root+'manifest.json').then(r=>r.json());
     const task=manifest.then(async m=>{
       const frames=m.worlds[id].frames;
       return Object.fromEntries(await Promise.all(m.columns.map(async key=>[key,await load(root+frames[key].file)])));
     }).catch(e=>{console.error('扭蛋素材加载失败',id,e);cache.delete(id);return null});
     cache.set(id,task);
   }
   return cache.get(id);
 }
 function from(el,origin){
   if(!origin)return 'scale(.15)';
   const r=el.getBoundingClientRect();
   return 'translate('+(origin.x-r.left-r.width/2)+'px,'+(origin.y-r.top-r.height/2)+'px) scale('+origin.width/r.width+')';
 }
 function play(id,art){
   const magic=devices[id]==='cauldron',note=typeof art!=='string';
   if(reduced)return Promise.resolve();
   const start=performance.now(),warm=magic?midnight.timing.brew:640;
   if(magic)midnight.brew();else soundtrack.cue('crank');
   scene.classList.add('spinning');window.resumeDetails?.();
   const prize=note?art:new Image();
   if(!note)prize.src=art;
   const layer=document.createElement('div'),canvas=document.createElement('canvas');
   const mask=document.createElement('div'),item=document.createElement('div');
   layer.className='capsule-flight';layer.dataset.world=id;layer.setAttribute('aria-hidden','true');
   mask.className='capsule-mask';item.className='capsule-prize'+(note?' fold':'');
   item.hidden=true;item.append(prize);mask.append(item);layer.append(canvas,mask);
   document.body.append(layer);
   const ctx=canvas.getContext('2d');
   let raf,images,launch,opened=false,origin,ready=false;
   Promise.all([preload(id),prize.decode?.()]).then(([set])=>{images=set;ready=true}).catch(()=>{ready=true});
   return new Promise(resolve=>{
     function finish(){
       cancelAnimationFrame(raf);layer.remove();scene.classList.remove('spinning');
       active=null;resolve(origin);
     }
     active=finish;
     function frame(now){
       if(reduced)return finish();
       if(now-start<warm||(!ready&&now-start<3000)){raf=requestAnimationFrame(frame);return}
       if(!images||!ctx)return finish();
       if(!launch){
         launch=now;scene.classList.remove('spinning');soundtrack.cue('pop');
       }
       const w=innerWidth,h=innerHeight,d=Math.min(2,devicePixelRatio);
       const scale=Math.min(w*.37,h*.32,200)/256;
       const elapsed=now-launch,u=Math.min(1,elapsed/430),t=Math.max(0,(elapsed-430)*1.18);
       const rect=u<1?$('.hit.gift').getBoundingClientRect():{left:0,width:0,top:0,height:0};
       const x=(rect.left+rect.width*.5-w/2)*(1-u)**2;
       const y=(rect.top+rect.height*(id==='hearth' ? .82 : .5)-h/2)*(1-u)-h*.16*Math.sin(Math.PI*u);
       if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
         canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
       }
       layer.style.backgroundColor='rgba(16,6,28,'+(.61*u)+')';
       ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
       ctx.translate(w/2+x,h/2+y);
       ctx.rotate(-.45*(1-u)+.18*Math.sin(u*Math.PI));
       const z=scale*(.21+.79*(1-(1-u)**2));
       ctx.scale(z,z);ctx.translate(-240,-223);
       const pose=drawCapsule(ctx,images,t);
       if(!opened&&t>=770){opened=true;soundtrack.cue('chime')}
       if(pose){
         const width=pose.size*scale,dy=(pose.y-223)*scale;
         origin={width,x:w/2,y:h/2+dy};
         mask.style.clipPath='inset(0 0 '+Math.max(0,h/2-(pose.cut-223)*scale)+'px)';
         item.hidden=false;
         Object.assign(item.style,{width:width+'px',height:width*(note?2/3:1)+'px',
           transform:'translateY('+dy+'px) rotate('+pose.angle+'rad)',opacity:pose.alpha});
       }
       if(t>=1830)return finish();
       raf=requestAnimationFrame(frame);
     }
     raf=requestAnimationFrame(frame);
   });
 }
function drawCapsule(ctx,images,ms){
 const {closed,upper,lower}=images,t=Math.max(0,Math.min(2200,ms)),pi=Math.PI
 const ramp=(a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),ease=(a,b)=>1-(1-ramp(a,b))**3,smooth=(a,b)=>{let x=ramp(a,b);return x*x*(3-2*x)}
 const obj=(img,x,y,angle,alpha,size=256)=>{if(alpha<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha;ctx.drawImage(img,-size/2,-size/2,size,size);ctx.restore()}
 const glow=(x,y,r,a)=>{ctx.save();ctx.globalAlpha=a;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffde6');g.addColorStop(.18,'#ffde72');g.addColorStop(.55,'#ff972866');g.addColorStop(1,'#ff8d1000');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()}
 const sparkle=(x,y,r,a)=>{ctx.save();ctx.globalAlpha=a;ctx.translate(Math.round(x),Math.round(y));ctx.fillStyle='#ffb443';for(let j=0;j<4;j++){ctx.fillRect(-r*.2,0,r*.4,r);ctx.rotate(pi/2)}ctx.fillStyle='#fff6bd';ctx.fillRect(-r*.34,-r*.34,r*.68,r*.68);ctx.restore()}
 ctx.save();ctx.imageSmoothingEnabled=false
 const lift=ease(810,1380),split=smooth(770,836),rise=ramp(1110,1890),flash=smooth(670,865)*(1-smooth(900,1260)),floor=340+43*smooth(820,1230)
 const shell=1-smooth(1390,1820);ctx.globalAlpha=shell;ctx.fillStyle='#0a04167d';ctx.beginPath();ctx.ellipse(240,floor,111,13,0,0,pi*2);ctx.fill()
 const shake=ramp(140,750),s=Math.sin(pi*shake),rock=Math.sin(shake*pi*5)*s
 const hop=18*Math.sin(pi*ramp(540,800))
 obj(closed,240+14*rock,223-hop,rock*.145,1-split)
 if(t>180&&t<740)for(let j of [-1,1])for(let i=0;i<3;i++)sparkle(240+j*(125+9*i+Math.abs(rock)*10),170+i*27,5+6*s,s)
 if(split>0){
 const baseY=floor-117-5*Math.sin(ramp(1100,1460)*pi)
 glow(240,baseY+16,160,.5*split*shell)
 obj(lower,240,baseY+34*(1-shell),0,split*shell)
 const tilt=-.48*lift,fade=1-smooth(1040,1300)
 obj(upper,240-57*lift,baseY-158*lift,tilt,split*fade)
 glow(240,baseY+22,128,shell*split*(.64+.27*flash))
 glow(240,baseY-8,190,flash*.88)
 let burst=ramp(850,1780)
 for(let j=0;j<10;j++){
 let a=pi*(1.08+.84*((j*7)%10)/9),rad=(135+j%4*24)*(1-(1-burst)**2)
 sparkle(240+Math.cos(a)*rad,baseY+12+Math.sin(a)*rad+40*burst*burst,4+j%5*1.8,Math.sin(burst*pi))
 }
 if(rise>0){
 const u=ease(1110,1830),y=baseY+25-148*u-24*Math.sin(rise*pi)+3*Math.sin(2*pi*ramp(1780,2200))
 glow(240,y,145,.6*u)
 ctx.restore()
 return {y,angle:-.16*(1-u)+.065*Math.sin(2*pi*rise),alpha:smooth(1110,1290),size:55+143*u,cut:baseY+42}

 }
 }
 ctx.restore()
}

 return {preload,play,from,cancel:()=>active?.()};
})();
