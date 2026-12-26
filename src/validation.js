// This file checks the data that comes from the browser.

// The user can only choose one of these categories.
export const CATEGORIES = ['Food', 'Rent', 'Transport', 'Fun', 'Health', 'Other'];

// Returns true if the text is a real date like "2026-03-15".
// JavaScript changes "2026-02-30" into 2 March, so we compare the result
// with the original text to find dates that do not exist.
export function isValidDate(text) {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
}

// Returns true if the text is a month like "2026-03".
export function isValidMonth(text) {
  return typeof text === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(text);
}

// Checks a new expense. It returns the cleaned expense and a list of errors.
// The key of each error is the name of the form field, so the browser
// knows where to show the message.
export function checkExpense(input) {
  const data = input ?? {};
  const errors = {};

  const expense = {
    title: typeof data.title === 'string' ? data.title.trim() : '',
    amount: Number(data.amount),
    category: data.category,
    date: data.date,
  };

  if (expense.title.length < 1 || expense.title.length > 50) {
    errors.title = 'Please enter a title with 1 to 50 characters.';
  }
  // 0.01 is the smallest amount, so an empty field (0) is also an error.
  if (!(expense.amount >= 0.01 && expense.amount <= 100000)) {
    errors.amount = 'Please enter an amount between 0.01 and 100000.';
  }
  if (!CATEGORIES.includes(expense.category)) {
    errors.category = 'Please choose a category from the list.';
  }
  if (!isValidDate(expense.date)) {
    errors.date = 'Please enter a valid date.';
  }

  return { expense, errors };
}
