// Unit tests: they check single functions without the server.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkExpense, isValidDate, isValidMonth } from '../src/validation.js';

const PIZZA = { title: 'Pizza', amount: '11.90', category: 'Food', date: '2026-03-15' };

test('a correct expense has no errors', () => {
  const { expense, errors } = checkExpense({ ...PIZZA, title: '  Pizza  ' });
  assert.deepEqual(errors, {});
  assert.equal(expense.title, 'Pizza'); // spaces are removed
  assert.equal(expense.amount, 11.9); // text becomes a number
});

test('every wrong field gets its own error message', () => {
  const { errors } = checkExpense({ title: ' ', amount: '', category: 'Cars', date: '' });
  assert.deepEqual(Object.keys(errors), ['title', 'amount', 'category', 'date']);
});

test('negative amounts and text are not allowed as amount', () => {
  assert.ok(checkExpense({ ...PIZZA, amount: '-5' }).errors.amount);
  assert.ok(checkExpense({ ...PIZZA, amount: 'ten' }).errors.amount);
});

test('dates that do not exist are refused', () => {
  assert.equal(isValidDate('2028-02-29'), true); // 2028 is a leap year
  assert.equal(isValidDate('2026-02-30'), false);
  assert.equal(isValidDate('15.03.2026'), false);
});

test('a month must be between 01 and 12', () => {
  assert.equal(isValidMonth('2026-12'), true);
  assert.equal(isValidMonth('2026-13'), false);
  assert.equal(isValidMonth(undefined), false);
});
