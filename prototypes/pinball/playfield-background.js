import {drawStaticSchematic} from './schematic-render.js';
// Static layer is cached once; event illumination is drawn separately.
export function createCircuitBoard(options={}){const board=document.createElement('canvas');board.width=600;board.height=1000;drawStaticSchematic(board.getContext('2d'),options);return board;}
