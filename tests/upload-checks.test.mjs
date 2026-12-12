import test from 'node:test';
import assert from 'node:assert/strict';
import {uploadProblem} from '../lib/upload-checks.mjs';
const pdf=s=>new File(['%PDF-'+s],'a.pdf',{type:'application/pdf'});
test('Same bytes cannot be submitted as both proof and exam',async()=>{
 assert.match(await uploadProblem(pdf('doc'),pdf('doc')),/dieselbe/);
 assert.equal(await uploadProblem(pdf('doc'),pdf('sig')),'');
});
test('File headers are checked before transmission',async()=>{
 assert.match(await uploadProblem(pdf('a'),new File(['text'],'sig.png',{type:'image/png'})),/Format/);
 assert.match(await uploadProblem(new File(['text'],'a.pdf'),pdf('b')),/Aufgabenblatt/);
 assert.equal(await uploadProblem(pdf('a'),new File([new Uint8Array([255,216,255])],'sig.jpg',{type:'image/jpeg'})),'');
});
