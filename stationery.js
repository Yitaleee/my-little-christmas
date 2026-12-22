// Copies transcribed from slip_1…3 and verified against letters/layout.json.
// V5 line breaks are typesetting hints; no demo counters or sample inventory.
const stationery=(()=>{
const notes={
  "米娅": {
    "role": "咖啡馆店主",
    "name": "米娅",
    "body": "今天的热可可给你留了双份奶泡。\n累了就来坐坐，不用点单。",
    "id": "mia"
  },
  "奥利": {
    "role": "唱片收藏家",
    "name": "奥利",
    "body": "我找到一张很适合下雪天听的唱片。\n下次借你，记得还我哦！",
    "id": "ollie"
  },
  "艾琳奶奶": {
    "role": "长辈",
    "name": "艾琳奶奶",
    "body": "孩子，记得吃热饭，早点休息。\n日子慢一点也很好。",
    "id": "granny"
  }
};
const letters={
 hearth:`亲爱的冬日生活收藏家：
圣诞快乐！壁炉生好了火，橘猫替你试过了地毯的温度。今晚，安心歇一歇吧。
愿新的一年，常有热腾腾的晚餐，也有人陪你慢慢吃。`,
 stars:`亲爱的占星师：
圣诞快乐！星星不急着给你答案，只在长夜里为你照亮方向。
愿你有仰望星空的浪漫，也有走向未知的勇气。`,
 magic:`亲爱的冬日魔法师：
圣诞快乐！我把祝福夹进了你的魔法书。
愿你带着好奇与想象，在平凡的日子里发现惊喜。`,
 forest:`亲爱的森林漫游者：
圣诞快乐！大树也有休息的冬天。
愿你自在生长，慢慢长成自己喜欢的模样。`,
 train:`亲爱的雪国旅人：
圣诞快乐！我为你留了靠窗的座位。
愿你自由出发，也能随时停下，欣赏沿途的风景。`,
 gingerbread:`亲爱的冬日甜梦师：
圣诞快乐！最甜的姜饼，留给你了。
愿你每天都有小小的欢喜，记得你一直被爱着。`
};
const asset=id=>'assets/stationery-v5/'+id+'.svg';
const starArt=id=>'assets/star-post/'+id+'.png?v=21';
const stage=document.createElement('div'),paper=document.createElement('div'),prop=document.createElement('div');
stage.id='postcard';prop.className='prop';prop.setAttribute('aria-hidden','true');
stage.dataset.type='pixel';
// Warm the local subsets before the first envelope opens, including fast replays.
let postFonts;
window.warmPost=()=>{
 if(!postFonts)postFonts=Promise.allSettled(['SnowPixel','SnowInk','SnowBrush','Winter']
   .map(name=>document.fonts.load('16px '+name)));
 if(world===0)for(const id of ['open','closed','santa','mia','ollie','granny'])new Image().src=asset(id);
};
if(page==='room')window.warmPost();
stage.append(prop,paper);
function fit(){
 if(!stage.isConnected||!paper.querySelector('p'))return;
 if(paper.classList.contains('santa')){
   const article=paper.querySelector('article');
   article.style.fontSize='';
   let size=parseFloat(getComputedStyle(article).fontSize);
   const floor=Math.min(14,article.clientWidth/13);
   while(article.scrollHeight>article.clientHeight && size>floor){
     size=Math.max(floor,size-.25);
     article.style.fontSize=size+'px';
   }
   article.onscroll();
   return;
 }
 const body=paper.querySelector('p'),signature=paper.querySelector('aside');
 body.style.fontSize='';
 const limit=signature.offsetTop-body.offsetTop-3;
 let size=parseFloat(getComputedStyle(body).fontSize);
 while((body.scrollHeight>limit||body.scrollWidth>body.clientWidth+1)&&size>8){
   size-=.25;body.style.fontSize=size+'px';
 }
}
new ResizeObserver(fit).observe(paper);
function clear(){
 for(const anim of stage.getAnimations({subtree:true}))anim.cancel();
 stage.remove();prop.replaceChildren();paper.replaceChildren();
 dialog.classList.remove('postal');
}
dialog.addEventListener('close',()=>{if(!dialog.open)clear()});
dialog.addEventListener('click',ev=>{
 if(!dialog.classList.contains('postal')||ev.target!==dialog)return;
 if(stage.getAnimations({subtree:true}).some(a=>a.playState==='running'))skip();
 else dialog.close();
});
function skip(){for(const a of stage.getAnimations({subtree:true}))a.finish()}
stage.onclick=skip;
function noteArt(key){
 if(world===2)return midnight.piece('note');
 const art=new Image();
 art.alt='';
 art.src=world===4?ginger.art(ginger.notes[key].art):world===5?train.art(train.notes[key].art):world===3?forest.art(forest.notes[key].art):world===1?starArt(['nora','ache','mir'][key]):asset(notes[cfg.hearth.residents[key]].id);
 return art;
}
function markRead(){
 scene.classList.add('read');
 journeys.save();
}
function show(key,isLetter,replay=false,origin){
 clear();
 const stars=world===1,magic=world===2;
 const room=world===4?ginger:world===5?train:world===3?forest:magic?midnight:starCamp;
 const item=isLetter?letters[cfg.worldAssets[world].id]:
   world!==0?room.notes[key]:notes[cfg.hearth.residents[key]];
 const id=world===4?(isLetter?'ginger-letter':'ginger-note-'+key):world===5?(isLetter?'train-letter':'train-note-'+key):world===3?(isLetter?'forest-letter':'forest-note-'+key):magic?(isLetter?'magic-letter':'magic-note-'+key):stars?(isLetter?'star-letter':'star-note-'+key):(isLetter?'santa':item.id);
 dialog.dataset.kind=isLetter?'letter':'note';
 dialog.classList.add('postal');
 paper.dataset.stationery=id;
 paper.className='sheet'+(isLetter?' santa':'');
 const img=isLetter?new Image():noteArt(key);
 if(isLetter){img.alt='';img.src=world===4?ginger.art('santa'):world===5?train.art('santa'):world===3?forest.art("santa"):magic?midnight.scroll:stars?starArt('santa'):asset(id)}
 const article=document.createElement('article');
 function line(tag,text){
   const el=document.createElement(tag);el.textContent=text;article.append(el);
 }
 if(isLetter){
   article.tabIndex=0;
   article.setAttribute('aria-label','圣诞老人来信');
   const [greeting,...paragraphs]=item.split('\n');
   const name=nickname.trim();
   line('b',name?'亲爱的'+name+'：':greeting);
   if(name.length>=7)article.classList.add('long-name');
   paragraphs.forEach(text=>line('p',text));
   line('aside','爱你的圣诞老人');
   article.onscroll=()=>paper.classList.toggle('more',article.scrollHeight-article.scrollTop>article.clientHeight+1);
 }else{
   line('h1',item.role+'的留言');
   if(nickname)line('strong','致 '+nickname);
   else line('em','✦　❄　✦');
   line('p',item.body);
   line('aside','— '+item.name);
 }
 paper.append(img,article);
 dialog.insertBefore(stage,$('#dialog-next'));
 present(isLetter?'圣诞老人来信':item.name+'的纸条',null,'');
 $('#dialog-body').textContent='';
 fit();
 postFonts.then(()=>document.fonts.ready).then(()=>{
   if(stage.isConnected&&paper.contains(article))fit();
 });
 if(reduced||replay){
   if(isLetter)markRead();
   return;
 }
 const r=$(isLetter?'.hit.mail':'.hit.gift').getBoundingClientRect();
 const x=r.left+r.width/2-innerWidth/2,y=r.bottom-innerHeight/2-r.height*.18;
 if(isLetter){
   const reveal=magic?midnight.unfold(x,y,paper,prop):santa(x,y);
   reveal.onfinish=()=>{
     if(dialog.open&&img.isConnected)markRead();
   };
 }else unfoldNote(paper,img,origin);
}
function santa(x,y){
 const timing={duration:2950,fill:'both'}
 const move=(el,frames)=>el.animate(frames,timing)
 prop.innerHTML='<img><img><img><img>'
 let [open,slip,front,sealed]=prop.children
 const use=world===4?ginger.art:world===5?train.art:world===3?forest.art:world===1?starArt:asset;
 open.src=front.src=use('open');sealed.src=use('closed');slip.src=use('santa')
 front.style.clipPath=world===1?'polygon(0 50%,50% 84%,100% 50%,100% 100%,0 100%)':'polygon(0 33%,44% 60%,51% 53%,61% 61%,100% 33%,100% 100%,0 100%)'
 slip.style.cssText='width:71%;bottom:12%;left:16%;height:auto;clip-path:inset(0 0 14%)'
 sealed.style.cssText='height:auto;bottom:6%;left:1%'
 if(world>=3){
   for(const el of [open,front])el.style.cssText='width:116%;height:auto;bottom:0;left:-8%';
   front.style.clipPath='polygon(0 32%,38% 65%,50% 56%,62% 65%,100% 32%,100% 100%,0 100%)';
   sealed.style.cssText='width:100%;height:auto;bottom:2%;left:0';
   slip.style.cssText='width:70%;height:auto;bottom:13%;left:15%;clip-path:inset(0 0 18%)';
 }
 if(world===4)ginger.envelope(open,front,slip,sealed);
 if(world===5)train.envelope(open,front,slip,sealed);
 move(prop,[{transform:'translate('+x+'px,'+y+'px) scale(.15) rotate(-12deg)',easing:'ease-out'},{transform:'translateY(6vh) rotate(3deg)',offset:.22},{transform:'translateY(6vh)',offset:.34},{transform:'translateY(9vh)',offset:world===1?.585:.53,opacity:1},{transform:'translateY(24vh)',offset:.74,opacity:0},{opacity:0}])
 for(const el of [open,front])move(el,[{opacity:0},{opacity:0,offset:.32},{opacity:1,offset:.37}])
 move(sealed,[{opacity:1,offset:.32},{opacity:0,offset:.37},{opacity:0}])
 if(world===1){slip.style.clipPath='inset(0 0 1%)';slip.style.bottom='10%';sealed.style.cssText='width:100%;height:auto;bottom:0;left:0';}move(slip,[{opacity:0},{opacity:0,offset:.375,translate:'0 12%'},{opacity:1,offset:.41,translate:'0 12%'},{opacity:1,offset:world===1?.605:.58,translate:'0 -10%'},{opacity:0,offset:.645,translate:'0 -14%'},{opacity:0}])
 const scale=prop.offsetWidth*.71/paper.offsetWidth
 move(paper,[{opacity:0},{opacity:0,offset:.565,transform:'translateY(-4vh) scale('+scale+')',clipPath:'inset(0 0 46%)',easing:'ease-out'},{opacity:1,offset:.64,transform:'translateY(-6vh) scale('+(scale+.08)+')',clipPath:'inset(0 0 39%)',easing:'ease-in-out'},{opacity:1,offset:.92,transform:'none',clipPath:'inset(0%)'},{opacity:1,transform:'none',clipPath:'inset(0%)'}])
 return move(paper.querySelector('article'),[{opacity:0},{opacity:0,offset:.79},{opacity:1}])
}
 function unfoldNote(paper,art,origin){
   const duration=540;
   // Carry the illustrated fold across the canvas-to-dialog boundary.
   const cover=art.cloneNode(true);
   cover.style.clipPath='inset(50% 0 0)';
   cover.style.zIndex=1;
   paper.append(cover);
   cover.animate([{transform:'translateY(-25%)',opacity:1},
     {transform:'translateY(-25%)',opacity:1,offset:.45},
     {transform:'translateY(0)',opacity:0}],{duration:260,fill:'forwards'});
   for(let i=0;i<3;i++){
     const panel=document.createElement('div'),face=art.cloneNode(true);
     panel.className='panel';
     panel.style.cssText='height:33.5%;top:'+i*100/3+'%;transform-origin:'+(i===0?'bottom':'top');
     face.style.height='300%';face.style.top=-i*100+'%';
     panel.append(face);paper.append(panel);
     if(i!==1)panel.animate([{transform:'perspective(800px) rotateX('+(i===0?-94:94)+'deg)',filter:'brightness(.6)'},
       {transform:'none',filter:'brightness(1)'}],{delay:i===0?110:185,duration:310,easing:'ease-out',fill:'backwards'});
     panel.animate([{opacity:1},{opacity:0}],{duration:45,delay:duration-45,fill:'forwards'});
   }
   art.animate([{opacity:0},{opacity:1}],{duration:35,delay:duration-60,fill:'backwards'});
   paper.animate([{transform:capsules.from(paper,origin)},{transform:'translateY(-1vh) scale(1.02) rotate(1deg)',offset:.76},{transform:'none'}],
     {duration,easing:'cubic-bezier(.2,.65,.4,1)'});
   paper.querySelector('article').animate([{opacity:0},{opacity:1}],{delay:duration-30,duration:180,fill:'backwards'});
 }
return {noteArt,mail:()=>show(null,true),note:(i,replay,origin)=>show(i,false,replay,origin)};
})();
