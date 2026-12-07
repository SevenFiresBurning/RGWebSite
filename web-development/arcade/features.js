(() => {
  'use strict';
  const store = window.RGArcadeStore;
  const selector = document.querySelector('#score-game');
  selector.addEventListener('change', renderScores);
  const gameButtons = [...document.querySelectorAll('[data-score-game]')];
  function selectGame(button) {
    selector.value = button.dataset.scoreGame;
    gameButtons.forEach(item => {const active=item===button;item.setAttribute('aria-checked',String(active));item.tabIndex=active?0:-1;});
    renderScores();
  }
  gameButtons.forEach((button,index) => {
    button.addEventListener('click',() => selectGame(button));
    button.addEventListener('keydown',event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault(); const target=event.key==='Home'?0:event.key==='End'?gameButtons.length-1:(index+(event.key==='ArrowRight'?1:-1)+gameButtons.length)%gameButtons.length;
      selectGame(gameButtons[target]); gameButtons[target].focus();
    });
  });
  let scoreRequest = 0;
  async function renderScores() {
    const current = ++scoreRequest, game = selector.value;
    const body = document.querySelector('#score-rows');
    body.replaceChildren();
    document.querySelector('.score-table caption').textContent = selector.selectedOptions[0].textContent+' — Top 10';
    const play = document.querySelector('#score-play');
    play.href = game === 'rg-pinball' ? (document.querySelector('#pin-start-panel')?(document.querySelector('#pin-start-panel').hidden?'#pin-machine':'#pin-play'):'/web-development/built-by-rg/arcade/#pin-play') : game === 'ur-in-trouble' ? '/web-development/arcade/games/urine-trouble/' : '/web-development/arcade/games/hatgame/';
    play.textContent = 'Play '+selector.selectedOptions[0].textContent;
    const message = document.querySelector('#score-empty');
    message.hidden = false; message.textContent = 'Loading public scores…';
    let rows;
    try { rows = await store.scores(game); }
    catch (error) { if (current === scoreRequest) message.textContent = error.message; return; }
    if (current !== scoreRequest) return;
    for (let i=0; i<10; i++) {
      const row = document.createElement('tr');
      for (const value of [String(i+1).padStart(2,'0'), rows[i]?.initials || '—', rows[i]?.score.toLocaleString() || '—']) {
        const cell = document.createElement('td'); cell.textContent = value; row.append(cell);
      }
      body.append(row);
    }
    document.querySelector('#score-empty').hidden = rows.length > 0;
    message.textContent = 'No public scores yet. Finish a run to enter your initials.';
  }
  let wallRequest = 0;
  document.addEventListener('rg:score-saved',event=>{const button=gameButtons.find(item=>item.dataset.scoreGame===event.detail.game);if(button)selectGame(button);});
  let activeNotes = [];
  const noteNodes=new Map();
  const venue = document.querySelector('[aria-labelledby="wall-heading"] .venue-wall');
  function layoutNotes() {
    const wall=document.querySelector('#wall-notes');
    const scores=document.querySelector('[aria-labelledby="scores-heading"]');
    const games=document.querySelector('.arcade-collection')||document.querySelector('#review-field');
    const bottom=matchMedia('(min-width:1150px)').matches?Math.max(scores.getBoundingClientRect().bottom,games.getBoundingClientRect().bottom):scores.getBoundingClientRect().bottom;
    // A6 stacks Wall and scores: measuring the directory below would feed height back into itself.
    venue.style.height=document.querySelector('.arcade-room,#review-field')?'auto':Math.max(240,bottom-venue.getBoundingClientRect().top)+'px';
    const now=Date.now()+(store.wallClockOffset||0);
    activeNotes.forEach(note => {
      const mark=noteNodes.get(note.id);
      wall.append(mark);
    });
    for (const host of [wall]) {
      const width=host.clientWidth; if (!width) continue;
      const columns=matchMedia('(max-width:600px)').matches?1:2;
      const rows=Array(columns).fill(12);
      [...host.children].forEach((mark,index) => {
        const note=activeNotes.find(item=>item.id===mark.dataset.noteId);
        const p=window.RGWallLayout.presentation(note,activeNotes.length,now);
        const inset=4, lane=width/columns, column=index%columns;
        const noteWidth=Math.max(24,lane-12);
        Object.assign(mark.style,{width:noteWidth+'px',height:'auto',minHeight:noteWidth+'px',fontSize:'14px',left:column*lane+inset+Math.max(0,(lane-noteWidth-inset*2))*p.x+'px',top:rows[column]+'px'});
        const safeAngle=Math.atan(Math.max(0,inset-2)*2/Math.max(1,mark.offsetHeight))*180/Math.PI;
        const rotation=Math.sign(p.rotation)*Math.min(Math.abs(p.rotation),safeAngle);
        mark.style.setProperty('--tilt',rotation+'deg'); mark.style.setProperty('--age',String(p.age));
        mark.style.backgroundColor=`hsl(44 ${32+p.age*12}% ${86-p.age*16}%)`;
        mark.style.opacity=String(1-p.age*.12);
        rows[column]+=mark.offsetHeight+12+noteWidth*Math.sin(Math.abs(rotation)*Math.PI/180);
      });
      host.style.height=Math.max(24,...rows.map(y=>y+18))+'px';
    }
  }
  let lastWallWidth=0;
  new ResizeObserver(entries => {const width=entries[0].contentRect.width;if(width!==lastWallWidth){lastWallWidth=width;layoutNotes();}}).observe(document.querySelector('#wall-notes'));
  new ResizeObserver(layoutNotes).observe(document.querySelector('.arcade-layout,#review-field'));
  new ResizeObserver(layoutNotes).observe(document.querySelector('[aria-labelledby="scores-heading"]'));
  async function renderWall() {
    const current = ++wallRequest;
    const wall = document.querySelector('#wall-notes');
    const message = document.querySelector('#wall-empty');
    message.hidden = false; message.textContent = 'Loading The Wall…';
    let notes;
    try {notes = await store.notes();}
    catch(error) {if (current === wallRequest) message.textContent = error.message; return;}
    if (current !== wallRequest) return;
    const now=Date.now()+(store.wallClockOffset||0);
    activeNotes=notes.filter(note => !window.RGWallLayout.presentation(note,notes.length,now).expired).slice(-50);
    const ids=new Set(activeNotes.map(note=>note.id));
    noteNodes.forEach((mark,id) => {if(!ids.has(id)){mark.remove();noteNodes.delete(id);}});
    activeNotes.forEach(note => {
      let mark=noteNodes.get(note.id);
      if (!mark) {mark=document.createElement('p');mark.dataset.noteId=note.id;noteNodes.set(note.id,mark);}
      mark.className = 'wall-note marker-'+note.color;
      mark.textContent=note.text; mark.title=new Date(note.createdAt).toLocaleDateString(); mark.tabIndex=0;
    });
    layoutNotes();
    document.querySelector('#wall-empty').hidden = activeNotes.length > 0;
    message.textContent = 'A fresh patch of wall. Leave the first mark.';
  }
  const form = document.querySelector('#wall-form');
  const editor = document.createElement('dialog'); editor.className = 'wall-editor';
  editor.setAttribute('aria-labelledby', 'wall-editor-heading');
  const heading = document.createElement('h2'); heading.id = 'wall-editor-heading'; heading.textContent = 'Leave your mark';
  const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close editor';
  editor.append(heading, form, close); document.body.append(editor);
  const open = document.createElement('button'); open.type = 'button'; open.className = 'wall-open'; open.textContent = 'Write a note';
  venue.prepend(open);
  open.addEventListener('click', () => { editor.showModal(); form.elements.message.focus(); });
  close.addEventListener('click', () => editor.close());
  editor.addEventListener('close', () => open.focus());
  let noteId = null;
  form.addEventListener('input', () => {noteId = null;});
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = form.querySelector('[type=submit]'); if (submit.disabled) return;
    submit.disabled = true; noteId ||= crypto.randomUUID();
    const status = document.querySelector('#wall-status'); status.textContent = 'Posting your note…';
    try {
      const saved = await store.saveNote(form.elements.message.value,form.elements.marker.value,noteId);
      if (saved.ok) {status.textContent = 'Your note is on The Wall for everyone to see.'; form.elements.message.value = ''; noteId = null; renderWall();}
    } catch(error) {status.textContent = error.message;}
    finally {submit.disabled = false;}
  });
  window.addEventListener('focus', () => { renderScores(); renderWall(); });
  window.addEventListener('pageshow', () => { renderScores(); renderWall(); });
  window.setInterval(renderWall,60000);
  renderScores(); renderWall();
})();
