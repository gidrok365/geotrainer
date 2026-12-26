import React from "react";
import {staticFile} from 'remotion';
const css = `
@font-face{font-family:'Inter';font-weight:400;src:url(${staticFile('fonts/inter-latin-400-normal.woff2')}) format('woff2');}
@font-face{font-family:'Inter';font-weight:700;src:url(${staticFile('fonts/inter-latin-700-normal.woff2')}) format('woff2');}
@font-face{font-family:'IBM Plex Mono';font-weight:500;src:url(${staticFile('fonts/ibm-plex-mono-latin-500-normal.woff2')}) format('woff2');}
@font-face{font-family:'Caveat';font-weight:600;src:url(${staticFile('fonts/caveat-latin-600-normal.woff2')}) format('woff2');}
`;
export const Fonts = () => <style>{css}</style>;
