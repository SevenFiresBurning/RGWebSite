const fs=require('node:fs'),assert=require('node:assert/strict');const read=p=>fs.readFileSync(p,'utf8');
const html=read('web-development/built-by-rg/arcade/index.html'),layout=read('web-development/arcade/full-page/layout.js'),runtime=read('web-development/arcade/full-page/runtime.js');
for(const id of ['arcade-field','pin-play','wall-notes','wall-form','score-game','shared-jukebox-host','shared-changer-host','full-pause','full-exit'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id+' once');
assert(!html.includes('id="pin-machine"')&&!html.includes('id="pin-canvas"')&&!html.includes('class="pin-cabinet"'));
assert(html.includes('href="#game-directory"')&&html.includes('rg:arcade-full-page'));
assert.equal((html.match(/src="\/shared-machines.js"/g)||[]).length,1);
assert(layout.indexOf("import('./runtime.js')")>layout.indexOf("play.addEventListener('click'"));
assert(runtime.includes('if(!active||paused)return'));
assert(!/rg:game-ended|submitScore|api\/arcade/.test(runtime));
assert(read('scripts/templates/arcade/full-page.html').includes('Full Circuit'));
assert(read('web-development/arcade/features.js').includes("document.querySelector('.arcade-room,#review-field')?'auto'"));
console.log('PASS: integrated full-page Arcade, static directory, single shared components, lazy runtime and personal-only pinball scoring.');

const start=html.indexOf('<section id="arcade-field"'),re=/<\/?section\b[^>]*>/g;re.lastIndex=start;let depth=0,end=start,m;while(m=re.exec(html)){depth+=m[0].startsWith('</')?-1:1;if(!depth){end=re.lastIndex;break;}}const field=html.slice(start,end);assert(!field.includes('id="wall-heading"')&&!field.includes('id="scores-heading"'),'Community panels must stay outside physics');assert(html.includes('arcade-side--wall')&&html.includes('arcade-side--scores'));assert(html.includes('all six playfield components'));
