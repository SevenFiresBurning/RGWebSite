import fs from 'node:fs';
import path from 'node:path';
import {validateCatalog} from '../prototypes/jukebox/catalog.js';
export function requireClearance(track,registry){const a=registry[track.authorizationReference];if(!a||!a.trackIds?.includes(track.id)||!['soundRecording','composition','websitePlayback','reproduction','performance'].every(key=>a[key]===true))throw Error('Missing separate recording/composition and website-use clearance: '+track.id);}
export function validateCatalogFiles(catalog,root,registry={}){
 const result=validateCatalog(catalog);
 for(const t of result.tracks){
  const file=path.resolve(root,'.'+t.audioPath),art=path.resolve(root,'.'+t.artworkPath);
  if(!file.startsWith(path.resolve(root)+path.sep)||!art.startsWith(path.resolve(root)+path.sep))throw Error('Media must remain in public workspace');
  if(!fs.existsSync(file)||!fs.existsSync(art))throw Error('Missing audio or artwork for '+t.id);
  if(fs.statSync(file).size!==t.audioBytes)throw Error('Audio byte count differs from manifest: '+t.id);
  const data=fs.readFileSync(file),ext=path.extname(file).toLowerCase();
  const valid={mp3:ext==='.mp3'&&(data.subarray(0,3).toString()==='ID3'||(data[0]===255&&(data[1]&224)===224)),m4a:ext==='.m4a'&&data.subarray(4,8).toString()==='ftyp',ogg:ext==='.ogg'&&data.subarray(0,4).toString()==='OggS',webm:ext==='.webm'&&data.subarray(0,4).equals(Buffer.from([26,69,223,163])),'wav-mulaw':ext==='.wav'&&data.length>=58&&data.subarray(0,4).toString()==='RIFF'&&data.subarray(8,12).toString()==='WAVE'&&data.readUInt16LE(20)===7};
  if(!valid[t.format])throw Error('Unsupported/uncompressed or mislabeled playback file: '+t.id);
  if(catalog.mode==='production'){
   requireClearance(t,registry);
  }
 }
 return result;
}
export function loadPrivateApprovals(filename,root){if(!filename)return {};const resolved=path.resolve(filename);if(resolved===path.resolve(root)||resolved.startsWith(path.resolve(root)+path.sep))throw Error('Private authorization registry must be outside public website root');return JSON.parse(fs.readFileSync(resolved,'utf8'));}
