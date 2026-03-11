// src/components/layout/Shell.jsx
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";

const NAV = [
  {
    to: "/",
    icon: "⬡",
    label: "Dashboard",
    roles: ["SuperAdmin", "WarehouseManager", "Worker", "TenantUser"],
  },
  {
    to: "/tenants",
    icon: "🏢",
    label: "Tenants",
    roles: ["SuperAdmin", "WarehouseManager"],
  },
  {
    to: "/locations",
    icon: "📍",
    label: "Locations",
    roles: ["SuperAdmin", "WarehouseManager", "Worker"],
  },
  {
    to: "/items",
    icon: "🏷️",
    label: "Items",
    roles: ["SuperAdmin", "WarehouseManager", "TenantUser"],
  },
  {
    to: "/inventory",
    icon: "📦",
    label: "Inventory",
    roles: ["SuperAdmin", "WarehouseManager", "TenantUser"],
  },
  {
    to: "/inbound",
    icon: "↓",
    label: "Inbound",
    roles: ["SuperAdmin", "WarehouseManager", "Worker", "TenantUser"],
  },
  {
    to: "/outbound",
    icon: "↑",
    label: "Outbound",
    roles: ["SuperAdmin", "WarehouseManager", "Worker", "TenantUser"],
  },
  {
    to: "/billing",
    icon: "🧾",
    label: "Billing",
    roles: ["SuperAdmin", "WarehouseManager", "TenantUser"],
  },
  {
    to: "/api-lab",
    icon: "🛠",
    label: "API Lab",
    roles: ["SuperAdmin", "WarehouseManager"],
  },
];

export default function Shell() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const visibleNav = NAV.filter((n) => n.roles.includes(user?.role || ""));

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div
      className="flex h-screen bg-[#060b18] overflow-hidden"
      style={{ fontFamily: "'IBM Plex Sans', sans-serif" }}
    >
      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside
        className={`flex flex-col border-r border-[#1e2d4a] bg-[#080d1a] transition-all duration-300 ${collapsed ? "w-16" : "w-56"} flex-shrink-0`}
      >
        {/* Logo */}
        <div className="px-4 py-5 border-b border-[#1e2d4a]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-400 flex items-center justify-center text-white font-black text-sm flex-shrink-0">
              W
            </div>
            {!collapsed && (
              <div>
                <div className="text-sm font-black text-slate-100 tracking-tight">
                  WareStack
                </div>
                <div className="text-[9px] text-slate-600 tracking-widest uppercase">
                  3PL · Dhaka
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {visibleNav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 group
                 ${
                   isActive
                     ? "bg-blue-600/20 text-blue-400 border border-blue-600/30"
                     : "text-slate-500 hover:text-slate-300 hover:bg-[#1e2d4a]"
                 }`
              }
            >
              <span className="text-base w-5 text-center flex-shrink-0">
                {n.icon}
              </span>
              {!collapsed && <span className="font-medium">{n.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User + Collapse */}
        <div className="border-t border-[#1e2d4a] p-3 space-y-2">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-600 hover:text-slate-400 hover:bg-[#1e2d4a] text-xs transition-colors"
          >
            <span className="text-base">{collapsed ? "→" : "←"}</span>
            {!collapsed && "Collapse"}
          </button>
          {!collapsed && (
            <div className="px-3 py-2 rounded-xl bg-[#0f172a]">
              <div className="text-xs font-semibold text-slate-300">
                {user?.fullName}
              </div>
              <div className="text-[10px] text-slate-600 mt-0.5">
                {user?.role}
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-500/70 hover:text-rose-400 hover:bg-rose-500/10 text-xs transition-colors"
          >
            <span>⏻</span>
            {!collapsed && "Logout"}
          </button>
        </div>
      </aside>

      {/* ── Main Content ───────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-[#060b18]/90 backdrop-blur-md border-b border-[#1e2d4a] px-6 py-3 flex items-center justify-between">
          <div className="text-xs text-slate-600">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}{" "}
            · Dhaka, Bangladesh
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              System Online
            </div>
            {isAdmin && (
              <span className="text-[10px] bg-blue-600/20 text-blue-400 border border-blue-600/30 px-2.5 py-1 rounded-full">
                12,000 sqft Warehouse
              </span>
            )}
          </div>
        </div>

        {/* Page content */}
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
