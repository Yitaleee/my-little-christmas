// Run node build.cjs after changing source scripts or styles. Ship both outputs.
const fs=require('node:fs')
const scripts=["catalog.js","config.js","audio.js","stars.js","midnight.js","capsules.js","forest.js","train.js","ginger.js","journey.js","app.js","stationery.js","detail.js"]
const styles=["style.css","winter.css","stationery.css","santa.css","invitation.css","controls.css","landscape.css","heirloom.css","stars.css","capsules.css","ginger.css","train.css","forest.css","midnight.css","assets/fonts/post/post.css","journey.css","gilt.css","rooms.css","holly.css","beacons.css"]
const read=file=>fs.readFileSync(file,'utf8')
process.chdir(__dirname)
fs.writeFileSync('game.js',scripts.map(f=>'// '+f+'\n'+read(f)).join('\n;\n'))
fs.writeFileSync('game.css',styles.map(f=>f.includes('/')?read(f).replaceAll('url(', 'url(assets/fonts/post/'):read(f)).join('\n'))
const core=['catalog.js','config.js','audio.js','journey.js','app.js'];
const bundle=files=>files.map(read).join('\n;\n');
fs.writeFileSync('room-runtime.js',bundle(scripts.filter(f=>!core.includes(f))));
const html=read('index.html').replace(/(<script id="trip-core" type="text\/plain">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+bundle(core).replace(/<\/script/gi,'<\\/script')+b);
fs.writeFileSync('index.html',html);
