// This file is the only place where we use SQL.
import { DatabaseSync } from 'node:sqlite';

// Opens the database and returns the functions that the app needs.
// The path is a file name, or ":memory:" for the tests.
export function openDatabase(path) {
  const db = new DatabaseSync(path);

  // We save the amount in cents as a whole number. Decimal numbers are not
  // exact in computers, for example 0.1 + 0.2 is 0.30000000000000004.
  db.exec(`
    CREATE TABLE IF NOT EXISTS expenses (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      title    TEXT    NOT NULL,
      cents    INTEGER NOT NULL,
      category TEXT    NOT NULL,
      date     TEXT    NOT NULL
    )
  `);

  return {
    // Returns all expenses of one month, the newest first.
    // Dates start with the month, so "2026-03%" finds all days in March.
    listExpenses(month) {
      return db.prepare(`
        SELECT id, title, cents / 100.0 AS amount, category, date
        FROM expenses WHERE date LIKE ? ORDER BY date DESC, id DESC
      `).all(`${month}%`);
    },

    // Saves a new expense and returns its id.
    // The question marks protect the app against SQL injection.
    addExpense({ title, amount, category, date }) {
      const result = db.prepare('INSERT INTO expenses (title, cents, category, date) VALUES (?, ?, ?, ?)')
        .run(title, Math.round(amount * 100), category, date);
      return Number(result.lastInsertRowid);
    },

    // Deletes one expense. Returns false if the id does not exist.
    deleteExpense(id) {
      return db.prepare('DELETE FROM expenses WHERE id = ?').run(id).changes === 1;
    },

    // Returns the total of one month and the total of each category.
    getSummary(month) {
      const rows = db.prepare(`
        SELECT category, SUM(cents) AS cents
        FROM expenses WHERE date LIKE ? GROUP BY category ORDER BY cents DESC
      `).all(`${month}%`);
      const totalCents = rows.reduce((sum, row) => sum + row.cents, 0);
      return {
        total: totalCents / 100,
        categories: rows.map((row) => ({ category: row.category, amount: row.cents / 100 })),
      };
    },

    // Deletes everything. Only the demo data script uses this.
    deleteAll() {
      db.exec('DELETE FROM expenses');
    },

    close() {
      db.close();
    },
  };
}
