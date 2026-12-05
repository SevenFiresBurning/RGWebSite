export const CATALOG_LIMITS={tracks:25,audioBytes:250000000};
export function validateCatalog(catalog,{mode=catalog?.mode}={}){
 if(catalog?.schemaVersion!==1||!['production','demo'].includes(mode)||catalog.mode!==mode||!Array.isArray(catalog.tracks))throw Error('Invalid versioned jukebox catalog');
 if(catalog.tracks.length>CATALOG_LIMITS.tracks)throw Error('Jukebox supports at most 25 tracks');
 const ids=new Set();let bytes=0;
 for(const t of catalog.tracks){
  const allowed=new Set(['id','artist','title','release','duration','audioPath','audioBytes','format','artworkPath','artworkAlt','biography','officialLinks','songwritingCredits','recordingCredits','rightsHolder','authorizationReference','approvalStatus','publicationStatus','displayOrder']);
  if(Object.keys(t).some(key=>!allowed.has(key)))throw Error('Unexpected/private field in public catalog');
  if(typeof t.id!=='string'||!/^[a-z0-9-]+$/.test(t.id)||ids.has(t.id))throw Error('Missing or duplicate track ID');ids.add(t.id);
  for(const key of ['artist','title','audioPath','artworkPath','artworkAlt','rightsHolder','authorizationReference'])if(typeof t[key]!=='string'||!t[key].trim())throw Error('Missing public metadata: '+key);
  for(const key of ['release','biography'])if(typeof t[key]!=='string')throw Error('Missing optional public text field: '+key);
  if(!Number.isInteger(t.audioBytes)||t.audioBytes<1||!Number.isFinite(t.duration)||t.duration<=0||!Number.isInteger(t.displayOrder))throw Error('Invalid track size/duration/order');
  if(!/^[A-Z0-9_-]{1,80}$/.test(t.authorizationReference))throw Error('Authorization must be an opaque reference, not a private document or URL');
  if(!t.audioPath.startsWith('/prototypes/jukebox/')||t.audioPath.includes('..')||!t.artworkPath.startsWith('/')||t.artworkPath.startsWith('//')||t.artworkPath.includes('..'))throw Error('Unsafe local media path');
  if(!Array.isArray(t.songwritingCredits)||!Array.isArray(t.recordingCredits)||!Array.isArray(t.officialLinks))throw Error('Missing credits or official links');
  for(const link of t.officialLinks)if(typeof link.label!=='string'||!((link.href?.startsWith('/')&&!link.href.startsWith('//'))||link.href?.startsWith('https://')))throw Error('Unsafe official link');
  if(mode==='production'&&(t.approvalStatus!=='approved'||t.publicationStatus!=='public'||!['mp3','m4a','ogg','webm'].includes(t.format)))throw Error('Unapproved or uncompressed production track');
  if(mode==='demo'&&(t.approvalStatus!=='demo-only'||t.publicationStatus!=='prototype-only'||!t.audioPath.startsWith('/prototypes/jukebox/demo-audio/')||t.format!=='wav-mulaw'))throw Error('Demo material must remain isolated');
  bytes+=t.audioBytes;
 }
 if(bytes>CATALOG_LIMITS.audioBytes)throw Error('Jukebox audio exceeds 250,000,000 bytes');
 return {tracks:[...catalog.tracks].sort((a,b)=>a.displayOrder-b.displayOrder),audioBytes:bytes,remainingBytes:CATALOG_LIMITS.audioBytes-bytes};
}
