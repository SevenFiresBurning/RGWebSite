export class PinballSound {
 constructor(){this.context=null;this.enabled=false;this.last=new Map();}
 async toggle(){
  this.enabled=!this.enabled;
  if(this.enabled){try{this.context??=new (window.AudioContext||window.webkitAudioContext)();await this.context.resume();}catch{this.enabled=false;}}
  return this.enabled;
 }
 play(type,strength=0){
  if(!this.enabled||!this.context||this.context.state!=='running')return;
  const now=this.context.currentTime;if(now-(this.last.get(type)??-Infinity)<.075)return;this.last.set(type,now);
  if(type==='personal-best'){
   const buffer=this.context.createBuffer(1,Math.round(this.context.sampleRate*.13),this.context.sampleRate),data=buffer.getChannelData(0);let seed=711;
   for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/4294967296*2-1)*Math.exp(-i/data.length*5);}
   const source=this.context.createBufferSource(),filter=this.context.createBiquadFilter(),gain=this.context.createGain();source.buffer=buffer;filter.type='highpass';filter.frequency.value=1600;gain.gain.setValueAtTime(.018,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.13);source.connect(filter);filter.connect(gain);gain.connect(this.context.destination);source.start(now);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};return;
  }
  const spec={'capacitor-discharge':[180,.12],'capacitor-bonus':[320,.05],magnet:[180,.055],'bank-complete':[180,.035],launch:[200+strength*150,.12],flipper:[130,.045],'flipper-hit':[240,.07],bumper:[520,.09],target:[760,.12],sling:[330,.06],drain:[150,.2],gameover:[100,.3]}[type];if(!spec)return;
  const oscillator=this.context.createOscillator(),gain=this.context.createGain();oscillator.type='sine';oscillator.frequency.setValueAtTime(spec[0],now);oscillator.frequency.exponentialRampToValueAtTime(Math.max(70,spec[0]*.65),now+spec[1]);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.035,now+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+spec[1]);oscillator.connect(gain);gain.connect(this.context.destination);oscillator.start(now);oscillator.stop(now+spec[1]+.01);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
 }
 destroy(){this.context?.close();}
}
