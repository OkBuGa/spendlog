// Integration tests: they start the server and send real requests.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/database.js';

const PIZZA = { title: 'Pizza', amount: 11.9, category: 'Food', date: '2026-03-15' };

let database;
let server;

// Every test starts with a new and empty database in the memory.
beforeEach(async () => {
  database = openDatabase(':memory:');
  await new Promise((resolve) => {
    server = createApp(database).listen(0, resolve); // 0 means: use any free port
  });
});

afterEach(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => { server.close(resolve); });
  database.close();
});

// Sends a request and returns the status and the data of the answer.
async function send(method, path, data) {
  const response = await fetch(`http://localhost:${server.address().port}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined,
  });
  const text = await response.text();
  return { status: response.status, data: text ? JSON.parse(text) : null };
}

test('a new expense is saved and appears in the list', async () => {
  const answer = await send('POST', '/expenses', PIZZA);
  assert.equal(answer.status, 201);
  const list = await send('GET', '/expenses?month=2026-03');
  assert.deepEqual(list.data, [{ id: answer.data.id, ...PIZZA }]);
});

test('a wrong expense is not saved', async () => {
  const answer = await send('POST', '/expenses', { ...PIZZA, amount: 0 });
  assert.equal(answer.status, 400);
  assert.ok(answer.data.errors.amount);
  assert.deepEqual((await send('GET', '/expenses?month=2026-03')).data, []);
});

test('the list shows only the chosen month, newest first', async () => {
  await send('POST', '/expenses', { ...PIZZA, title: 'First', date: '2026-03-01' });
  await send('POST', '/expenses', { ...PIZZA, title: 'Last', date: '2026-03-31' });
  await send('POST', '/expenses', { ...PIZZA, title: 'April', date: '2026-04-01' });
  const { data } = await send('GET', '/expenses?month=2026-03');
  assert.deepEqual(data.map((expense) => expense.title), ['Last', 'First']);
});

test('the summary adds the amounts exactly', async () => {
  await send('POST', '/expenses', { ...PIZZA, amount: 0.1 });
  await send('POST', '/expenses', { ...PIZZA, amount: 0.2 });
  await send('POST', '/expenses', { ...PIZZA, amount: 5, category: 'Fun' });
  const { data } = await send('GET', '/summary?month=2026-03');
  assert.deepEqual(data, {
    total: 5.3,
    categories: [{ category: 'Fun', amount: 5 }, { category: 'Food', amount: 0.3 }],
  });
});

test('a deleted expense is gone, and deleting it again gives 404', async () => {
  const { data } = await send('POST', '/expenses', PIZZA);
  assert.equal((await send('DELETE', `/expenses/${data.id}`)).status, 204);
  assert.deepEqual((await send('GET', '/expenses?month=2026-03')).data, []);
  assert.equal((await send('DELETE', `/expenses/${data.id}`)).status, 404);
});

test('a request without a correct month gives an error', async () => {
  assert.equal((await send('GET', '/expenses')).status, 400);
  assert.equal((await send('GET', '/summary?month=March')).status, 400);
});
