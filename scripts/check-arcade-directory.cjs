const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),manifest=require('../web-development/arcade/games.json');
assert.equal(manifest.schemaVersion,1);
const ids=new Set(),scoreIds=new Set(['hat-rack-rhythm','ur-in-trouble']);
function localFile(url){assert.equal(typeof url,'string');assert(url.startsWith('/')&&!url.startsWith('//'));assert(!/[?#]/.test(url));const pathname=new URL(url,'https://local').pathname;let f=pathname.slice(1);if(f.endsWith('/'))f+='index.html';let base=root;for(const segment of f.split('/')){assert(!['.','..',''].includes(segment));assert(fs.readdirSync(base).includes(segment),'Missing or case-mismatched '+url);base=path.join(base,segment);}assert(fs.statSync(base).isFile());return f;}
const html=fs.readFileSync(root+'/web-development/built-by-rg/arcade/index.html','utf8');
const cards=(html.match(/<!-- rg:arcade-directory -->([\s\S]*?)<!-- \/rg:arcade-directory -->/)?.[1]||'')+(html.match(/<!-- rg:arcade-featured -->([\s\S]*?)<!-- \/rg:arcade-featured -->/)?.[1]||'');assert(cards,'Missing generated Arcade directory');
assert.equal((cards.match(/class="gallery-card"/g)||[]).length,manifest.games.length);
for(const game of manifest.games){
 assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(game.id)&&!ids.has(game.id));ids.add(game.id);
 for(const key of ['title','description','eyebrow','launchLabel','launchAriaLabel'])assert(typeof game[key]==='string'&&game[key].trim());
 assert(['playable','playable-prototype','in-development'].includes(game.status));
 assert.equal(typeof game.featured,'boolean');assert(Array.isArray(game.supportedDevices));assert(game.supportedDevices.every(d=>['desktop','tablet','mobile'].includes(d)));
 assert(Array.isArray(game.controls.keyboard)&&Array.isArray(game.controls.pointer));assert(game.credits.developer&&Array.isArray(game.credits.artists));
 assert(game.soundtrack.type&&Array.isArray(game.soundtrack.tracks));assert(game.source&&Object.hasOwn(game.source,'repository'));
 localFile(game.artwork.src);assert(game.artwork.alt);assert(game.playUrl||game.projectUrl||game.developmentPopup);
 if(game.playUrl){const file=localFile(game.playUrl),source=fs.readFileSync(root+'/'+file,'utf8');assert(source.includes('noindex,follow'));assert(source.includes('rg-demo-return'));assert(game.status!=='in-development');}
 if(game.projectUrl)localFile(game.projectUrl);
 if(game.scoreGameId){assert(scoreIds.has(game.scoreGameId));assert(game.playUrl);}else assert.equal(game.scoreGameId,null);
 assert(cards.includes('<h2>'+game.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</h2>'));assert(game.developmentPopup?cards.includes('data-development-game="'+game.id+'"'):cards.includes('href="'+(game.playUrl||game.projectUrl)+'"'));
 if(game.developmentPopup){assert.equal(game.playUrl,null);assert.equal(game.projectUrl,null);assert.equal(game.status,'in-development');assert.equal(game.pinball.points,100);assert(game.pinball.fullCircuitTarget);}
}
const afterfall=manifest.games.find(g=>g.id==='afterfall');assert(afterfall&&afterfall.playUrl===null&&afterfall.scoreGameId===null,'Do not invent an AfterFall demo or rankings');
assert(!/<iframe|<audio|<canvas|games\/[^" ]+\.js/.test(cards),'Directory must not load engines or audio');
console.log(`PASS: ${manifest.games.length} manifest entries; unique IDs, existing assets/routes, safe static directory, explicit controls/credits/status and score integration IDs.`);
