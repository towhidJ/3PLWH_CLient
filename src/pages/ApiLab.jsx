import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { apiRequest } from "../api";
import { Btn, Card, Input, PageHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";

const ENDPOINTS = [
  {
    id: "auth-login",
    tag: "Auth",
    method: "POST",
    path: "/auth/login",
    title: "Login",
    sampleBody: {
      username: "admin",
      password: "Admin@1234",
    },
  },
  {
    id: "auth-register",
    tag: "Auth",
    method: "POST",
    path: "/auth/register",
    title: "Register User",
    sampleBody: {
      username: "new-user",
      password: "Admin@1234",
      fullName: "New User",
      email: "new@example.com",
      role: "TenantUser",
      tenantID: 1,
    },
  },
  {
    id: "auth-refresh",
    tag: "Auth",
    method: "POST",
    path: "/auth/refresh",
    title: "Refresh Token",
    sampleBody: "your-refresh-token",
  },
  {
    id: "billing-generate",
    tag: "Billing",
    method: "POST",
    path: "/billing/generate",
    title: "Generate Bill",
    sampleBody: {
      tenantID: 1,
      month: 3,
      year: 2026,
    },
  },
  {
    id: "billing-generate-all",
    tag: "Billing",
    method: "POST",
    path: "/billing/generate-all",
    title: "Generate All Bills",
    sampleBody: {
      month: 3,
      year: 2026,
    },
  },
  {
    id: "billing-by-id",
    tag: "Billing",
    method: "GET",
    path: "/billing/{id}",
    title: "Get Bill By ID",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
  },
  {
    id: "billing-by-tenant",
    tag: "Billing",
    method: "GET",
    path: "/billing/tenant/{tenantID}",
    title: "Get Bills By Tenant",
    pathParams: [{ key: "tenantID", type: "number", defaultValue: 1 }],
  },
  {
    id: "billing-pay",
    tag: "Billing",
    method: "POST",
    path: "/billing/pay",
    title: "Pay Bill",
    sampleBody: {
      billID: 1,
      amount: 1000,
      notes: "Manual payment",
    },
  },
  {
    id: "billing-snapshot",
    tag: "Billing",
    method: "POST",
    path: "/billing/snapshot",
    title: "Create Billing Snapshot",
    queryParams: [{ key: "date", type: "string", defaultValue: "" }],
  },
  {
    id: "dashboard-admin",
    tag: "Dashboard",
    method: "GET",
    path: "/dashboard/admin",
    title: "Admin Dashboard",
  },
  {
    id: "dashboard-tenant",
    tag: "Dashboard",
    method: "GET",
    path: "/dashboard/tenant/{tenantID}",
    title: "Tenant Dashboard",
    pathParams: [{ key: "tenantID", type: "number", defaultValue: 1 }],
  },
  {
    id: "inbound-create",
    tag: "Inbound",
    method: "POST",
    path: "/inbound",
    title: "Create Inbound Order",
    sampleBody: {
      tenantID: 1,
      supplierName: "Supplier",
      expectedDate: "2026-03-15",
      truckNo: "DHAKA-METRO-1234",
      gatePassNo: "GP-001",
      notes: "Handle with care",
      lines: [
        {
          itemID: 1,
          expectedQty: 10,
          batchNo: "B-100",
          expiryDate: "2026-12-31",
        },
      ],
    },
  },
  {
    id: "inbound-by-id",
    tag: "Inbound",
    method: "GET",
    path: "/inbound/{id}",
    title: "Get Inbound By ID",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
  },
  {
    id: "inbound-by-tenant",
    tag: "Inbound",
    method: "GET",
    path: "/inbound/tenant/{tenantID}",
    title: "Get Inbound By Tenant",
    pathParams: [{ key: "tenantID", type: "number", defaultValue: 1 }],
    queryParams: [
      { key: "Page", type: "number", defaultValue: 1 },
      { key: "PageSize", type: "number", defaultValue: 20 },
      { key: "Search", type: "string", defaultValue: "" },
      { key: "SortBy", type: "string", defaultValue: "" },
      { key: "SortDir", type: "string", defaultValue: "" },
      { key: "status", type: "string", defaultValue: "" },
    ],
  },
  {
    id: "inbound-scan",
    tag: "Inbound",
    method: "POST",
    path: "/inbound/{id}/scan",
    title: "Scan Inbound Line",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
    sampleBody: {
      lineID: 1,
      scannedQty: 1,
      actualLocationID: 1,
      batchNo: "B-100",
      expiryDate: "2026-12-31T00:00:00Z",
      qcStatus: "Pass",
    },
  },
  {
    id: "inbound-complete",
    tag: "Inbound",
    method: "POST",
    path: "/inbound/{id}/complete",
    title: "Complete Inbound",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
  },
  {
    id: "inbound-suggest-location",
    tag: "Inbound",
    method: "GET",
    path: "/inbound/suggest-location",
    title: "Suggest Inbound Location",
    queryParams: [
      { key: "itemID", type: "number", defaultValue: 1 },
      { key: "tenantID", type: "number", defaultValue: 1 },
    ],
  },
  {
    id: "inventory-by-tenant",
    tag: "Inventory",
    method: "GET",
    path: "/inventory/tenant/{tenantID}",
    title: "Inventory By Tenant",
    pathParams: [{ key: "tenantID", type: "number", defaultValue: 1 }],
    queryParams: [
      { key: "Page", type: "number", defaultValue: 1 },
      { key: "PageSize", type: "number", defaultValue: 20 },
      { key: "Search", type: "string", defaultValue: "" },
      { key: "SortBy", type: "string", defaultValue: "" },
      { key: "SortDir", type: "string", defaultValue: "" },
    ],
  },
  {
    id: "inventory-by-item",
    tag: "Inventory",
    method: "GET",
    path: "/inventory/item/{itemID}",
    title: "Inventory By Item",
    pathParams: [{ key: "itemID", type: "number", defaultValue: 1 }],
    queryParams: [{ key: "tenantID", type: "number", defaultValue: 1 }],
  },
  {
    id: "inventory-expiry",
    tag: "Inventory",
    method: "GET",
    path: "/inventory/expiry-alerts",
    title: "Inventory Expiry Alerts",
    queryParams: [{ key: "daysAhead", type: "number", defaultValue: 30 }],
  },
  {
    id: "inventory-adjust",
    tag: "Inventory",
    method: "POST",
    path: "/inventory/adjust",
    title: "Adjust Inventory",
    sampleBody: {
      itemID: 1,
      locationID: 1,
      quantity: 5,
      batchNo: "B-100",
      reason: "Cycle count",
    },
  },
  {
    id: "items-list",
    tag: "Items",
    method: "GET",
    path: "/items",
    title: "List Items",
    queryParams: [
      { key: "tenantID", type: "number", defaultValue: 1 },
      { key: "Page", type: "number", defaultValue: 1 },
      { key: "PageSize", type: "number", defaultValue: 20 },
      { key: "Search", type: "string", defaultValue: "" },
      { key: "SortBy", type: "string", defaultValue: "" },
      { key: "SortDir", type: "string", defaultValue: "" },
    ],
  },
  {
    id: "items-create",
    tag: "Items",
    method: "POST",
    path: "/items",
    title: "Create Item",
    queryParams: [{ key: "tenantID", type: "number", defaultValue: 1 }],
    sampleBody: {
      categoryID: 1,
      itemName: "New Item",
      sku: "SKU-001",
      barcode: "1234567890",
      description: "Sample item",
      weight_KG: 1,
      uom: "PCS",
      reorderLevel: 10,
      expiryTracking: false,
      batchTracking: false,
    },
  },
  {
    id: "items-by-id",
    tag: "Items",
    method: "GET",
    path: "/items/{id}",
    title: "Get Item By ID",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
  },
  {
    id: "items-by-barcode",
    tag: "Items",
    method: "GET",
    path: "/items/by-barcode/{barcode}",
    title: "Get Item By Barcode",
    pathParams: [
      { key: "barcode", type: "string", defaultValue: "1234567890" },
    ],
  },
  {
    id: "locations-list",
    tag: "Location",
    method: "GET",
    path: "/locations",
    title: "List Locations",
    queryParams: [
      { key: "zoneCode", type: "string", defaultValue: "" },
      { key: "onlyEmpty", type: "boolean", defaultValue: false },
    ],
  },
  {
    id: "locations-create",
    tag: "Location",
    method: "POST",
    path: "/locations",
    title: "Create Location",
    sampleBody: {
      zoneID: 1,
      typeID: 2,
      parentLocationID: null,
      locationCode: "ZA-A01-R01-T01",
      aisleNo: "A01",
      rackNo: "R01",
      takNo: "T01",
      totalSqFt: 20,
      maxWeightKG: 100,
    },
  },
  {
    id: "locations-by-id",
    tag: "Location",
    method: "GET",
    path: "/locations/{id}",
    title: "Get Location By ID",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
  },
  {
    id: "locations-suggest",
    tag: "Location",
    method: "GET",
    path: "/locations/suggest",
    title: "Suggest Location",
    queryParams: [
      { key: "itemID", type: "number", defaultValue: 1 },
      { key: "tenantID", type: "number", defaultValue: 1 },
    ],
  },
  {
    id: "locations-zones",
    tag: "Location",
    method: "GET",
    path: "/locations/zones",
    title: "List Zones",
  },
  {
    id: "outbound-create",
    tag: "Outbound",
    method: "POST",
    path: "/outbound",
    title: "Create Outbound",
    sampleBody: {
      tenantID: 1,
      customerName: "Demo Customer",
      deliveryAddress: "Dhaka",
      scheduledDate: "2026-03-15",
      notes: "Handle quickly",
      lines: [
        {
          itemID: 1,
          requestedQty: 5,
        },
      ],
    },
  },
  {
    id: "outbound-picklist",
    tag: "Outbound",
    method: "GET",
    path: "/outbound/{id}/picklist",
    title: "Get Pick List",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
  },
  {
    id: "outbound-confirm",
    tag: "Outbound",
    method: "POST",
    path: "/outbound/{id}/confirm-picking",
    title: "Confirm Picking",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
  },
  {
    id: "tenants-list",
    tag: "Tenant",
    method: "GET",
    path: "/tenants",
    title: "List Tenants",
    queryParams: [
      { key: "Page", type: "number", defaultValue: 1 },
      { key: "PageSize", type: "number", defaultValue: 20 },
      { key: "Search", type: "string", defaultValue: "" },
      { key: "SortBy", type: "string", defaultValue: "" },
      { key: "SortDir", type: "string", defaultValue: "" },
    ],
  },
  {
    id: "tenants-create",
    tag: "Tenant",
    method: "POST",
    path: "/tenants",
    title: "Create Tenant",
    sampleBody: {
      tenantName: "Demo Tenant",
      contactPerson: "John Doe",
      contactEmail: "tenant@example.com",
      contactPhone: "01700000000",
      address: "Dhaka",
      billingCycle: "Fixed",
      fixedTakRate: 500,
      dailyTakRate: 20,
      sqFtRate: 5,
      inboundRate: 300,
      outboundRate: 50,
      creditLimit: 50000,
    },
  },
  {
    id: "tenants-by-id",
    tag: "Tenant",
    method: "GET",
    path: "/tenants/{id}",
    title: "Get Tenant By ID",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
  },
  {
    id: "tenants-update",
    tag: "Tenant",
    method: "PUT",
    path: "/tenants/{id}",
    title: "Update Tenant",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
    sampleBody: {
      tenantName: "Updated Tenant",
      contactPerson: "Updated Person",
      contactEmail: "updated@example.com",
      contactPhone: "01711111111",
      fixedTakRate: 550,
      dailyTakRate: 22,
      sqFtRate: 5,
      inboundRate: 350,
      outboundRate: 60,
      creditLimit: 55000,
      isActive: true,
    },
  },
  {
    id: "tenants-delete",
    tag: "Tenant",
    method: "DELETE",
    path: "/tenants/{id}",
    title: "Delete Tenant",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
  },
  {
    id: "tenants-dashboard",
    tag: "Tenant",
    method: "GET",
    path: "/tenants/{id}/dashboard",
    title: "Tenant Dashboard Summary",
    pathParams: [{ key: "id", type: "number", defaultValue: 1 }],
  },
];

function castValue(value, type) {
  if (value === "" || value === null || value === undefined) return undefined;
  if (type === "number") {
    const num = Number(value);
    return Number.isNaN(num) ? undefined : num;
  }
  if (type === "boolean") {
    if (typeof value === "boolean") return value;
    return value === "true";
  }
  return value;
}

function buildInitialForms(defaultTenantID) {
  const out = {};
  ENDPOINTS.forEach((ep) => {
    out[ep.id] = {
      open: false,
      loading: false,
      pathParams: Object.fromEntries(
        (ep.pathParams || []).map((p) => [
          p.key,
          p.key.toLowerCase().includes("tenant") && defaultTenantID
            ? defaultTenantID
            : (p.defaultValue ?? ""),
        ]),
      ),
      queryParams: Object.fromEntries(
        (ep.queryParams || []).map((p) => [
          p.key,
          p.key.toLowerCase().includes("tenant") && defaultTenantID
            ? defaultTenantID
            : (p.defaultValue ?? ""),
        ]),
      ),
      bodyText:
        ep.sampleBody !== undefined
          ? JSON.stringify(ep.sampleBody, null, 2)
          : "",
      result: "",
      error: "",
    };
  });
  return out;
}

export default function ApiLab() {
  const { user } = useAuth();
  const grouped = useMemo(() => {
    return ENDPOINTS.reduce((acc, ep) => {
      acc[ep.tag] = acc[ep.tag] || [];
      acc[ep.tag].push(ep);
      return acc;
    }, {});
  }, []);

  const [forms, setForms] = useState(() => buildInitialForms(user?.tenantID));

  const patchEndpoint = (id, patch) => {
    setForms((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const patchParam = (id, scope, key, value) => {
    setForms((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [scope]: {
          ...prev[id][scope],
          [key]: value,
        },
      },
    }));
  };

  const runEndpoint = async (ep) => {
    const state = forms[ep.id];
    patchEndpoint(ep.id, { loading: true, error: "" });

    try {
      let url = ep.path;
      (ep.pathParams || []).forEach((p) => {
        const raw = state.pathParams[p.key];
        const val = castValue(raw, p.type);
        url = url.replace(`{${p.key}}`, encodeURIComponent(String(val ?? "")));
      });

      const query = {};
      (ep.queryParams || []).forEach((q) => {
        const val = castValue(state.queryParams[q.key], q.type);
        if (val !== undefined) query[q.key] = val;
      });

      let payload;
      if (!["GET", "DELETE"].includes(ep.method)) {
        const text = (state.bodyText || "").trim();
        if (text) {
          try {
            payload = JSON.parse(text);
          } catch {
            // For token refresh endpoint where plain string body is accepted.
            payload = text;
          }
        }
      }

      const response = await apiRequest({
        method: ep.method,
        url,
        params: Object.keys(query).length ? query : undefined,
        data: payload,
      });

      patchEndpoint(ep.id, {
        loading: false,
        result: JSON.stringify(response.data, null, 2),
        error: "",
      });
      toast.success(`${ep.method} ${ep.path} success`);
    } catch (error) {
      const details =
        error?.response?.data || error?.message || "Request failed";
      patchEndpoint(ep.id, {
        loading: false,
        error:
          typeof details === "string"
            ? details
            : JSON.stringify(details, null, 2),
      });
      toast.error(`${ep.method} ${ep.path} failed`);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="API Lab"
        subtitle="All OpenAPI endpoints are callable from this page with path/query/body controls"
      />

      {Object.entries(grouped).map(([tag, endpoints]) => (
        <Card key={tag}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-100">{tag}</h2>
            <span className="text-xs text-slate-500">
              {endpoints.length} endpoints
            </span>
          </div>

          <div className="space-y-3">
            {endpoints.map((ep) => {
              const f = forms[ep.id];
              const isOpen = f?.open;

              return (
                <div
                  key={ep.id}
                  className="border border-[#1e2d4a] rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => patchEndpoint(ep.id, { open: !isOpen })}
                    className="w-full px-4 py-3 bg-[#080d1a] text-left flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded border border-[#1e2d4a] text-sky-400">
                        {ep.method}
                      </span>
                      <span className="text-sm text-slate-200 font-semibold">
                        {ep.title}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 font-mono">
                      {ep.path}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="p-4 bg-[#0b1222] space-y-3">
                      {!!ep.pathParams?.length && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {ep.pathParams.map((p) => (
                            <Input
                              key={`${ep.id}-path-${p.key}`}
                              label={`Path: ${p.key}`}
                              value={f.pathParams[p.key]}
                              onChange={(e) =>
                                patchParam(
                                  ep.id,
                                  "pathParams",
                                  p.key,
                                  e.target.value,
                                )
                              }
                            />
                          ))}
                        </div>
                      )}

                      {!!ep.queryParams?.length && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {ep.queryParams.map((q) => (
                            <Input
                              key={`${ep.id}-query-${q.key}`}
                              label={`Query: ${q.key}`}
                              value={String(f.queryParams[q.key] ?? "")}
                              onChange={(e) =>
                                patchParam(
                                  ep.id,
                                  "queryParams",
                                  q.key,
                                  e.target.value,
                                )
                              }
                            />
                          ))}
                        </div>
                      )}

                      {!["GET", "DELETE"].includes(ep.method) && (
                        <div>
                          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                            Request Body (JSON or string)
                          </label>
                          <textarea
                            rows={8}
                            value={f.bodyText}
                            onChange={(e) =>
                              patchEndpoint(ep.id, { bodyText: e.target.value })
                            }
                            className="w-full bg-[#080d1a] border border-[#1e2d4a] rounded-xl px-4 py-2.5 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Btn
                          onClick={() => runEndpoint(ep)}
                          disabled={f.loading}
                        >
                          {f.loading ? "Running..." : "Run Endpoint"}
                        </Btn>
                        <Btn
                          variant="secondary"
                          onClick={() =>
                            patchEndpoint(ep.id, {
                              result: "",
                              error: "",
                            })
                          }
                        >
                          Clear Response
                        </Btn>
                      </div>

                      {f.error && (
                        <div className="border border-rose-500/30 bg-rose-500/10 text-rose-300 rounded-xl p-3">
                          <p className="text-xs font-semibold mb-1">Error</p>
                          <pre className="text-xs whitespace-pre-wrap break-all">
                            {f.error}
                          </pre>
                        </div>
                      )}

                      {f.result && (
                        <div className="border border-emerald-500/30 bg-emerald-500/10 text-emerald-200 rounded-xl p-3">
                          <p className="text-xs font-semibold mb-1">Response</p>
                          <pre className="text-xs whitespace-pre-wrap break-all">
                            {f.result}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      ))}
    </div>
  );
}
