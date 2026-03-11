// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dashboardAPI } from "../api";
import { Badge, Card, ProgressBar, Spinner, StatCard } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { fmt } from "../utils";

const ZONE_COLORS = ["#38bdf8", "#a78bfa", "#34d399", "#fb923c"];

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = isAdmin
          ? await dashboardAPI.admin()
          : await dashboardAPI.tenant(user?.tenantID);
        setData(res.data);
      } catch {
        /* use mock in dev */
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [isAdmin, user]);

  // fallback mock data for demo
  const d = data || {
    totalActiveTenants: 4,
    monthlyRevenue: 129500,
    utilizedLocations: 62,
    totalLocations: 80,
    utilizationPct: 77.5,
    expiryAlerts: 3,
    pendingInbound: 2,
    pendingOutbound: 5,
    zoneStats: [
      {
        zoneName: "Zone-A (Fast Moving)",
        zoneCode: "ZA",
        usedSqFt: 2100,
        totalSqFt: 3000,
        pct: 70,
      },
      {
        zoneName: "Zone-B (Heavy Items)",
        zoneCode: "ZB",
        usedSqFt: 3200,
        totalSqFt: 4000,
        pct: 80,
      },
      {
        zoneName: "Zone-C (Cold Storage)",
        zoneCode: "ZC",
        usedSqFt: 1200,
        totalSqFt: 1500,
        pct: 80,
      },
      {
        zoneName: "Zone-D (Bulk/Open)",
        zoneCode: "ZD",
        usedSqFt: 1400,
        totalSqFt: 3500,
        pct: 40,
      },
    ],
    topExpiryAlerts: [
      {
        itemName: "Paracetamol 500mg",
        sku: "PHR-001",
        tenantName: "Square Pharma",
        expiryDate: "15 Mar 2026",
        daysLeft: 6,
        quantity: 2400,
        locationCode: "ZC-C01-R02-T01",
      },
      {
        itemName: "Vitamin-C Serum",
        sku: "FMCG-082",
        tenantName: "ACI Limited",
        expiryDate: "22 Mar 2026",
        daysLeft: 13,
        quantity: 800,
        locationCode: "ZA-A01-R03-T05",
      },
      {
        itemName: "Fruit Juice 1L",
        sku: "BEV-034",
        tenantName: "PRAN-RFL Group",
        expiryDate: "01 Apr 2026",
        daysLeft: 23,
        quantity: 1200,
        locationCode: "ZA-A03-R01-T08",
      },
    ],
    revenueChart: [
      {
        label: "Oct",
        storage: 82000,
        inbound: 12000,
        outbound: 8000,
        vas: 4000,
      },
      {
        label: "Nov",
        storage: 91000,
        inbound: 14000,
        outbound: 9500,
        vas: 5000,
      },
      {
        label: "Dec",
        storage: 108000,
        inbound: 18000,
        outbound: 12000,
        vas: 7500,
      },
      {
        label: "Jan",
        storage: 95000,
        inbound: 15000,
        outbound: 10500,
        vas: 6000,
      },
      {
        label: "Feb",
        storage: 112000,
        inbound: 17500,
        outbound: 11000,
        vas: 8000,
      },
      {
        label: "Mar",
        storage: 98000,
        inbound: 16000,
        outbound: 9000,
        vas: 6500,
      },
    ],
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );

  return (
    <div className="space-y-6">
      {/* ── Stats ─────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Mar Revenue"
          value={fmt(d.monthlyRevenue)}
          sub="Current month"
          icon="৳"
          color="#38bdf8"
          trend={12}
        />
        <StatCard
          label="Active Tenants"
          value={d.totalActiveTenants}
          sub="Companies"
          icon="🏢"
          color="#a78bfa"
        />
        <StatCard
          label="Space Used"
          value={`${d.utilizationPct}%`}
          sub={`${d.utilizedLocations}/${d.totalLocations} locations`}
          icon="📍"
          color="#34d399"
        />
        <StatCard
          label="Expiry Alerts"
          value={d.expiryAlerts}
          sub="Items < 30 days"
          icon="⚠"
          color="#fb923c"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* ── Pending ops ─────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-widest text-slate-600">
              Pending Inbound
            </p>
            <p className="text-4xl font-black text-sky-400">
              {d.pendingInbound}
            </p>
            <p className="text-xs text-slate-600">Awaiting receipt</p>
          </Card>
          <Card className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-widest text-slate-600">
              Pending Outbound
            </p>
            <p className="text-4xl font-black text-violet-400">
              {d.pendingOutbound}
            </p>
            <p className="text-xs text-slate-600">Awaiting dispatch</p>
          </Card>
        </div>

        {/* ── Zone utilization ────────────────────────────── */}
        <Card>
          <p className="text-xs uppercase tracking-widest text-slate-500 mb-4">
            Zone Utilization
          </p>
          <div className="space-y-3">
            {d.zoneStats.map((z, i) => (
              <div key={z.zoneCode}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">{z.zoneName}</span>
                  <span
                    style={{ color: ZONE_COLORS[i] }}
                    className="font-semibold"
                  >
                    {z.pct}%
                  </span>
                </div>
                <ProgressBar value={z.pct} color={ZONE_COLORS[i]} />
                <div className="text-[10px] text-slate-600 mt-0.5">
                  {z.usedSqFt.toLocaleString()} / {z.totalSqFt.toLocaleString()}{" "}
                  sqft
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── Revenue Chart ────────────────────────────────── */}
      <Card>
        <p className="text-xs uppercase tracking-widest text-slate-500 mb-4">
          Revenue Breakdown — Last 6 Months
        </p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={d.revenueChart} barSize={8} barCategoryGap="30%">
            <XAxis
              dataKey="label"
              tick={{ fill: "#475569", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#475569", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `৳${v / 1000}k`}
            />
            <Tooltip
              contentStyle={{
                background: "#0a0f1e",
                border: "1px solid #1e2d4a",
                borderRadius: 10,
                fontSize: 11,
              }}
              formatter={(v) => [fmt(v)]}
              cursor={{ fill: "#1e2d4a50" }}
            />
            <Bar dataKey="storage" stackId="a" fill="#1d4ed8" name="Storage" />
            <Bar dataKey="inbound" stackId="a" fill="#0891b2" name="Inbound" />
            <Bar
              dataKey="outbound"
              stackId="a"
              fill="#6d28d9"
              name="Outbound"
            />
            <Bar
              dataKey="vas"
              stackId="a"
              fill="#059669"
              name="VAS"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-4 mt-3 flex-wrap">
          {[
            ["Storage", "#1d4ed8"],
            ["Inbound", "#0891b2"],
            ["Outbound", "#6d28d9"],
            ["VAS", "#059669"],
          ].map(([l, c]) => (
            <div
              key={l}
              className="flex items-center gap-1.5 text-xs text-slate-500"
            >
              <div className="w-3 h-3 rounded-sm" style={{ background: c }} />
              {l}
            </div>
          ))}
        </div>
      </Card>

      {/* ── Expiry Alerts ────────────────────────────────── */}
      <Card>
        <p className="text-xs uppercase tracking-widest text-slate-500 mb-4">
          ⚠ Expiry Alerts
        </p>
        <div className="space-y-3">
          {d.topExpiryAlerts.map((a, i) => (
            <div
              key={i}
              className={`p-4 rounded-xl border ${a.daysLeft <= 10 ? "border-red-500/30 bg-red-500/5" : "border-amber-500/20 bg-amber-500/5"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-200">
                    {a.itemName}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {a.tenantName} · {a.locationCode} · Qty:{" "}
                    {a.quantity.toLocaleString()}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <Badge status={a.daysLeft <= 10 ? "Critical" : "Alert"}>
                    {a.daysLeft}d left
                  </Badge>
                  <p className="text-xs text-slate-600 mt-1">{a.expiryDate}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
