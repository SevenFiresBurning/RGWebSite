import {validateCatalog} from './catalog.js';
import {mountJukebox} from './jukebox.js';
try{const response=await fetch('catalog.demo.json');if(!response.ok)throw Error('Track catalog unavailable');const catalog=await response.json(),validated=validateCatalog(catalog,{mode:'demo'});mountJukebox(document.querySelector('#jukebox-host'),validated.tracks,{demo:true});}catch(error){document.querySelector('#jukebox-load-status').textContent='The jukebox could not start: '+error.message;}
