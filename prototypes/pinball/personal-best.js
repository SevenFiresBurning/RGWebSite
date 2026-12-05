export const PERSONAL_BEST_KEY='rg-pinball-personal-best-v1';
// Personal records are deliberately independent of public rankings and APIs.
export function createPersonalBest(storage){
 let best=null,baseline=null,celebrated=false;
 try{const saved=JSON.parse(storage?.getItem(PERSONAL_BEST_KEY)||'null');if(saved?.version===1&&Number.isSafeInteger(saved.score)&&saved.score>=0)best=saved.score;}catch{}
 function beginRun(){baseline=best;celebrated=false;}
 beginRun();
 return {beginRun,get best(){return best;},observe(score,mode){
  if(!Number.isSafeInteger(score)||score<0)return false;
  const celebrate=!celebrated&&baseline!==null&&score>baseline;
  if(celebrate)celebrated=true;
  if(mode==='over'&&(best===null||score>best)){
   best=score;try{storage?.setItem(PERSONAL_BEST_KEY,JSON.stringify({version:1,score:best}));}catch{}
  }
  return celebrate;
 }};
}
