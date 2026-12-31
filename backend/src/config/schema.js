const db = require("./database");

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    client TEXT NOT NULL,
    manager TEXT NOT NULL,
    progress INTEGER DEFAULT 0,
    status TEXT DEFAULT 'In Progress',
    deadline TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS work_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT UNIQUE NOT NULL,
    product TEXT NOT NULL,
    production_line TEXT NOT NULL,
    target INTEGER NOT NULL,
    produced INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Running',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    material_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT,
    stock INTEGER DEFAULT 0,
    minimum INTEGER DEFAULT 0,
    unit TEXT,
    location TEXT
  );

  CREATE TABLE IF NOT EXISTS inspections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    inspection_code TEXT UNIQUE NOT NULL,
    product TEXT NOT NULL,
    inspector TEXT NOT NULL,
    date TEXT,
    result TEXT DEFAULT 'Pending',
    defects INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    supplier_code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    material TEXT,
    delivery TEXT,
    status TEXT DEFAULT 'On Time'
  );

  CREATE TABLE IF NOT EXISTS service_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_code TEXT UNIQUE NOT NULL,
    customer TEXT NOT NULL,
    issue TEXT NOT NULL,
    priority TEXT DEFAULT 'Medium',
    status TEXT DEFAULT 'Open'
  );
`);

console.log("All database tables created successfully");

module.exports = db;