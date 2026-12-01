import test from 'node:test';
import assert from 'node:assert/strict';
import {sortDocuments,filterDocuments} from '../lib/catalog.mjs';
const documents=[
 {id:'older-popular',created_at:'2026-11-01',like_count:12,subject:'Deutsch',grade:10,topic:'Essay',title:'A'},
 {id:'latest',created_at:'2026-12-01',like_count:2,subject:'Deutsch',grade:10,topic:'Essay',title:'B'},
 {id:'tie-newer',created_at:'2026-11-20',like_count:12,subject:'Mathematik',grade:9,topic:'Geraden',title:'C'},
 {id:'no-likes',created_at:'2026-11-10',subject:'Deutsch',grade:10,topic:'Essay',title:'D'}
];
test('newest order uses upload date, without changing input',()=>{
 assert.deepEqual(sortDocuments(documents).map(d=>d.id),['latest','tie-newer','no-likes','older-popular']);
 assert.equal(documents[0].id,'older-popular');
});
test('likes take priority over recency; ties show newer first; missing totals count as zero',()=>{
 assert.deepEqual(sortDocuments(documents,'likes').map(d=>d.id),['tie-newer','older-popular','latest','no-likes']);
});
test('sorting respects active subject filters',()=>{
 assert.deepEqual(sortDocuments(filterDocuments(documents,{subject:'Deutsch'}),'likes').map(d=>d.id),['older-popular','latest','no-likes']);
});
