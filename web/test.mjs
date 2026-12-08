import assert from 'node:assert/strict';
import {extractPreviews} from './previews.js';
const b=Buffer.from([255,216,255,...Array(64).fill(1),255,217]).toString('base64');
const xml='<xmpGImg:image>'+b+'</xmpGImg:image>';
assert.equal(extractPreviews(Buffer.from(xml+xml)).length,1);
assert.equal(extractPreviews(Buffer.from('no previews')).length,0);
console.log('Preview extraction tests passed');
