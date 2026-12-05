import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateCatalogFiles,loadPrivateApprovals} from './jukebox-validation.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dir=path.join(root,'prototypes/jukebox');
const production=JSON.parse(fs.readFileSync(path.join(dir,'catalog.production.json'))),demo=JSON.parse(fs.readFileSync(path.join(dir,'catalog.demo.json')));
const approved=validateCatalogFiles(production,root,loadPrivateApprovals(process.env.RG_JUKEBOX_APPROVALS,root)),test=validateCatalogFiles(demo,root);
const listed=new Set([...approved.tracks,...test.tracks].map(t=>path.resolve(root,'.'+t.audioPath)));
function inspect(directory){for(const entry of fs.readdirSync(directory,{withFileTypes:true})){const file=path.join(directory,entry.name);if(entry.isDirectory())inspect(file);else if(/\.(mp3|m4a|ogg|webm|wav|flac|aif|aiff|aac)$/i.test(entry.name)&&!listed.has(file))throw Error('Unlisted audio/master file inside public jukebox folder: '+entry.name);}}
inspect(dir);
if(approved.audioBytes+test.audioBytes>250000000)throw Error('Combined hosted audio exceeds 250,000,000 bytes');
// No private registry contents are copied to this public manifest.
fs.writeFileSync(path.join(dir,'catalog.public.json'),JSON.stringify(production,null,2)+'\n');
// One active catalog for shared machines. Generated demo material stays labeled.
fs.writeFileSync(path.join(dir,'catalog.active.json'),JSON.stringify(production.tracks.length?production:demo,null,2)+'\n');
console.log(JSON.stringify({productionTracks:approved.tracks.length,productionAudioBytes:approved.audioBytes,demoTracks:test.tracks.length,demoAudioBytes:test.audioBytes,totalHostedBytes:approved.audioBytes+test.audioBytes,remainingBytes:250000000-approved.audioBytes-test.audioBytes}));
