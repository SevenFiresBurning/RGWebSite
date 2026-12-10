import '/web-development/arcade/public-scores.js';

export function mountPinballLeaderboard(host){
 if(!host)return;
 const body=host.querySelector('tbody'),status=host.querySelector('[role="status"]'),refresh=host.querySelector('[data-refresh-scores]');let request=0;
 async function load(){
  const current=++request;
  // Disabling a focused button would otherwise trigger the game's focus-loss pause.
  if(document.activeElement===refresh)host.closest?.('.machine')?.focus({preventScroll:true});
  refresh.disabled=true;status.textContent='Loading scores…';
  try{
   const rows=await window.RGArcadeStore.scores('rg-pinball');if(current!==request)return;
   body.replaceChildren();
   for(let index=0;index<10;index++){
    const record=rows[index],row=document.createElement('tr');
    for(const value of [String(index+1).padStart(2,'0'),record?.initials||'—',Number.isSafeInteger(record?.score)?record.score.toLocaleString():'—']){const cell=document.createElement('td');cell.textContent=value;row.append(cell);}
    body.append(row);
   }
   status.textContent=rows.length?'':'No scores recorded yet.';
  }catch(error){if(current===request)status.textContent=error.message||'Scores are unavailable. Please retry.';}
  finally{if(current===request)refresh.disabled=false;}
 }
 refresh.addEventListener('click',load);
 document.addEventListener('rg:score-saved',event=>{if(event.detail.game==='rg-pinball')load();});
 const ready=load();return {refresh:load,ready};
}
