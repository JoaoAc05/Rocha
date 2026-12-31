// Rebuild the local-file-compatible texture data. Run from project root: node tools/embed-textures.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const map={};
for(const file of readdirSync('assets/materials')){
 const m=file.match(/^([a-z]+)-(color|normal|rough)\.webp$/);if(!m)continue;
 (map[m[1]]??={})[m[2]]='data:image/webp;base64,'+readFileSync('assets/materials/'+file).toString('base64');
}
writeFileSync('assets/js/texture-data.js','// Generated from assets/materials by tools/embed-textures.mjs.\nwindow.ROCHA_TEXTURES='+JSON.stringify(map)+';\n');
