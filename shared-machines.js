import {validateCatalog} from './prototypes/jukebox/catalog.js';
import {mountJukebox} from './prototypes/jukebox/jukebox.js';
import {mountBillChanger} from './prototypes/bill-changer/bill-changer.js';
import {createPlaybackStore} from './playback-state.js';
const bay=document.querySelector('.site-machines');
if(bay){
 let storage;try{storage=sessionStorage;}catch{storage={getItem:()=>null,setItem:()=>{}};}
 const store=createPlaybackStore(storage);let player=null,lastSaved=0,latest=null;
 const save=()=>{if(player)store.save(player.controller.getState());else if(latest)store.save(latest);};
 function onState(state){latest=state;const control=bay.querySelector('[data-mini-transport]');control.textContent=state.playing?'Pause':state.resumeAvailable?'Resume':'Play';control.setAttribute('aria-label',state.playing?'Pause jukebox music':state.resumeAvailable?'Resume jukebox music':'Play jukebox music');bay.querySelector('.machine-mini-track').textContent=state.track.title+' · '+state.track.artist;if(Date.now()-lastSaved>1000){store.save(state);lastSaved=Date.now();}}
 try{
  const [catalogResponse,configResponse]=await Promise.all([fetch('/prototypes/jukebox/catalog.active.json'),fetch('/site.config.json')]);
  if(!catalogResponse.ok||!configResponse.ok)throw Error('Machine configuration unavailable');
  const catalog=await catalogResponse.json(),tracks=validateCatalog(catalog).tracks,config=await configResponse.json();
  player=mountJukebox(bay.querySelector('#shared-jukebox-host'),tracks,{id:'shared-jukebox',demo:catalog.mode==='demo',initialState:store.read(),onStateChange:onState});
  mountBillChanger(bay.querySelector('#shared-changer-host'),config.connections.find(group=>group.id==='pay').ports,{id:'shared-changer'});
  const notice=bay.querySelector('.machine-catalog-notice');if(catalog.mode==='demo'&&!bay.closest('.arcade-browse')){notice.hidden=false;notice.textContent='Jukebox preview: generated test tones only. No artist recordings are published.';}
  const roomy=matchMedia('(min-width:900px)').matches;
  for(const button of bay.querySelectorAll('[data-machine-expand]')){
   const unit=button.closest('.machine-unit');button.disabled=false;
   const setExpanded=value=>{unit.classList.toggle('is-collapsed',!value);button.setAttribute('aria-expanded',String(value));button.textContent=value?'Compact':'Expand';};
   if(bay.closest('.arcade-browse')){setExpanded(true);button.hidden=true;continue;}
   setExpanded(bay.dataset.fullMachines==='true'&&roomy&&!(button.dataset.machineExpand==='jukebox'&&bay.closest('.arcade-room')&&matchMedia('(min-width:1200px)').matches));
   button.addEventListener('click',()=>{const expanded=button.getAttribute('aria-expanded')!=='true';setExpanded(expanded);});
  }
  const mini=bay.querySelector('[data-mini-transport]');mini.disabled=false;mini.addEventListener('click',()=>{const state=player.controller.getState();if(state.playing||['loading','buffering'].includes(state.status))player.controller.pause();else player.controller.play();});
  document.addEventListener('click',event=>{const link=event.target.closest('a[href]');if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;const url=new URL(link.href,location.href);if(url.origin===location.origin&&/\/web-development\/(?:arcade\/games|marketplace\/demos)\//.test(url.pathname)&&link.target!=='_blank')player.controller.suspend();save();},{capture:true});
  window.addEventListener('pagehide',()=>{player.controller.suspend();save();});
  window.addEventListener('pageshow',event=>{if(event.persisted){player.controller.suspend();save();}});
  bay.dataset.machinesReady='true';
 }catch(error){bay.querySelectorAll('.machine-loading').forEach(p=>p.textContent='This machine could not load. Please refresh to retry.');bay.dataset.machinesError='true';}
}
