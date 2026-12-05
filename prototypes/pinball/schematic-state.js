import {CIRCUIT_DURATION,schematicBranches} from './schematic-config.js';
export function createCircuitActivation(branches=schematicBranches){
 const ids=new Set(branches.map(b=>b.id)),hits=new Map();
 return {
  hit(event,time){if(!ids.has(event.id)||!event.points||!['bumper','target'].includes(event.type))return false;hits.set(event.id,time);return true;},
  sample(time,reduced=false){const states=new Map();for(const [id,start] of hits){const age=Math.max(0,time-start);if(age>=CIRCUIT_DURATION){hits.delete(id);continue;}states.set(id,{closed:true,intensity:Math.min(1,(CIRCUIT_DURATION-age)/.3),progress:reduced?null:Math.min(1,age/.65)});}return states;},
  reset(){hits.clear();}
 };
}
// Arc length along actual right-angle conductor segments, not screen-space motion.
export function traceSlice(points,from,to){
 const lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1])),total=lengths.reduce((a,b)=>a+b,0),out=[];
 let distance=0;
 for(let i=0;i<lengths.length;i++){const len=lengths[i],a=Math.max(distance,from*total),b=Math.min(distance+len,to*total);if(b>a){for(const d of [a,b]){const t=(d-distance)/len;out.push([points[i][0]+(points[i+1][0]-points[i][0])*t,points[i][1]+(points[i+1][1]-points[i][1])*t]);}}distance+=len;}
 return out;
}
