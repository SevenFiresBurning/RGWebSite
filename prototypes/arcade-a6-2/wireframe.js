import '/web-development/arcade/development-popup.js';
const field=document.querySelector('#review-field'),manifest=await(await fetch('/web-development/arcade/games.json')).json();
const source=new DOMParser().parseFromString(await(await fetch('/web-development/built-by-rg/arcade/')).text(),'text/html');
const directory=[...source.querySelectorAll('.arcade-directory .gallery-card')];
for(let i=0;i<manifest.games.length;i++){const game=manifest.games[i],card=directory[i];card.dataset.object=game.id;card.dataset.collision=game.title+' · '+game.pinball.points+' points · Full Circuit';field.append(card);}
for(const [selector,id] of [['[aria-labelledby="wall-heading"]','wall'],['[aria-labelledby="scores-heading"]','scores']]){const component=source.querySelector(selector);component.dataset.object=id;component.dataset.collision=id+' · proposed physical hull';field.append(component);}
const bay=source.querySelector('.site-machines');bay.dataset.fullMachines='false';for(const id of ['jukebox','changer']){const unit=bay.querySelector('.machine-unit--'+id);unit.dataset.object=id;unit.dataset.collision=id+' · compound silhouette to be approved';}field.append(bay);
function script(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.body.append(s);});}
await script('/web-development/arcade/public-scores.js');await script('/web-development/arcade/wall-layout.js');await script('/web-development/arcade/features.js');await import('/shared-machines.js');
const layouts={desktop:{'ur-in-trouble':[8,65,29],'urin-trouble-christmas-caper':[57,95,28],wall:[8,420,24],scores:[64,535,26],jukebox:[13,925,null],changer:[77,1110,null],'hat-rack-rhythm':[42,1040,25],afterfall:[39,1390,26]},mobile:{'ur-in-trouble':[5,50,56],'urin-trouble-christmas-caper':[40,310,48],wall:[5,660,56],scores:[43,1170,47],jukebox:[5,1690,null],changer:[62,1900,null],'hat-rack-rhythm':[5,2440,47],afterfall:[49,2740,44]}};
function position(){const positions=layouts[innerWidth<=650?'mobile':'desktop'];for(const e of field.querySelectorAll('[data-object]')){const [x,y,w]=positions[e.dataset.object];e.style.left=x+'%';e.style.top=y+'px';if(w)e.style.width=w+'%';}debug();}
function drawCaperWire(){
 const surface=field.querySelector('.schematic-surface');let wire=surface.querySelector('.caper-output');
 if(!wire){wire=document.createElementNS('http://www.w3.org/2000/svg','path');wire.setAttribute('class','caper-output');wire.setAttribute('fill','none');wire.setAttribute('stroke','#72958a');wire.setAttribute('stroke-width','2');surface.append(wire);}
 const box=field.getBoundingClientRect(),sx=1000/field.clientWidth,sy=1800/field.clientHeight;
 const bounds=id=>{const r=field.querySelector('[data-object="'+id+'"]').getBoundingClientRect();return {l:(r.left-box.left-field.clientLeft)*sx,r:(r.right-box.left-field.clientLeft)*sx,t:(r.top-box.top-field.clientTop)*sy,b:(r.bottom-box.top-field.clientTop)*sy};};
 const original=bounds('ur-in-trouble'),caper=bounds('urin-trouble-christmas-caper'),score=bounds('scores'),wall=bounds('wall'),juke=bounds('jukebox'),after=bounds('afterfall'),hat=bounds('hat-rack-rhythm'),changer=bounds('changer');
 const cy=r=>(r.t+r.b)/2,cx=r=>(r.l+r.r)/2;
 // Leads stop at each enclosure and resume from its output terminal.
 const d=[
  'M'+original.r+' '+cy(original)+' H'+((original.r+caper.l)/2)+' V'+cy(caper)+' H'+caper.l,
  'M'+caper.r+' '+cy(caper)+' H940 V'+cy(score)+' H'+score.r,
  'M'+score.l+' '+cy(score)+' H'+(wall.r+24)+' V'+cy(wall)+' H'+wall.r,
  'M'+cx(wall)+' '+wall.b+' V'+(wall.b+20)+' H'+cx(juke)+' V'+juke.t,
  'M'+cx(juke)+' '+juke.b+' V'+(juke.b+20)+' H'+(after.l-24)+' V'+cy(after)+' H'+after.l,
  'M'+cx(after)+' '+after.t+' V'+hat.b,
  'M'+hat.r+' '+cy(hat)+' H'+((hat.r+changer.l)/2)+' V'+cy(changer)+' H'+changer.l
 ].join(' ');
 wire.setAttribute('d',d);
}
function debug(){drawCaperWire();const layer=document.querySelector('#debug-layer');layer.replaceChildren();const origin=field.getBoundingClientRect(),boxes=[];for(const e of field.querySelectorAll('[data-collision]')){const r=e.getBoundingClientRect(),h=document.createElement('div'),label=document.createElement('span');h.className='collision-hull';Object.assign(h.style,{left:r.left-origin.left-field.clientLeft+'px',top:r.top-origin.top-field.clientTop+'px',width:r.width+'px',height:r.height+'px'});label.textContent=e.dataset.collision;h.append(label);layer.append(h);boxes.push({id:e.dataset.object||e.dataset.collision,r});}const warnings=[];for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j],dx=Math.max(a.r.left-b.r.right,b.r.left-a.r.right,0),dy=Math.max(a.r.top-b.r.bottom,b.r.top-a.r.bottom,0);if(Math.hypot(dx,dy)<22)warnings.push(a.id+' / '+b.id);}document.querySelector('#clearance').textContent=warnings.length?'Review narrow clearances (<22 CSS px): '+warnings.join('; '):'No component envelope overlaps or gaps below 22 CSS px at this viewport. Physics clearances still need ball-radius testing.';}
const observer=new ResizeObserver(debug);for(const e of field.querySelectorAll('[data-collision]'))observer.observe(e);window.addEventListener('resize',position);document.querySelector('#debug').addEventListener('click',e=>{const on=field.classList.toggle('debug-on');e.currentTarget.setAttribute('aria-pressed',String(on));debug();});document.querySelector('#loading').textContent='Wireframe ready. Browsing controls are active; no full-page physics or simulated score records.';position();
