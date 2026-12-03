import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {inventoryEntries} from '../js/inventory.js';
const story=JSON.parse(await readFile(new URL('../data/story.json',import.meta.url),'utf8'));
const derived=(complete=[],placedGiftIds=[])=>({complete,results:{koschei:{placedGiftIds}}});
test('Inventory starts with key and rulebook, no locked rewards',()=>{
 assert.deepEqual(inventoryEntries(story,derived()).map(x=>x.id),['key','rulebook']);
 assert.deepEqual(inventoryEntries(story,derived(['bayun'])).map(x=>x.title),['Ключ','Лесной устав',story.rooms[0].reward]);
});
test('Inventory reads valid room completion and individual gift IDs, including repair',()=>{
 const ids=inventoryEntries(story,derived(['bayun','solovey'],['gift_apple','gift_yarn','gift_apple'])).map(x=>x.id);
 assert.deepEqual(ids,['key','rulebook','bayun','solovey','gift_apple','gift_yarn']);
 assert.ok(!ids.includes('auka')&&!ids.includes('koschei')&&!ids.includes('gift_sourcream'));
});
test('Full inventory uses existing images and readable gift labels',async()=>{
 const entries=inventoryEntries(story,derived(story.rooms.map(r=>r.id),['gift_apple','gift_mirror','gift_tablecloth','gift_boots','gift_yarn']));
 assert.equal(entries.length,12);
 assert.deepEqual(entries.slice(-5).map(x=>x.title),story.rooms.at(-1).steps);
 for(const item of entries){
  await access(new URL('../'+item.asset,import.meta.url));
  if(item.badge)await access(new URL('../'+item.badge,import.meta.url));
 }
});
