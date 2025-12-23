const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// create database file
const dbPath = path.join(__dirname, "healthwallet.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Error opening database", err);
  } else {
    console.log("Connected to SQLite database");
  }
});

// create users table
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT
  )
`);
db.run(`
  CREATE TABLE IF NOT EXISTS vitals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT,
    bp TEXT,
    sugar TEXT,
    heartRate TEXT,
    date TEXT
  )
`);
db.run(`
  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT,
    filename TEXT,
    uploadedAt TEXT
  )
`);
db.run(`
  CREATE TABLE IF NOT EXISTS shared_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_id INTEGER,
    owner_email TEXT,
    shared_with_email TEXT
  )
`);
module.exports = db;
