// Active-play charging with a short, deterministic ground-discharge phase.
export const CAPACITOR={secondsToFull:120,dischargeSeconds:1};
export function accrueCharge(state,dt,charging=true){
 if(charging)state.activePlayTime+=dt;
 let remaining=dt;
 while(remaining>1e-10){
  if(state.capacitorDischarge>=0){
   const used=Math.min(remaining,CAPACITOR.dischargeSeconds-state.capacitorDischarge);state.capacitorDischarge+=used;remaining-=used;state.capacitorCharge=Math.max(0,1-state.capacitorDischarge/CAPACITOR.dischargeSeconds);
   if(state.capacitorDischarge>=CAPACITOR.dischargeSeconds-1e-9){state.capacitorDischarge=-1;state.capacitorElapsed=0;state.capacitorCharge=0;state.capacitorCycles++;state.scoreMultiplier=2;state.events.push({type:'capacitor-bonus',multiplier:2});}
  }else{
   if(!charging)break;
   const used=Math.min(remaining,CAPACITOR.secondsToFull-state.capacitorElapsed);state.capacitorElapsed+=used;remaining-=used;state.capacitorCharge=Math.min(1,state.capacitorElapsed/CAPACITOR.secondsToFull);
   if(state.capacitorElapsed>=CAPACITOR.secondsToFull-1e-9){state.capacitorCharge=1;state.capacitorDischarge=0;state.events.push({type:'capacitor-discharge'});}
  }
 }
}
