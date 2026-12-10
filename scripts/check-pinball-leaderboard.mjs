import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../prototypes/pinball/leaderboard.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/,'');
const {mountPinballLeaderboard}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const events=new Map();
globalThis.document={createElement(tag){return {tag,children:[],textContent:'',append(child){this.children.push(child);}};},addEventListener(type,fn){events.set(type,fn);}};
function host(){const nodes={tbody:{children:[],replaceChildren(){this.children=[];},append(row){this.children.push(row);}},status:{textContent:''},button:{disabled:false,addEventListener(){}}};return {nodes,querySelector(selector){return selector==='tbody'?nodes.tbody:selector==='[role="status"]'?nodes.status:nodes.button;}};}
let result=[],requested=[];
globalThis.window={RGArcadeStore:{scores:async game=>{requested.push(game);if(result instanceof Error)throw result;return result;}}};
const target=host(),board=mountPinballLeaderboard(target);await board.ready;
assert.deepEqual(requested,['rg-pinball']);assert.equal(target.nodes.tbody.children.length,10);assert.equal(target.nodes.status.textContent,'No scores recorded yet.');assert.equal(target.nodes.tbody.children[0].children[1].textContent,'—');
result=[{initials:'ABC',score:12345},{initials:'XYZ',score:900}];await board.refresh();assert.equal(target.nodes.tbody.children[0].children[1].textContent,'ABC');assert.equal(target.nodes.tbody.children[0].children[2].textContent,(12345).toLocaleString());assert.equal(target.nodes.status.textContent,'');
result=[{initials:'<img>',score:1}];await board.refresh();assert.equal(target.nodes.tbody.children[0].children[1].textContent,'<img>');assert(!source.includes('innerHTML'));
result=new Error('Public scores unavailable');await board.refresh();assert.equal(target.nodes.status.textContent,'Public scores unavailable');assert.equal(target.nodes.button.disabled,false);
result=[];await board.refresh();assert.equal(target.nodes.status.textContent,'No scores recorded yet.');
const markup=fs.readFileSync(new URL('../web-development/arcade/games/rg-pinball/index.html',import.meta.url),'utf8'),entry=fs.readFileSync(new URL('../prototypes/pinball/entry.js',import.meta.url),'utf8');
assert(markup.includes('data-score-game="rg-pinball"'));assert(markup.includes('aria-labelledby="pin-scores-title"'));assert(entry.includes("onGameOver:score=>document.dispatchEvent(new CustomEvent('rg:game-ended'"));assert(entry.includes("import '/web-development/arcade/score-entry.js'"));
console.log('PASS: Pinball-only rankings, real rows/empty state, safe text, error recovery, correct game ID and completed-run initials workflow. Mock records remain in this test process.');
