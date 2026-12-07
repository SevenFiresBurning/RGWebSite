import {POINTS,scaleFor} from './settings.js';
export function bevelBox(x,y,w,h,bevel=0){const b=Math.min(bevel,w/4,h/4);return [{x:x+b,y},{x:x+w-b,y},{x:x+w,y:y+b},{x:x+w,y:y+h-b},{x:x+w-b,y:y+h},{x:x+b,y:y+h},{x,y:y+h-b},{x,y:y+b}];}
export function measureObjects(field){
 const base=field.getBoundingClientRect(),objects=[];
 for(const host of field.querySelectorAll('[data-object]')){
  const id=host.dataset.object,kind=host.dataset.kind||'game',skin=id==='jukebox'?host.querySelector('.jukebox'):id==='changer'?host.querySelector('.change-cabinet'):host;
  if(!skin)continue;const r=skin.getBoundingClientRect(),x=r.left-base.left-field.clientLeft,y=r.top-base.top-field.clientTop;
  const item={id,kind,points:kind==='game'?(Number(host.dataset.pinballPoints)||POINTS.game):(POINTS[kind]??50),fullCircuit:kind!=='bumper'&&host.dataset.fullCircuit!=='false',bounds:{x,y,width:r.width,height:r.height}};
  if(kind==='bumper')Object.assign(item,{circle:true,x:x+r.width/2,y:y+r.height/2,radius:r.width/2});
  else{const bevel=id==='jukebox'?Math.min(r.width*.18,36):id==='changer'?4:2;item.polygon=bevelBox(x,y,r.width,r.height,bevel);}
  objects.push(item);
 }
 // Keep numerical points separate from polygon vertices for scoring.
 return objects.map(o=>o.circle?o:{...o,scorePoints:o.points,points:o.polygon});
}
export function physicsObjects(measured){return measured.map(o=>o.circle?o:{...o,points:o.scorePoints,vertices:o.points});}

// The resting track uses the same dimensions as the physical perimeter rails.
export function launchTrackPaths(width,height){const right=width-12,s=Math.min(1,width/600),divider=right-Math.max(25,40*scaleFor(width));return `M12 ${height-130*s} V20 H${right-80} A80 80 0 0 1 ${right} 100 V${height-35*s} M${divider} 90 V${height-35*s} H${right}`;}
