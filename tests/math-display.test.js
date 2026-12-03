import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fractionParts,hasFraction} from '../js/math-display.js';
test('numeric and grouped fractions, mixed numbers, preserved text',()=>{
 assert.deepEqual(fractionParts('(4 × 5)/(15 × 6)'),[{raw:'(4 × 5)/(15 × 6)',whole:'',numerator:'4 × 5',denominator:'15 × 6'}]);
 assert.deepEqual(fractionParts('6 5/7'),[{raw:'6 5/7',whole:'6',numerator:'5',denominator:'7'}]);
 assert.equal(hasFraction('20 км/ч; https://example.com/123; 1/2/3'),false);
 const bank=JSON.parse(fs.readFileSync(new URL('../data/lesson.json',import.meta.url)));
 for(const t of bank.locations.flatMap(l=>l.tasks))for(const s of [t.statement,t.hint1,t.hint2,t.solution,...(t.options??[]).map(x=>x.text),...(t.items??[]).map(x=>x.text)]){
 const p=fractionParts(s);assert.equal(p.map(x=>x.raw??x.text).join(''),s);
 }
});
