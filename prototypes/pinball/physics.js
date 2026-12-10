import {accrueCharge} from './capacitor.js';
import {applyRepellingForces} from './magnets.js';
import {FIELD,rails,circles,flipperTip} from './geometry.js';
import {capsuleContact,circleContact,closestPoint} from './collision.js';
import {freshBall,drain} from './state.js';
import {awardContact} from './scoring.js';
export const FIXED_STEP=1/120;
function limitVelocity(ball){const speed=Math.hypot(ball.vx,ball.vy);if(speed>FIELD.maxSpeed){ball.vx*=FIELD.maxSpeed/speed;ball.vy*=FIELD.maxSpeed/speed;}}
function rearm(state){
 for(const body of circles)if(Math.hypot(state.ball.x-body.x,state.ball.y-body.y)>state.ball.radius+body.radius+8)state.armed.set(body.id,true);
 for(const id of ['sling-left','sling-right']){const group=rails.filter(r=>r.id===id);if(group.every(body=>{const p=closestPoint(state.ball,body.a,body.b);return Math.hypot(state.ball.x-p.x,state.ball.y-p.y)>state.ball.radius+body.radius+8;}))state.armed.set(id,true);}
}
export function step(state,input,dt=FIXED_STEP){
 if(!['ready','playing'].includes(state.mode))return;
 if(!(dt>0&&dt<=FIXED_STEP+.000001))throw Error('Physics requires a bounded fixed step');
 state.time+=dt;
 if(state.mode==='playing'||state.capacitorDischarge>=0)accrueCharge(state,dt,state.mode==='playing');
 if(state.mode==='ready'&&input.plunger)state.charge=Math.min(1,state.charge+dt/.95);
 // Displacements stay below half a ball radius, including a moving flipper tip.
 const maxMotion=Math.max(Math.hypot(state.ball.vx,state.ball.vy)+FIELD.gravity*dt,16*120);
 const count=Math.max(1,Math.min(12,Math.ceil(maxMotion*dt/(FIELD.ballRadius*.45))));
 state.microsteps=count;const h=dt/count;
 for(let n=0;n<count;n++){
  for(const f of state.flippers){const target=input[f.id]?f.raised:f.rest,delta=target-f.angle,rate=input[f.id]?16:10,change=Math.sign(delta)*Math.min(Math.abs(delta),rate*h);f.angle+=change;f.omega=change/h;}
  if(state.mode!=='playing')continue;
  const b=state.ball;b.vy+=FIELD.gravity*h;if(state.magnets)applyRepellingForces(state,h);b.vx*=Math.exp(-.045*h);b.vy*=Math.exp(-.045*h);limitVelocity(b);b.x+=b.vx*h;b.y+=b.vy*h;
  rearm(state);
  for(const rail of rails){const hit=capsuleContact(b,rail.a,rail.b,rail.radius,rail.restitution);if(hit&&awardContact(state,rail,hit)){b.vx+=hit.nx*rail.kick;b.vy+=hit.ny*rail.kick;}}
  for(const body of circles){const hit=circleContact(b,body);if(hit&&awardContact(state,body,hit)){b.vx+=hit.nx*body.kick;b.vy+=hit.ny*body.kick;}}
  for(const f of state.flippers){const hit=capsuleContact(b,f,flipperTip(f),f.radius,.8,f);if(hit&&hit.approach>75&&Math.abs(f.omega)>1&&state.time-(state.lastAward.get(f.id)??-Infinity)>.12){state.lastAward.set(f.id,state.time);state.events.push({type:'flipper-hit'});}}
  limitVelocity(b);
  if(b.x>542&&b.y>945&&b.vy>0){state.ball=freshBall();state.mode='ready';state.charge=0;state.message='Back in the launch lane. Hold longer for a stronger launch.';state.events.push({type:'lane-return'});break;}
  if(b.y-b.radius>FIELD.height){drain(state);break;}
 }
}
// Pure bounded clock, also used by deterministic catch-up tests.
export function advance(state,input,elapsed,clock){
 const accepted=Math.max(0,Math.min(.05,elapsed));clock.dropped+=Math.max(0,elapsed-accepted);clock.accumulator+=accepted;
 let steps=0;while(clock.accumulator>=FIXED_STEP&&steps<6){step(state,input);clock.accumulator-=FIXED_STEP;steps++;}
 if(steps===6&&clock.accumulator>=FIXED_STEP){clock.dropped+=clock.accumulator;clock.accumulator=0;}
 return steps;
}
