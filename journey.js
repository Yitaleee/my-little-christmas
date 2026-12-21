// One local profile, one unfinished quiz and a separate snapshot per visit.
function createJourney(){
 const key='mlc.journeys.v1';
 const clean=()=>({nickname:'',visits:[]});
 const validName=n=>typeof n==='string'&&n.length<=8;
 const validAnswers=a=>Array.isArray(a)&&a.length<=3&&a.every(n=>Number.isInteger(n)&&n>=0&&n<4);
 function valid(r){
   if(!r||!validName(r.name)||!validAnswers(r.answers)||!Number.isInteger(r.q)||r.q<0||r.q>2||r.q>r.answers.length)return false;
   if(r.stage==='quiz')return true;
   if(r.answers.length!==3||r.q!==2)return false;
   if(r.stage==='card'||r.stage==='key')return true;
   return r.stage==='room'&&typeof r.id==='string'&&Number.isFinite(r.time)&&
     cfg.worldAssets[match(r.answers)]?.id===r.room&&typeof r.read==='boolean'&&
     Array.isArray(r.deck)&&Array.isArray(r.drawn)&&r.deck.length+r.drawn.length===5&&
     [...r.deck,...r.drawn].every(x=>['g0','g1','n0','n1','n2'].includes(x))&&
     new Set([...r.deck,...r.drawn]).size===5;
 }
 let data=clean(),available=true,current=null;
 function offline(){available=false;$('#memory-warning').hidden=false}
 function load(){
   if(!available)return;
   let raw;
   try{raw=localStorage.getItem(key)}catch{offline();return}
   try{
     const saved=JSON.parse(raw);
     data=clean();
     if(validName(saved?.nickname))data.nickname=saved.nickname;
     if(valid(saved?.draft)&&saved.draft.stage!=='room')data.draft=saved.draft;
     if(Array.isArray(saved?.visits))data.visits=saved.visits.filter(r=>valid(r)&&r.stage==='room');
   }catch{data=clean()}
 }
 function write(){
   if(!available)return;
   try{localStorage.setItem(key,JSON.stringify(data))}catch{offline()}
 }
 function draft(stage){
   data.draft={stage,q:qi,answers:answers.slice(),name:$('#nickname').value.trim()};
   data.nickname=data.draft.name;
   write();
 }
 // A second tab may already have collected the next item or read the letter.
 function syncVisit(){
   const stored=data.visits.find(v=>v.id===current);
   if(!stored||page!=='room')return;
   if(stored.read)scene.classList.add('read');
   if(stored.drawn.length>drawn.length){
     deck=stored.deck.slice();drawn=stored.drawn.slice();updateCount();
   }
 }
 function save(){
   if(!current||page!=='room')return;
   syncVisit();
   const record={id:current,time:Date.now(),stage:'room',room:cfg.worldAssets[world].id,
     name:nickname,answers:answers.slice(),q:2,deck:deck.slice(),drawn:drawn.slice(),read:scene.classList.contains('read')};
   if(!valid(record))return;
   data.visits=[record,...data.visits.filter(v=>v.id!==current)];
   write();
 }
 function arrive(record){
   current=record?.id||Date.now()+'-'+Math.random().toString(36).slice(2);
   if(!record&&!direct)delete data.draft;
   save();
 }
 function restore(r){
   if(!r||busy||page!=='home')return;
   $('#journal').close();
   nickname=r.name;$('#nickname').value=nickname;answers=r.answers.slice();qi=r.q;
   if(r.stage==='room'){
     world=match(answers);soundtrack.start('room');enterRoom(r);
     $('#notice').textContent='欢迎回来，已收下 '+drawn.length+' / 5 份心意。';
   }else{
     soundtrack.start('quiz');
     if(r.stage==='quiz'){go('quiz');renderQuiz()}
     else{world=match(answers);if(r.stage==='card')showResident();else showKey()}
   }
 }
 function label(r){
   if(r.stage==='quiz')return '第 '+(r.q+1)+' 题';
   if(r.stage==='card')return '居民身份揭晓';
   if(r.stage==='key')return '领取入住信物';
   return cfg.worlds[match(r.answers)]+' · '+r.drawn.length+'/5';
 }
 const invite=$('#invite'),caption=invite.lastElementChild;
 let direct=false;
 function home(){
   current=null;direct=false;
   const latest=data.draft||data.visits[0];
   $('#returns').hidden=!latest;
   $('#resume-trip').textContent=latest?'继续 · '+label(latest):'';
   caption.textContent=latest?'开启新旅程':'拆开你的圣诞邀请函';
   invite.setAttribute('aria-label',caption.textContent);
   nickname=data.nickname;$('#nickname').value=nickname;
 }
 $('#resume-trip').onclick=()=>restore(data.draft||data.visits[0]);
 $('#trips').onclick=()=>{
   if(busy)return;
   const list=$('#trip-list');list.replaceChildren();
   for(const r of [data.draft,...data.visits].filter(Boolean)){
     const b=document.createElement('button'),desc=document.createElement('small');
     b.textContent=label(r);
     desc.textContent=[r.name,r.time?new Date(r.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'未完成',
       r.time?(r.read?'已读信':'有新信'):''].filter(Boolean).join(' · ');
     b.append(desc);b.onclick=()=>restore(r);list.append(b);
   }
   $('#journal').showModal();list.scrollTop=0;
 };
 $('#journal-close').onclick=()=>$('#journal').close();
 $('#forget').onclick=()=>{
   if(!confirm('清除本浏览器保存的昵称、答题进度和全部小屋记录？此操作无法撤销。'))return;
   data=clean();write();$('#journal').close();home();
 };
 $('#nickname').addEventListener('input',()=>{if(page==='quiz')draft('quiz')});
 window.addEventListener('storage',e=>{
   if(e.key!==key&&e.key!==null)return;
   load();
   if(page==='home'){$('#journal').close();home()}
   else if(page==='room'){
     if(!data.visits.some(v=>v.id===current))current=null;
     else if(!busy)syncVisit();
   }
 });
 load();
 return {home,save,draft,arrive,directRoom(){
   direct=true;return data.visits.find(r=>r.room===cfg.worldAssets[world].id);
 }};
}
