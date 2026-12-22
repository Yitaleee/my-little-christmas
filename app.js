const $ = s => document.querySelector(s);
const cfg = window.MLC, assets = cfg.assets;
const pages = ['home','quiz','reveal','room','pending'];
const dialog = $('#presentation'), scene = $('.scene');
let page = 'home', answers = [], qi = 0, world = 0, nickname = '';
let deck = [], drawn = [], awake = false, busy = false, generation = 0;
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=motionPreference.matches;
let playing = false, lastFocus = null;
const debug = new URLSearchParams(location.search).get('debug') === '1';

const journeys=createJourney();

// Block native image menus without cancelling taps, pinch or pan gestures.
function guardRoomArt(event) {
  if(event.target.closest('.scene, #presentation:not([data-kind=postcard]) img'))
    event.preventDefault();
}
document.addEventListener('contextmenu',guardRoomArt);
document.addEventListener('dragstart',guardRoomArt);

function go(name) {
  $('#boot-note').textContent='';
  if(typeof capsules!=='undefined')capsules.cancel();
  generation++; busy = false; $('#reveal').classList.remove('turning'); $('#invite').classList.remove('opening');
  scene.classList.remove('spinning','dropping');
  if (dialog.open) dialog.close();
  pages.forEach(p => $('#' + p).hidden = p !== name);
  page = name;
  document.body.dataset.page=name;
  if(name==='home')journeys.home();
  if(name==='room')window.resumeDetails?.();
  else document.body.classList.remove('starlit','midnight','woodland','rail','bakery');
  if(name!=='room'){
    clearTimeout(window.catRest);
    $('#cat-heart').hidden=true;
    $('#audio-credit').open=false;
  }
  if((name==='home'||name==='pending')&&!window.pendingInvite)soundtrack.stop(true);
  
  window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0));
}
function announce(s) { $('#status').textContent = s; }
function settings() {
  if(reduced)$('#cat-heart').hidden=true;
  document.body.classList.toggle('reduced', reduced);
}
motionPreference.addEventListener('change',e=>{reduced=e.matches;settings();window.resumeDetails?.()});
$('#sound').onclick=soundtrack.toggle;
function artInto(node, src, label) {
  node.replaceChildren();
  if (!src) return false;
  const img = document.createElement('img'); img.src = src; img.alt = label;
  img.onerror = () => { if(img.parentNode===node){node.replaceChildren();node.dataset.missing='true'} };
  node.dataset.missing='false'; node.append(img); return true;
}
function present(title, src, body, button='收起', action=null, extra=null) {
  if (!dialog.open) lastFocus = document.activeElement;
  artInto($('#dialog-art'),src,title);
  $('#dialog-label').textContent = dialog.dataset.kind==='postcard'?'收藏明信片':'冬日来信';
  $('#dialog-title').textContent = title;
  $('#dialog-body').textContent = body || (src ? '' : '正式美术素材待接入。');
  $('#dialog-next').textContent = button;
  $('#dialog-next').onclick = action || (() => dialog.close());
  if (!dialog.open) dialog.showModal();
  if (extra) extra();
  $('#dialog-next').focus();
}
$('#close').onclick = () => dialog.close();
dialog.addEventListener('close', () => { if (lastFocus?.isConnected) lastFocus.focus(); });
function reset() {
  answers=[]; qi=0; nickname=''; $('#nickname').value=''; world=0; awake=false; drawn=[]; deck=[];
  scene.classList.remove('awake','playing','spinning','dropping');
  go('home');
}
$('#brand').onclick = e => {
  e.preventDefault(); reset();
  if(location.hash)history.replaceState(null,'',location.pathname + location.search);
};
$('#invite').onclick = () => {
  if(page!=='home'||busy)return;busy=true;$('#invite').classList.add('opening');
  const g=generation;
  setTimeout(() => { if(g!==generation)return; $('#invite').classList.remove('opening'); qi=0; answers=[]; go('quiz'); renderQuiz(); },
    reduced ? 30 : Math.max(0,680-(window.pendingInvite ? performance.now()-window.pendingInvite : 0)));
  soundtrack.start('quiz');
};
function renderQuiz() {
  $('#previous').disabled=false;
  journeys.draft('quiz');
  const q=cfg.questions[qi];
  $('#nickname-label').hidden=qi!==0; $('#nickname').hidden=qi!==0;
  $('#progress').textContent = ['此刻','故事','心愿'][qi]+'　·　0'+(qi+1)+' / 0'+cfg.questions.length;
  $('#question').textContent = q[0]; $('#options').replaceChildren();
  q.slice(1).forEach((label,i) => {
    const b=document.createElement('button'); b.textContent=label.replace(/^\S+ /,'');b.dataset.order='ABCD'[i];b.setAttribute("aria-pressed",answers[qi]===i);
    b.onclick=async () => {
      if (busy || page!=='quiz' || !b.isConnected) return;
      busy=true;
      nickname=$('#nickname').value.trim();
      const g=generation;
      answers[qi]=i;
      for(const el of $('#options').children){el.disabled=true;el.setAttribute('aria-pressed',el===b)}
      $('#previous').disabled=true;
      await wait(260);
      if(g!==generation)return;
      busy=false;
      if (qi+1<cfg.questions.length) { qi++; renderQuiz(); }
      else { world=match(answers); showResident(); }
    };
    $('#options').append(b);
  });
  $('#previous').textContent = qi ? '← 上一题' : '← 返回邀请';
}
$('#previous').onclick = () => { if(page!=='quiz'||busy)return;if(qi){qi--;renderQuiz();} else go('home'); };
function match([mood, story, wish]) {
  return cfg.matches[mood][story][wish];
}
function reveal(label,title,body,src,button,action) {
  go('reveal');
  const art=$('#reveal-art');
  art.onclick=null;art.onkeydown=null;art.removeAttribute('role');art.removeAttribute('tabindex');
  $('#reveal-label').textContent=label;
  $('#reveal-title').textContent=title; $('#reveal-body').textContent=body;
  artInto($('#reveal-art'),src,title);
  $('#reveal-next').textContent=button; $('#reveal-next').onclick=action;
  if(src && label==='入住信物') {
    art.setAttribute('role','button');art.tabIndex=0;art.setAttribute('aria-label','转动古铜钥匙');
    art.onclick=action;art.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action();}};
  }
}
// Keep the current page visible and interactive on failure; never reveal an
// empty placeholder or let a stale decode finish a cancelled trip.
async function prepare(src,label,target){
 if(busy)return false;
 const g=generation;
 busy=true;
 const timer=setTimeout(()=>{if(g===generation)$('#boot-note').textContent=label},350);
 const img=target||new Image();
 img.fetchPriority='high';img.src=src;
 try{await img.decode();return g===generation}
 catch{if(g===generation)$('#boot-note').textContent='图片未能载入，请再点一次重试';return false}
 finally{clearTimeout(timer);if(g===generation)busy=false}
}
async function showResident(){
 journeys.draft('card');
 const w=cfg.worldAssets[world];
 reveal('居民身份揭晓',w.identity,nickname?'致 '+nickname:'',w.resident,'领取入住信物',showKey);
 $('#reveal').dataset.stage='card';
 // Don't let this same click reach the newly installed token handler.
 $('#reveal-art img').onclick=e=>{e.stopPropagation();showKey()};
}
async function showKey(){
 journeys.draft('key');
 const w=cfg.worldAssets[world];
 reveal('入住信物',w.token || ['古铜钥匙','星象罗盘','紫晶魔杖','林间新芽瓶','圣诞姜饼人','雪国列车票'][world],'',w.key,'轻触信物，开启旅程',()=>{
   if(busy)return;
   busy=true;$('#reveal').classList.add('turning');
   if(world<cfg.worldAssets.length)soundtrack.start('room');
   const g=generation;
   setTimeout(()=>{
     if(g!==generation)return;
     $('#reveal').classList.remove('turning');
     busy=false;
     if(world<cfg.worldAssets.length)return enterRoom();
     go('pending');$('#pending-title').textContent=cfg.worlds[world];
     $('#world-preview').src=w.scene;$('#world-preview').alt=cfg.worlds[world];
   },reduced?30:1700);
 });
 $('#reveal').dataset.stage='key';
 const next=new Image();next.fetchPriority='low';next.src=w.scene;
 $('#reveal-art').setAttribute('aria-label',world?'开启旅程':'转动古铜钥匙');
}
function shuffle(a) {
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
let runtime;
function roomRuntime(){
 return runtime ||= new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src='room-runtime.js?v=trip1';
   script.onload=resolve;script.onerror=()=>{script.remove();runtime=null;reject(new Error('room runtime'))};
   document.head.append(script);
 });
}
async function enterRoom(record) {
 if(busy)return;
 const trip=generation;busy=true;$('#boot-note').textContent='正在点亮你的小屋…';
 try{await roomRuntime()}catch{if(trip===generation){busy=false;$('#boot-note').textContent='连接中断，请再点一次进入小屋'}return}
 if(trip!==generation)return;
 busy=false;
 // Decode the actual scene element, not just a detached preloader.
 if(!await prepare(cfg.worldAssets[world].scene,'正在点亮你的小屋…',$('.scene-base')))return;
  if(record){answers=record.answers.slice();nickname=record.name;qi=2}
  const w=cfg.worldAssets[world], stars=world===1, magic=world===2;
  document.body.classList.toggle('starlit',stars);
  document.body.classList.toggle('midnight',magic);
  document.body.classList.toggle('woodland',world===3);
  $('.herbarium').hidden=world!==3;
  forest.reset();
  document.body.classList.toggle('rail',world===5);
  train.reset();
  document.body.classList.toggle('bakery',world===4);
  ginger.reset();
  $('.room-head .eyebrow').textContent=nickname?nickname+' · '+w.identity:w.identity;
  $('.room-head h2').textContent=cfg.worlds[world];
  $('.scene-base').alt=world===4?'糖霜拱窗、烤炉、甜点柜与奶油绵羊':world===5?'雪山、蓝色卧铺和围着围巾的萨摩耶':world===3?'林间树屋、熟睡的小鹿与树洞摇柄':magic?'雪夜城堡、白色猫头鹰与魔法坩埚':stars?'星夜、观星帐篷与白狐的星河秘境':'炉火、圣诞树与橘猫的炉火小屋';
  $('.hit.cat').setAttribute('aria-label',world===4?'摸摸奶油绵羊':world===5?'轻抚萨摩耶':world===3?'轻抚小鹿':magic?'轻唤雪鸮':stars?'轻抚白狐':'橘猫');
  $('.hit.music').setAttribute('aria-label',w.devices.musicDevice);
  $('.hit.mail').setAttribute('aria-label',w.devices.mailDevice);
  $('.telescope').hidden=!stars;
  $('.grimoire').hidden=!magic;
  $('#save-card').href=w.poster||'assets/postcards/hearth-v2.png';
  $('#save-card').download=world?cfg.worlds[world]+'收藏明信片.png':'炉火小屋的冬日圣诞明信片.png';
  $('#detail').getContext('2d').clearRect(0,0,1672,941);
  starCamp.reset();
  midnight.reset();
  $('.scene-scroll').scrollTo(0,0);
  scene.classList.toggle('read',!!record?.read);
  deck=record?record.deck.slice():shuffle(['g0','g1','n0','n1','n2']); drawn=record?record.drawn.slice():[]; awake=false;
  scene.classList.remove('awake','spinning','dropping');
  go('room'); journeys.arrive(record); $('#notice').textContent='';updateCount(); announce('可以自由探索'+cfg.worlds[world]+'。');
}
function updateCount() {
  scene.classList.toggle('collected',drawn.length===5);
  $('.hit.gift').setAttribute('aria-label',drawn.length===5?'回看礼物':cfg.worldAssets[world].devices.giftDevice+'，剩余'+(5-drawn.length)+'次');
}
$('#restart').onclick = reset; $('#pending-back').onclick = reset;

function wait(ms) { return new Promise(resolve=>setTimeout(resolve,reduced?30:ms)); }
async function draw() {
  if(busy || dialog.open)return;
  if(!deck.length) {
    dialog.dataset.kind='review';present('圣诞礼物已全部送达',null,world?cfg.worldAssets[world].devices.giftDevice+'送来了五份心意。轻触即可回看。':'五次扭蛋已完成。可回看已获得的内容。');
    const list=document.createElement('div'); list.className='review';
    drawn.forEach((id,i) => {
      const b=document.createElement('button');b.textContent=(i+1)+' · '+rewardName(id);
      b.onclick=()=>showReward(id,true);list.append(b);
    });
    $('#dialog-body').append(list); return;
  }
  busy=true; const g=generation;
  const id=deck[deck.length-1], src=id[0]==='g'?cfg.worldAssets[world].gifts[+id[1]]:null;
  const origin=await capsules.play(cfg.worldAssets[world].id,src||stationery.noteArt(+id[1]));
  if(g!==generation)return;
  deck.pop(); drawn.push(id); journeys.save(); updateCount();if(drawn.length===5)$('#notice').textContent='所有圣诞礼物已经送达。'; busy=false;
  if(src||reduced)soundtrack.cue(src?'reveal':'pop');
  showReward(id,false,origin);
}
function rewardName(id) {
  const i=+id[1];
  return id[0]==='g'?cfg.worldAssets[world].items[i].name:
    (world===4?ginger.notes[i].name:world===5?train.notes[i].name:world===3?forest.notes[i].name:world===2?midnight.notes[i].name:world===1?starCamp.notes[i].name:cfg.hearth.residents[i])+'的纸条';
}
function displayArt(kind,title,src,caption,button,action,origin){
 dialog.dataset.kind=kind;
 present(title,src,caption,button,action);
 $('#dialog-body').textContent=caption;
 const image=$('#dialog-art img');
 image.onclick=()=>$('#dialog-next').click();
 image.alt=title;
 if(origin&&kind==='gift'&&!reduced){
   image.animate([{transform:capsules.from(image,origin)},
     {transform:'translateY(-3%) scale(1.05) rotate(3deg)',offset:.76},{transform:'none'}],
     {duration:490,easing:'cubic-bezier(.2,.64,.33,1)'});
   for(const el of dialog.querySelectorAll('#dialog-title,#dialog-body,#dialog-next'))
     el.animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'none'}],{delay:305,duration:190,fill:'backwards'});
 }else if(!reduced&&['fold','sealed'].includes(kind)){
   const rect=$(kind==='sealed'?'.hit.mail':'.hit.gift').getBoundingClientRect();
   const target=dialog.getBoundingClientRect();
   const x=rect.left+rect.width*.46-target.left-target.width/2;
   const y=rect.top+rect.height*(kind==='sealed'?.52:.9)-target.top-target.height/2;
   dialog.animate([{transform:'translate('+x+'px,'+y+'px) scale(.09) rotate(-8deg)'},{transform:'none'}],{duration:480,easing:'cubic-bezier(.18,.72,.22,1)'});
 }
}
function showReward(id,replay=false,origin){
 const i=+id[1];
 if(id[0]==='g'){
   const w=cfg.worldAssets[world];
   displayArt('gift',rewardName(id),w.gifts[i],w.items[i].message,'收下',null,origin);
 }else{
   stationery.note(i,replay,origin);
 }
}
function mail(){soundtrack.cue('mail');stationery.mail()}
const saveCard=$('#save-card');
dialog.addEventListener('close',()=>{saveCard.hidden=true});
$('#poster').onclick = () => {
  if(busy || dialog.open || page!=='room')return;
  dialog.dataset.kind='postcard';
  present(cfg.worlds[world]+'收藏明信片',saveCard.href,'','返回小屋');
  lastFocus=$('#poster');
  const img=$('#dialog-art img');
  img.onload=()=>{if(img.isConnected && dialog.open)saveCard.hidden=false};
  img.onerror=()=>{$('#dialog-body').textContent='明信片加载失败，请返回小屋后重试。'};
  announce('明信片预览，可选择保存图片或返回小屋。');
};
document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
  if(busy || dialog.open || page!=='room')return;
  switch(b.dataset.act) {
    case 'sky': starCamp.explore(b.dataset.object);break;
    case 'magic': midnight.explore(b.dataset.object);break;
    case 'telescope': starCamp.observe();break;
    case 'spell': midnight.cast();break;
    case 'book': forest.book();break;
    case 'lantern': case 'tea': case 'blossom': case 'breeze': forest.interact(b.dataset.act);break;
    case 'train': train.interact(b.dataset.object);break;
    case 'ginger': ginger.interact(b.dataset.object);break;
    case 'cat':
      if(world===4){ginger.interact('sheep');break}
      if(world===5){train.interact('dog');break}
      if(world===3){forest.pet();break}
      if(world===2){midnight.pet();break}
      if(world===1){starCamp.pet();break}
      window.petCat?.();
      clearTimeout(window.catRest);window.catRest=setTimeout(()=>{if($('#notice').textContent.startsWith('橘猫'))$('#notice').textContent='';},2400);
      const heart=$('#cat-heart');heart.hidden=reduced;heart.classList.remove('pulse');
      void heart.offsetWidth;heart.classList.add('pulse');
      $('#notice').textContent='橘猫动了动耳朵，又沉沉睡去。';
      announce($('#notice').textContent); break;
    case 'gift': draw(); break;
    case 'mail': mail(); break;
    case 'music': soundtrack.toggle(); break;
  }
});
$('#cat-heart').addEventListener('animationend',()=>{$('#cat-heart').hidden=true;});
// Optional V2 frames use original coordinates; never invent replacement sprites.
for(const layer of assets.layers) {
  const img=document.createElement('img'); img.src=layer.src; img.alt=''; img.className='scene-layer';
  Object.assign(img.style,{left:layer.x/1672*100+'%',top:layer.y/941*100+'%',
    width:layer.width/1672*100+'%',height:layer.height/941*100+'%'});
  scene.insertBefore(img,$('.ambient'));
}
if(assets.fireFrames.length && assets.fireRect) {
  const r=assets.fireRect, holder=$('#fire-frames');
  Object.assign(holder.style,{left:r.x/1672*100+'%',top:r.y/941*100+'%',
    width:r.width/1672*100+'%',height:r.height/941*100+'%'});
  assets.fireFrames.forEach((src,i)=>{
    const img=document.createElement('img');img.src=src;img.alt='';
    img.style.animationDelay=(-i*.24)+'s';holder.append(img);
  });
  holder.classList.add('has-frames');
}
const ns='http://www.w3.org/2000/svg';
for(let i=0;i<16;i++){
  const flake=document.createElement('i');
  flake.style.setProperty('--x',((i*37+9)%100)+'%');
  flake.style.setProperty('--delay',(-i*.63)+'s');
  flake.style.setProperty('--dur',(7+i%4)+'s');
  $('.home-snow').append(flake);
}
if(assets.audioCredit) {
  $('#audio-credit').textContent=assets.audioCredit;$('#audio-credit').hidden=false;
}
for(let i=0;i<20;i++){
  const r=document.createElementNS(ns,'rect');
  Object.entries({x:370+(i*71)%340,y:70+(i*47)%365,width:i%3?3:5,height:i%3?3:5}).forEach(([k,v])=>r.setAttribute(k,v));
  r.style.setProperty('--delay',(-i*.43)+'s'); $('#snow').append(r);
}
[[1355,240],[1400,320],[1323,358],[1375,400],[1362,456],[1317,510],[1245,531]].forEach(([x,y],i)=>{
  const r=document.createElementNS(ns,'rect');
  Object.entries({x,y,width:6,height:6}).forEach(([k,v])=>r.setAttribute(k,v));
  r.style.animationDelay=(-i*.7)+'s'; $('#tree-lights').append(r);
});
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('paused',document.hidden);if(!document.hidden)window.resumeDetails?.();});
window.advanceTime=ms=>new Promise(r=>setTimeout(r,ms));
window.render_game_to_text=()=>JSON.stringify({page,question:qi+1,answers,world:cfg.worlds[world],drawn,awake,catFrame:page==='room'?window.catFrame?.():null,playing,busy,capsule:$('.capsule-flight')?.dataset.world||null,position:soundtrack.position(),track:soundtrack.key,dialog:dialog.open?dialog.dataset.kind:null});
settings(); go('home');
if(debug && ['#hearth','#stars','#magic','#forest','#train','#gingerbread'].includes(location.hash)) {
  answers=location.hash==='#gingerbread'?[2,0,0]:location.hash==='#train'?[0,1,2]:location.hash==='#forest'?[0,0,3]:location.hash==='#magic'?[0,2,3]:location.hash==='#stars'?[0,2,0]:[0,0,0]; qi=2;world=match(answers);enterRoom(journeys.directRoom());
  document.addEventListener('click',ev=>{
    if(page==='room'&&!ev.target.closest('#sound,[data-act=music]')&&!playing)soundtrack.start('room');
  },{once:true,capture:true});
}
