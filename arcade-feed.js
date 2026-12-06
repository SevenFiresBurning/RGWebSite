// Decorative current follows one measured path; navigation and game inputs are native.
const host=document.querySelector('main'),panel=host.querySelector('.patch-panel'),line=host.querySelector('.page-component-line:not(.page-component-line--end)'),machine=host.querySelector('#pin-machine');
// Share the compact header band instead of reserving a separate row for Follow.
host.querySelector('.arcade-heading').append(panel);
const heading=host.querySelector('.arcade-heading'),jukebox=host.querySelector('.machine-unit--jukebox'),changer=host.querySelector('.machine-unit--changer'),scores=host.querySelector('[aria-labelledby="scores-heading"]'),wall=host.querySelector('[aria-labelledby="wall-heading"]');
const roomLogo=document.createElement('img');roomLogo.src='/assets/logo.jpg';roomLogo.alt='';roomLogo.setAttribute('aria-hidden','true');roomLogo.classList.add('arcade-room-logo');host.append(roomLogo);
const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
svg.classList.add('arcade-feed');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
for(const name of ['arcade-feed-trace','arcade-feed-current']){const path=document.createElementNS(ns,'path');path.setAttribute('class',name);path.setAttribute('pathLength','1000');svg.append(path);}
const terminals=document.createElementNS(ns,'g');terminals.classList.add('arcade-feed-terminals');svg.append(terminals);
const circuits=new Map();
for(const name of ['jukebox','changer']){
 const group=document.createElementNS(ns,'g');group.classList.add('machine-circuit','machine-circuit--'+name);
 for(const cls of ['machine-trace','machine-current','machine-ground']){const path=document.createElementNS(ns,'path');path.setAttribute('class',cls);path.setAttribute('pathLength','1000');group.append(path);}
 svg.append(group);circuits.set(name,group);
}
host.append(svg);line.classList.add('arcade-feed-source');
function draw(){
 if(innerWidth>=1200){
  const origin=host.getBoundingClientRect(),band=heading.getBoundingClientRect();
  panel.classList.add('is-header-follow');panel.style.left=(origin.width-panel.getBoundingClientRect().width)/2+50+'px';panel.style.top=band.top-origin.top+'px';
  roomLogo.style.top=band.top-origin.top+'px';
  const follow=panel.getBoundingClientRect();
  const room=host.querySelector('.arcade-room'),roomBox=room.getBoundingClientRect(),roomStyle=getComputedStyle(room);
  const left=roomBox.left+parseFloat(roomStyle.paddingLeft);
  const changerWidth=180;
  const changerLeft=roomBox.right-origin.left-parseFloat(roomStyle.paddingRight)-changerWidth;
  jukebox.classList.add('is-header-jukebox');
  jukebox.style.left=left-origin.left+'px';jukebox.style.top=roomBox.top-origin.top+parseFloat(roomStyle.paddingTop)+'px';
  jukebox.style.width=Math.min(220,parseFloat(roomStyle.gridTemplateColumns))+'px';
  heading.style.setProperty('--arcade-title-left',left-origin.left+jukebox.getBoundingClientRect().width+24+'px');
  const cabinetTop=machine.getBoundingClientRect().top-origin.top;
  const jukeboxInset=(jukebox.querySelector('.jukebox')?.getBoundingClientRect().top??jukebox.getBoundingClientRect().top)-jukebox.getBoundingClientRect().top;
  jukebox.style.top=band.top-origin.top+'px';
  heading.style.minHeight='120px';
  wall.classList.add('is-header-wall');wall.style.left=roomBox.left-origin.left+parseFloat(roomStyle.paddingLeft)+'px';
  wall.style.top=jukebox.getBoundingClientRect().bottom-origin.top+56+'px';
  wall.style.width=Math.min(260,parseFloat(roomStyle.gridTemplateColumns))+'px';
  const pinballRight=machine.getBoundingClientRect().right-origin.left;
  // Keep the upper-right placement only when the cabinet has real clearance.
  // Otherwise the existing right-hand grid column owns the changer's placement.
  const fitsBesidePinball=changerLeft>=pinballRight+8;
  changer.classList.toggle('is-header-changer',fitsBesidePinball);changer.style.marginTop='0px';
  if(fitsBesidePinball){changer.style.left=changerLeft+'px';changer.style.top=band.top-origin.top+'px';changer.style.width=changerWidth+'px';changer.style.setProperty('--arcade-changer-width',changerWidth+'px');}
  else{for(const property of ['left','top','width','--arcade-changer-width'])changer.style.removeProperty(property);}
  scores.style.marginTop=Math.max(0,changer.getBoundingClientRect().bottom-room.getBoundingClientRect().top-parseFloat(roomStyle.paddingTop)+24)+'px';
 }else{
  roomLogo.style.removeProperty('top');heading.style.removeProperty('--arcade-title-left');
  panel.classList.remove('is-header-follow');panel.style.removeProperty('left');panel.style.removeProperty('top');
  jukebox.classList.remove('is-header-jukebox');jukebox.style.removeProperty('left');jukebox.style.removeProperty('top');jukebox.style.removeProperty('width');heading.style.removeProperty('min-height');changer.classList.remove('is-header-changer');for(const property of ['margin-top','left','top','width','--arcade-changer-width'])changer.style.removeProperty(property);
  wall.classList.remove('is-header-wall');for(const property of ['left','top','width'])wall.style.removeProperty(property);
  scores.style.removeProperty('margin-top');
 }
 const base=host.getBoundingClientRect(),source=line.querySelector('svg').getBoundingClientRect(),box=panel.getBoundingClientRect(),cab=machine.getBoundingClientRect();
 const sockets=[...panel.querySelectorAll('.patch-socket')].map(e=>e.getBoundingClientRect());if(!sockets.length)return;
 const crumb=host.querySelector('.breadcrumbs li:last-child').getBoundingClientRect();
 const inlineCircuit=innerWidth>=600;
 const x=inlineCircuit?crumb.right-base.left+24:source.left-base.left,y=inlineCircuit?(crumb.top+crumb.bottom)/2-base.top:source.top-base.top+12;
 const resistor='l4 -5 8 10 8 -10 8 10 4 -5';
 // Original first two symbols retain their CSS-pixel size; the third sits at right.
 const jukeBox=jukebox.getBoundingClientRect(),exit=Math.min(base.width-6,Math.max(cab.right-base.left+10,innerWidth>=1200?jukeBox.right-base.left+12:0));
 const contact=(box.left+box.right)/2-base.left,top=box.top-base.top,bottom=box.bottom-base.top,cabTop=cab.top-base.top,cabCenter=(cab.left+cab.right)/2-base.left;
 // The enclosure is the component: leads terminate at its terminals, with no
 // conductor drawn through it. Current resumes at the outgoing terminal.
 const gap=Math.max(2,(contact-x-114)/3),second=x+50+gap,third=second+32+gap;
 const incoming=`M${x} ${y} H${x+18} ${resistor} H${second} ${resistor} H${third} ${resistor} H${contact} V${top}`;
 const outgoing=`M${contact} ${bottom} V${bottom+8} H${exit} V${cabTop-14} H${cabCenter} V${cabTop}`;
 const d=incoming+' '+outgoing;
 svg.setAttribute('viewBox',`0 0 ${base.width} ${Math.max(1,cab.top-base.top+20)}`);svg.style.height=Math.max(1,cab.top-base.top+20)+'px';
 for(const path of svg.querySelectorAll('.arcade-feed-trace,.arcade-feed-current'))path.setAttribute('d',d);
 terminals.replaceChildren();for(const [cx,cy] of [[contact,top],[contact,bottom],[cabCenter,cabTop]]){const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx',cx);dot.setAttribute('cy',cy);dot.setAttribute('r','2.5');terminals.append(dot);}
 let extent=cabTop+20;
 for(const [name,unit,selector] of [['jukebox',jukebox,'.jukebox'],['changer',changer,'.change-cabinet']]){
  const component=unit.querySelector(selector),group=circuits.get(name);group.style.display=component?'':'none';if(!component)continue;
  const r=component.getBoundingClientRect(),u=unit.getBoundingClientRect(),cx=(r.left+r.right)/2-base.left,right=r.right-base.left,ct=r.top-base.top,cb=r.bottom-base.top,foot=u.bottom-base.top+14;
  let supply,returnLead,start,entry;
  if(name==='jukebox'){
   start=innerWidth>=1200?[contact,bottom]:[x,y];entry=[cx,ct];
   supply=innerWidth>=1200?`M${contact} ${bottom} V${bottom+8} H${cx} V${ct}`:`M${x} ${y} H4 V${ct-12} H${cx} V${ct}`;
   const link=unit.querySelector('.jukebox-music-link').getBoundingClientRect(),linkTop=link.top-base.top,linkBottom=link.bottom-base.top;
   returnLead=`M${right} ${cb-12} H${Math.min(base.width-4,right+10)} V${linkTop-6} H${cx} V${linkTop} M${cx} ${linkBottom} V${foot+4}`;
  }else{
   start=innerWidth>=1200?[box.right-base.left,(top+bottom)/2]:[box.right-base.left-12,bottom];entry=innerWidth>=1200?[r.left-base.left,ct+36]:[right,ct+36];
   const gutter=innerWidth>=1200?Math.min(base.width-4,right+12):base.width-4;
   supply=innerWidth>=1200?`M${start[0]} ${start[1]} H${entry[0]-12} V${entry[1]} H${entry[0]}`:`M${start[0]} ${start[1]} V${bottom+8} H${gutter} V${ct+36} H${right}`;
   returnLead=`M${right} ${cb-24} H${gutter} V${foot} H${cx} V${foot+4}`;
  }
  const lead=supply+' '+returnLead;group.querySelector('.machine-trace').setAttribute('d',lead);group.querySelector('.machine-current').setAttribute('d',lead);
  group.querySelector('.machine-ground').setAttribute('d',`M${cx-10} ${foot+4} h20 M${cx-7} ${foot+9} h14 M${cx-3} ${foot+14} h6`);
  for(const [px,py] of [start,entry]){const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx',px);dot.setAttribute('cy',py);dot.setAttribute('r','2');terminals.append(dot);}
  extent=Math.max(extent,foot+18);
 }
 svg.setAttribute('viewBox',`0 0 ${base.width} ${extent}`);svg.style.height=extent+'px';
}
const observer=new ResizeObserver(draw);for(const node of [host,panel,machine,jukebox,changer,host.querySelector('.arcade-room')])observer.observe(node);
window.addEventListener('resize',draw,{passive:true});document.fonts?.ready.then(draw);draw();
