import { useMemo, useState, useEffect } from "react";
import { api } from "./api";
import "./index.css";

const initialProjects = [
  { id: "PRJ-001", name: "Smart Assembly Line", client: "Apex Motors", manager: "Arjun Rao", progress: 82, status: "On Track", deadline: "18 Jan 2027" },
  { id: "PRJ-002", name: "Automated Packaging Unit", client: "Nova Foods", manager: "Priya Sharma", progress: 64, status: "In Progress", deadline: "05 Feb 2027" },
  { id: "PRJ-003", name: "Industrial IoT Upgrade", client: "Vertex Industries", manager: "Rahul Mehta", progress: 38, status: "At Risk", deadline: "12 Jan 2027" },
  { id: "PRJ-004", name: "Precision CNC Expansion", client: "Orion Components", manager: "Sneha Reddy", progress: 91, status: "On Track", deadline: "30 Jan 2027" },
];

const initialOrders = [
  { id: "WO-1024", product: "Hydraulic Pump X2", line: "Assembly Line A", target: 500, produced: 420, status: "Running" },
  { id: "WO-1025", product: "Precision Valve P4", line: "Assembly Line B", target: 300, produced: 300, status: "Completed" },
  { id: "WO-1026", product: "Motor Housing M8", line: "CNC Line C", target: 650, produced: 270, status: "Delayed" },
  { id: "WO-1027", product: "Control Panel C1", line: "Assembly Line A", target: 200, produced: 85, status: "Running" },
];

const initialInventory = [
  { id: "MAT-001", name: "Steel Sheets", category: "Raw Material", stock: 1240, minimum: 500, unit: "kg", location: "Warehouse A" },
  { id: "MAT-002", name: "Copper Wire", category: "Electrical", stock: 180, minimum: 250, unit: "kg", location: "Warehouse B" },
  { id: "MAT-003", name: "Hydraulic Seals", category: "Components", stock: 840, minimum: 300, unit: "pcs", location: "Warehouse A" },
  { id: "MAT-004", name: "Motor Bearings", category: "Components", stock: 95, minimum: 150, unit: "pcs", location: "Warehouse C" },
  { id: "MAT-005", name: "Aluminium Rods", category: "Raw Material", stock: 620, minimum: 400, unit: "kg", location: "Warehouse B" },
];

const initialInspections = [
  { id: "QC-301", product: "Hydraulic Pump X2", inspector: "Kiran Kumar", date: "28 Dec 2026", result: "Passed", defects: 0 },
  { id: "QC-302", product: "Motor Housing M8", inspector: "Ananya Das", date: "28 Dec 2026", result: "Failed", defects: 4 },
  { id: "QC-303", product: "Precision Valve P4", inspector: "Rohit Jain", date: "27 Dec 2026", result: "Passed", defects: 0 },
  { id: "QC-304", product: "Control Panel C1", inspector: "Kiran Kumar", date: "27 Dec 2026", result: "Pending", defects: 1 },
];

const initialSuppliers = [
  { id: "SUP-01", name: "SteelCore Industries", material: "Steel Sheets", delivery: "30 Dec 2026", status: "On Time" },
  { id: "SUP-02", name: "ElectroParts Ltd.", material: "Copper Wire", delivery: "29 Dec 2026", status: "Delayed" },
  { id: "SUP-03", name: "Precision Components", material: "Bearings", delivery: "02 Jan 2027", status: "On Time" },
];

const initialService = [
  { id: "SR-501", customer: "Apex Motors", issue: "Hydraulic pressure fluctuation", priority: "High", status: "Open" },
  { id: "SR-502", customer: "Nova Foods", issue: "Packaging sensor calibration", priority: "Medium", status: "In Progress" },
  { id: "SR-503", customer: "Orion Components", issue: "Routine equipment maintenance", priority: "Low", status: "Resolved" },
];

const navGroups = [
  {
    label: "WORKSPACE",
    items: [
      { id: "Dashboard", icon: "▦" },
      { id: "Projects", icon: "◫" },
      { id: "Production", icon: "⚙" },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      { id: "Quality", icon: "◉" },
      { id: "Inventory", icon: "▤" },
      { id: "Supply Chain", icon: "⇄" },
      { id: "After-Sales", icon: "◌" },
    ],
  },
];

function Status({ value }) {
  const key = value.toLowerCase().replaceAll(" ", "-");
  return <span className={`status status-${key}`}>{value}</span>;
}

function Progress({ value }) {
  return (
    <div className="progress-wrap">
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${value}%` }} />
      </div>
      <span>{value}%</span>
    </div>
  );
}

function MetricCard({ label, value, change, icon, tone, note }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className="metric-label">{label}</span>
        <span className={`metric-icon ${tone}`}>{icon}</span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-bottom">
        <strong>{change}</strong>
        <span>{note}</span>
      </div>
    </article>
  );
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="section-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function DataTable({ columns, rows, empty = "No records found." }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((row, i) => (
            <tr key={row.id || i}>
              {columns.map((c) => (
                <td key={c.label}>{c.render ? c.render(row) : row[c.key]}</td>
              ))}
            </tr>
          )) : (
            <tr><td colSpan={columns.length} className="empty">{empty}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function App() {
  const [active, setActive] = useState("Dashboard");

  const [projects, setProjects] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);

  const emptyInventoryForm = {
    material_code: "",
    name: "",
    category: "",
    stock: 0,
    minimum: 0,
    unit: "pcs",
    location: "",
  };

  const [inventoryModal, setInventoryModal] = useState(false);
  const [editingInventory, setEditingInventory] = useState(null);
  const [inventoryForm, setInventoryForm] = useState(emptyInventoryForm);
  const [inspections, setInspections] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const emptySupplierForm = {
    supplier_code: "",
    name: "",
    material: "",
    delivery: "",
    status: "Active",
  };

  const [supplierModal, setSupplierModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [supplierForm, setSupplierForm] = useState(emptySupplierForm);
  const [service, setService] = useState([]);
  const emptyServiceForm = {
    request_code: "",
    customer: "",
    issue: "",
    priority: "Medium",
    status: "Open",
  };

  const [serviceModal, setServiceModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState(emptyServiceForm);

  const [dashboardStats, setDashboardStats] = useState({});
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);

  const [inspectionModal, setInspectionModal] = useState(false);
  const [editingInspection, setEditingInspection] = useState(null);

  const emptyInspectionForm = {
    product: "",
    inspector: "",
    date: new Date().toISOString().slice(0, 10),
    result: "Pending",
    defects: 0,
  };

  const [inspectionForm, setInspectionForm] = useState(emptyInspectionForm);

  const [form, setForm] = useState({
    name: "",
    client: "",
    manager: "",
    deadline: "",
  });

  const [notice, setNotice] = useState("");

  const filteredProjects = useMemo(
    () =>
      projects.filter((p) =>
        Object.values(p).some((v) =>
          String(v).toLowerCase().includes(search.toLowerCase())
        )
      ),
    [projects, search]
  );

  useEffect(() => {
    loadApplicationData();
  }, []);

  async function loadApplicationData() {
    try {
      setLoading(true);

      const [
        projectData,
        productionData,
        qualityData,
        inventoryData,
        supplierData,
        serviceData,
        dashboardData,
      ] = await Promise.all([
        api.getProjects(),
        api.getProduction(),
        api.getQuality(),
        api.getInventory(),
        api.getSuppliers(),
        api.getService(),
        api.getDashboard(),
      ]);

      setProjects(projectData.map((p) => ({
        ...p,
        code: p.project_code,
      })));

      setOrders(productionData.map((o) => ({
        ...o,
        code: o.order_code,
        line: o.production_line,
      })));

      setInspections(qualityData.map((q) => ({
        ...q,
        code: q.inspection_code,
      })));

      setInventory(inventoryData.map((i) => ({
        ...i,
        code: i.material_code,
      })));

      setSuppliers(supplierData.map((s) => ({
        ...s,
        code: s.supplier_code,
      })));

      setService(serviceData.map((s) => ({
        ...s,
        code: s.request_code,
      })));

      setDashboardStats(dashboardData);
    } catch (error) {
      console.error("Data loading error:", error);
      setNotice("Unable to load data. Check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  const lowStock = inventory.filter((i) => i.stock < i.minimum).length;
  const completed = orders.filter((o) => o.status === "Completed").length;
  const totalProduced = orders.reduce((sum, o) => sum + o.produced, 0);

  async function addProject(e) {
    e.preventDefault();

    try {
      const project = await api.createProject({
        project_code: `PRJ-${Date.now()}`,
        name: form.name,
        client: form.client,
        manager: form.manager,
        progress: 0,
        status: "In Progress",
        deadline: form.deadline,
      });

      setProjects((old) => [
        { ...project, code: project.project_code },
        ...old,
      ]);

      setForm({
        name: "",
        client: "",
        manager: "",
        deadline: "",
      });

      setModal(false);
      setNotice("Project saved successfully.");
    } catch (error) {
      setNotice(error.message || "Unable to create project.");
    }
  }

  function deleteProject(id) {
    setProjects((old) => old.filter((p) => p.id !== id));
  }

  function openAddInspection() {
    setEditingInspection(null);
    setInspectionForm(emptyInspectionForm);
    setInspectionModal(true);
  }

  function openEditInspection(inspection) {
    setEditingInspection(inspection);

    setInspectionForm({
      product: inspection.product || "",
      inspector: inspection.inspector || "",
      date: inspection.date || new Date().toISOString().slice(0, 10),
      result: inspection.result || "Pending",
      defects: inspection.defects ?? 0,
    });

    setInspectionModal(true);
  }

  async function saveInspection(e) {
    e.preventDefault();

    try {
      const payload = {
        ...inspectionForm,
        defects: Number(inspectionForm.defects),
      };

      if (editingInspection) {
        const updated = await api.updateQuality(editingInspection.id, payload);

        setInspections((old) =>
          old.map((item) =>
            item.id === editingInspection.id
              ? { ...item, ...updated }
              : item
          )
        );

        setNotice("Inspection updated successfully.");
      } else {
        const created = await api.createQuality({
          inspection_code: `QC-${Date.now()}`,
          ...payload,
        });

        setInspections((old) => [
          { ...created, code: created.inspection_code },
          ...old,
        ]);

        setNotice("Inspection created successfully.");
      }

      setInspectionModal(false);
      setEditingInspection(null);
      setInspectionForm(emptyInspectionForm);
    } catch (error) {
      setNotice(error.message || "Unable to save inspection.");
    }
  }

  const openAddInventory = () => {
    setEditingInventory(null);
    setInventoryForm({ ...emptyInventoryForm });
    setInventoryModal(true);
  };

  const openEditInventory = (item) => {
    setEditingInventory(item);
    setInventoryForm({
      material_code: item.material_code || "",
      name: item.name || "",
      category: item.category || "",
      stock: item.stock ?? 0,
      minimum: item.minimum ?? 0,
      unit: item.unit || "pcs",
      location: item.location || "",
    });
    setInventoryModal(true);
  };

  const saveInventory = async () => {
    try {
      const payload = {
        ...inventoryForm,
        stock: Number(inventoryForm.stock),
        minimum: Number(inventoryForm.minimum),
      };

      if (editingInventory) {
        await api.updateInventory(editingInventory.id, payload);
      } else {
        await api.createInventory(payload);
      }

      setInventoryModal(false);
      await loadApplicationData();
      setNotice(
        editingInventory
          ? "Inventory updated successfully"
          : "Inventory added successfully"
      );
    } catch (error) {
      setNotice(error.message || "Unable to save inventory");
    }
  };

  const deleteInventoryItem = async (id) => {
    if (!window.confirm("Delete this inventory item?")) return;

    try {
      await api.deleteInventory(id);
      await loadApplicationData();
      setNotice("Inventory deleted successfully");
    } catch (error) {
      setNotice(error.message || "Unable to delete inventory");
    }
  };

  const openAddSupplier = () => {
    setEditingSupplier(null);
    setSupplierForm({ ...emptySupplierForm });
    setSupplierModal(true);
  };

  const openEditSupplier = (supplier) => {
    setEditingSupplier(supplier);
    setSupplierForm({
      supplier_code: supplier.supplier_code || "",
      name: supplier.name || "",
      material: supplier.material || "",
      delivery: supplier.delivery || "",
      status: supplier.status || "Active",
    });
    setSupplierModal(true);
  };

  const saveSupplier = async () => {
    try {
      if (editingSupplier) {
        await api.updateSupplier(editingSupplier.id, supplierForm);
      } else {
        await api.createSupplier(supplierForm);
      }

      setSupplierModal(false);
      await loadApplicationData();
      setNotice(
        editingSupplier
          ? "Supplier updated successfully"
          : "Supplier added successfully"
      );
    } catch (error) {
      setNotice(error.message || "Unable to save supplier");
    }
  };

  const deleteSupplierItem = async (id) => {
    if (!window.confirm("Delete this supplier?")) return;

    try {
      await api.deleteSupplier(id);
      await loadApplicationData();
      setNotice("Supplier deleted successfully");
    } catch (error) {
      setNotice(error.message || "Unable to delete supplier");
    }
  };

  const openAddService = () => {
    setEditingService(null);
    setServiceForm({ ...emptyServiceForm });
    setServiceModal(true);
  };

  const openEditService = (item) => {
    setEditingService(item);
    setServiceForm({
      request_code: item.request_code || "",
      customer: item.customer || "",
      issue: item.issue || "",
      priority: item.priority || "Medium",
      status: item.status || "Open",
    });
    setServiceModal(true);
  };

  const saveService = async () => {
    try {
      if (editingService) {
        await api.updateService(editingService.id, serviceForm);
      } else {
        await api.createService(serviceForm);
      }

      setServiceModal(false);
      await loadApplicationData();
      setNotice(
        editingService
          ? "Service request updated successfully"
          : "Service request added successfully"
      );
    } catch (error) {
      setNotice(error.message || "Unable to save service request");
    }
  };

  const deleteServiceItem = async (id) => {
    if (!window.confirm("Delete this service request?")) return;

    try {
      await api.deleteService(id);
      await loadApplicationData();
      setNotice("Service request deleted successfully");
    } catch (error) {
      setNotice(error.message || "Unable to delete service request");
    }
  };

  async function deleteInspection(id) {
    if (!window.confirm("Are you sure you want to delete this inspection?")) {
      return;
    }

    try {
      await api.deleteQuality(id);

      setInspections((old) => old.filter((item) => item.id !== id));
      setNotice("Inspection deleted successfully.");
    } catch (error) {
      setNotice(error.message || "Unable to delete inspection.");
    }
  }

  function updateService(id) {
    setNotice(`Service request ${id} selected.`);
    setTimeout(() => setNotice(""), 2500);
  }

  const button = (text, onClick) => (
    <button className="primary-button" onClick={onClick}>＋ {text}</button>
  );

  function dashboard() {
    return (
      <>
        <SectionHeading
          eyebrow="OVERVIEW / BUSINESS INTELLIGENCE"
          title="Good morning, Administrator"
          description="Here's what's happening across your manufacturing operations today."
          action={<span className="date-pill">◷ &nbsp; 28 December 2026</span>}
        />

        <div className="metrics-grid">
          <MetricCard label="Active Projects" value={projects.length} change="+12.5%" note="vs last month" icon="◫" tone="blue" />
          <MetricCard label="Production Output" value={`${totalProduced.toLocaleString()} units`} change="+8.2%" note="vs last month" icon="⚙" tone="green" />
          <MetricCard label="Quality Pass Rate" value="96.8%" change="+2.4%" note="vs last month" icon="◉" tone="purple" />
          <MetricCard label="Low Stock Alerts" value={lowStock} change={lowStock ? "Attention" : "Healthy"} note="inventory status" icon="▤" tone="orange" />
        </div>

        <div className="dashboard-grid">
          <section className="panel production-panel">
            <div className="panel-heading">
              <div><h3>Production Overview</h3><p>Daily manufacturing performance</p></div>
              <Status value="Live Preview" />
            </div>
            <div className="chart-summary">
              <div><span>Total Production</span><strong>1,075 units</strong></div>
              <div><span>Target Achievement</span><strong>76.4%</strong></div>
            </div>
            <div className="bar-chart">
              {[
                ["Mon", 52], ["Tue", 74], ["Wed", 63], ["Thu", 88],
                ["Fri", 69], ["Sat", 92], ["Sun", 79],
              ].map(([day, value]) => (
                <div className="bar-column" key={day}>
                  <div className="bar-value">{value}%</div>
                  <div className="bar-track"><div className="bar" style={{ height: `${value}%` }} /></div>
                  <span>{day}</span>
                </div>
              ))}
            </div>
            <div className="chart-legend"><span /> Production target achievement</div>
          </section>

          <section className="panel">
            <div className="panel-heading"><div><h3>Operational Health</h3><p>Current facility status</p></div></div>
            {[
              ["Production efficiency", "94%", 94],
              ["Machine availability", "88%", 88],
              ["Quality compliance", "97%", 97],
              ["On-time delivery", "91%", 91],
            ].map(([name, value, width]) => (
              <div className="health-row" key={name}>
                <div><span>{name}</span><strong>{value}</strong></div>
                <Progress value={width} />
              </div>
            ))}
            <div className="health-footer"><span className="online-dot" /> All systems operational</div>
          </section>
        </div>

        <section className="panel table-panel">
          <div className="panel-heading">
            <div><h3>Recent Projects</h3><p>Latest project activity and progress</p></div>
            <button className="text-button" onClick={() => setActive("Projects")}>View all →</button>
          </div>
          <DataTable
            columns={[
              { label: "PROJECT", key: "name" },
              { label: "CLIENT", key: "client" },
              { label: "MANAGER", key: "manager" },
              { label: "PROGRESS", render: (r) => <Progress value={r.progress} /> },
              { label: "STATUS", render: (r) => <Status value={r.status} /> },
            ]}
            rows={projects.slice(0, 4)}
          />
        </section>
      </>
    );
  }

  function projectPage() {
    return (
      <>
        <SectionHeading eyebrow="PROJECT MANAGEMENT" title="Projects" description="Manage projects, monitor delivery progress and track ownership." action={button("New Project", () => setModal(true))} />
        <div className="metrics-grid compact">
          <MetricCard label="Total Projects" value={projects.length} change="Current" note="registered projects" icon="◫" tone="blue" />
          <MetricCard label="On Track" value={projects.filter(p => p.status === "On Track").length} change="Healthy" note="project delivery" icon="✓" tone="green" />
          <MetricCard label="At Risk" value={projects.filter(p => p.status === "At Risk").length} change="Monitor" note="require attention" icon="!" tone="orange" />
        </div>
        <section className="panel table-panel">
          <div className="panel-heading">
            <div><h3>All Projects</h3><p>Complete project register</p></div>
            <span className="record-count">{filteredProjects.length} records</span>
          </div>
          <DataTable columns={[
            { label: "PROJECT ID", key: "id" },
            { label: "PROJECT NAME", key: "name" },
            { label: "CLIENT", key: "client" },
            { label: "MANAGER", key: "manager" },
            { label: "PROGRESS", render: r => <Progress value={r.progress} /> },
            { label: "DEADLINE", key: "deadline" },
            { label: "STATUS", render: r => <Status value={r.status} /> },
            { label: "ACTION", render: r => <button className="delete-button" onClick={() => deleteProject(r.id)}>Delete</button> },
          ]} rows={filteredProjects} />
        </section>
      </>
    );
  }

  function productionPage() {
    return (
      <>
        <SectionHeading eyebrow="MANUFACTURING OPERATIONS" title="Production Management" description="Monitor work orders, production targets and manufacturing output." />
        <div className="metrics-grid compact">
          <MetricCard label="Work Orders" value={orders.length} change="Active register" note="total orders" icon="⚙" tone="blue" />
          <MetricCard label="Units Produced" value={totalProduced.toLocaleString()} change="Today" note="sample output" icon="▣" tone="green" />
          <MetricCard label="Completed Orders" value={completed} change="Finished" note="work orders" icon="✓" tone="purple" />
        </div>
        <section className="panel table-panel">
          <div className="panel-heading"><div><h3>Work Orders</h3><p>Production execution register</p></div></div>
          <DataTable columns={[
            { label: "ORDER ID", key: "id" },
            { label: "PRODUCT", key: "product" },
            { label: "PRODUCTION LINE", key: "line" },
            { label: "TARGET", key: "target" },
            { label: "PRODUCED", key: "produced" },
            { label: "COMPLETION", render: r => <Progress value={Math.round(r.produced / r.target * 100)} /> },
            { label: "STATUS", render: r => <Status value={r.status} /> },
          ]} rows={orders} />
        </section>
      </>
    );
  }

  function qualityPage() {
    return (
      <>
        <SectionHeading
          eyebrow="QUALITY ASSURANCE"
          title="Quality Control"
          description="Track inspections, defects and product compliance."
          action={button("Add Inspection", openAddInspection)}
        />

        <div className="metrics-grid compact">
          <MetricCard
            label="Inspections"
            value={inspections.length}
            change="Registered"
            note="quality records"
            icon="◉"
            tone="blue"
          />

          <MetricCard
            label="Passed"
            value={inspections.filter(i => i.result === "Passed").length}
            change="Approved"
            note="inspections"
            icon="✓"
            tone="green"
          />

          <MetricCard
            label="Failed"
            value={inspections.filter(i => i.result === "Failed").length}
            change="Review"
            note="inspections"
            icon="!"
            tone="orange"
          />
        </div>

        <section className="panel table-panel">
          <div className="panel-heading">
            <div>
              <h3>Inspection Records</h3>
              <p>Product quality inspection history</p>
            </div>
            <span className="record-count">
              {inspections.length} records
            </span>
          </div>

          <DataTable
            columns={[
              { label: "INSPECTION ID", key: "inspection_code" },
              { label: "PRODUCT", key: "product" },
              { label: "INSPECTOR", key: "inspector" },
              { label: "DATE", key: "date" },
              { label: "DEFECTS", key: "defects" },
              {
                label: "RESULT",
                render: r => <Status value={r.result} />,
              },
              {
                label: "ACTIONS",
                render: r => (
                  <div className="action-buttons">
                    <button
                      className="text-button"
                      onClick={() => openEditInspection(r)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => deleteInspection(r.id)}
                    >
                      Delete
                    </button>
                  </div>
                ),
              },
            ]}
            rows={inspections}
          />
        </section>
      </>
    );
  }

  function inventoryPage() {
    return (
      <div className="page-content">
        <SectionHeading
          title="Inventory Management"
          subtitle="Track raw materials, stock levels and storage locations."
          action={
            <button className="primary-button" onClick={openAddInventory}>
              + Add Material
            </button>
          }
        />

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Material Code</th>
                <th>Material Name</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Minimum Stock</th>
                <th>Unit</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {inventory.map((item) => (
                <tr key={item.id}>
                  <td>{item.material_code}</td>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>{item.stock}</td>
                  <td>{item.minimum}</td>
                  <td>{item.unit}</td>
                  <td>{item.location}</td>
                  <td>
                    <button
                      className="secondary-button"
                      onClick={() => openEditInventory(item)}
                    >
                      Edit
                    </button>

                    <button
                      className="danger-button"
                      onClick={() => deleteInventoryItem(item.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {inventory.length === 0 && (
                <tr>
                  <td colSpan="8">No inventory records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function supplyPage() {
    return (
      <div className="page-content">
        <SectionHeading
          title="Supply Chain Management"
          subtitle="Manage suppliers, material sources and delivery performance."
          action={
            <button className="primary-button" onClick={openAddSupplier}>
              + Add Supplier
            </button>
          }
        />

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Supplier Code</th>
                <th>Supplier Name</th>
                <th>Material Supplied</th>
                <th>Delivery Time</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {suppliers.map((supplier) => (
                <tr key={supplier.id}>
                  <td>{supplier.supplier_code}</td>
                  <td>{supplier.name}</td>
                  <td>{supplier.material}</td>
                  <td>{supplier.delivery}</td>
                  <td>{supplier.status}</td>
                  <td>
                    <button
                      className="secondary-button"
                      onClick={() => openEditSupplier(supplier)}
                    >
                      Edit
                    </button>

                    <button
                      className="danger-button"
                      onClick={() => deleteSupplierItem(supplier.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {suppliers.length === 0 && (
                <tr>
                  <td colSpan="6">No suppliers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function servicePage() {
    return (
      <div className="page-content">
        <SectionHeading
          title="After-Sales Service"
          subtitle="Manage customer service requests, repairs and customer issues."
          action={
            <button className="primary-button" onClick={openAddService}>
              + Add Service Request
            </button>
          }
        />

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Request Code</th>
                <th>Customer</th>
                <th>Issue</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {service.map((item) => (
                <tr key={item.id}>
                  <td>{item.request_code}</td>
                  <td>{item.customer}</td>
                  <td>{item.issue}</td>
                  <td>{item.priority}</td>
                  <td>{item.status}</td>
                  <td>
                    <button
                      className="secondary-button"
                      onClick={() => openEditService(item)}
                    >
                      Edit
                    </button>

                    <button
                      className="danger-button"
                      onClick={() => deleteServiceItem(item.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {service.length === 0 && (
                <tr>
                  <td colSpan="6">No service requests found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const pages = {
    Dashboard: dashboard,
    Projects: projectPage,
    Production: productionPage,
    Quality: qualityPage,
    Inventory: inventoryPage,
    "Supply Chain": supplyPage,
    "After-Sales": servicePage,
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">F</div>
          <div><strong>factory<span>IO</span></strong><small>MANUFACTURING OS</small></div>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-card">
          <div className="workspace-avatar">F</div>
          <div><strong>Factory Operations</strong><small>Enterprise account</small></div>
          <span>⌄</span>
        </div>

        <nav>
          {navGroups.map(group => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map(item => (
                <button
                  key={item.id}
                  className={`nav-item ${active === item.id ? "active" : ""}`}
                  onClick={() => { setActive(item.id); setSearch(""); }}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.id}
                  {item.id === "Inventory" && lowStock > 0 && <span className="nav-count">{lowStock}</span>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">?</div>
            <strong>Need assistance?</strong>
            <p>Contact your system administrator for support.</p>
            <button onClick={() => setNotice("Support team contact: support@factoryio.example")}>Get help →</button>
          </div>
          <div className="profile">
            <div className="profile-avatar">AD</div>
            <div><strong>Administrator</strong><small>System Admin</small></div>
            <span>•••</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">FactoryIO <span>/</span> <strong>{active}</strong></div>
          <div className="topbar-right">
            <div className="search-box">
              <span>⌕</span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects..." />
              <kbd>⌘ K</kbd>
            </div>
            <button className="notification-button" onClick={() => setNotice(`${lowStock} inventory items need attention.`)}>♧<i /></button>
            <div className="top-avatar">AD</div>
          </div>
        </header>

        <div className="page-content">
          {pages[active]()}
          <footer>© 2026 FactoryIO Manufacturing Excellence Portal <span>Built for operational excellence.</span></footer>
        </div>
      </main>

      {notice && <div className="toast">{notice}<button onClick={() => setNotice("")}>✕</button></div>}

      {modal && (
        <Modal title="Create New Project" onClose={() => setModal(false)}>
          <form className="project-form" onSubmit={addProject}>
            <label>Project Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Enter project name" /></label>
            <label>Client Name<input required value={form.client} onChange={e => setForm({ ...form, client: e.target.value })} placeholder="Enter client name" /></label>
            <label>Project Manager<input required value={form.manager} onChange={e => setForm({ ...form, manager: e.target.value })} placeholder="Enter manager name" /></label>
            <label>Deadline<input required type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} /></label>
            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="primary-button">Create Project</button>
            </div>
          </form>
        </Modal>
      )}

      {inspectionModal && (
        <Modal
          title={editingInspection ? "Edit Inspection" : "Add Inspection"}
          onClose={() => setInspectionModal(false)}
        >
          <form className="project-form" onSubmit={saveInspection}>
            <label>
              Product Name
              <input
                required
                value={inspectionForm.product}
                onChange={(e) =>
                  setInspectionForm({
                    ...inspectionForm,
                    product: e.target.value,
                  })
                }
                placeholder="Enter product name"
              />
            </label>

            <label>
              Inspector Name
              <input
                required
                value={inspectionForm.inspector}
                onChange={(e) =>
                  setInspectionForm({
                    ...inspectionForm,
                    inspector: e.target.value,
                  })
                }
                placeholder="Enter inspector name"
              />
            </label>

            <label>
              Inspection Date
              <input
                required
                type="date"
                value={inspectionForm.date}
                onChange={(e) =>
                  setInspectionForm({
                    ...inspectionForm,
                    date: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Inspection Result
              <select
                value={inspectionForm.result}
                onChange={(e) =>
                  setInspectionForm({
                    ...inspectionForm,
                    result: e.target.value,
                  })
                }
              >
                <option value="Passed">Passed</option>
                <option value="Failed">Failed</option>
                <option value="Pending">Pending</option>
              </select>
            </label>

            <label>
              Number of Defects
              <input
                required
                type="number"
                min="0"
                value={inspectionForm.defects}
                onChange={(e) =>
                  setInspectionForm({
                    ...inspectionForm,
                    defects: e.target.value,
                  })
                }
              />
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setInspectionModal(false)}
              >
                Cancel
              </button>

              <button type="submit" className="primary-button">
                {editingInspection
                  ? "Update Inspection"
                  : "Save Inspection"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {supplierModal && (
        <Modal
          title={editingSupplier ? "Edit Supplier" : "Add Supplier"}
          onClose={() => setSupplierModal(false)}
        >
          <div className="form-grid">
            <div className="form-group">
              <label>Supplier Code</label>
              <input
                value={supplierForm.supplier_code}
                onChange={(e) =>
                  setSupplierForm({
                    ...supplierForm,
                    supplier_code: e.target.value,
                  })
                }
                placeholder="SUP-005"
              />
            </div>

            <div className="form-group">
              <label>Supplier Name</label>
              <input
                value={supplierForm.name}
                onChange={(e) =>
                  setSupplierForm({ ...supplierForm, name: e.target.value })
                }
                placeholder="Supplier name"
              />
            </div>

            <div className="form-group">
              <label>Material Supplied</label>
              <input
                value={supplierForm.material}
                onChange={(e) =>
                  setSupplierForm({ ...supplierForm, material: e.target.value })
                }
                placeholder="Steel, Aluminium, etc."
              />
            </div>

            <div className="form-group">
              <label>Delivery Time</label>
              <input
                value={supplierForm.delivery}
                onChange={(e) =>
                  setSupplierForm({ ...supplierForm, delivery: e.target.value })
                }
                placeholder="5 days"
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                value={supplierForm.status}
                onChange={(e) =>
                  setSupplierForm({ ...supplierForm, status: e.target.value })
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button
              className="secondary-button"
              onClick={() => setSupplierModal(false)}
            >
              Cancel
            </button>

            <button className="primary-button" onClick={saveSupplier}>
              {editingSupplier ? "Update Supplier" : "Save Supplier"}
            </button>
          </div>
        </Modal>
      )}

      {serviceModal && (
        <Modal
          title={editingService ? "Edit Service Request" : "Add Service Request"}
          onClose={() => setServiceModal(false)}
        >
          <div className="form-grid">
            <div className="form-group">
              <label>Request Code</label>
              <input
                value={serviceForm.request_code}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    request_code: e.target.value,
                  })
                }
                placeholder="SR-005"
              />
            </div>

            <div className="form-group">
              <label>Customer</label>
              <input
                value={serviceForm.customer}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    customer: e.target.value,
                  })
                }
                placeholder="Customer name"
              />
            </div>

            <div className="form-group">
              <label>Issue</label>
              <input
                value={serviceForm.issue}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    issue: e.target.value,
                  })
                }
                placeholder="Describe the issue"
              />
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select
                value={serviceForm.priority}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    priority: e.target.value,
                  })
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                value={serviceForm.status}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    status: e.target.value,
                  })
                }
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button
              className="secondary-button"
              onClick={() => setServiceModal(false)}
            >
              Cancel
            </button>

            <button className="primary-button" onClick={saveService}>
              {editingService ? "Update Request" : "Save Request"}
            </button>
          </div>
        </Modal>
      )}

    </div>
  );
}

export default App;
