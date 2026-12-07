import './web-development/arcade/development-popup.js';
import './arcade-feed.js';
import {createRenderer} from './prototypes/pinball/render.js';
import {createState} from './prototypes/pinball/state.js';
import {createTargetNavigation} from './prototypes/pinball/target-navigation.js';

const root=document.querySelector('#pin-machine'),play=document.querySelector('#pin-play'),panel=document.querySelector('#pin-start-panel'),status=document.querySelector('#pin-load-status');
let engine=null,links=null;
// Fit the visible cabinet and controls; logical Canvas coordinates stay unchanged.
function fitCabinet(){
 const available=innerHeight-80;
 const frame=root.querySelector('.cabinet-frame');
 for(let pass=0;pass<3;pass++){
  const box=root.getBoundingClientRect(),canvas=root.querySelector('canvas').getBoundingClientRect();
  const height=Math.max(180,available-(box.height-canvas.height));
  const width=Math.min(root.clientWidth-26,height*.6+(frame.getBoundingClientRect().width-canvas.width));
  if(Math.abs(frame.getBoundingClientRect().width-width)<1)break;
  frame.style.width=width+'px';
 }
}
window.addEventListener('resize',()=>{fitCabinet();if(engine&&root.contains(document.activeElement))requestAnimationFrame(()=>root.scrollIntoView({block:'center',behavior:'instant'}));},{passive:true});document.fonts?.ready.then(fitCabinet);fitCabinet();
// A single still painting makes the dormant cabinet visible. No physics, sound,
// input binding or animation loop is initialized before the Play action.
const still=createRenderer(root.querySelector('canvas')),idle=createState();
const paint=()=>{if(!engine)still.draw(idle,false,true);};paint();
const resize=new ResizeObserver(paint);resize.observe(root.querySelector('canvas'));
root.querySelectorAll('button').forEach(button=>button.disabled=true);
const manifest=fetch('/web-development/arcade/games.json').then(response=>{if(!response.ok)throw Error('Game targets unavailable');return response.json();}).then(data=>{links=createTargetNavigation(root,data.games);links.setEnabled(true);return links;}).catch(()=>{status.textContent='Target links could not load. Browse Games remains available.';return {reset(){}};});
play.addEventListener('click',async()=>{
 if(engine)return;play.disabled=true;status.textContent='Loading pinball…';
 try{
  const [module,navigation]=await Promise.all([import('./prototypes/pinball/game.js'),manifest]);
  root.querySelectorAll('button').forEach(button=>button.disabled=false);
  engine=module.createGame(root,navigation,{onGameOver:score=>document.dispatchEvent(new CustomEvent('rg:game-ended',{detail:{game:'rg-pinball',score}}))});resize.disconnect();panel.hidden=true;fitCabinet();requestAnimationFrame(()=>requestAnimationFrame(()=>root.scrollIntoView({block:'center',behavior:'instant'})));
  window.rgPinballDiagnostics=()=>engine.getDiagnostics();
 }catch{play.disabled=false;status.textContent='Pinball could not start. Try again, or browse the games below.';}
});
