
const db = require("./database");

const seedDatabase = db.transaction(() => {
  // PROJECTS
  const projects = [
    ["PRJ-001", "Automotive Assembly Line", "Tata Motors", "Rahul Sharma", 75, "In Progress", "2027-01-20"],
    ["PRJ-002", "Industrial Robotics Upgrade", "Mahindra", "Priya Reddy", 45, "In Progress", "2027-02-15"],
    ["PRJ-003", "Smart Factory Automation", "Bajaj Auto", "Arjun Kumar", 100, "Completed", "2026-12-15"],
    ["PRJ-004", "Quality Control System", "Hyundai", "Sneha Rao", 30, "In Progress", "2027-03-10"]
  ];

  const insertProject = db.prepare(`
    INSERT OR IGNORE INTO projects
    (project_code, name, client, manager, progress, status, deadline)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  projects.forEach(project => insertProject.run(...project));

  // PRODUCTION WORK ORDERS
  const orders = [
    ["WO-001", "Engine Components", "Line A", 1000, 850, "Running"],
    ["WO-002", "Brake Assembly", "Line B", 800, 800, "Completed"],
    ["WO-003", "Gearbox Units", "Line C", 600, 320, "Running"],
    ["WO-004", "Steering Systems", "Line A", 500, 150, "Delayed"]
  ];

  const insertOrder = db.prepare(`
    INSERT OR IGNORE INTO work_orders
    (order_code, product, production_line, target, produced, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  orders.forEach(order => insertOrder.run(...order));

  // INVENTORY
  const inventory = [
    ["MAT-001", "Steel Sheets", "Raw Material", 450, 100, "Pieces", "Warehouse A"],
    ["MAT-002", "Aluminium Rods", "Raw Material", 80, 100, "Pieces", "Warehouse B"],
    ["MAT-003", "Industrial Bolts", "Components", 2500, 500, "Pieces", "Warehouse A"],
    ["MAT-004", "Hydraulic Pumps", "Components", 25, 50, "Units", "Warehouse C"],
    ["MAT-005", "Copper Wires", "Electrical", 700, 200, "Meters", "Warehouse B"]
  ];

  const insertInventory = db.prepare(`
    INSERT OR IGNORE INTO inventory
    (material_code, name, category, stock, minimum, unit, location)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  inventory.forEach(item => insertInventory.run(...item));

  // QUALITY INSPECTIONS
  const inspections = [
    ["QC-001", "Engine Components", "Amit Verma", "2026-12-26", "Passed", 0],
    ["QC-002", "Brake Assembly", "Neha Singh", "2026-12-27", "Failed", 4],
    ["QC-003", "Gearbox Units", "Kiran Rao", "2026-12-28", "Pending", 0],
    ["QC-004", "Steering Systems", "Amit Verma", "2026-12-28", "Passed", 1]
  ];

  const insertInspection = db.prepare(`
    INSERT OR IGNORE INTO inspections
    (inspection_code, product, inspector, date, result, defects)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  inspections.forEach(item => insertInspection.run(...item));

  // SUPPLIERS
  const suppliers = [
    ["SUP-001", "ABC Steel Industries", "Steel Sheets", "2026-12-25", "On Time"],
    ["SUP-002", "Prime Aluminium Ltd", "Aluminium Rods", "2026-12-29", "Delayed"],
    ["SUP-003", "Global Components", "Industrial Bolts", "2026-12-27", "On Time"],
    ["SUP-004", "HydroTech Systems", "Hydraulic Pumps", "2026-12-30", "On Time"]
  ];

  const insertSupplier = db.prepare(`
    INSERT OR IGNORE INTO suppliers
    (supplier_code, name, material, delivery, status)
    VALUES (?, ?, ?, ?, ?)
  `);

  suppliers.forEach(supplier => insertSupplier.run(...supplier));

  // AFTER-SALES SERVICE REQUESTS
  const requests = [
    ["SR-001", "Tata Motors", "Engine vibration issue", "High", "Open"],
    ["SR-002", "Mahindra", "Hydraulic system maintenance", "Medium", "In Progress"],
    ["SR-003", "Hyundai", "Replacement component request", "Low", "Resolved"],
    ["SR-004", "Bajaj Auto", "Production equipment failure", "High", "Open"]
  ];

  const insertRequest = db.prepare(`
    INSERT OR IGNORE INTO service_requests
    (request_code, customer, issue, priority, status)
    VALUES (?, ?, ?, ?, ?)
  `);

  requests.forEach(request => insertRequest.run(...request));
});

seedDatabase();

console.log("Manufacturing sample data inserted successfully!");

module.exports = db;
