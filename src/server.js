// This file starts the application.
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { openDatabase } from './database.js';

// Port and database file can be changed with environment variables.
const port = process.env.PORT ?? 3000;
const databaseFile = process.env.DB_FILE ?? fileURLToPath(new URL('../data/spendlog.db', import.meta.url));

createApp(openDatabase(databaseFile)).listen(port, (error) => {
  if (error) {
    console.error(`The server could not start: ${error.message}`);
    process.exit(1);
  }
  console.log(`SpendLog is running: http://localhost:${port}`);
});
