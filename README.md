# SpendLog

SpendLog is a small web application to track personal expenses. You add what you
spent, and the app shows the total of the month and the total of each category.

This project is a solution for the course Project Java and Web Development
(DLBCSPJWD01). Author: Okan Burhan Gazioğlu.

![Desktop view](docs/desktop.png)

## How to install and run

You need [Node.js](https://nodejs.org) version 22.13 or newer. You do not need a
database server, an API key or an account.

Open a terminal in this folder and run these commands:

```
npm install
npm run seed
npm start
```

Then open <http://localhost:3000> in your browser. Press Ctrl+C to stop the server.

The command `npm run seed` adds demo data. You can skip it if you want to start with
an empty list. Be careful: it **deletes** all expenses that you saved before.

If port 3000 is already in use, you can choose another one:

- Windows PowerShell: `$env:PORT=4000; npm start`
- macOS and Linux: `PORT=4000 npm start`

## How to run the tests

```
npm test
```

There are 11 tests. 5 of them are unit tests for the input checks. The other 6 are
integration tests that send real requests to the server.

## Technologies

| Part | Technology | Why |
| --- | --- | --- |
| Front end | HTML, CSS, JavaScript | The app has only one page, so a framework is not necessary |
| Back end | Node.js with Express | We can use JavaScript on both sides |
| Database | SQLite | It is one file, and Node.js already includes it |
| Tests | Node.js test runner | It is also included in Node.js |

## Files

```
src/server.js       starts the application
src/app.js          routes of the server
src/validation.js   checks the input
src/database.js     saves and reads the data with SQL
src/seed.js         adds the demo data
public/             the page: HTML, CSS and JavaScript
test/               unit tests and integration tests
data/               the database file is created here
```

## API

| Request | What it does |
| --- | --- |
| `GET /api/categories` | Returns the list of categories |
| `GET /api/expenses?month=2026-03` | Returns the expenses of one month |
| `POST /api/expenses` | Saves a new expense |
| `DELETE /api/expenses/:id` | Deletes an expense |
| `GET /api/summary?month=2026-03` | Returns the total of the month and of each category |

If the input is wrong, the server answers with status 400 and an error message.

## What the app cannot do

- There is no login. Everybody who can open the page sees the same expenses.
- You cannot edit an expense. You have to delete it and add it again.
- All amounts are in euros.
