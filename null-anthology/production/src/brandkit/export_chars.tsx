// Node-side export of the ORIGINAL character rigs as static SVG (used for logo with NULL).
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import fs from 'fs';
import {Null, NULL_BASE} from '../characters/Null';
const out = process.argv[2];
const nullSvg = renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" viewBox="-140 -430 280 440"><Null p={{...NULL_BASE, slash: 30}} frame={10} shadow={false} /></svg>);
fs.writeFileSync(out + '/null_static.svg', nullSvg);
const nullMono = renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" viewBox="-140 -430 280 440"><Null p={{...NULL_BASE, slash: 30}} frame={10} shadow={false} mono /></svg>);
fs.writeFileSync(out + '/null_static_mono.svg', nullMono);
console.log(nullSvg.length, nullMono.length);
