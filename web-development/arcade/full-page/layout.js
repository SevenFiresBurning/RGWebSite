import '/web-development/arcade/development-popup.js';
import {measureObjects,launchTrackPaths} from './geometry.js';
const field=document.querySelector('#arcade-field'),play=document.querySelector('#pin-play'),status=document.querySelector('#full-game-status');
let engine=null,loading=null,arranging=false,scheduled=false;
const cards=[...field.querySelectorAll('.gallery-card')],gameIds=cards.map(card=>card.dataset.gameId);
cards.forEach((card,i)=>{card.dataset.object=gameIds[i];card.dataset.kind='game';});
for(const [selector,id] of [['.machine-unit--jukebox','jukebox'],['.machine-unit--changer','changer']]){const e=field.querySelector(selector);e.dataset.object=id;e.dataset.kind=id;}
const layouts={desktop:{'ur-in-trouble':[8,155,29],'urin-trouble-christmas-caper':[57,185,28],wall:[8,500,24],scores:[64,620,26],jukebox:[13,1050,200],changer:[77,1250,160],'hat-rack-rhythm':[36,650,22],afterfall:[4,900,34],'bumper-a':[47,420,38],'bumper-b':[42,940,38],'bumper-c':[70,1450,38],'bumper-d':[27,1820,38]},mobile:{'ur-in-trouble':[5,140,56],'urin-trouble-christmas-caper':[40,420,48],wall:[5,760,56],scores:[43,1310,47],jukebox:[5,1820,140],changer:[62,2060,100],'hat-rack-rhythm':[42,1100,47],afterfall:[5,1500,60],'bumper-a':[73,650,26],'bumper-b':[12,1230,26],'bumper-c':[73,2860,26],'bumper-d':[20,3330,26]}};
function arrange(){
 if(arranging)return;arranging=true;
 try{
 const mobile=field.clientWidth<=650,positions=layouts[mobile?'mobile':'desktop'],width=field.clientWidth,safeRight=width-(mobile?60:75),placed=[];
 const items=[...field.querySelectorAll('[data-object]')].sort((a,b)=>positions[a.dataset.object][1]-positions[b.dataset.object][1]);
 for(const e of items){const id=e.dataset.object,[xp,yp,w]=positions[id],fixed=['jukebox','changer'].includes(id)||id.startsWith('bumper-');const minimumX=mobile?30:40,expanded=id==='jukebox'&&!e.classList.contains('is-collapsed');const ew=Math.min(expanded?300:fixed?w:width*w/100,safeRight-minimumX);let x=Math.max(minimumX,Math.min(width*xp/100,safeRight-ew)),y=yp;
 if(id==='afterfall')x=Math.min(safeRight-ew,x+(mobile?Math.min(192,width*.12):192));
 const previous=name=>placed.find(p=>p.id===name),bottom=name=>{const p=previous(name);return p?p.y+p.h:0;};
 const anchors={jukebox:()=>bottom('afterfall')+30,'hat-rack-rhythm':()=>Math.max(bottom('ur-in-trouble'),bottom('urin-trouble-christmas-caper'))+30,changer:()=>(previous('hat-rack-rhythm')?.y||0)+45,afterfall:()=>bottom('hat-rack-rhythm')+30,'bumper-c':()=>mobile?Math.max(bottom('changer'),bottom('jukebox'))+24:yp,'bumper-d':()=>mobile?Math.max(bottom('changer'),bottom('jukebox'))+24:Math.max(bottom('afterfall'),bottom('jukebox'))+45};
 if(anchors[id])y=anchors[id]();
 e.style.setProperty('--object-x',x+'px');e.style.setProperty('--object-width',ew+'px');e.style.setProperty('--object-y',y+'px');const height=e.offsetHeight;
 // Preserve staggering while widening any actual rendered gaps to a ball corridor.
 for(let pass=0;pass<placed.length+1;pass++){const clash=placed.find(p=>x<p.x+p.w+26&&x+ew+26>p.x&&y<p.y+p.h+28&&y+height+28>p.y);if(!clash)break;y=clash.y+clash.h+30;}
 e.style.setProperty('--object-y',y+'px');placed.push({id,x,y,w:ew,h:height});
 }
 const lowerClearance=mobile?380*Math.min(1,width/600):360;
 field.dataset.playfieldHeight=Math.ceil(Math.max(mobile?0:1500,...placed.map(p=>p.y+p.h+lowerClearance)));field.style.height=(Number(field.dataset.playfieldHeight)+Number(field.dataset.dockHeight||0))+'px';field.classList.add('is-positioned');drawTrack();drawWires();drawDebug();
 }finally{arranging=false;}
}
function queueLayout(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;engine?.pause('Layout changed. Resume after geometry is rebuilt.');arrange();engine?.rebuild();drawDebug();});}
function drawTrack(){const svg=field.querySelector('.full-launch-track');svg.setAttribute('viewBox',`0 0 ${field.clientWidth} ${field.clientHeight}`);svg.querySelector('path').setAttribute('d',launchTrackPaths(field.clientWidth,Number(field.dataset.playfieldHeight)||field.clientHeight));}
function drawWires(){
 const base=field.getBoundingClientRect(),sx=1000/field.clientWidth,sy=1800/field.clientHeight;
 const b=id=>{const r=field.querySelector('[data-object="'+id+'"]').getBoundingClientRect();return {l:(r.left-base.left-field.clientLeft)*sx,r:(r.right-base.left-field.clientLeft)*sx,t:(r.top-base.top-field.clientTop)*sy,b:(r.bottom-base.top-field.clientTop)*sy};};
 const ur=b(gameIds[0]),cap=b(gameIds[1]),juke=b('jukebox'),after=b('afterfall'),hat=b('hat-rack-rhythm'),change=b('changer'),cx=r=>(r.l+r.r)/2,cy=r=>(r.t+r.b)/2;
 const paths=[
 `M${ur.r} ${cy(ur)} H${(ur.r+cap.l)/2} V${cy(cap)} H${cap.l}`,
 `M${cap.r} ${cy(cap)} H940 V${cy(juke)} H${juke.r}`,
 `M${cx(juke)} ${juke.t} V${after.b+15} H${cx(after)} V${after.b}`,
 `M${after.r} ${cy(after)} H${(after.r+hat.l)/2} V${cy(hat)} H${hat.l}`,
 `M${hat.r} ${cy(hat)} H${(hat.r+change.l)/2} V${cy(change)} H${change.l}`];
 const ids=[['ur-in-trouble','urin-trouble-christmas-caper'],['urin-trouble-christmas-caper','jukebox'],['jukebox','afterfall'],['afterfall','hat-rack-rhythm'],['hat-rack-rhythm','changer']];
 const surface=field.querySelector('.schematic-surface');surface.querySelectorAll('.full-circuit-wire,.full-circuit-current').forEach(e=>e.remove());
 paths.forEach((d,i)=>{for(const cls of ['full-circuit-wire','full-circuit-current']){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);p.setAttribute('class',cls);p.setAttribute('pathLength','1000');p.setAttribute('fill','none');p.dataset.from=ids[i][0];p.dataset.to=ids[i][1];surface.append(p);}});
}
function drawDebug(){
 const svg=field.querySelector('.full-debug'),ns='http://www.w3.org/2000/svg';svg.replaceChildren();svg.setAttribute('viewBox',`0 0 ${field.clientWidth} ${field.clientHeight}`);const objects=measureObjects(field);for(const obj of objects){const p=document.createElementNS(ns,obj.circle?'circle':'polygon');if(obj.circle){p.setAttribute('cx',obj.x);p.setAttribute('cy',obj.y);p.setAttribute('r',obj.radius);}else p.setAttribute('points',obj.points.map(p=>p.x+','+p.y).join(' '));svg.append(p);const text=document.createElementNS(ns,'text');text.setAttribute('x',obj.bounds.x+4);text.setAttribute('y',obj.bounds.y+12);text.textContent=obj.id+' · '+(obj.scorePoints??obj.points);svg.append(text);}
 status.dataset.geometryObjects=objects.length;document.querySelector('#full-clearances').textContent='Rendered objects use measured collision hulls. Layout reserves 26–30px corridors; debugging shows scoring silhouettes. Resize pauses play before rebuilding.';
 engine?.drawDebug(svg);
}
field.classList.add('is-positioned');arrange();
const observer=new ResizeObserver(queueLayout);for(const item of field.querySelectorAll('[data-object]'))observer.observe(item);window.addEventListener('resize',queueLayout,{passive:true});window.visualViewport?.addEventListener('resize',queueLayout,{passive:true});document.fonts?.ready.then(queueLayout);for(const img of field.querySelectorAll('img'))if(!img.complete)img.addEventListener('load',queueLayout,{once:true});
play.addEventListener('click',async()=>{play.disabled=true;try{loading??=import('./runtime.js?v=swipe-dock-20261207-2');const {createArcadeGame}=await loading;engine??=createArcadeGame(field,{status,onExit(){play.disabled=false;play.focus({preventScroll:true});}});window.rgArcadeDiagnostics=()=>engine.diagnostics();engine.start();drawDebug();}catch(error){status.textContent='Pinball could not load. All Arcade browsing features remain available.';play.disabled=false;console.error(error);}});
document.querySelector('#full-debug-toggle').addEventListener('click',e=>{const on=field.classList.toggle('debug-visible');e.currentTarget.setAttribute('aria-pressed',String(on));drawDebug();});

for(const side of document.querySelectorAll('.arcade-side')){side.addEventListener('pointerdown',()=>engine?.pause('Paused for community interaction.'));side.addEventListener('focusin',()=>engine?.pause('Paused for community interaction.'));}
