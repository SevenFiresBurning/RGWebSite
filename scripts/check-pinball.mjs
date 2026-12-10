import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {performance} from 'node:perf_hooks';
import {fileURLToPath} from 'node:url';
import {createState,launch} from '../prototypes/pinball/state.js';
import {step,advance,FIXED_STEP} from '../prototypes/pinball/physics.js';
import {circles,FIELD} from '../prototypes/pinball/geometry.js';
import {awardContact} from '../prototypes/pinball/scoring.js';
import {HeldControls,bindInput,bindVisibility} from '../prototypes/pinball/input.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),idle={left:false,right:false,plunger:false},results=[];
function test(name,fn){fn();results.push(name);}
function finite(s){for(const v of [s.ball.x,s.ball.y,s.ball.vx,s.ball.vy])assert(Number.isFinite(v));assert(Math.hypot(s.ball.vx,s.ball.vy)<=FIELD.maxSpeed+.001);}
function ticks(s,n,input=idle){for(let i=0;i<n;i++){step(s,input);finite(s);}}
test('Variable plunger and weak launch lane return',()=>{const speeds=[];for(const strength of [.1,.55,1]){const s=createState();assert(launch(s,strength));speeds.push(-s.ball.vy);if(strength===.1){ticks(s,600);assert.equal(s.mode,'ready');assert.equal(s.ballsRemaining,3);}}assert(speeds[0]<speeds[1]&&speeds[1]<speeds[2]);});
test('Medium and full launches reach upper field and leave the launch lane',()=>{for(const strength of [.55,1]){const s=createState();launch(s,strength);let minY=1000,minX=600;for(let i=0;i<3600&&s.mode==='playing';i++){step(s,idle);finite(s);minY=Math.min(minY,s.ball.y);minX=Math.min(minX,s.ball.x);}assert(minY<150);assert(minX<300);ticks(s,200);assert.equal(s.mode,'ready','Uncontrolled ball must eventually drain');assert.equal(s.ballsRemaining,2);}});
test('No repeated launch affects a ball already in play',()=>{const s=createState();launch(s,.8);const ball={...s.ball};assert.equal(launch(s,1),false);assert.deepEqual(s.ball,ball);});
test('High-speed wall collision and velocity limit',()=>{const s=createState();s.mode='playing';s.ball={x:48,y:600,vx:-1800,vy:0,radius:10};step(s,idle);assert(s.ball.x>=42.9);assert(s.ball.vx>0);s.ball={x:60,y:600,vx:-100000,vy:0,radius:10};step(s,idle);finite(s);assert(s.microsteps<=12);});
test('Fast ball cannot tunnel through a primary bumper',()=>{const s=createState();s.mode='playing';s.ball={x:200,y:240,vx:0,vy:1800,radius:10};step(s,idle);assert(s.ball.y<252);assert(s.ball.vy<0);assert.equal(s.score,100);});
test('Continuous contact cannot repeatedly award points',()=>{const s=createState(),body=circles.find(body=>body.id==='bumper-left');s.mode='playing';for(let i=0;i<100;i++){s.time+=.3;awardContact(s,body,{approach:500});}assert.equal(s.score,100);});
test('Separated bumper contacts can score again',()=>{const s=createState(),body=circles.find(body=>body.id==='bumper-left');s.mode='playing';awardContact(s,body,{approach:500});s.ball={x:300,y:200,vx:0,vy:0,radius:10};ticks(s,30);assert(awardContact(s,body,{approach:500}));assert.equal(s.score,200);});
test('Moving flipper strikes transfer upward momentum at multiple positions',()=>{for(const x of [205,235,265]){const s=createState();s.mode='playing';s.ball={x,y:850,vx:0,vy:100,radius:10};let hit=false,upward=false;for(let i=0;i<30;i++){step(s,{...idle,left:true});if(s.events.some(e=>e.type==='flipper-hit')){hit=true;if(s.ball.vy<-200)upward=true;}}assert(hit&&upward,'No useful flipper strike at '+x);}});


test('Independent, simultaneous, held and released flippers',()=>{const s=createState();ticks(s,12,{...idle,left:true});assert(Math.abs(s.flippers[0].angle-s.flippers[0].raised)<.001);assert.equal(s.flippers[1].angle,s.flippers[1].rest);ticks(s,120,{...idle,left:true,right:true});for(const f of s.flippers)assert(Math.abs(f.angle-f.raised)<.001);ticks(s,20);for(const f of s.flippers)assert(Math.abs(f.angle-f.rest)<.001);});
test('Resting-near-flipper ball remains finite and can be struck',()=>{const s=createState();s.mode='playing';s.ball={x:235,y:858,vx:0,vy:0,radius:10};ticks(s,24,{...idle,left:true});assert(s.events.some(e=>e.type==='flipper-hit'));assert(s.ball.y<800);});
test('Roof and side corner scenarios do not escape or become permanently trapped',()=>{for(const [x,y,vx,vy] of [[50,280,-600,-800],[300,40,100,-1400],[510,200,900,-900],[55,780,-300,100]]){const s=createState();s.mode='playing';s.ball={x,y,vx,vy,radius:10};for(let i=0;i<7200&&s.mode==='playing';i++){step(s,idle);finite(s);assert(s.ball.x>15&&s.ball.x<585);assert(s.ball.y>-5);}assert.notEqual(s.mode,'playing','Corner scenario has not drained within 60 simulated seconds');}});
test('Three drains, correct ball count and terminal game over',()=>{const s=createState();for(let i=0;i<3;i++){s.mode='playing';s.ball={x:300,y:1008,vx:0,vy:500,radius:10};ticks(s,2);assert.equal(s.ballsRemaining,2-i);ticks(s,200);}assert.equal(s.mode,'over');assert.equal(s.events.filter(e=>e.type==='gameover').length,1);assert.equal(launch(s,1),false);});
test('A complete natural three-ball game finishes without direct drain injection',()=>{const s=createState();let launches=0;for(let i=0;i<18000&&s.mode!=='over';i++){if(s.mode==='ready'){launch(s,1);launches++;}step(s,idle);}assert.equal(s.mode,'over');assert.equal(launches,3);assert.equal(s.ballsRemaining,0);assert(s.score>0);});
test('Three manifest-themed physical targets unlock without navigation',()=>{for(const target of circles.filter(c=>c.kind==='target')){const s=createState();s.mode='playing';s.ball={x:target.x,y:target.y-target.radius-12,vx:0,vy:1000,radius:10};ticks(s,2);assert(s.unlocked.has(target.id));assert.equal(s.score,250);}});
test('Bounded catch-up cannot spiral after an interruption',()=>{const s=createState(),clock={accumulator:0,dropped:0};const count=advance(s,idle,20,clock);assert(count<=6);assert(clock.dropped>=19.95);assert.throws(()=>step(s,idle,1));});
test('Repeated resets allocate clean run state',()=>{for(let i=0;i<200;i++){const s=createState();assert.equal(s.score,0);assert.equal(s.ballsRemaining,3);assert.equal(s.unlocked.size,0);assert.equal(s.ball.vx,0);assert.equal(s.ball.y,936);}});
test('Two pointers, keyboard overlap and cancellation clear held inputs',()=>{const changes=[],held=new HeldControls((...event)=>changes.push(event));held.set('p1','left',true);held.set('p2','right',true);assert(held.value.left&&held.value.right);held.set('k1','left',true);held.set('p1','left',false);assert(held.value.left);held.set('p3','plunger',true);held.clear();assert.deepEqual(held.value,idle);assert(changes.some(e=>e[0]==='plunger'&&!e[1]&&e[2]));});
test('Bound pointer handlers support two fingers, capture release and interrupted plunger',()=>{
 const changes=[],documentHost={activeElement:null};let interrupted=0,pauses=0;
 class Control extends EventTarget{constructor(action){super();this.dataset={hold:action};}focus(){documentHost.activeElement=this;}setPointerCapture(id){this.capture=id;}closest(){return this;}}
 const buttons=['left','right','plunger'].map(a=>new Control(a)),rootHost=new EventTarget(),windowHost=new EventTarget();rootHost.querySelectorAll=()=>buttons;rootHost.contains=e=>e===rootHost||buttons.includes(e);rootHost.focus=()=>documentHost.activeElement=rootHost;rootHost.closest=windowHost.closest=()=>null;
 const input=bindInput(rootHost,{change:(...e)=>changes.push(e),pause:()=>pauses++,interrupted:()=>interrupted++},{window:windowHost,document:documentHost});
 const send=(host,type,props)=>{const e=new Event(type,{cancelable:true});Object.assign(e,props);host.dispatchEvent(e);return e;};
 send(buttons[0],'pointerdown',{button:0,pointerId:1});send(buttons[1],'pointerdown',{button:0,pointerId:2});assert(input.held.value.left&&input.held.value.right);assert.equal(buttons[0].capture,1);assert.equal(buttons[1].capture,2);
 send(buttons[0],'pointerup',{pointerId:1});assert(!input.held.value.left&&input.held.value.right);send(buttons[1],'pointercancel',{pointerId:2});assert.deepEqual(input.held.value,idle);
 send(buttons[2],'pointerdown',{button:0,pointerId:3});send(buttons[2],'lostpointercapture',{pointerId:3});assert(changes.some(e=>e[0]==='plunger'&&!e[1]&&e[2]));
 documentHost.activeElement=rootHost;send(windowHost,'keydown',{key:'Shift',code:'ShiftLeft',repeat:false});assert(input.held.value.left);send(windowHost,'keydown',{key:'Shift',code:'ShiftRight',repeat:false});assert(input.held.value.right);send(windowHost,'keyup',{key:'Shift',code:'ShiftLeft'});assert(!input.held.value.left&&input.held.value.right);send(windowHost,'keyup',{key:'Shift',code:'ShiftRight'});assert.deepEqual(input.held.value,idle);send(windowHost,'keydown',{key:'a',code:'KeyA',repeat:false});send(windowHost,'keydown',{key:'d',code:'KeyD',repeat:false});assert.deepEqual(input.held.value,idle);send(windowHost,'blur',{});assert.deepEqual(input.held.value,idle);assert.equal(interrupted,1);

 documentHost.activeElement=rootHost;send(windowHost,'keydown',{key:'Shift',code:'ShiftLeft',repeat:false});send(windowHost,'keydown',{key:'Shift',code:'ShiftRight',repeat:false});send(windowHost,'keyup',{key:'Shift',code:'ShiftLeft',shiftKey:true});assert(!input.held.value.left&&input.held.value.right,'Releasing Left Shift must preserve held Right Shift even if the modifier flag is false');send(windowHost,'keyup',{key:'Shift',code:'ShiftRight',shiftKey:false});assert.deepEqual(input.held.value,idle);
 send(windowHost,'keydown',{key:'Shift',code:'ShiftLeft',repeat:false});send(windowHost,'keydown',{key:'Shift',code:'ShiftRight',repeat:false});send(windowHost,'keyup',{key:'Shift',code:'ShiftRight',shiftKey:true});assert(input.held.value.left&&!input.held.value.right,'Releasing Right Shift must preserve held Left Shift');send(windowHost,'keyup',{key:'Shift',code:'ShiftLeft',shiftKey:false});assert.deepEqual(input.held.value,idle);

 for(const released of ['ShiftLeft','ShiftRight']){
  send(windowHost,'keydown',{key:'Shift',code:'ShiftLeft',repeat:false});
  send(windowHost,'keydown',{key:'Shift',code:'ShiftRight',repeat:false});
  send(windowHost,'keyup',{key:'Shift',code:released,shiftKey:false});
  assert(!input.held.value.left&&!input.held.value.right,'Last physical Shift release must recover a missing sibling keyup');
 }
 send(buttons[0],'pointerdown',{button:0,pointerId:71});
 send(windowHost,'keydown',{key:'Shift',code:'ShiftRight',repeat:false});
 send(windowHost,'keyup',{key:'Shift',code:'ShiftRight',shiftKey:false});
 assert(input.held.value.left&&!input.held.value.right,'Shift recovery must preserve an independently held pointer');
 send(buttons[0],'pointerup',{pointerId:71});
 send(buttons[1],'keydown',{key:' ',code:'Space',repeat:false});assert(input.held.value.right);send(windowHost,'keyup',{key:' ',code:'Space',shiftKey:false});assert(!input.held.value.right,'Window keyup must release a keyboard button after focus changes');
 send(buttons[1],'pointerdown',{button:0,pointerId:9});assert(input.held.value.right);send(windowHost,'pointerup',{pointerId:9});assert(!input.held.value.right,'Release outside the button must clear right flipper');
 send(buttons[1],'pointerdown',{button:0,pointerId:10});send(windowHost,'pointermove',{pointerId:10,buttons:0});assert(!input.held.value.right,'Missing pointerup must recover when no button is down');
 for(const pointerType of ['touch','pen']){send(buttons[2],'pointerdown',{button:0,pointerId:11,pointerType});send(windowHost,'pointermove',{pointerId:11,pointerType,buttons:0});assert(input.held.value.plunger,'Contact movement must keep charging on '+pointerType);send(buttons[2],'pointerup',{pointerId:11,pointerType});assert(!input.held.value.plunger);assert.deepEqual(changes.at(-1),['plunger',false,false],'Release must launch, not cancel');}
 documentHost.activeElement={};const outside=send(windowHost,'keydown',{key:' ',code:'Space',repeat:false});assert(!outside.defaultPrevented);assert(!input.held.value.plunger);
 documentHost.activeElement=rootHost;
 send(windowHost,'keydown',{key:'z',code:'KeyZ',repeat:false});
 send(windowHost,'keydown',{key:'/',code:'Slash',repeat:false});
 assert(input.held.value.left&&input.held.value.right);
 send(windowHost,'keyup',{key:'z',code:'KeyZ',shiftKey:false});
 assert(!input.held.value.left&&input.held.value.right,'Z release must not cancel Slash');
 send(windowHost,'keyup',{key:'/',code:'Slash',shiftKey:false});
 assert.deepEqual(input.held.value,idle);
 documentHost.activeElement=rootHost;send(windowHost,'keydown',{key:'Escape',code:'Escape',repeat:false});assert.equal(pauses,1);input.destroy();send(windowHost,'keydown',{key:'Shift',code:'ShiftLeft',repeat:false});assert(!input.held.value.left);
});
test('Swipe launcher uses pull distance, ignores taps and cancels safely',()=>{
 const windowHost=new EventTarget(),documentHost={activeElement:null},root=new EventTarget(),button=new EventTarget(),changes=[],pulls=[];
 button.dataset={hold:'plunger',swipe:'true'};button.focus=()=>documentHost.activeElement=button;button.setPointerCapture=()=>{};button.closest=()=>button;
 root.querySelectorAll=()=>[button];root.contains=e=>e===button||e===root;
 const input=bindInput(root,{change:(...e)=>changes.push(e),pull:v=>pulls.push(v),pause(){},interrupted(){}},{window:windowHost,document:documentHost});
 const send=(type,y)=>{const e=new Event(type,{cancelable:true});Object.assign(e,{button:0,pointerId:1,pointerType:'touch',clientY:y});button.dispatchEvent(e);};
 send('pointerdown',100);send('pointerup',100);assert.deepEqual(changes.pop(),['plunger',false,true]);
 send('pointerdown',100);send('pointermove',140);assert.equal(pulls.at(-1),.625);send('pointerup',140);assert.deepEqual(changes.pop(),['plunger',false,false]);assert.equal(pulls.at(-1),null);
 send('pointerdown',100);send('pointermove',20);assert.equal(pulls.at(-1),1);send('pointercancel',220);assert.deepEqual(changes.pop(),['plunger',false,true]);input.destroy();
});
test('Hidden-tab lifecycle pauses and never automatically resumes',()=>{const host=new EventTarget(),abort=new AbortController();let pauses=0;host.hidden=false;bindVisibility(host,()=>pauses++,abort.signal);host.dispatchEvent(new Event('visibilitychange'));assert.equal(pauses,0);host.hidden=true;host.dispatchEvent(new Event('visibilitychange'));assert.equal(pauses,1);host.hidden=false;host.dispatchEvent(new Event('visibilitychange'));assert.equal(pauses,1);abort.abort();host.hidden=true;host.dispatchEvent(new Event('visibilitychange'));assert.equal(pauses,1);});
test('Prototype never submits scores or navigates on collision; engine remains lazy',()=>{const source=f=>fs.readFileSync(root+'/prototypes/pinball/'+f,'utf8');for(const f of ['physics.js','state.js','scoring.js'])assert(!/window|location|fetch\(|document/.test(source(f)));assert(!source('entry.js').includes("import {createGame}"));assert(source('entry.js').includes("import('./game.js')"));for(const f of fs.readdirSync(root+'/prototypes/pinball').filter(f=>f.endsWith('.js')))assert(!source(f).includes('/api/arcade/'));});
let benchmarkState=createState();launch(benchmarkState,1);for(let i=0;i<1200;i++){if(benchmarkState.mode==='over')benchmarkState=createState();if(benchmarkState.mode!=='playing')launch(benchmarkState,1);step(benchmarkState,idle);}
const totalSteps=12000,start=performance.now();for(let i=0;i<totalSteps;i++){if(benchmarkState.mode==='over')benchmarkState=createState();if(benchmarkState.mode!=='playing')launch(benchmarkState,1);step(benchmarkState,idle);}const ms=performance.now()-start;
const measurements={tests:results.length,passed:results,physicsBenchmark:{environment:'Node '+process.version+' on '+process.platform,steps:totalSteps,fixedHz:120,totalMs:ms,meanMsPerStep:ms/totalSteps,note:'Headless fixed-step CPU timing; excludes browser input, Canvas rendering and frame scheduling.'}};
if(process.argv.includes('--report')){fs.mkdirSync(root+'/docs/arcade-a2',{recursive:true});fs.writeFileSync(root+'/docs/arcade-a2/physics-tests.json',JSON.stringify(measurements,null,2)+'\n');}
console.log(`PASS: ${results.length} pinball mechanics/input tests; ${totalSteps} physics steps in ${ms.toFixed(2)} ms (${(ms/totalSteps).toFixed(4)} ms/step, Node only).`);
