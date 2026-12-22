// BGM uses a single native media element, independent of Web Audio effects.
const soundtrack=(()=>{
 const media=window.invitationMusic || new Audio();
 const {bgm,start:offset}=window.MLC.assets;
 const tracks={quiz:['assets/audio/quiz-light.m4a',3,.78],room:['assets/audio/room-light.m4a',offset,1]};
 const positions={};
 let ctx,fx,key,muted=false,pending=false,epoch=0,timer;
 // Stream only the current track, starting inside the user's gesture.
 media.preload='none';
 function unlockEffects(){
   try{
     if(!ctx){
       ctx=new AudioContext();fx=ctx.createGain();fx.connect(ctx.destination);
     }
     fx.gain.value=1;ctx.resume().catch(()=>{});
   }catch{ /* Music can play independently. */ }
 }
 function sync(){
   playing=!!key&&!pending&&!muted&&!media.paused&&!media.ended&&!media.muted;
   scene.classList.toggle('playing',playing&&key==='room');
   $('#sound').textContent=pending?'载入中…':playing?'静音':'开启声音';
   for(const el of document.querySelectorAll('#sound,[data-act=music]'))el.setAttribute('aria-pressed',String(playing));
   window.resumeDetails?.();
 }
 function stop(reset=false){
   epoch++;clearTimeout(timer);
   if(key)positions[key]=media.currentTime;
   pending=false;key=null;media.pause();
   if(reset){positions.quiz=0;positions.room=0}
   sync();
 }
 function failed(token){
   if(token!==epoch)return;
   stop();$('#sound').textContent='点此播放';
   announce('音乐未能启动，请点击播放');
 }
 async function start(id){
   if(muted||pending&&id===key)return;
   stop();key=id;pending=true;
   const token=epoch,[path,begin,volume]=tracks[id];
   const seek=Math.max(begin,positions[id]||0);
   try{
     if(media.dataset.track!==id||media.error){
       media.dataset.track=id;media.src=path;
     }
     media.muted=false;media.volume=volume*.45;
     if(media.paused||media.currentTime<seek)media.currentTime=seek;
     sync();
     // A slow media request is still valid. Its play promise settles on an
     // actual failure; navigation or an explicit mute cancels via epoch.
     // play() must happen before any await, inside the trusted click.
     const started=media.play();
     unlockEffects();
     await started;
     if(token!==epoch)return;
     clearTimeout(timer);pending=false;sync();
     const since=performance.now();
     function fade(){
       if(token!==epoch)return;
       const t=Math.min(1,(performance.now()-since)/420);
       media.volume=volume*(.45+.55*t);
       if(t<1)requestAnimationFrame(fade);
     }
     fade();
   }catch{failed(token)}
 }
 media.onpause=media.onplaying=media.onvolumechange=sync;
 media.onended=()=>{if(key){const id=key;key=null;positions[id]=0;start(id)}};
 function toggle(){
   if(playing||pending){muted=true;if(fx)fx.gain.value=0;stop()}
   else{muted=false;start(page==='room'?'room':'quiz')}
 }
 function cue(type){
   if(muted||!ctx||ctx.state!=='running')return;
   const patterns={
     bubble:[[0,294,.12],[.105,392,.12],[.21,523,.13]],
     chime:[[0,1047,.33],[.09,1319,.34],[.18,1568,.49]],
     crank:[[0,230,.055],[.12,300,.05],[.27,250,.055],[.44,360,.05],[.59,145,.13]],
     pop:[[0,420,.09],[.08,680,.12]],
     reveal:[[0,784,.46],[.115,988,.48],[.23,1175,.68]],
     mail:[[0,659,.34],[.15,880,.5]]
   };
   for(const [delay,hz,len] of patterns[type]){
     const t=ctx.currentTime+delay,osc=ctx.createOscillator(),env=ctx.createGain();
     osc.type=type==='crank'?'triangle':'sine';
     osc.frequency.setValueAtTime(hz,t);
     if(type==='crank'||type==='pop')osc.frequency.exponentialRampToValueAtTime(hz*(type==='pop'?1.55:.48),t+len);
     env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.085,t+.005);
     env.gain.exponentialRampToValueAtTime(.0001,t+len);
     osc.connect(env).connect(fx);osc.start(t);osc.stop(t+len+.01);
   }
 }
 return {start,stop,toggle,cue,position:()=>media.currentTime,get key(){return key},media,get effects(){return fx}};
})();
