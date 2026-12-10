import {FIELD,flipperSpecs} from './geometry.js';
export function freshBall(){return {x:550,y:936,vx:0,vy:0,radius:FIELD.ballRadius};}
export function createState({magnets=false}={}){return {magnets,magnetContacts:new Set(),capacitorCharge:0,capacitorElapsed:0,capacitorDischarge:-1,capacitorCycles:0,scoreMultiplier:1,activePlayTime:0,mode:'ready',score:0,ballsRemaining:3,ball:freshBall(),charge:0,time:0,flippers:flipperSpecs.map(f=>({...f,angle:f.rest,omega:0})),unlocked:new Set(),armed:new Map(),lastAward:new Map(),flashes:new Map(),events:[],message:'Ball 1 ready. Hold the plunger, then release.',microsteps:0};}
export function launch(state,strength=state.charge){
 if(state.mode!=='ready'||state.ballsRemaining<=0)return false;
 const tension=Math.max(0,Math.min(1,strength));
 state.ball=freshBall();state.ball.vy=-(900+900*tension);state.mode='playing';state.charge=0;
 state.events.push({type:'launch',strength:tension});state.message='Keep the ball in play.';return true;
}
export function drain(state){
 if(state.mode!=='playing')return;
 state.ballsRemaining--;state.charge=0;state.events.push({type:'drain'});
 if(!state.ballsRemaining){state.mode='over';state.message='Game over. Restart for another three balls.';state.events.push({type:'gameover'});}
 else{state.ball=freshBall();state.mode='ready';state.armed.clear();state.message=`Ball ${4-state.ballsRemaining} ready. Hold and release the plunger.`;}
}
