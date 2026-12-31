
const API_BASE = "http://localhost:5000/api";

async function request(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "API request failed");
    }

    return result.data;
  } catch (error) {
    console.error("API Error:", error.message);
    throw error;
  }
}

export const api = {
  getDashboard: () => request("/dashboard"),

  getProjects: () => request("/projects"),
  createProject: (data) =>
    request("/projects", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateProject: (id, data) =>
    request(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteProject: (id) =>
    request(`/projects/${id}`, { method: "DELETE" }),

  getProduction: () => request("/production"),
  createProduction: (data) =>
    request("/production", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateProduction: (id, data) =>
    request(`/production/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteProduction: (id) =>
    request(`/production/${id}`, { method: "DELETE" }),

  getQuality: () => request("/quality"),
  createQuality: (data) =>
    request("/quality", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateQuality: (id, data) =>
    request(`/quality/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteQuality: (id) =>
    request(`/quality/${id}`, { method: "DELETE" }),

  getInventory: () => request("/inventory"),
  createInventory: (data) =>
    request("/inventory", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateInventory: (id, data) =>
    request(`/inventory/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteInventory: (id) =>
    request(`/inventory/${id}`, { method: "DELETE" }),

  getSuppliers: () => request("/suppliers"),
  createSupplier: (data) =>
    request("/suppliers", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateSupplier: (id, data) =>
    request(`/suppliers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteSupplier: (id) =>
    request(`/suppliers/${id}`, { method: "DELETE" }),

  getService: () => request("/service"),
  createService: (data) =>
    request("/service", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateService: (id, data) =>
    request(`/service/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteService: (id) =>
    request(`/service/${id}`, { method: "DELETE" }),
};
