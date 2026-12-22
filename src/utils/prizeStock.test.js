// Run: node --test src/utils/prizeStock.test.js
import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeServiceStock } from './prizeStock.js';
const sub = (id, hasStock) => ({ id, hasStock, imagen: `img${id}` });
const allowed = () => [
  { prizeTypeId: 10, hasStock: true, imageUrl: 'a', subtypes: [sub(7, false), sub(6, true)] },
  { prizeTypeId: 11, hasStock: true, subtypes: null },
  { prizeTypeId: 12, hasStock: true, subtypes: [sub(9, true), sub(8, true)] },
  { prizeTypeId: 13, hasStock: false, subtypes: null },
];
const view = (r) => r.map((p) => [p.prizeTypeId, p.hasStock, (p.subtypes || []).map((s) => s.hasStock)]);

test('only ever turns stock off, per service', () => {
// QA today: no type-level flag, only types 10 and 12 -> derive from subtypes
let r = mergeServiceStock(allowed(), [
  { prizeTypeId: 10, subtypes: [sub(7, false), sub(6, false)] },
  { prizeTypeId: 12, subtypes: [sub(9, false), sub(8, true)] },
]);
assert.deepEqual(view(r), [[10, false, [false, false]], [11, true, []], [12, true, [false, true]], [13, false, []]]);
assert.equal(r[0].imageUrl, 'a');
assert.equal(r[2].subtypes[0].imagen, 'img9');

// Backend note: type flag rules, types without subtypes included
r = mergeServiceStock(allowed(), [
  { prizeTypeId: 11, hasStock: false, subtypes: [] },
  { prizeTypeId: 12, hasStock: false, subtypes: [sub(9, true), sub(8, true)] },
  { prizeTypeId: 13, hasStock: true, subtypes: [] },
]);
assert.deepEqual(view(r), [[10, true, [false, true]], [11, false, []], [12, false, [false, false]], [13, false, []]]);

// Missing or invalid response keeps the list untouched
assert.deepEqual(mergeServiceStock(allowed(), null), allowed());
assert.deepEqual(mergeServiceStock(allowed(), []), allowed());
});
