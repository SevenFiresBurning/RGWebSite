// Deliberate browsing only. Collision code never imports or invokes this module.
let dialog,returnFocus;
export function openDevelopmentPopup(trigger){
 if(!dialog){dialog=document.createElement('dialog');dialog.className='game-development-dialog';dialog.setAttribute('aria-labelledby','development-game-title');dialog.innerHTML='<h2 id="development-game-title">Urin Trouble: A Christmas Caper</h2><p>Currently in development.</p><p>Coming soon!</p><button type="button">Close</button>';document.body.append(dialog);dialog.querySelector('button').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>returnFocus?.focus());}
 returnFocus=trigger;dialog.showModal();dialog.querySelector('button').focus();
}
document.addEventListener('click',event=>{const trigger=event.target.closest('[data-development-game="urin-trouble-christmas-caper"]');if(trigger)openDevelopmentPopup(trigger);});
