import {lampReference} from './computer-lamps.js';
import {createState,launch} from './state.js';
import {advance} from './physics.js';
import {bindInput,bindVisibility} from './input.js';
import {PinballSound} from './sound.js';
import {createRenderer} from './render.js';
import {createPersonalBest} from './personal-best.js';
export function createGame(root,destinations,{onGameOver=()=>{}}={}){
 const magnets=root.dataset.magnets==='true';
 let state=createState({magnets}),paused=false,raf=null,last=0,lastUI=0,chargeBucket=-1,reportedEnd=false,bestTimer=null;
 const clock={accumulator:0,dropped:0},sound=new PinballSound(),renderer=createRenderer(root.querySelector('canvas'),{magnets}),reduced=matchMedia('(prefers-reduced-motion:reduce)'),abort=new AbortController();
 let local;try{local=localStorage;}catch{}const personal=createPersonalBest(local);
 const score=root.querySelector('#pin-score'),balls=root.querySelector('#pin-balls'),status=root.querySelector('#pin-status'),pauseButton=root.querySelector('#pin-pause'),meter=root.querySelector('#pin-charge'),feedback=root.querySelector('#pin-feedback'),diagnostics=document.querySelector('#pin-diagnostics');
 const metrics={frames:0,frameMs:0,physicsMs:0,physicsSteps:0,maxPhysicsFrameMs:0,maxFrameMs:0,frameWorkMs:0,peakFrameWorkMs:0,restarts:0,loopStarts:0,cappedFrames:0};
 function updateUI(){const multiplier=root.querySelector('#pin-multiplier');if(multiplier)multiplier.textContent=state.scoreMultiplier+'×';destinations.setEnabled?.(paused||state.mode==='ready'||state.mode==='over');score.textContent=state.score.toLocaleString();balls.textContent=String(state.ballsRemaining);const text=paused?'Paused. Choose Resume to continue.':state.message;if(status.textContent!==text)status.textContent=text;pauseButton.textContent=paused?'Resume':'Pause';pauseButton.disabled=state.mode==='over';root.dataset.mode=paused?'paused':state.mode;const launcher=root.querySelector('#pin-launch');if((state.mode!=='ready'||paused)&&document.activeElement===launcher)root.focus({preventScroll:true});launcher.disabled=state.mode!=='ready'||paused;}
 function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;}
 function schedule(){if(raf!==null||paused||state.mode==='over')return;last=performance.now();metrics.loopStarts++;raf=requestAnimationFrame(frame);}
 function pause(){if(paused||state.mode==='over')return;clearTimeout(bestTimer);paused=true;input.clear();root.querySelectorAll('.is-held').forEach(button=>button.classList.remove('is-held'));state.charge=0;clock.accumulator=0;stop();renderer.reset();renderer.draw(state,true,reduced.matches);updateUI();}
 function togglePause(){if(paused){if(document.hidden)return;paused=false;clock.accumulator=0;updateUI();schedule();}else pause();}
 const input=bindInput(root,{change(action,down,cancelled){
  if(paused||state.mode==='over')return;
  if(action==='plunger'&&!down){if(cancelled)state.charge=0;else launch(state,state.charge);}
  if((action==='left'||action==='right')&&down)sound.play('flipper');
  root.querySelector(`[data-hold="${action}"]`)?.classList.toggle('is-held',down);updateUI();
 },pause:togglePause,interrupted:pause});
 function processEvents(){for(const event of state.events){sound.play(event.type,event.strength);renderer.hit(event,state.time);destinations.hit?.(event.id);if(event.type==='capacitor-bonus'){feedback.textContent='Capacitor grounded — 2× multiplier active for this run.';feedback.setAttribute('aria-live','polite');}if(event.points)feedback.textContent=`+${event.points} · ${lampReference(event.id)||event.type}`;}if(state.events.length)updateUI();state.events.length=0;}
 function frame(now){
  raf=null;if(paused||state.mode==='over')return;
  const elapsed=Math.max(0,(now-last)/1000);last=now;const measuring=state.mode==='playing';const start=performance.now();const steps=advance(state,input.held.value,elapsed,clock),spent=performance.now()-start;
  if(measuring){metrics.frames++;metrics.frameMs+=elapsed*1000;metrics.physicsMs+=spent;metrics.physicsSteps+=steps;metrics.maxPhysicsFrameMs=Math.max(metrics.maxPhysicsFrameMs,spent);metrics.maxFrameMs=Math.max(metrics.maxFrameMs,elapsed*1000);if(elapsed>.05)metrics.cappedFrames++;}
  processEvents();if(personal.observe(state.score,state.mode)){renderer.celebrate(state.time);clearTimeout(bestTimer);bestTimer=setTimeout(()=>{renderer.clearCelebration();if(!document.hidden)renderer.draw(state,paused,reduced.matches);},1800);sound.play('personal-best');root.dataset.personalCelebration='true';feedback.textContent='Personal best — '+state.score.toLocaleString()+' points.';feedback.setAttribute('aria-live','polite');}root.dataset.personalBest=personal.best===null?'':String(personal.best);renderer.draw(state,paused,reduced.matches);if(measuring){const work=performance.now()-start;metrics.frameWorkMs+=work;metrics.peakFrameWorkMs=Math.max(metrics.peakFrameWorkMs,work);}
  root.querySelector('canvas').setAttribute('aria-label','Pinball playfield. Capacitor charge: '+Math.floor(state.capacitorCharge*100)+' percent. Multiplier: '+state.scoreMultiplier+' times. Score: '+state.score+' points.');
  const bucket=Math.round(state.charge*20);if(bucket!==chargeBucket){meter.value=bucket*5;chargeBucket=bucket;}
  if(now-lastUI>1000){const fps=metrics.frameMs?metrics.frames*1000/metrics.frameMs:0;diagnostics.textContent=`${fps.toFixed(1)} FPS observed · ${(metrics.physicsMs/Math.max(1,metrics.frames)).toFixed(3)} ms physics/frame · ${metrics.physicsSteps} fixed steps · ${metrics.restarts} restarts · ${metrics.cappedFrames} capped frames · ${(metrics.frameWorkMs/Math.max(1,metrics.frames)).toFixed(3)} ms total work/frame`;diagnostics.dataset.metrics=JSON.stringify({...metrics,meanPhysicsStepMs:metrics.physicsMs/Math.max(1,metrics.physicsSteps),fps,meanFrameWorkMs:metrics.frameWorkMs/Math.max(1,metrics.frames),droppedSecondsSinceRestart:clock.dropped});lastUI=now;}
  if(state.mode!=='over')raf=requestAnimationFrame(frame);else{updateUI();if(!reportedEnd){reportedEnd=true;onGameOver(state.score);}}
 }
 pauseButton.addEventListener('click',togglePause,{signal:abort.signal});
 root.querySelector('#pin-restart').addEventListener('click',()=>{stop();clearTimeout(bestTimer);input.clear();state=createState({magnets});personal.beginRun();root.dataset.personalCelebration='false';feedback.setAttribute('aria-live','off');reportedEnd=false;paused=false;clock.accumulator=0;clock.dropped=0;chargeBucket=-1;metrics.restarts++;destinations.reset();renderer.reset();feedback.textContent='';updateUI();schedule();root.focus({preventScroll:true});},{signal:abort.signal});
 root.querySelector('#pin-sound').addEventListener('click',async event=>{const on=await sound.toggle();event.target.textContent='Sound: '+(on?'on':'off');event.target.setAttribute('aria-pressed',String(on));},{signal:abort.signal});
 bindVisibility(document,pause,abort.signal);
 function fitPlayfield(){
  if(root.dataset.fitViewport!=='true')return;
  const frame=root.querySelector('.cabinet-frame'),controls=root.querySelector('.hold-controls'),statusLine=root.querySelector('.lifecycle-status'),feedbackLine=root.querySelector('.score-feedback');
  const side=matchMedia('(min-width:941px)').matches,styles=getComputedStyle(root),frameStyle=getComputedStyle(frame),wellStyle=getComputedStyle(frame.querySelector('.cabinet-well')),mainStyle=getComputedStyle(root.parentElement);
  const px=value=>parseFloat(value)||0,availableWidth=root.clientWidth-px(styles.paddingLeft)-px(styles.paddingRight);
  const extraX=px(frameStyle.paddingLeft)+px(frameStyle.paddingRight)+px(frameStyle.borderLeftWidth)+px(frameStyle.borderRightWidth)+px(wellStyle.paddingLeft)+px(wellStyle.paddingRight);
  const extraY=px(frameStyle.paddingTop)+px(frameStyle.paddingBottom)+px(frameStyle.borderTopWidth)+px(frameStyle.borderBottomWidth)+px(wellStyle.paddingTop)+px(wellStyle.paddingBottom);
  const gap=side?px(styles.rowGap):6,remaining=controls.getBoundingClientRect().height+statusLine.getBoundingClientRect().height+gap*3+px(styles.paddingBottom)+px(mainStyle.paddingBottom)+(side||feedbackLine.closest('.pin-highscores')?0:feedbackLine.getBoundingClientRect().height+4);
  const viewport=window.visualViewport?.height||innerHeight,height=Math.max(150,viewport-Math.max(0,frame.getBoundingClientRect().top)-remaining-extraY-8);
  const width=Math.max(100,Math.min(availableWidth,height*.6+extraX)),value=(Math.floor(width*10)/10)+'px';
  if(root.style.getPropertyValue('--pin-frame-width')!==value)root.style.setProperty('--pin-frame-width',value);
 }
 const frameSizer=new ResizeObserver(fitPlayfield);if(root.dataset.fitViewport==='true'){frameSizer.observe(root.querySelector('.hold-controls'));frameSizer.observe(root.querySelector('.lifecycle-status'));window.addEventListener('resize',fitPlayfield,{signal:abort.signal});window.visualViewport?.addEventListener('resize',fitPlayfield,{signal:abort.signal});requestAnimationFrame(fitPlayfield);}
 const observer=new ResizeObserver(()=>renderer.draw(state,paused,reduced.matches));observer.observe(root.querySelector('canvas'));
 root.dataset.engine='initialized';updateUI();renderer.draw(state,false,reduced.matches);schedule();root.focus({preventScroll:true});
 return {pause,getDiagnostics:()=>({...metrics,droppedSeconds:clock.dropped,meanPhysicsStepMs:metrics.physicsMs/Math.max(1,metrics.physicsSteps),fps:metrics.frameMs?metrics.frames*1000/metrics.frameMs:0,activeLoop:raf===null?0:1,mode:paused?'paused':state.mode,score:state.score,balls:state.ballsRemaining}),destroy(){stop();clearTimeout(bestTimer);input.destroy();frameSizer.disconnect();observer.disconnect();abort.abort();sound.destroy();}};
}
