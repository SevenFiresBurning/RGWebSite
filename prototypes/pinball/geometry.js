export const FIELD={width:600,height:1000,ballRadius:10,gravity:1180,maxSpeed:1850};
const line=(id,ax,ay,bx,by,extra={})=>({id,a:{x:ax,y:ay},b:{x:bx,y:by},radius:3,restitution:.78,...extra});
export const rails=[];
// A segmented circular roof gives a continuous, curved launch return.
for(let i=0;i<32;i++){
 const a=Math.PI+i*Math.PI/32,b=Math.PI+(i+1)*Math.PI/32;
 rails.push(line('roof-'+i,300+270*Math.cos(a),280+270*Math.sin(a),300+270*Math.cos(b),280+270*Math.sin(b)));
}
rails.push(line('left-wall',30,280,30,840),line('right-wall',570,280,570,975),line('launch-divider',530,300,530,975),line('launch-floor',530,975,570,975));
rails.push(line('left-guide-a',30,800,95,835,{radius:12}),line('left-guide-b',95,835,170,855,{radius:12}),line('right-guide-a',517,800,495,835,{radius:12}),line('right-guide-b',495,835,430,855,{radius:12}));
rails.push(line('left-outlane',30,840,118,970),line('right-outlane',530,840,482,970));
export const slings=[
 {id:'sling-left',points:[{x:82,y:685},{x:155,y:760},{x:105,y:795}]},
 {id:'sling-right',points:[{x:518,y:685},{x:445,y:760},{x:495,y:795}]}
];
for(const sling of slings)for(let i=0;i<3;i++){
 const a=sling.points[i],b=sling.points[(i+1)%3];
 rails.push(line(sling.id,a.x,a.y,b.x,b.y,{restitution:.83,kick:150,points:25,kind:'sling'}));
}
export const circles=[
 {id:'bumper-upper-left',x:140,y:175,radius:20,points:50,kick:170,kind:'bumper'},
 {id:'bumper-upper-right',x:450,y:225,radius:20,points:50,kick:170,kind:'bumper'},
 {id:'bumper-left',x:200,y:295,radius:34,points:100,kick:220,kind:'bumper'},
 {id:'bumper-right',x:390,y:315,radius:34,points:100,kick:220,kind:'bumper'},
 {id:'bumper-center',x:300,y:445,radius:39,points:150,kick:240,kind:'bumper'},
 {id:'hat-rack-rhythm',x:132,y:510,radius:25,points:250,kick:130,kind:'target',label:'HAT'},
 {id:'ur-in-trouble',x:465,y:540,radius:25,points:250,kick:130,kind:'target',label:'UR'},
 {id:'afterfall',x:300,y:625,radius:25,points:250,kick:130,kind:'target',label:'AF'}
];
export const flipperSpecs=[
 {id:'left',x:170,y:855,length:110,radius:12,rest:.35,raised:-.48},
 {id:'right',x:430,y:855,length:110,radius:12,rest:Math.PI-.35,raised:Math.PI+.48}
];
export function flipperTip(f){return {x:f.x+f.length*Math.cos(f.angle),y:f.y+f.length*Math.sin(f.angle)};}
