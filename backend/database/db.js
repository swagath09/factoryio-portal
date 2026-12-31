
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const databaseFolder = path.join(__dirname);
if (!fs.existsSync(databaseFolder)) {
  fs.mkdirSync(databaseFolder, { recursive: true });
}

const db = new Database(path.join(databaseFolder, "factoryio.db"));

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    client TEXT NOT NULL,
    manager TEXT NOT NULL,
    progress INTEGER DEFAULT 0,
    status TEXT DEFAULT 'In Progress',
    deadline TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS work_orders (
    id TEXT PRIMARY KEY,
    product TEXT NOT NULL,
    line TEXT NOT NULL,
    target INTEGER NOT NULL,
    produced INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Running'
  );

  CREATE TABLE IF NOT EXISTS inspections (
    id TEXT PRIMARY KEY,
    product TEXT NOT NULL,
    inspector TEXT NOT NULL,
    date TEXT NOT NULL,
    result TEXT NOT NULL,
    defects INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    stock INTEGER NOT NULL,
    minimum INTEGER NOT NULL,
    unit TEXT NOT NULL,
    location TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS suppliers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    material TEXT NOT NULL,
    delivery TEXT NOT NULL,
    status TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS service_requests (
    id TEXT PRIMARY KEY,
    customer TEXT NOT NULL,
    issue TEXT NOT NULL,
    priority TEXT NOT NULL,
    status TEXT NOT NULL
  );
`);

function seedTable(table, rows) {
  const count = db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get().count;
  if (count > 0) return;

  const columns = Object.keys(rows[0]);
  const placeholders = columns.map(() => "?").join(", ");
  const insert = db.prepare(
    `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders})`
  );

  const seed = db.transaction(() => {
    for (const row of rows) {
      insert.run(...columns.map((column) => row[column]));
    }
  });

  seed();
}

seedTable("projects", [
  { id: "PRJ-001", name: "Smart Assembly Line", client: "Apex Motors", manager: "Arjun Rao", progress: 82, status: "On Track", deadline: "2027-01-18" },
  { id: "PRJ-002", name: "Automated Packaging Unit", client: "Nova Foods", manager: "Priya Sharma", progress: 64, status: "In Progress", deadline: "2027-02-05" },
  { id: "PRJ-003", name: "Industrial IoT Upgrade", client: "Vertex Industries", manager: "Rahul Mehta", progress: 38, status: "At Risk", deadline: "2027-01-12" },
  { id: "PRJ-004", name: "Precision CNC Expansion", client: "Orion Components", manager: "Sneha Reddy", progress: 91, status: "On Track", deadline: "2027-01-30" }
]);

seedTable("work_orders", [
  { id: "WO-1024", product: "Hydraulic Pump X2", line: "Assembly Line A", target: 500, produced: 420, status: "Running" },
  { id: "WO-1025", product: "Precision Valve P4", line: "Assembly Line B", target: 300, produced: 300, status: "Completed" },
  { id: "WO-1026", product: "Motor Housing M8", line: "CNC Line C", target: 650, produced: 270, status: "Delayed" },
  { id: "WO-1027", product: "Control Panel C1", line: "Assembly Line A", target: 200, produced: 85, status: "Running" }
]);

seedTable("inspections", [
  { id: "QC-301", product: "Hydraulic Pump X2", inspector: "Kiran Kumar", date: "2026-12-28", result: "Passed", defects: 0 },
  { id: "QC-302", product: "Motor Housing M8", inspector: "Ananya Das", date: "2026-12-28", result: "Failed", defects: 4 },
  { id: "QC-303", product: "Precision Valve P4", inspector: "Rohit Jain", date: "2026-12-27", result: "Passed", defects: 0 },
  { id: "QC-304", product: "Control Panel C1", inspector: "Kiran Kumar", date: "2026-12-27", result: "Pending", defects: 1 }
]);

seedTable("inventory", [
  { id: "MAT-001", name: "Steel Sheets", category: "Raw Material", stock: 1240, minimum: 500, unit: "kg", location: "Warehouse A" },
  { id: "MAT-002", name: "Copper Wire", category: "Electrical", stock: 180, minimum: 250, unit: "kg", location: "Warehouse B" },
  { id: "MAT-003", name: "Hydraulic Seals", category: "Components", stock: 840, minimum: 300, unit: "pcs", location: "Warehouse A" },
  { id: "MAT-004", name: "Motor Bearings", category: "Components", stock: 95, minimum: 150, unit: "pcs", location: "Warehouse C" },
  { id: "MAT-005", name: "Aluminium Rods", category: "Raw Material", stock: 620, minimum: 400, unit: "kg", location: "Warehouse B" }
]);

seedTable("suppliers", [
  { id: "SUP-01", name: "SteelCore Industries", material: "Steel Sheets", delivery: "2026-12-30", status: "On Time" },
  { id: "SUP-02", name: "ElectroParts Ltd.", material: "Copper Wire", delivery: "2026-12-29", status: "Delayed" },
  { id: "SUP-03", name: "Precision Components", material: "Bearings", delivery: "2027-01-02", status: "On Time" }
]);

seedTable("service_requests", [
  { id: "SR-501", customer: "Apex Motors", issue: "Hydraulic pressure fluctuation", priority: "High", status: "Open" },
  { id: "SR-502", customer: "Nova Foods", issue: "Packaging sensor calibration", priority: "Medium", status: "In Progress" },
  { id: "SR-503", customer: "Orion Components", issue: "Routine equipment maintenance", priority: "Low", status: "Resolved" }
]);

module.exports = db;
