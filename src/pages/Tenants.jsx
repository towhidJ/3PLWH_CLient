// src/pages/Tenants.jsx
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { tenantAPI } from "../api";
import {
  Badge,
  Btn,
  Input,
  Modal,
  PageHeader,
  Select,
  StatCard,
  Table,
} from "../components/ui";
import { fmt } from "../utils";

const BILLING_OPTS = [
  { value: "Fixed", label: "Fixed Monthly (per Tak)" },
  { value: "Daily", label: "Daily Rate (per Tak/day)" },
  { value: "Monthly", label: "Monthly Storage" },
];

const BLANK = {
  tenantName: "",
  contactPerson: "",
  contactEmail: "",
  contactPhone: "",
  address: "",
  billingCycle: "Fixed",
  fixedTakRate: 500,
  dailyTakRate: 20,
  sqFtRate: 5,
  inboundRate: 300,
  outboundRate: 50,
  creditLimit: 50000,
};

export function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await tenantAPI.getAll({
        search,
        page: 1,
        pageSize: 50,
      });
      setTenants(data.items || data);
    } catch {
      // demo data
      setTenants([
        {
          tenantID: 1,
          tenantName: "Meghna Group",
          contactEmail: "ops@meghna.com",
          billingCycle: "Fixed",
          fixedTakRate: 600,
          usedLocations: 24,
          totalBalance: 18000,
          isActive: true,
        },
        {
          tenantID: 2,
          tenantName: "ACI Limited",
          contactEmail: "wh@aci.com",
          billingCycle: "Daily",
          dailyTakRate: 25,
          usedLocations: 18,
          totalBalance: 34500,
          isActive: true,
        },
        {
          tenantID: 3,
          tenantName: "PRAN-RFL Group",
          contactEmail: "log@pran.com",
          billingCycle: "Monthly",
          fixedTakRate: 500,
          usedLocations: 12,
          totalBalance: 8200,
          isActive: true,
        },
        {
          tenantID: 4,
          tenantName: "Square Pharma",
          contactEmail: "sup@square.com",
          billingCycle: "Fixed",
          fixedTakRate: 700,
          usedLocations: 8,
          totalBalance: 0,
          isActive: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [search]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await tenantAPI.create(form);
      toast.success("Tenant added!");
      setShowAdd(false);
      setForm(BLANK);
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || "Error");
    } finally {
      setSaving(false);
    }
  };

  const cols = [
    {
      key: "tenantName",
      label: "Company",
      render: (v) => <span className="font-semibold text-slate-200">{v}</span>,
    },
    {
      key: "contactEmail",
      label: "Email",
      render: (v) => <span className="text-slate-400 text-xs">{v}</span>,
    },
    { key: "billingCycle", label: "Billing" },
    {
      key: "fixedTakRate",
      label: "Rate",
      render: (v, r) => (
        <span className="text-sky-400 font-mono text-xs">
          {fmt(r.fixedTakRate || r.dailyTakRate)}
        </span>
      ),
    },
    {
      key: "usedLocations",
      label: "Locations",
      render: (v) => <span className="text-violet-400 font-semibold">{v}</span>,
    },
    {
      key: "totalBalance",
      label: "Balance Due",
      render: (v) => (
        <span
          className={`font-semibold text-xs ${v > 0 ? "text-amber-400" : "text-emerald-400"}`}
        >
          {fmt(v)}
        </span>
      ),
    },
    {
      key: "isActive",
      label: "Status",
      render: (v) => (
        <Badge status={v ? "Completed" : "Cancelled"}>
          {v ? "Active" : "Inactive"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tenants"
        subtitle="Manage warehouse clients & billing rates"
        actions={
          <>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tenant..."
              className="bg-[#0d1525] border border-[#1e2d4a] rounded-xl px-4 py-2 text-sm text-slate-300 focus:outline-none focus:border-blue-500 w-56"
            />
            <Btn onClick={() => setShowAdd(true)}>+ Add Tenant</Btn>
          </>
        }
      />

      <Table
        cols={cols}
        rows={tenants}
        loading={loading}
        onRowClick={setSelected}
        emptyMsg="No tenants found"
      />

      {/* Detail panel */}
      {selected && (
        <Modal
          open={!!selected}
          onClose={() => setSelected(null)}
          title={selected.tenantName}
        >
          <div className="grid grid-cols-2 gap-4 mb-6">
            <StatCard
              label="Balance Due"
              value={fmt(selected.totalBalance)}
              color={selected.totalBalance > 0 ? "#fb923c" : "#34d399"}
            />
            <StatCard
              label="Locations Used"
              value={selected.usedLocations || 0}
              color="#a78bfa"
            />
          </div>
          <div className="space-y-2">
            {[
              ["Email", selected.contactEmail],
              ["Phone", selected.contactPhone],
              ["Billing Cycle", selected.billingCycle],
              ["Fixed Rate", fmt(selected.fixedTakRate) + " / Tak / month"],
              ["Daily Rate", fmt(selected.dailyTakRate) + " / Tak / day"],
              ["SqFt Rate", fmt(selected.sqFtRate) + " / sqft / day"],
              ["Inbound Rate", fmt(selected.inboundRate) + " / shipment"],
              ["Outbound Rate", fmt(selected.outboundRate) + " / order line"],
              ["Credit Limit", fmt(selected.creditLimit)],
            ].map(
              ([k, v]) =>
                v && (
                  <div
                    key={k}
                    className="flex justify-between py-2 border-b border-[#1e2d4a] text-sm"
                  >
                    <span className="text-slate-500">{k}</span>
                    <span className="text-slate-300 font-medium">{v}</span>
                  </div>
                ),
            )}
          </div>
        </Modal>
      )}

      {/* Add modal */}
      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add New Tenant"
        size="lg"
      >
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Company Name"
            value={form.tenantName}
            onChange={(e) =>
              setForm((f) => ({ ...f, tenantName: e.target.value }))
            }
            className="col-span-2"
          />
          <Input
            label="Contact Person"
            value={form.contactPerson}
            onChange={(e) =>
              setForm((f) => ({ ...f, contactPerson: e.target.value }))
            }
          />
          <Input
            label="Email"
            type="email"
            value={form.contactEmail}
            onChange={(e) =>
              setForm((f) => ({ ...f, contactEmail: e.target.value }))
            }
          />
          <Input
            label="Phone"
            value={form.contactPhone}
            onChange={(e) =>
              setForm((f) => ({ ...f, contactPhone: e.target.value }))
            }
          />
          <Select
            label="Billing Cycle"
            options={BILLING_OPTS}
            value={form.billingCycle}
            onChange={(e) =>
              setForm((f) => ({ ...f, billingCycle: e.target.value }))
            }
          />
          <Input
            label="Fixed Tak Rate (৳/month)"
            type="number"
            value={form.fixedTakRate}
            onChange={(e) =>
              setForm((f) => ({ ...f, fixedTakRate: +e.target.value }))
            }
          />
          <Input
            label="Daily Tak Rate (৳/day)"
            type="number"
            value={form.dailyTakRate}
            onChange={(e) =>
              setForm((f) => ({ ...f, dailyTakRate: +e.target.value }))
            }
          />
          <Input
            label="SqFt Rate (৳/sqft/day)"
            type="number"
            value={form.sqFtRate}
            onChange={(e) =>
              setForm((f) => ({ ...f, sqFtRate: +e.target.value }))
            }
          />
          <Input
            label="Inbound Rate (৳/shipment)"
            type="number"
            value={form.inboundRate}
            onChange={(e) =>
              setForm((f) => ({ ...f, inboundRate: +e.target.value }))
            }
          />
          <Input
            label="Outbound Rate (৳/line)"
            type="number"
            value={form.outboundRate}
            onChange={(e) =>
              setForm((f) => ({ ...f, outboundRate: +e.target.value }))
            }
          />
          <Input
            label="Credit Limit (৳)"
            type="number"
            value={form.creditLimit}
            onChange={(e) =>
              setForm((f) => ({ ...f, creditLimit: +e.target.value }))
            }
            className="col-span-2"
          />
          <Input
            label="Address"
            value={form.address}
            onChange={(e) =>
              setForm((f) => ({ ...f, address: e.target.value }))
            }
            className="col-span-2"
          />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Btn variant="secondary" onClick={() => setShowAdd(false)}>
            Cancel
          </Btn>
          <Btn onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Create Tenant"}
          </Btn>
        </div>
      </Modal>
    </div>
  );
}
