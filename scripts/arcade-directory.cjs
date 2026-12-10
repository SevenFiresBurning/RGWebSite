const manifest=require('../web-development/arcade/games.json');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
// Static HTML only: directory rendering never fetches a game or starts an engine.
function arcadeDirectory(include=()=>true){return manifest.games.filter(include).map(game=>{
 const target=game.playUrl||game.projectUrl,art=game.artwork;
 const dimensions=art.width&&art.height?` width="${art.width}" height="${art.height}"`:'';
 if(game.developmentPopup)return `<article class="gallery-card" data-game-id="${esc(game.id)}" data-pinball-points="${game.pinball?.points??100}" data-full-circuit="${game.pinball?.fullCircuitTarget!==false}"><button type="button" class="collection-preview" data-development-game="${esc(game.id)}" aria-label="${esc(game.launchAriaLabel)}"><img src="${esc(art.src)}" alt="${esc(art.alt)}" loading="lazy" /></button><div><p class="eyebrow">${esc(game.eyebrow)}</p><h2>${esc(game.title)}</h2><p>${esc(game.description)}</p><button class="button" type="button" data-development-game="${esc(game.id)}">${esc(game.launchLabel)}</button></div></article>`;
 return `<article class="gallery-card" data-game-id="${esc(game.id)}" data-pinball-points="${game.pinball?.points??100}" data-full-circuit="${game.pinball?.fullCircuitTarget!==false}"><a class="collection-preview" href="${esc(target)}" aria-label="${esc(game.launchAriaLabel)}"><img src="${esc(art.src)}"${dimensions} alt="${esc(art.alt)}" loading="lazy" /></a><div><p class="eyebrow">${esc(game.eyebrow)}</p><h2>${esc(game.title)}</h2><p>${esc(game.description)}</p><a class="button" href="${esc(target)}" aria-label="${esc(game.launchAriaLabel)}">${esc(game.launchLabel)} <span aria-hidden="true">→</span></a></div></article>`;
 }).join('');}
module.exports={arcadeDirectory};
