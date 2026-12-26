// This script fills the database with demo data.
// Attention: it deletes all existing expenses first.
import { fileURLToPath } from 'node:url';
import { openDatabase } from './database.js';

const databaseFile = process.env.DB_FILE ?? fileURLToPath(new URL('../data/spendlog.db', import.meta.url));
const database = openDatabase(databaseFile);

// Returns a month as text. 0 is this month and -1 is the last month.
function getMonth(difference) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + difference, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

// Each line: month, day, title, amount, category
const DEMO_DATA = [
  [0, '01', 'Room in shared flat', 420, 'Rent'],
  [0, '02', 'Weekly shopping', 46.35, 'Food'],
  [0, '04', 'Train ticket', 49, 'Transport'],
  [0, '06', 'Cinema with friends', 12.5, 'Fun'],
  [0, '08', 'Pharmacy', 8.95, 'Health'],
  [0, '09', 'Weekly shopping', 38.2, 'Food'],
  [0, '11', 'Pizza', 11.9, 'Food'],
  [-1, '01', 'Room in shared flat', 420, 'Rent'],
  [-1, '03', 'Weekly shopping', 51.1, 'Food'],
  [-1, '05', 'Train ticket', 49, 'Transport'],
  [-1, '17', 'Concert', 35, 'Fun'],
  [-1, '21', 'Notebook and pens', 9.4, 'Other'],
];

database.deleteAll();
for (const [month, day, title, amount, category] of DEMO_DATA) {
  database.addExpense({ title, amount, category, date: `${getMonth(month)}-${day}` });
}
database.close();
console.log(`${DEMO_DATA.length} demo expenses were added.`);
