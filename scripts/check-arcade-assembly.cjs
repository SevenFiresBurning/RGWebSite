const fs=require('node:fs'),assert=require('node:assert/strict');const read=p=>fs.readFileSync(p,'utf8');
const html=read('web-development/built-by-rg/arcade/index.html');
for(const id of ['game-directory','wall-notes','wall-form','score-game','shared-jukebox-host','shared-changer-host'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id+' once');
for(const obsolete of ['id="arcade-field"','id="pin-play"','full-page/layout.js','full-page/runtime.js','full-controls','full-ball-canvas'])assert(!html.includes(obsolete),'Browse page must not contain '+obsolete);
assert(html.includes('arcade-browse')&&html.includes('arcade-side--wall')&&html.includes('arcade-side--scores'));
assert.equal((html.match(/src="\/shared-machines.js"/g)||[]).length,1);
assert(html.includes('/web-development/arcade/games/rg-pinball/'));
const game=read('web-development/arcade/games/rg-pinball/index.html');assert(game.includes('id="pin-machine"')&&game.includes('id="pin-canvas"')&&game.includes('/prototypes/pinball/entry.js'));assert(game.includes('noindex,follow')&&game.includes('rg-demo-return'));assert(!game.includes('full-page/')&&!game.includes('/shared-machines.js'));
console.log('PASS: browse-only Arcade, standalone cabinet pinball, preserved game directory, community panels and single companion bay.');
