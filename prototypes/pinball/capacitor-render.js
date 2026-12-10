import {CAPACITOR} from './capacitor.js';
import {schematicBranches,capacitorCircuit,capacitorBody} from './schematic-config.js';
import {traceSlice} from './schematic-state.js';
function trace(c,points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
export function drawCapacitor(c,state,reduced,launched,previousLevel=0,dt=0){
 const {x,y,width:w,height:h,positive,negative}=capacitorBody,top=y-h/2,bottom=y+h/2,discharging=state.capacitorDischarge>=0,target=state.capacitorCharge;
 const level=reduced||discharging?target:previousLevel+(target-previousLevel)*(1-Math.exp(-10*dt));c.save();
 for(const branch of schematicBranches){const age=state.time-(state.flashes.get(branch.id)??-Infinity);if(age<0||age>=.8)continue;const path=[...branch.path,...capacitorCircuit.input.slice(1)],points=reduced?path:traceSlice(path,Math.max(0,age/.8-.05),age/.8);c.strokeStyle='#a8dfff';c.globalAlpha=.55;c.lineWidth=2;trace(c,points);c.globalAlpha=1;}
 if(discharging){c.strokeStyle='#bce8ff';c.lineWidth=2.4;c.globalAlpha=reduced?.5:.8;const progress=state.capacitorDischarge/CAPACITOR.dischargeSeconds;trace(c,reduced?capacitorCircuit.output:traceSlice(capacitorCircuit.output,Math.max(0,progress-.12),progress));c.globalAlpha=1;}
 // Radial electrolytic body: metal top, polarity stripe and two bottom leads.
 c.strokeStyle='#9caea8';c.lineWidth=3;trace(c,[[positive[0],bottom-2],positive]);trace(c,[[negative[0],bottom-2],negative]);
 const shell=c.createLinearGradient(x-w/2,0,x+w/2,0);shell.addColorStop(0,'#172b34');shell.addColorStop(.25,'#49616a');shell.addColorStop(.65,'#263e48');shell.addColorStop(1,'#0e242e');
 c.beginPath();c.roundRect(x-w/2,top+8,w,h-8,9);c.fillStyle=shell;c.fill();c.save();c.clip();c.globalAlpha=.7;c.fillStyle='#aacfdc';c.fillRect(x-w/2,bottom-level*(h-12),w,level*(h-12));c.globalAlpha=1;
 if(level>0){c.strokeStyle='#e2f6ff';c.lineWidth=1.5;trace(c,[[x-w/2,bottom-level*(h-12)],[x+w/2,bottom-level*(h-12)]]);}c.restore();
 c.strokeStyle=discharging?'#c5eeff':'#91a9ad';c.lineWidth=2;c.beginPath();c.roundRect(x-w/2,top+8,w,h-8,9);c.stroke();
 c.fillStyle='#899b9b';c.beginPath();c.ellipse(x,top+8,w/2,8,0,0,Math.PI*2);c.fill();c.strokeStyle='#c2cdbe';c.stroke();c.strokeStyle='#4d6061';c.lineWidth=1;trace(c,[[x-12,top+5],[x+12,top+11]]);trace(c,[[x-12,top+11],[x+12,top+5]]);
 c.fillStyle='#a8b8ab66';c.fillRect(x+w/2-13,top+17,9,h-24);c.fillStyle='#152c34';c.textAlign='center';c.font='bold 12px ui-monospace';for(let yy=top+31;yy<bottom-5;yy+=20)c.fillText('−',x+w/2-8,yy);
 c.fillStyle='#0b202abb';c.fillRect(x-30,y-34,59,73);c.fillStyle='#e0edf1';c.font='bold 15px ui-monospace';c.fillText('C1',x,y-17);c.font='10px ui-monospace';c.fillText('CAPACITOR',x,y);c.fillText(discharging?'TO GROUND':'120s CYCLE',x,y+16);c.font='bold 15px ui-monospace';c.fillText(Math.floor(target*100)+'%',x,y+34);
 c.fillStyle='#becfcf';c.font='10px ui-monospace';c.fillText('+',positive[0]-9,positive[1]-3);c.fillText('−',negative[0]+9,negative[1]-3);
 c.fillStyle=state.scoreMultiplier===2?'#c0e7fb':'#8ba5b2';c.font='bold 13px ui-monospace';c.fillText(state.scoreMultiplier===2?'2× ACTIVE':'2× WHEN CHARGED',x,286);
 c.restore();return level;
}
