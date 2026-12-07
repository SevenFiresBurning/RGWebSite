import {SETTINGS,POINTS,scaleFor,launchSpeed} from './settings.js';
import {capsuleContact,closestPoint} from '../../../prototypes/pinball/collision.js';
export function createWorld(width,height,objects=[]){
 const scale=scaleFor(width),s=Math.min(1,width/600),tx=x=>width/2+(x-300)*s,ty=y=>height+(y-1000)*s;
 const line=(id,ax,ay,bx,by,kind='rail')=>({id,a:{x:ax,y:ay},b:{x:bx,y:by},radius:2*scale,kind,points:POINTS[kind],kick:kind==='sling'?SETTINGS.slingshotKick*scale:0});
 const lane=Math.max(25,40*scale),left=12,right=width-12,top=20,divider=right-lane;
 const rails=[line('rail-left',left,top,left,height-130*s),line('rail-right',right,100,right,height-35*s),line('rail-top',left,top,right-80,top),line('lane-divider',divider,90,divider,height-35*s),line('lane-floor',divider,height-35*s,right,height-35*s)];
 for(let i=0;i<20;i++){const a=-Math.PI/2+i*Math.PI/40,b=-Math.PI/2+(i+1)*Math.PI/40;rails.push(line('rail-roof',right-80+80*Math.cos(a),100+80*Math.sin(a),right-80+80*Math.cos(b),100+80*Math.sin(b)));}
 rails.push(line('guide-left',left,height-180*s,tx(170),ty(855)),line('guide-right',divider,height-180*s,tx(430),ty(855)));
 const slings=[{id:'sling-left',points:[{x:82,y:685},{x:155,y:760},{x:105,y:795}]},{id:'sling-right',points:[{x:518,y:685},{x:445,y:760},{x:495,y:795}]}].map(o=>({...o,points:o.points.map(p=>({x:tx(p.x),y:ty(p.y)}))}));
 for(const sling of slings)for(let i=0;i<3;i++){const a=sling.points[i],b=sling.points[(i+1)%3];rails.push(line(sling.id,a.x,a.y,b.x,b.y,'sling'));}
 const flippers=[{id:'left',x:tx(170),y:ty(855),rest:.35,raised:-.48},{id:'right',x:tx(430),y:ty(855),rest:Math.PI-.35,raised:Math.PI+.48}].map(f=>({...f,length:110*s,radius:12*s}));
 const world={width,height,objects,rails,slings,flippers,scale,s,gravity:SETTINGS.gravity*scale,ballRadius:Math.max(5,9*scale),laneX:(divider+right)/2,laneDivider:divider,spawnY:height-75*s,targets:objects.filter(o=>o.fullCircuit).map(o=>o.id)};world.maxSpeed=launchSpeed(world)*1.35;return world;
}
export function createRun(world){return {mode:'ready',time:0,score:0,balls:3,charge:0,ball:{x:world.laneX,y:world.spawnY,vx:0,vy:0,radius:world.ballRadius},flippers:world.flippers.map(f=>({...f,angle:f.rest,omega:0})),contacts:new Set(),awards:new Map(),lit:new Set(),combo:1,lastHit:-Infinity,lastId:null,fullAwarded:false,events:[],trappedTime:0,recoveries:0};}
export function launch(run,world,strength=1){if(run.mode!=='ready')return false;run.mode='playing';run.ball={x:world.laneX,y:world.spawnY,vx:0,vy:-launchSpeed(world)*(.82+.18*Math.max(0,Math.min(1,strength))),radius:world.ballRadius};run.charge=0;run.trappedTime=0;run.events.push({type:'launch'});return true;}
export function drain(run,world){if(run.mode!=='playing')return;run.balls--;run.charge=0;run.contacts.clear();run.lit.clear();run.combo=1;run.lastHit=-Infinity;run.fullAwarded=false;run.events.push({type:'drain'});if(!run.balls){run.mode='over';run.events.push({type:'gameover'});}else{run.mode='ready';run.ball={x:world.laneX,y:world.spawnY,vx:0,vy:0,radius:world.ballRadius};}}
export function award(run,world,body,approach){
 if(approach<SETTINGS.minimumApproach*world.scale||run.contacts.has(body.id)||run.time-(run.awards.get(body.id)??-Infinity)<SETTINGS.contactCooldown)return false;
 run.contacts.add(body.id);run.awards.set(body.id,run.time);
 run.combo=run.time-run.lastHit<=SETTINGS.comboWindow&&run.lastId!==body.id?Math.min(SETTINGS.maximumCombo,run.combo+1):1;run.lastHit=run.time;run.lastId=body.id;const points=body.points*run.combo;run.score+=points;
 if(body.fullCircuit)run.lit.add(body.id);run.events.push({type:body.kind||'target',id:body.id,points,combo:run.combo});
 if(!run.fullAwarded&&world.targets.length&&world.targets.every(id=>run.lit.has(id))){run.fullAwarded=true;run.score+=SETTINGS.fullCircuitBonus;run.events.push({type:'full-circuit',points:SETTINGS.fullCircuitBonus});}return true;
}
export function polygonDistance(ball,points){let best=Infinity;for(let i=0;i<points.length;i++){const p=closestPoint(ball,points[i],points[(i+1)%points.length]);best=Math.min(best,Math.hypot(ball.x-p.x,ball.y-p.y));}return best;}
function inside(p,points){let hit=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;}return hit;}
function hitPolygon(ball,body,world){
 let nearest=null,distance=Infinity;
 for(let i=0;i<body.vertices.length;i++){const a=body.vertices[i],b=body.vertices[(i+1)%body.vertices.length],point=closestPoint(ball,a,b),d=Math.hypot(ball.x-point.x,ball.y-point.y);if(d<distance){distance=d;nearest={a,b,point};}}
 const embedded=inside(ball,body.vertices);if(!embedded&&distance>ball.radius)return null;
 // Resolve one closest face per object, never several competing corner impulses.
 if(embedded){const dx=nearest.b.x-nearest.a.x,dy=nearest.b.y-nearest.a.y,length=Math.hypot(dx,dy);ball.x=nearest.point.x+dy/length*(ball.radius-.01);ball.y=nearest.point.y-dx/length*(ball.radius-.01);}
 const topFace=nearest.a.y===nearest.b.y&&nearest.a.y<=(body.vertices[0].y+.1);
 const hit=capsuleContact(ball,nearest.a,nearest.b,0,topFace?SETTINGS.cardTopRestitution:SETTINGS.cardRestitution);
 if(!hit)return null;
 if(hit.ny>.5)ball.vy=Math.min(ball.vy,SETTINGS.cardUndersideSpeed*world.scale);
 if(hit.ny<-.7){
  // Slightly biased roll-off prevents flat card roofs becoming repeated bounce shelves.
  const direction=body.id==='ur-in-trouble'?1:body.id==='urin-trouble-christmas-caper'?-1:Math.sign(ball.vx)||(ball.x<(body.vertices[0].x+body.vertices[2].x)/2?-1:1);
  ball.vx=direction*Math.max(Math.abs(ball.vx),SETTINGS.cardTopTravelSpeed*world.scale);
 }
 return hit;
}
export function step(run,world,input,dt=SETTINGS.fixedStep){
 if(!(dt>0&&dt<=SETTINGS.fixedStep+.000001))throw Error('Bounded fixed step required');if(!['ready','playing'].includes(run.mode))return;run.time+=dt;if(run.time-run.lastHit>SETTINGS.comboWindow)run.combo=1;if(run.mode==='ready'&&input.plunger)run.charge=Math.min(1,run.charge+dt/.9);
 const b=run.ball,count=Math.min(SETTINGS.maxSubsteps,Math.max(1,Math.ceil((Math.hypot(b.vx,b.vy)+Math.max(2500*world.scale,SETTINGS.flipperRise*Math.max(...world.flippers.map(f=>f.length))))*dt/(b.radius*.45)))),h=dt/count;
 for(let n=0;n<count;n++){
  for(const f of run.flippers){
   const target=input[f.id]?f.raised:f.rest,delta=target-f.angle,rate=input[f.id]?SETTINGS.flipperRise:SETTINGS.flipperReturn;
   const desired=Math.sign(delta)*Math.min(rate,Math.sqrt(2*SETTINGS.flipperAcceleration*Math.abs(delta)));
   const velocity=f.omega+Math.max(-SETTINGS.flipperAcceleration*h,Math.min(SETTINGS.flipperAcceleration*h,desired-f.omega));
   const next=Math.max(Math.min(f.rest,f.raised),Math.min(Math.max(f.rest,f.raised),f.angle+velocity*h));
   const change=Math.sign(velocity)===Math.sign(delta)&&Math.abs(next-f.angle)>Math.abs(delta)?delta:next-f.angle;
   f.angle+=change;f.omega=change/h;
  }
  if(run.mode!=='playing')continue;b.vy+=world.gravity*h;b.vx*=Math.exp(-SETTINGS.drag*h);b.vy*=Math.exp(-SETTINGS.drag*h);const speed=Math.hypot(b.vx,b.vy);if(speed>world.maxSpeed){b.vx*=world.maxSpeed/speed;b.vy*=world.maxSpeed/speed;}b.x+=b.vx*h;b.y+=b.vy*h;
  // Rearm only after leaving every surface sharing the scoring identity.
  for(const id of run.contacts){const obj=world.objects.find(o=>o.id===id),flipper=run.flippers.find(f=>f.id===id),segments=world.rails.filter(r=>r.id===id);const separated=flipper?(()=>{const tip={x:flipper.x+flipper.length*Math.cos(flipper.angle),y:flipper.y+flipper.length*Math.sin(flipper.angle)},p=closestPoint(b,flipper,tip);return Math.hypot(b.x-p.x,b.y-p.y)>b.radius+flipper.radius+5;})():obj?(obj.circle?Math.hypot(b.x-obj.x,b.y-obj.y)>b.radius+obj.radius+5:!inside(b,obj.vertices)&&polygonDistance(b,obj.vertices)>b.radius+5):segments.every(r=>{const p=closestPoint(b,r.a,r.b);return Math.hypot(b.x-p.x,b.y-p.y)>b.radius+r.radius+5;});if(separated)run.contacts.delete(id);}
  for(const rail of world.rails){
   if(rail.id==='guide-left'||rail.id==='guide-right'){const f=run.flippers.find(f=>rail.id==='guide-'+f.id);if(Math.hypot(b.x-f.x,b.y-f.y)<f.radius+b.radius+4*world.scale)continue;}
   const hit=capsuleContact(b,rail.a,rail.b,rail.radius,SETTINGS.restitution);if(hit&&award(run,world,rail,hit.approach)&&rail.kick){b.vx+=hit.nx*rail.kick;b.vy+=hit.ny*rail.kick;}}
  for(const obj of world.objects){const hit=obj.circle?capsuleContact(b,obj,obj,obj.radius,.88):hitPolygon(b,obj,world);if(hit&&award(run,world,obj,hit.approach)){const kick=(obj.circle?SETTINGS.bumperKick:0)*world.scale;b.vx+=hit.nx*kick;b.vy+=hit.ny*kick;}}
  for(const f of run.flippers){
   const sign=f.id==='left'?1:-1,up={x:Math.sin(f.angle)*sign,y:-Math.cos(f.angle)*sign};
   // Once a falling ball is below the blade it must drain, not hook onto its underside.
   if(b.vy>=0&&(b.x-f.x)*up.x+(b.y-f.y)*up.y < -b.radius*.25)continue;
   const tip={x:f.x+f.length*Math.cos(f.angle),y:f.y+f.length*Math.sin(f.angle)},hit=capsuleContact(b,f,tip,f.radius,SETTINGS.flipperRestitution,f);
   if(hit&&!input[f.id]&&hit.ny<-.25&&Math.hypot(hit.point.x-f.x,hit.point.y-f.y)<f.radius+b.radius&&Math.abs(b.vx)<SETTINGS.hingeRollSpeed*world.scale)b.vx=sign*SETTINGS.hingeRollSpeed*world.scale;
   if(hit&&hit.approach>30&&input[f.id]&&Math.abs(f.omega)>1){award(run,world,{id:f.id,kind:'flipper-hit',points:POINTS.flipper},hit.approach);/* Moving-surface response supplies the impulse; scoring never changes its strength. */}}
  const reboundSpeed=Math.hypot(b.vx,b.vy);if(reboundSpeed>world.maxSpeed){b.vx*=world.maxSpeed/reboundSpeed;b.vy*=world.maxSpeed/reboundSpeed;}
  if(b.y-b.radius>world.height){drain(run,world);break;}
  if(b.x>world.laneDivider+b.radius&&b.y>world.spawnY+5*world.scale&&b.vy>0){run.mode='ready';run.charge=0;b.x=world.laneX;b.y=world.spawnY;b.vx=b.vy=0;run.events.push({type:'lane-return'});break;}
 }
 if(run.mode==='playing'){const still=Math.hypot(b.vx,b.vy)<22*world.scale;run.trappedTime=still?run.trappedTime+dt:0;if(run.trappedTime>2.5){run.trappedTime=0;run.recoveries++;b.vx=(b.x<world.width/2?1:-1)*180*world.scale;b.vy=-280*world.scale;run.events.push({type:'recovery'});}}
}
export function advance(run,world,input,elapsed,clock){const accepted=Math.max(0,Math.min(SETTINGS.maxStep,elapsed));clock.dropped+=(elapsed-accepted);clock.accumulator+=accepted;let steps=0;while(clock.accumulator>=SETTINGS.fixedStep&&steps<6){step(run,world,input);clock.accumulator-=SETTINGS.fixedStep;steps++;}if(steps===6&&clock.accumulator>=SETTINGS.fixedStep){clock.dropped+=clock.accumulator;clock.accumulator=0;}return steps;}
export function cameraTarget(ball,viewport,fieldTop,fieldHeight,documentHeight,current,dt,reduced=false){
 const usable=viewport.height-viewport.top-viewport.bottom,screen=fieldTop+ball.y-current;
 if(screen>viewport.top+usable*.32&&screen<viewport.top+usable*.68)return current;
 const anticipation=Math.max(-usable*.2,Math.min(usable*.2,ball.vy*SETTINGS.cameraLookAhead));
 const target=Math.max(0,Math.min(documentHeight-viewport.height,fieldTop+ball.y+anticipation-(viewport.top+usable*.52)));
 const emergency=screen<viewport.top+28||screen>viewport.height-viewport.bottom-28;
 return reduced||emergency?target:current+(target-current)*(1-Math.exp(-SETTINGS.cameraSmoothing*dt));
}
