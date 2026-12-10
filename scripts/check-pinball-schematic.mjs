import assert from 'node:assert/strict';
import {createCircuitActivation,traceSlice} from '../prototypes/pinball/schematic-state.js';
import {schematicBranches,CIRCUIT_DURATION,commonGround,chargeNode,capacitorCircuit,capacitorBody,batteryCircuit} from '../prototypes/pinball/schematic-config.js';
import {circles} from '../prototypes/pinball/geometry.js';
import {createState} from '../prototypes/pinball/state.js';
import {step} from '../prototypes/pinball/physics.js';
const idle={left:false,right:false,plunger:false};
assert.equal(new Set(schematicBranches.map(b=>b.id)).size,circles.length);
for(const body of circles){
 const controller=createCircuitActivation(),state=createState();state.mode='playing';
 state.ball={x:body.x,y:body.y-body.radius-12,vx:0,vy:1000,radius:10};
 for(let i=0;i<3;i++)step(state,idle);
 const event=state.events.find(event=>event.id===body.id&&event.points);
 assert(event,'Actual physical collision must emit a scoring event: '+body.id);
 assert(controller.hit(event,state.time));assert.equal(controller.sample(state.time).size,1);
 assert(controller.sample(state.time).get(body.id).closed);
 assert(controller.sample(state.time+.3).get(body.id).progress>0);
 assert.equal(controller.sample(state.time+.3,true).get(body.id).progress,null);
 assert(controller.sample(state.time+CIRCUIT_DURATION-.1).get(body.id).intensity<1);
 assert.equal(controller.sample(state.time+CIRCUIT_DURATION+.001).size,0);
 controller.hit(event,10);controller.hit(event,11);assert.equal(controller.sample(11.5).size,1);
 controller.reset();assert.equal(controller.sample(11.5).size,0);
 const branch=schematicBranches.find(b=>b.id===body.id);assert(branch);
 assert.deepEqual(branch.path[0],[body.x,body.y]);assert.deepEqual(branch.path.at(-1),chargeNode);
 for(let i=1;i<branch.path.length;i++)assert(branch.path[i][0]===branch.path[i-1][0]||branch.path[i][1]===branch.path[i-1][1]);
 for(const [type,x,y] of branch.symbols)assert(branch.path.slice(1).some((b,i)=>{const a=branch.path[i];return x>=Math.min(a[0],b[0])&&x<=Math.max(a[0],b[0])&&y>=Math.min(a[1],b[1])&&y<=Math.max(a[1],b[1])&&(a[0]===b[0]?x===a[0]:y===a[1]);}),type+' must sit on its conductor');
}
const controller=createCircuitActivation();assert(!controller.hit({id:'sling-left',type:'sling',points:25},0));assert(!controller.hit({id:'bumper-left',type:'bumper',points:0},0));
assert.equal(controller.sample(0).size,0);
assert.deepEqual(traceSlice([[0,0],[10,0],[10,10]],.25,.75),[[5,0],[10,0],[10,0],[10,5]]);
assert.deepEqual(traceSlice([[0,0],[10,0],[10,10]],0,1),[[0,0],[10,0],[10,0],[10,10]]);
console.log('PASS: eight real collision-driven branches, isolated states, retrigger/reset/expiry, reduced motion, orthogonal paths, component alignment and corner-following current.');

assert.deepEqual(capacitorCircuit.input[0],chargeNode);
assert.deepEqual(capacitorCircuit.input.at(-1),capacitorBody.positive);
assert.deepEqual(capacitorCircuit.output[0],capacitorBody.negative);
assert.deepEqual(capacitorCircuit.output.at(-1),commonGround.terminal);
for(const path of [capacitorCircuit.input,capacitorCircuit.output])for(let i=1;i<path.length;i++)assert(path[i][0]===path[i-1][0]||path[i][1]===path[i-1][1]);
console.log('PASS: C1 has two terminals, a direct ground conductor, and eight gameplay-matched resistor branches.');

for(const branch of schematicBranches)assert(branch.symbols.every(symbol=>symbol[0]==='resistor'));
assert.deepEqual(batteryCircuit.negative.at(-1),commonGround.terminal);
assert(batteryCircuit.positive[0][1]<batteryCircuit.negative[0][1]);

// A different branch must not draw a straight shunt through another resistor.
for(const branch of schematicBranches)for(const [type,x,y] of branch.symbols)for(const other of schematicBranches){if(other===branch)continue;assert(!other.path.slice(1).some((b,i)=>{const a=other.path[i];return a[0]===b[0]?x===a[0]&&y>Math.min(a[1],b[1])&&y<Math.max(a[1],b[1]):y===a[1]&&x>Math.min(a[0],b[0])&&x<Math.max(a[0],b[0]);}),'A foreign conductor bypasses '+type+' '+branch.ref);}
