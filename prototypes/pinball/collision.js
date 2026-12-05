export const dot=(a,b)=>a.x*b.x+a.y*b.y;
export function closestPoint(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;
 const t=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l)):0;
 return {x:a.x+dx*t,y:a.y+dy*t};
}
// Bounded substeps in physics.js limit both ball and moving-tip displacement.
// Response uses contact-point velocity, not an arbitrary flipper boost.
export function capsuleContact(ball,a,b,radius,restitution=.8,motion=null){
 const point=closestPoint(ball,a,b),dx=ball.x-point.x,dy=ball.y-point.y,d=Math.hypot(dx,dy),limit=ball.radius+radius;
 if(d>limit)return null;
 const surface=motion?{x:-motion.omega*(point.y-motion.y),y:motion.omega*(point.x-motion.x)}:{x:0,y:0};
 let nx,ny;
 if(d>1e-8){nx=dx/d;ny=dy/d;}else{const speed=Math.hypot(ball.vx-surface.x,ball.vy-surface.y);nx=speed?-(ball.vx-surface.x)/speed:0;ny=speed?-(ball.vy-surface.y)/speed:-1;}
 const vn=(ball.vx-surface.x)*nx+(ball.vy-surface.y)*ny;
 ball.x+=nx*(limit-d+.03);ball.y+=ny*(limit-d+.03);
 if(vn<0){ball.vx-=(1+restitution)*vn*nx;ball.vy-=(1+restitution)*vn*ny;
  const tx=-ny,ty=nx,tangent=(ball.vx-surface.x)*tx+(ball.vy-surface.y)*ty;
  ball.vx-=tangent*.012*tx;ball.vy-=tangent*.012*ty;
 }
 return {point,nx,ny,approach:Math.max(0,-vn)};
}
export function circleContact(ball,body){return capsuleContact(ball,body,body,body.radius,.86);}
