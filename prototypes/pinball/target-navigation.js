import {CIRCUIT_DURATION} from './schematic-config.js';
import {circles,FIELD} from './geometry.js';

// Geometry supplies positions; the manifest supplies identity and destinations.
// Add a matching game ID to physical geometry to associate future components.
export function createTargetNavigation(root,games){
 const layer=document.createElement('div');layer.className='target-navigation';
 layer.setAttribute('role','group');layer.setAttribute('aria-label','Game targets — pause pinball to open a destination');
 const links=new Map(),timers=new Map(),abort=new AbortController();let enabled=false;
 for(const body of circles.filter(body=>body.kind==='target')){
  const game=games.find(game=>game.id===body.id);if(!game)continue;
  const url=game.playUrl||game.projectUrl;if(!url||!game.artwork?.src)continue;
  const link=document.createElement('a'),image=document.createElement('img');
  link.className='physical-game-link';link.href=url;link.dataset.gameId=body.id;
  link.style.left=body.x/FIELD.width*100+'%';link.style.top=body.y/FIELD.height*100+'%';
  link.style.width=body.radius*2*Math.SQRT1_2/FIELD.width*100+'%';
  link.setAttribute('aria-label',game.navigationLabel||((game.playUrl?'Play ':'Explore ')+game.title+(game.playUrl?'':' — project in development')));
  link.title=game.navigationLabel||game.title+(game.playUrl?'':' — project information');
  image.src=game.artwork.src;image.alt='';image.draggable=false;
  const label=document.createElement('span');label.className='physical-game-label';label.textContent=game.title;link.append(image,label);link.addEventListener('click',event=>{if(!enabled)event.preventDefault();},{signal:abort.signal});
  layer.append(link);links.set(body.id,link);
 }
 root.querySelector('.cabinet-well').append(layer);
 const hint=document.createElement('p');hint.className='target-navigation-hint';hint.textContent='Pause to click, tap or Tab to a game target. Game links also remain below.';root.append(hint);
 function setEnabled(value){enabled=value;layer.classList.toggle('is-browsable',value);for(const link of links.values()){link.tabIndex=value?0:-1;link.setAttribute('aria-disabled',String(!value));}}
 setEnabled(false);
 return {setEnabled,hit(id){const link=links.get(id);if(!link)return;link.classList.add('is-activated');clearTimeout(timers.get(id));timers.set(id,setTimeout(()=>link.classList.remove('is-activated'),CIRCUIT_DURATION*1000));},reset(){for(const timer of timers.values())clearTimeout(timer);timers.clear();for(const link of links.values())link.classList.remove('is-activated');},destroy(){abort.abort();this.reset();layer.remove();hint.remove();}};
}
