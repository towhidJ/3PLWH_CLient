// src/api/index.js
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:5006/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor: attach JWT ──────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("wms_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response interceptor: handle 401 ────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("wms_token");
      localStorage.removeItem("wms_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  },
);

// ════════════════════════════════════════════════════════════════
//  AUTH
// ════════════════════════════════════════════════════════════════
export const authAPI = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  refresh: (token) => api.post("/auth/refresh", token),
};

// ════════════════════════════════════════════════════════════════
//  DASHBOARD
// ════════════════════════════════════════════════════════════════
export const dashboardAPI = {
  admin: () => api.get("/dashboard/admin"),
  tenant: (id) => api.get(`/dashboard/tenant/${id}`),
};

// ════════════════════════════════════════════════════════════════
//  TENANTS
// ════════════════════════════════════════════════════════════════
export const tenantAPI = {
  getAll: (params) => api.get("/tenants", { params }),
  getById: (id) => api.get(`/tenants/${id}`),
  create: (data) => api.post("/tenants", data),
  update: (id, d) => api.put(`/tenants/${id}`, d),
  deactivate: (id) => api.delete(`/tenants/${id}`),
  dashboard: (id) => api.get(`/tenants/${id}/dashboard`),
};

// ════════════════════════════════════════════════════════════════
//  LOCATIONS
// ════════════════════════════════════════════════════════════════
export const locationAPI = {
  getAll: (params) => api.get("/locations", { params }),
  getById: (id) => api.get(`/locations/${id}`),
  create: (data) => api.post("/locations", data),
  zones: () => api.get("/locations/zones"),
  suggest: (p) => api.get("/locations/suggest", { params: p }),
};

// ════════════════════════════════════════════════════════════════
//  ITEMS
// ════════════════════════════════════════════════════════════════
export const itemAPI = {
  getAll: (tid, p) => api.get("/items", { params: { tenantID: tid, ...p } }),
  getById: (id) => api.get(`/items/${id}`),
  create: (tid, d) => api.post(`/items?tenantID=${tid}`, d),
  byBarcode: (bc) => api.get(`/items/by-barcode/${bc}`),
};

// ════════════════════════════════════════════════════════════════
//  INVENTORY
// ════════════════════════════════════════════════════════════════
export const inventoryAPI = {
  byTenant: (tid, p) => api.get(`/inventory/tenant/${tid}`, { params: p }),
  byItem: (iid, tid) =>
    api.get(`/inventory/item/${iid}`, { params: { tenantID: tid } }),
  expiryAlerts: (days) =>
    api.get("/inventory/expiry-alerts", { params: { daysAhead: days } }),
  adjust: (data) => api.post("/inventory/adjust", data),
};

// ════════════════════════════════════════════════════════════════
//  INBOUND
// ════════════════════════════════════════════════════════════════
export const inboundAPI = {
  create: (data) => api.post("/inbound", data),
  getById: (id) => api.get(`/inbound/${id}`),
  byTenant: (tid, p) => api.get(`/inbound/tenant/${tid}`, { params: p }),
  scan: (id, data) => api.post(`/inbound/${id}/scan`, data),
  complete: (id) => api.post(`/inbound/${id}/complete`),
  suggestLocation: (p) => api.get("/inbound/suggest-location", { params: p }),
};

// ════════════════════════════════════════════════════════════════
//  OUTBOUND
// ════════════════════════════════════════════════════════════════
export const outboundAPI = {
  create: (data) => api.post("/outbound", data),
  getPickList: (id) => api.get(`/outbound/${id}/picklist`),
  confirmPicking: (id) => api.post(`/outbound/${id}/confirm-picking`),
};

// ════════════════════════════════════════════════════════════════
//  BILLING
// ════════════════════════════════════════════════════════════════
export const billingAPI = {
  generate: (data) => api.post("/billing/generate", data),
  generateAll: (data) => api.post("/billing/generate-all", data),
  getById: (id) => api.get(`/billing/${id}`),
  byTenant: (tid) => api.get(`/billing/tenant/${tid}`),
  pay: (data) => api.post("/billing/pay", data),
  snapshot: (date) => api.post("/billing/snapshot", null, { params: { date } }),
};

export const apiRequest = ({ method, url, params, data }) =>
  api({ method, url, params, data });

export default api;
