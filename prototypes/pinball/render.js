import {drawMagnets} from './magnets.js';
import {drawCapacitor} from './capacitor-render.js';
import {drawComputerLamp} from './computer-lamps.js';
import {drawWoodenSlingshots,drawPersonalBestEffect} from './wooden-slingshots.js';
import {createCircuitActivation} from './schematic-state.js';
import {drawEnergizedSchematic} from './schematic-render.js';
import {FIELD,rails,circles,flipperTip} from './geometry.js';
import {createCircuitBoard} from './playfield-background.js';
export function createRenderer(canvas,{magnets=false}={}){
 const ctx=canvas.getContext('2d'),background=createCircuitBoard({magnets}),circuits=createCircuitActivation();let pixelWidth=0,pixelHeight=0,bestStarted=-Infinity,launched=-Infinity,capacitorLevel=0,renderTime=0,lastDrain=-Infinity;
 function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(w!==pixelWidth||h!==pixelHeight){pixelWidth=canvas.width=w;pixelHeight=canvas.height=h;}}
 function draw(state,paused,reduced){
  resize();ctx.setTransform(canvas.width/FIELD.width,0,0,canvas.height/FIELD.height,0,0);ctx.clearRect(0,0,600,1000);
  if(state.mode==='over')circuits.reset();
  ctx.drawImage(background,0,0);const circuitStates=circuits.sample(state.time,reduced);drawEnergizedSchematic(ctx,circuitStates,(state.capacitorDischarge>=.8)||(state.time-lastDrain>=0&&state.time-lastDrain<.65));
  ctx.strokeStyle='#344459';ctx.lineWidth=1;ctx.strokeRect(17,9,566,980);
  capacitorLevel=drawCapacitor(ctx,state,reduced,launched,capacitorLevel,Math.max(0,state.time-renderTime));renderTime=state.time;
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const rail of rails){if(rail.kind==='sling')continue;ctx.strokeStyle='#8b9bae';ctx.lineWidth=rail.radius*2;ctx.beginPath();ctx.moveTo(rail.a.x,rail.a.y);ctx.lineTo(rail.b.x,rail.b.y);ctx.stroke();}
  if(state.magnets)drawMagnets(ctx,state,reduced);drawWoodenSlingshots(ctx);drawPersonalBestEffect(ctx,state.time-bestStarted,reduced);
  for(const body of circles)drawComputerLamp(ctx,body,circuitStates.get(body.id));
  for(const f of state.flippers){const tip=flipperTip(f),metal=ctx.createLinearGradient(f.x,f.y-12,f.x,f.y+12);metal.addColorStop(0,'#c8d6e7');metal.addColorStop(.4,'#7fa9ee');metal.addColorStop(1,'#354d70');ctx.lineWidth=f.radius*2;ctx.strokeStyle=metal;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(tip.x,tip.y);ctx.stroke();ctx.fillStyle='#0e1622';ctx.beginPath();ctx.arc(f.x,f.y,7,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle='#c4ad80';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(550,970);ctx.lineTo(550,950+state.charge*18);ctx.stroke();ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(538,950+state.charge*18);ctx.lineTo(562,950+state.charge*18);ctx.stroke();

  if(state.mode==='playing'||state.mode==='ready'){const b=state.ball,steel=ctx.createRadialGradient(b.x-3,b.y-4,1,b.x,b.y,b.radius);steel.addColorStop(0,'#ffffff');steel.addColorStop(.3,'#d6e0ed');steel.addColorStop(.7,'#78899f');steel.addColorStop(1,'#263749');ctx.beginPath();ctx.arc(b.x,b.y,b.radius,0,Math.PI*2);ctx.fillStyle=steel;ctx.fill();}
  if(paused||state.mode==='over'){ctx.fillStyle='#060b13c9';ctx.fillRect(35,365,490,200);ctx.fillStyle='#edf2fa';ctx.font='600 32px system-ui';ctx.fillText(paused?'PAUSED':'GAME OVER',280,442);ctx.font='18px system-ui';ctx.fillText(paused?'Choose Resume to continue.':'Final score: '+state.score.toLocaleString(),280,485);}
 }
 return {draw,resize,hit:(event,time)=>{if(event.type==='launch')launched=time;if(event.type==='drain'||event.type==='capacitor-bonus')lastDrain=time;circuits.hit(event,time);},celebrate:time=>{bestStarted=time;},clearCelebration:()=>{bestStarted=-Infinity;},reset:()=>{circuits.reset();bestStarted=-Infinity;launched=-Infinity;capacitorLevel=0;renderTime=0;lastDrain=-Infinity;}};
}
