import {createDestinations} from './destinations.js';
const play=document.querySelector('#pin-play'),panel=document.querySelector('#pin-start-panel'),machine=document.querySelector('#pin-machine'),loadStatus=document.querySelector('#pin-load-status');
let engine=null,destinations;
const directory=fetch('/web-development/arcade/games.json').then(response=>{if(!response.ok)throw Error('Game directory could not be loaded.');return response.json();}).then(manifest=>{destinations=createDestinations(document.querySelector('#pin-destinations'),manifest.games.filter(game=>(game.playUrl||game.projectUrl)&&game.id!=='rg-pinball'),()=>engine?.pause());destinations.games=manifest.games.filter(game=>(game.playUrl||game.projectUrl)&&game.id!=='rg-pinball');return destinations;});
// A manifest failure does not remove the conventional fallback links.
directory.catch(error=>{loadStatus.textContent=error.message+' The conventional links below remain available.';});
play.addEventListener('click',async()=>{
 if(engine)return;play.disabled=true;loadStatus.textContent='Loading pinball mechanics…';
 try{const [module,links]=await Promise.all([import('./game.js'),directory]);machine.hidden=false;engine=module.createGame(machine,links);panel.hidden=true;document.body.classList.add('has-game');window.rgPinballDiagnostics=()=>engine.getDiagnostics();}
 catch(error){machine.hidden=true;loadStatus.textContent='Pinball could not start. '+error.message;play.disabled=false;}
});
