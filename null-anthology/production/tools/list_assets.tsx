import fs from 'fs';
import {ASSETS} from '../src/brandkit/Kit';
fs.writeFileSync('brandkit/assets.json', JSON.stringify(ASSETS.map((a) => ({id: a.id, w: a.w, h: a.h, folder: a.folder, file: a.file, safe: !!a.safe}))));
console.log(ASSETS.length);
