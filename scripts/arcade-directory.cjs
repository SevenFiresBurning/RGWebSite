const manifest=require('../web-development/arcade/games.json');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
// Static HTML only: directory rendering never fetches a game or starts an engine.
function arcadeDirectory(){return manifest.games.map(game=>{
 const target=game.playUrl||game.projectUrl,art=game.artwork;
 const dimensions=art.width&&art.height?` width="${art.width}" height="${art.height}"`:'';
 return `<article class="gallery-card"><a class="collection-preview" href="${esc(target)}" aria-label="${esc(game.launchAriaLabel)}"><img src="${esc(art.src)}"${dimensions} alt="${esc(art.alt)}" loading="lazy" /></a><div><p class="eyebrow">${esc(game.eyebrow)}</p><h2>${esc(game.title)}</h2><p>${esc(game.description)}</p><a class="button" href="${esc(target)}" aria-label="${esc(game.launchAriaLabel)}">${esc(game.launchLabel)} <span aria-hidden="true">→</span></a></div></article>`;
 }).join('');}
module.exports={arcadeDirectory};
