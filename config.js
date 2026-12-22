// Paths are relative to v0.4/. Null means not delivered, never substitute old art.
window.MLC = {
  version: '0.4.3',
  assets: {
    scene: 'assets/scenes/hearth-quiet.png', invitation: null, resident: null, key: null,
    envelope: null, openEnvelope: null, letter: [null,null,null,null],
    notes: [null,null,null], gifts: [null,null],
    fireFrames: [], fireRect: null, layers: [], sleep: 'assets/cat-v2/', musicMark: null,
    bgm: 'assets/audio/silent-night.mp3', start: 12.25
  },
  hearth: {
    name: '炉火小屋', identity: '冬日生活收藏家', english: 'Winter Life Collector',
    // Final card text is embedded in the confirmed PNG; use it when delivered.
    gifts: ['圣诞八音盒','冬日水晶球'],
    residents: ['米娅','奥利','艾琳奶奶']
  },
  questions: [
    ['今天的你，更接近哪种状态？','😴 想休息','😌 很自在','🤩 期待惊喜','🫧 正在发呆'],
    ['哪一种故事更吸引你？','温柔治愈','奇妙冒险','神秘浪漫','荒诞奇遇'],
    ['今年圣诞，最想收到什么？','🍀 一点好运','🫂 一个拥抱','💌 一封来信','🎁 未知的惊喜']
  ],
  // 每行是当前状态；四组故事依次为治愈、冒险、浪漫、奇遇。
  // 组内四项依次为好运、拥抱、来信、未知惊喜。数字对应下方 worlds。
  matches: [
    [[0,0,0,3], [3,3,5,5], [1,0,1,2], [2,4,4,4]], // 想休息
    [[3,0,0,3], [5,3,5,5], [1,0,1,2], [2,4,4,2]], // 很自在
    [[4,0,0,4], [5,5,5,2], [1,1,1,2], [2,4,5,2]], // 期待惊喜
    [[3,0,3,4], [3,3,5,5], [1,1,1,2], [2,4,1,4]]  // 正在发呆
  ],
  worlds: ['炉火小屋','星河秘境','午夜魔法屋','森林庇护所','圣诞姜饼屋','雪国列车'],
  // Shared shape for future world integrations. Null is not a delivered asset.
  worldAssets: [
    ['V3','assets/scenes/hearth-quiet.png','复古扭蛋机','圣诞邮箱','留声机'],
    ['V2','assets/scenes/02.png','星象仪','星月邮箱','星光音乐盒'],
    ['V5','assets/scenes/03.png','魔法坩埚','魔法帽邮箱','竖琴'],
    ['V4','assets/scenes/04.png','树洞摇柄装置','鸟屋邮箱','木风铃'],
    ['V9','assets/scenes/ginger-warm.png','糖果扭蛋机','姜饼邮箱','发条音乐盒'],
    ['V2','assets/scenes/06.png','列车水晶球装置','车厢邮袋','收音机']
  ].map(([version,scene,giftDevice,mailDevice,musicDevice]) => ({
    version,scene,devices:{giftDevice,mailDevice,musicDevice},
    resident:null,key:null,pet:null,hitAreas:null,environment:null,
    gifts:[],notes:[],letters:[],poster:null
  })),
  wishes: ['一点好运','一个拥抱','一封来信','未知的惊喜']
};
MLC.worldAssets.forEach((w,i)=>{
 const card=catalog.cards[i], id=card.id.slice(3);
 w.id=id;
 w.identity=card.name;
 w.resident='assets/cards/'+card.file.replace(/\.png$/,'.webp');
 w.key='assets/keys/'+catalog.keys[id].file.replace(/\.png$/,'.webp');
 w.scene=w.scene.replace(/\.png$/,'.webp');
 w.items=catalog.gifts.filter(g=>g.world===id);
 w.gifts=w.items.map(g=>'assets/gifts/'+g.file);
});
Object.assign(MLC.assets,{
 resident:MLC.worldAssets[0].resident,key:MLC.worldAssets[0].key,gifts:MLC.worldAssets[0].gifts,
 envelope:'assets/mail/envelope_closed.png',openEnvelope:'assets/mail/envelope_open.png',
 notes:[1,2,3].map(i=>'assets/mail/slip_'+i+'.png'),
 letter:['luck','hug','letter','surprise'].map(id=>'assets/letters/preview_'+id+'.png')
});
