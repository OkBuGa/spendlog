// This file defines the routes of the web server.
import express from 'express';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, checkExpense, isValidMonth } from './validation.js';

const PUBLIC_FOLDER = fileURLToPath(new URL('../public', import.meta.url));

// Creates the app but does not start it. The database is a parameter,
// so the tests can use a temporary database.
export function createApp(database) {
  const app = express();

  app.use(express.json()); // reads JSON data from the requests
  app.use(express.static(PUBLIC_FOLDER)); // sends the HTML, CSS and JavaScript files

  // The list and the summary both need a month, so we check it in one place.
  function checkMonth(req, res, next) {
    if (isValidMonth(req.query.month)) return next();
    return res.status(400).json({ error: 'The month must look like 2026-03.' });
  }

  // Sends the categories for the form.
  app.get('/api/categories', (req, res) => {
    res.json(CATEGORIES);
  });

  // Sends all expenses of one month.
  app.get('/api/expenses', checkMonth, (req, res) => {
    res.json(database.listExpenses(req.query.month));
  });

  // Saves a new expense, but only if all fields are correct.
  app.post('/api/expenses', (req, res) => {
    const { expense, errors } = checkExpense(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ errors });
    }
    const id = database.addExpense(expense);
    return res.status(201).json({ id, ...expense });
  });

  // Deletes one expense.
  app.delete('/api/expenses/:id', (req, res) => {
    if (!database.deleteExpense(Number(req.params.id))) {
      return res.status(404).json({ error: 'This expense does not exist.' });
    }
    return res.status(204).end(); // 204 means: done, nothing to send back
  });

  // Sends the totals of one month.
  app.get('/api/summary', checkMonth, (req, res) => {
    res.json(database.getSummary(req.query.month));
  });

  // Express comes here when something goes wrong, for example broken JSON.
  // It needs all four parameters to know that this is the error handler.
  app.use((error, req, res, next) => {
    const status = error.status ?? 500;
    if (status === 500) console.error(error);
    res.status(status).json({ error: 'The server could not handle this request.' });
  });

  return app;
}
