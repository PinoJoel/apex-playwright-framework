-- Oracle APEX Financial QA Schema (SQLite-compatible DDL)
DROP TABLE IF EXISTS credit_applications;
DROP TABLE IF EXISTS credit_clients;
DROP TABLE IF EXISTS apex_users;

CREATE TABLE apex_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL
);

CREATE TABLE credit_clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  segment TEXT NOT NULL
);

CREATE TABLE credit_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app_code TEXT NOT NULL UNIQUE,
  client_code TEXT NOT NULL,
  client_name TEXT NOT NULL,
  amount REAL NOT NULL CHECK (amount > 0),
  term_months INTEGER NOT NULL CHECK (term_months BETWEEN 3 AND 60),
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  created_at TEXT NOT NULL
);
