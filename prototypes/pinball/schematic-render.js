import {schematicBranches,commonGround,capacitorCircuit,batteryCircuit} from './schematic-config.js';
import {traceSlice} from './schematic-state.js';
const ink='#0d1b25';
function trace(c,points){if(!points.length)return;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
export function symbol(c,[type,x,y,angle],ref,active,color,labels){
 c.save();c.translate(x,y);c.rotate(angle*Math.PI/180);
 // Opaque knockout removes the straight conductor through each symbol.
 c.strokeStyle=ink;c.lineWidth=9;c.beginPath();c.moveTo(-19,0);c.lineTo(19,0);c.stroke();
 c.strokeStyle=active?color:'#6b8897';c.fillStyle=active?color:ink;c.lineWidth=1.5;
 c.beginPath();c.moveTo(-20,0);c.lineTo(-14,0);c.moveTo(14,0);c.lineTo(20,0);c.stroke();
 c.beginPath();
 if(type==='switch'){c.moveTo(-12,0);c.lineTo(12,active?0:-10);}
 if(type==='battery'){c.moveTo(-14,0);c.lineTo(-4,0);c.moveTo(-4,-10);c.lineTo(-4,10);c.moveTo(4,-6);c.lineTo(4,6);c.moveTo(4,0);c.lineTo(14,0);}
 if(type==='coil'){c.moveTo(-14,0);for(let i=0;i<4;i++)c.bezierCurveTo(-14+i*7,-12,-7+i*7,-12,-7+i*7,0);}
 if(type==='resistor'){c.moveTo(-14,0);for(let i=0;i<6;i++)c.lineTo(-10+i*4,i%2?-5:5);c.lineTo(14,0);}
 if(type==='capacitor'){c.moveTo(-14,0);c.lineTo(-4,0);c.moveTo(-4,-10);c.lineTo(-4,10);c.moveTo(4,-10);c.lineTo(4,10);c.moveTo(4,0);c.lineTo(14,0);}
 if(type==='diode'){c.moveTo(-14,0);c.lineTo(-8,0);c.moveTo(-8,-9);c.lineTo(7,0);c.lineTo(-8,9);c.closePath();c.moveTo(7,-10);c.lineTo(7,10);c.moveTo(7,0);c.lineTo(14,0);}
 if(type==='relay'){c.moveTo(-14,0);c.lineTo(-13,0);c.moveTo(13,0);c.lineTo(14,0);c.rect(-13,-9,26,18);c.moveTo(-9,0);c.bezierCurveTo(-5,-10,-1,10,3,0);c.bezierCurveTo(6,-8,9,8,12,0);}
 if(type==='lamp'){c.moveTo(-14,0);c.lineTo(-9,0);c.moveTo(9,0);c.lineTo(14,0);c.moveTo(9,0);c.arc(0,0,9,0,Math.PI*2);c.moveTo(-6,-6);c.lineTo(6,6);c.moveTo(6,-6);c.lineTo(-6,6);if(active){c.save();c.globalAlpha*=.15;c.fill();c.restore();}}
 c.stroke();
 if(type==='switch'){for(const px of [-13,13]){c.beginPath();c.arc(px,0,2,0,Math.PI*2);c.fillStyle=ink;c.fill();c.stroke();}}
 c.restore();
 if(labels){const prefix={battery:'B',coil:'L',switch:'S',resistor:'R',capacitor:'C',diode:'D',relay:'K',lamp:'HL'}[type];c.fillStyle='#82949d';c.font='8px ui-monospace,monospace';c.textAlign='left';c.fillText(prefix+ref,x+12,y-12);}
}
function ground(c,active=false){
 c.save();c.translate(commonGround.x,commonGround.y);c.scale(.5,.5);c.lineWidth=2;c.strokeStyle=active?'#9fcaff':'#7e929d';
 // Exact circle/stem/bar proportions reused from the approved homepage emblem.
 c.beginPath();c.arc(0,0,51,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(0,-39);c.lineTo(0,15);c.moveTo(-35,15);c.lineTo(35,15);c.moveTo(-24,25);c.lineTo(24,25);c.moveTo(-12,35);c.lineTo(12,35);c.stroke();c.restore();
}
export function drawStaticSchematic(c,{magnets=false}={}){
 const base=c.createLinearGradient(0,0,600,1000);base.addColorStop(0,'#122530');base.addColorStop(1,'#09151e');c.fillStyle=base;c.fillRect(0,0,600,1000);
 c.strokeStyle='#9bb3c008';c.lineWidth=1;for(let x=0;x<600;x+=20)trace(c,[[x,0],[x,1000]]);for(let y=0;y<1000;y+=20)trace(c,[[0,y],[600,y]]);
 for(const branch of schematicBranches){c.strokeStyle='#58748688';c.lineWidth=1.2;trace(c,branch.path);for(const item of branch.symbols)symbol(c,item,branch.ref,false,branch.color,true);const [x,y]=branch.path[0];c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.stroke();}
 for(const path of [capacitorCircuit.input,capacitorCircuit.output]){c.strokeStyle='#58748688';c.lineWidth=1.2;trace(c,path);}
 c.fillStyle='#8da7b3';for(const [x,y] of capacitorCircuit.junctions){c.beginPath();c.arc(x,y,2.5,0,Math.PI*2);c.fill();}
 for(const points of [batteryCircuit.positive,batteryCircuit.negative]){c.strokeStyle='#6e879388';c.lineWidth=1.2;trace(c,points);}
 symbol(c,['battery',550,900,90],'1',false,'#a9d9ef',false);
 c.fillStyle='#a6b8be';c.font='9px ui-monospace';c.textAlign='center';c.fillText('V+',550,66);c.fillText('+',550,873);c.fillText('B1',550,928);
 for(const branch of schematicBranches){const [x,y]=branch.path[0];c.fillStyle='#94aab4';c.textAlign='left';c.fillText('V+',x+40,y-20);}
 c.strokeStyle='#7e929d';c.lineWidth=1.2;trace(c,[commonGround.terminal,[commonGround.x,commonGround.y-19.5]]);ground(c);
 c.fillStyle='#728591';c.font='8px ui-monospace,monospace';c.textAlign='left';c.fillText('R&G / SIGNAL & RETURN',205,28);c.fillText('COMMON GROUND',345,976);c.fillText('SCHEMATIC A2C.2',55,965);
}
export function drawEnergizedSchematic(c,states,grounded=false){
 c.save();c.lineCap='round';c.lineJoin='round';
 for(const branch of schematicBranches){const state=states.get(branch.id);if(!state)continue;c.globalAlpha=state.intensity*.65;c.strokeStyle=branch.color;c.lineWidth=2;trace(c,branch.path);
  if(state.progress!==null&&state.progress<1){c.globalAlpha=state.intensity*.95;c.lineWidth=3;trace(c,traceSlice(branch.path,Math.max(0,state.progress-.14),state.progress));}
  c.globalAlpha=state.intensity;for(const item of branch.symbols)symbol(c,item,branch.ref,state.closed,branch.color,false);
 }
 if(grounded){c.globalAlpha=.8;c.strokeStyle='#9fcaff';c.lineWidth=2;trace(c,[commonGround.terminal,[commonGround.x,commonGround.y-19.5]]);ground(c,true);}c.restore();
}
