import {slings} from './geometry.js';
export const BEST_EFFECT_SECONDS=1.8;
export const woodBlocks=slings.map((s,index)=>{
 const center=s.points.reduce((p,v)=>({x:p.x+v.x/3,y:p.y+v.y/3}),{x:0,y:0});
 const screws=s.points.map(p=>({x:p.x*.75+center.x*.25,y:p.y*.75+center.y*.25}));
 const top=screws[0],lower=screws[2];
 return {...s,index,screws,leads:index===0?[[[95,640],[95,665],[top.x,665],[top.x,top.y]],[[80,800],[lower.x,800],[lower.x,lower.y]]]:[[[505,640],[505,665],[top.x,665],[top.x,top.y]],[[548,820],[lower.x,820],[lower.x,lower.y]]]};
});
function polygon(c,points,dx=0,dy=0){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x+dx,p.y+dy):c.moveTo(p.x+dx,p.y+dy));c.closePath();}
function trace(c,points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
export function drawWoodenSlingshots(c){
 for(const block of woodBlocks){
  c.save();c.strokeStyle='#657d87';c.lineWidth=1.2;block.leads.forEach(p=>trace(c,p));
  polygon(c,block.points,3,6);c.fillStyle='#020607aa';c.fill();
  polygon(c,block.points,2,4);c.fillStyle='#493321';c.fill();c.strokeStyle='#30271f';c.lineWidth=2;c.stroke();
  polygon(c,block.points);const wood=c.createLinearGradient(block.points[0].x,685,block.points[1].x,800);wood.addColorStop(0,'#a17d51');wood.addColorStop(.48,'#80613f');wood.addColorStop(1,'#b18b59');c.fillStyle=wood;c.fill();
  c.save();c.clip();
  // Deterministic grain follows the cut; source shapes and collision rails stay put.
  for(let i=0;i<23;i++){const y=680+i*6,origin=block.index?420:60;c.strokeStyle=i%3?'#35291d50':'#dbc09242';c.lineWidth=i%4===0?1.2:.55;c.beginPath();c.moveTo(origin,y);c.bezierCurveTo(origin+65,y-5,origin+70,y+7,origin+120,y+2);c.stroke();}
  c.strokeStyle='#d0b38455';c.lineWidth=.65;for(let i=0;i<7;i++){const y=715+i*10;trace(c,[[block.points[0].x+7,y],[block.points[0].x+16,y-2]]);}
  c.restore();polygon(c,block.points);c.strokeStyle='#d3b784';c.lineWidth=1.1;c.stroke();
  c.setLineDash([3,14,2,21]);c.strokeStyle='#59442e';c.lineWidth=1.5;c.stroke();c.setLineDash([]);
  for(const screw of block.screws){
   c.beginPath();c.arc(screw.x+.8,screw.y+1,5.5,0,Math.PI*2);c.fillStyle='#241e17';c.fill();
   const metal=c.createLinearGradient(screw.x-4,screw.y-4,screw.x+4,screw.y+4);metal.addColorStop(0,'#d0d0bd');metal.addColorStop(.45,'#8c9692');metal.addColorStop(1,'#4b5657');c.beginPath();c.arc(screw.x,screw.y,4.6,0,Math.PI*2);c.fillStyle=metal;c.fill();c.strokeStyle='#3c4544';c.lineWidth=.7;c.stroke();
   c.strokeStyle='#202a2c';c.lineWidth=1.2;trace(c,[[screw.x-2.7,screw.y+1.8],[screw.x+2.7,screw.y-1.8]]);
  }c.restore();
 }
}
export function drawPersonalBestEffect(c,age,reduced=false){
 if(age<0||age>=BEST_EFFECT_SECONDS)return;
 const intensity=Math.min(1,(BEST_EFFECT_SECONDS-age)/.55);
 c.save();c.globalAlpha=intensity*.8;c.strokeStyle='#9bd3ed';c.lineWidth=2;
 for(const block of woodBlocks){block.leads.forEach(p=>trace(c,p));
  for(const [i,screw] of block.screws.entries()){
   c.beginPath();c.arc(screw.x,screw.y,6.5,0,Math.PI*2);c.stroke();
   if(!reduced&&age<.65){
    c.globalAlpha=intensity*(1-age/.65);c.lineWidth=1.2;
    for(let ray=0;ray<5;ray++){const a=ray*Math.PI*2/5+i*.7,reach=8+3*Math.sin(age*13+ray);trace(c,[[screw.x+Math.cos(a)*5,screw.y+Math.sin(a)*5],[screw.x+Math.cos(a+.12)*reach,screw.y+Math.sin(a+.12)*reach],[screw.x+Math.cos(a)* (reach+3),screw.y+Math.sin(a)*(reach+3)]]);}
    c.globalAlpha=intensity*.8;c.lineWidth=2;
   }
  }
 }c.restore();
}
