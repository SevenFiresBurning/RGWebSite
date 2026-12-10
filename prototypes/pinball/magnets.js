// Flush-mounted rail magnets add bounded repulsion; all original rails stay put.
export const repellingMagnets=[{id:'magnet-left',x:30,y:430,range:85,strength:1400},{id:'magnet-right',x:530,y:430,range:85,strength:1400}];
export function applyRepellingForces(state,dt){
 const b=state.ball;
 for(const magnet of repellingMagnets){
  const dx=b.x-magnet.x,dy=b.y-magnet.y,d=Math.hypot(dx,dy);
  if(b.x>520||d>=magnet.range){state.magnetContacts.delete(magnet.id);continue;}
  const nx=d>1e-6?dx/d:magnet.x<300?1:-1,ny=d>1e-6?dy/d:0;
  const force=magnet.strength*Math.pow(1-d/magnet.range,2);b.vx+=nx*force*dt;b.vy+=ny*force*dt;
  if(!state.magnetContacts.has(magnet.id)){state.magnetContacts.add(magnet.id);state.flashes.set(magnet.id,state.time);state.events.push({type:'magnet',id:magnet.id});}
 }
}
export function drawMagnets(c,state,reduced){
 for(const [index,m] of repellingMagnets.entries()){
  const active=state.time-(state.flashes.get(m.id)??-Infinity)<.35;
  c.save();c.translate(m.x,m.y);if(index)c.scale(-1,1);
  c.fillStyle='#646d66';c.strokeStyle='#b0b6a2';c.lineWidth=1.2;c.beginPath();c.rect(-9,-25,8,50);c.rect(-9,-25,10,10);c.rect(-9,15,10,10);c.fill();c.stroke();
  c.fillStyle='#d1bb8e';c.fillRect(-8,-24,8,8);c.fillStyle='#88a5b5';c.fillRect(-8,16,8,8);
  c.save();if(index)c.scale(-1,1);c.textAlign=index?'right':'left';c.fillStyle='#b5c5c9';c.font='9px ui-monospace';c.fillText('M'+(index+1),index?-9:9,-30);c.restore();
  c.strokeStyle=active?'#b8dce9':'#68828c55';c.lineWidth=active?1.5:.8;
  for(const radius of [24,35,46]){c.beginPath();c.arc(0,0,radius,-.65,.65);c.stroke();}
  c.restore();
 }
}
