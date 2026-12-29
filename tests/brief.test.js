import test from 'node:test';
import assert from 'node:assert/strict';
import { questions, write, subject, longDate, daysTo } from '../src/data/brief.js';

test('brief: a full one reads like a person wrote it', () => {
  const m = write({ want: 'a game', for: 'raya', then: ['visit a shop', 'tell a friend'], when: '2027-03-10', budget: 'RM 9,000', brand: 'nenek gym', name: 'siti', more: 'the mascot is a cat.' });
  assert.equal(m, "hi createne,\n\nwe're nenek gym, and we'd like a game, for hari raya. after people play with it, we want them to visit a shop and tell a friend.\n\nit has to be live by 10 march 2027. our budget is about RM 9,000.\n\nthe mascot is a cat.\n\nsiti");
});
test('brief: any mix of answers makes whole sentences', () => {
  const each = (id) => ['', ...questions.find((q) => q.id === id).options.map((o) => o[0])];
  for (const want of each('want')) for (const why of each('for')) for (const brand of ['', 'nenek gym']) { const m = write({ want, for: why, brand, then: [] }); assert.ok(!/undefined|null|\.\.|,\.| {2}/.test(m), m); assert.ok(subject({ want, brand }).length > 3); }
  assert.equal(write({}), 'hi createne,\n\n(your name)'); assert.equal(longDate('2027-02-06'), '6 february 2027'); assert.equal(daysTo('2027-03-10', '2027-03-01'), 9);
});
