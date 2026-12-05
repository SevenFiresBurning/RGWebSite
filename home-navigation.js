(() => {
 'use strict';
 const stage=document.querySelector('.home-navigation-stage');if(!stage)return;
 const logo=stage.querySelector('.home-original-logo'),svg=stage.querySelector('.home-energy'),group=svg.querySelector('g'),links=[...stage.querySelectorAll('[data-home-destination]')];
 const ns='http://www.w3.org/2000/svg',paths=new Map(),feed=document.createElementNS(ns,'g');feed.setAttribute('class','home-energy-feed');for(const cls of ['home-feed-trace','home-feed-pulse']){const p=document.createElementNS(ns,'path');p.setAttribute('class',cls);p.setAttribute('pathLength','1');feed.append(p);}group.append(feed);let active=null,frame;
 for(const link of links){const g=document.createElementNS(ns,'g');for(const cls of ['home-energy-trace','home-energy-pulse']){const p=document.createElementNS(ns,'path');p.setAttribute('class',cls);p.setAttribute('pathLength','1');g.append(p);}group.append(g);paths.set(link,g);}
 function draw(){const box=stage.getBoundingClientRect(),r=logo.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);const start={x:r.left-box.left+r.width*.5,y:r.top-box.top+r.height*(106/110)},lane=stage.querySelector('.home-professional').getBoundingClientRect().top-box.top-28;for(const p of feed.children)p.setAttribute('d',`M${start.x} ${start.y} V${lane}`);for(const link of links){const t=link.getBoundingClientRect(),x=t.left-box.left+t.width*.5,y=t.top-box.top;let d;if(link.closest('.home-professional')){d=`M${start.x} ${lane} H${x} V${y}`;}else{const endY=t.top-box.top-12;d=`M${start.x} ${lane} V${endY} H${x} V${t.top-box.top}`;}for(const p of paths.get(link).children)p.setAttribute('d',d);}}
 function circleCurrent(){logo.classList.remove('is-orbiting');void logo.getBoundingClientRect();logo.classList.add('is-orbiting');}
 logo.querySelector('.home-ground-current').addEventListener('animationend',()=>logo.classList.remove('is-orbiting'));
 logo.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')circleCurrent();});
 function activate(link){if(active===link)return;deactivate();active=link;circleCurrent();paths.get(link).classList.add('is-active','is-charged');feed.classList.add('is-active','is-charged');link.classList.add('is-energized');logo.classList.add('is-energized');}
 function deactivate(){if(active){paths.get(active).classList.remove('is-active');active.classList.remove('is-energized');}active=null;feed.classList.remove('is-active');logo.classList.remove('is-energized');}
 for(const link of links){link.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')activate(link);});link.addEventListener('pointerleave',()=>{if(document.activeElement!==link)deactivate();});link.addEventListener('focus',()=>activate(link));link.addEventListener('blur',()=>{if(!link.matches(':hover'))deactivate();});}
 new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);}).observe(stage);document.fonts?.ready.then(draw);draw();
 const support=document.querySelector('.support-panel');if(!support)return;const details=[...support.querySelectorAll('details')];
 for(const detail of details)detail.addEventListener('toggle',()=>{if(detail.open)for(const other of details)if(other!==detail)other.open=false;});
 document.addEventListener('pointerdown',event=>{if(!support.contains(event.target))for(const detail of details)detail.open=false;});
 support.addEventListener('keydown',event=>{if(event.key==='Escape'){const opened=details.find(d=>d.open);if(opened){opened.open=false;opened.querySelector('summary').focus();event.preventDefault();}}});
})();
