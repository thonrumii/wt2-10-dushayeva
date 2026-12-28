const test = require('node:test');
const assert = require('node:assert/strict');
const { create, list } = require('../services/courses.service');

test('a duplicate code is rejected in any letter case', async () => {
  await assert.rejects(
    create({ code: 'wt1208', title: 'Duplicate', credits: 3, trimester: 1, language: 'en', capacity: 10 }),
    (err) => err.type === 'conflict'
  );
});

test('an unknown sort field is rejected before reading any data', async () => {
  await assert.rejects(list({ sort: 'password' }), (err) => err.type === 'validation');
});

test('the default sort orders results by code ascending', async () => {
  const codes = (await list({})).data.map((c) => c.code);
  assert.deepEqual(codes, [...codes].sort());
});