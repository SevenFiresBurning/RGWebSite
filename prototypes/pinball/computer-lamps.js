// Vintage panel lamps: visual skin only, using existing bumper dimensions.
const lamps={
 'bumper-upper-left':{ref:'R7',dark:'#203441',color:'#82afc7',light:'#d4ebf7'},
 'bumper-upper-right':{ref:'R8',dark:'#203441',color:'#82afc7',light:'#d4ebf7'},
 'bumper-left':{ref:'R1',dark:'#493411',color:'#e5a448',light:'#ffe6a3'},
 'bumper-right':{ref:'R2',dark:'#173b2a',color:'#63bf82',light:'#c2f7b5'},
 'bumper-center':{ref:'R3',dark:'#492020',color:'#ce6654',light:'#ffd1a9'},
 'hat-rack-rhythm':{ref:'R4',dark:'#173b2a',color:'#63bf82',light:'#c2f7b5'},
 'ur-in-trouble':{ref:'R5',dark:'#493411',color:'#e5a448',light:'#ffe6a3'},
 'afterfall':{ref:'R6',dark:'#492020',color:'#ce6654',light:'#ffd1a9'}
};
export function drawComputerLamp(c,body,activation){
 const lamp=lamps[body.id];if(!lamp)return;
 const {x,y,radius:r}=body,on=activation?.intensity||0;
 c.save();
 // Square housings stay inside the approved circular collision footprint.
 const half=r/Math.SQRT2,box=(factor=1)=>c.rect(x-half*factor,y-half*factor,half*2*factor,half*2*factor);
 const rim=c.createLinearGradient(x-r,y-r,x+r,y+r);rim.addColorStop(0,'#9fa69c');rim.addColorStop(.25,'#3d4545');rim.addColorStop(.55,'#1b2428');rim.addColorStop(.8,'#707b77');rim.addColorStop(1,'#333a3c');
 c.fillStyle=rim;c.beginPath();box();c.fill();
 c.strokeStyle='#11191d';c.lineWidth=3;c.beginPath();box(.85);c.stroke();
 const lens=c.createRadialGradient(x-r*.22,y-r*.3,1,x,y,r*.76);
 lens.addColorStop(0,on?lamp.light:lamp.color);lens.addColorStop(.28,on?lamp.color:lamp.dark);lens.addColorStop(1,'#10191a');
 c.fillStyle=lens;c.beginPath();box(.75);c.fill();
 c.save();c.beginPath();box(.72);c.clip();
 c.strokeStyle='#0005';c.lineWidth=1;for(let line=-r;line<r;line+=4){c.beginPath();c.moveTo(x-r,y+line);c.lineTo(x+r,y+line);c.stroke();}c.restore();
 c.strokeStyle=on?lamp.color:'#89958a55';c.lineWidth=1.5;c.beginPath();box(.76);c.stroke();
 c.strokeStyle=on?'#fff2ca99':'#b6c4ba44';c.lineWidth=2;c.beginPath();c.moveTo(x-half*.58,y+half*.4);c.lineTo(x-half*.58,y-half*.58);c.lineTo(x+half*.4,y-half*.58);c.stroke();
 // Engraved panel reference and original point value, not product destinations.
 c.fillStyle='#bac6c8';c.textAlign='center';c.font='10px ui-monospace,monospace';c.fillText(lamp.ref+' · '+body.points,x,y+r+15);
 if(on){c.globalAlpha=on*.16;c.strokeStyle=lamp.color;c.lineWidth=5;c.beginPath();box(1.06);c.stroke();}
 c.restore();
}

export const lampReference=id=>lamps[id]?.ref;
