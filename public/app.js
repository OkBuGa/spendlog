// This file runs in the browser. It loads the data from our server
// and updates the page without loading it again.

const form = document.querySelector('#expense-form');
const message = document.querySelector('#message');
const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

// The first day of the month that the user is looking at.
const today = new Date();
let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);

// Changes a date into text like "2026-03-15". We do not use toISOString(),
// because it uses UTC time and can return the day before.
function dateToText(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Sends a request to the server and returns the status and the data.
async function callServer(path, method = 'GET', data = undefined) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined,
  });
  // Status 204 has no data, so we must not read it as JSON.
  const result = response.status === 204 ? null : await response.json();
  return { ok: response.ok, data: result };
}

// Runs a function and shows a message if the server does not answer correctly.
async function tryTo(action) {
  message.hidden = true;
  try {
    await action();
  } catch (error) {
    console.error(error);
    message.textContent = 'Something went wrong. Please check that the server is running and try again.';
    message.hidden = false;
  }
}

// Creates an HTML element with a text. We use textContent and not innerHTML,
// so nobody can put HTML or scripts into the page with a title.
function createElement(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

// Shows the total and one bar for each category.
function showSummary(summary) {
  document.querySelector('#total').textContent = euro.format(summary.total);
  const rows = summary.categories.map(({ category, amount }) => {
    const row = createElement('li');
    const barSpace = createElement('div');
    const bar = createElement('div', '', 'bar');
    // The first category is the biggest one and gets the full width.
    bar.style.width = `${(amount / summary.categories[0].amount) * 100}%`;
    barSpace.append(bar);
    row.append(createElement('span', category), barSpace, createElement('span', euro.format(amount)));
    return row;
  });
  document.querySelector('#summary').replaceChildren(...rows);
}

// Shows the list of expenses.
function showExpenses(expenses) {
  const rows = expenses.map((expense) => {
    const row = createElement('li');
    const info = createElement('div', expense.title, 'info');
    const day = new Date(`${expense.date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    info.append(createElement('small', `${day}, ${expense.category}`));

    const button = createElement('button', 'Delete');
    button.setAttribute('aria-label', `Delete ${expense.title}`); // for screen readers
    button.addEventListener('click', () => tryTo(() => deleteExpense(expense.id)));

    row.append(info, createElement('strong', euro.format(expense.amount)), button);
    return row;
  });
  if (rows.length === 0) rows.push(createElement('li', 'There are no expenses in this month.', 'empty'));
  document.querySelector('#expenses').replaceChildren(...rows);
}

// Loads the data of the shown month and updates the page.
async function loadMonth() {
  const monthAtStart = shownMonth;
  const month = dateToText(shownMonth).slice(0, 7); // "2026-03-01" becomes "2026-03"
  document.querySelector('#month-name').textContent = shownMonth.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  // Both requests run at the same time, this is faster.
  const [expenses, summary] = await Promise.all([
    callServer(`/expenses?month=${month}`),
    callServer(`/summary?month=${month}`),
  ]);
  if (!expenses.ok || !summary.ok) throw new Error('The month could not be loaded.');
  // If the user already clicked to another month, this answer is too old.
  if (monthAtStart !== shownMonth) return;
  showExpenses(expenses.data);
  showSummary(summary.data);
}

// Goes one month back (-1) or forward (1).
function changeMonth(step) {
  shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + step, 1);
  return loadMonth();
}

async function deleteExpense(id) {
  await callServer(`/expenses/${id}`, 'DELETE');
  await loadMonth();
}

// Shows the error messages under the fields. Without errors it removes them.
function showErrors(errors = {}) {
  for (const element of form.querySelectorAll('.error')) {
    element.textContent = errors[element.dataset.field] ?? '';
  }
}

async function addExpense() {
  const expense = Object.fromEntries(new FormData(form));
  const answer = await callServer('/expenses', 'POST', expense);
  showErrors(answer.data.errors);
  if (!answer.ok) {
    if (!answer.data.errors) throw new Error(answer.data.error);
    return; // the user can correct the fields now
  }

  // We keep the category and the date, because people often add
  // more than one expense for the same day.
  form.elements.title.value = '';
  form.elements.amount.value = '';
  form.elements.title.focus();

  // Show the month of the new expense, so the user can see it in the list.
  const [year, month] = expense.date.split('-').map(Number);
  shownMonth = new Date(year, month - 1, 1);
  await loadMonth();
}

// Connect the buttons and the form with the functions.
form.addEventListener('submit', (event) => {
  event.preventDefault(); // stop the browser from loading the page again
  tryTo(addExpense);
});
document.querySelector('#previous').addEventListener('click', () => tryTo(() => changeMonth(-1)));
document.querySelector('#next').addEventListener('click', () => tryTo(() => changeMonth(1)));

// This runs once when the page opens.
tryTo(async () => {
  form.elements.date.value = dateToText(today);
  const categories = await callServer('/categories');
  form.elements.category.replaceChildren(...categories.data.map((name) => new Option(name)));
  await loadMonth();
});
