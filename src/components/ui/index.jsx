// src/components/ui/index.jsx
import { statusColors } from "../../utils";

// ── Badge ────────────────────────────────────────────────────────
export function Badge({ status, children }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColors[status] || "bg-slate-500/15 text-slate-400 border-slate-500/30"}`}
    >
      {children || status}
    </span>
  );
}

// ── Card ─────────────────────────────────────────────────────────
export function Card({ children, className = "", accent }) {
  return (
    <div
      className={`rounded-2xl border bg-[#0d1525] ${accent ? `border-[${accent}]/20` : "border-[#1e2d4a]"} p-5 ${className}`}
    >
      {children}
    </div>
  );
}

// ── Stat Card ────────────────────────────────────────────────────
export function StatCard({
  label,
  value,
  sub,
  icon,
  color = "#38bdf8",
  trend,
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#1e2d4a] bg-[#0d1525] p-5">
      <div
        className="absolute -top-4 -right-4 w-24 h-24 rounded-full opacity-10"
        style={{ background: `radial-gradient(circle, ${color}, transparent)` }}
      />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-slate-500 mb-2">
            {label}
          </p>
          <p className="text-3xl font-black tracking-tight" style={{ color }}>
            {value}
          </p>
          {sub && <p className="text-xs text-slate-500 mt-1.5">{sub}</p>}
          {trend && (
            <p
              className={`text-xs mt-1 font-medium ${trend > 0 ? "text-emerald-400" : "text-rose-400"}`}
            >
              {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}% vs last month
            </p>
          )}
        </div>
        {icon && (
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${color}18` }}
          >
            <span style={{ color }} className="text-lg">
              {icon}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Button ───────────────────────────────────────────────────────
export function Btn({
  children,
  onClick,
  variant = "primary",
  size = "md",
  disabled,
  type = "button",
  className = "",
}) {
  const base =
    "inline-flex items-center gap-2 font-semibold rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#060b18] disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2.5 text-sm",
    lg: "px-6 py-3 text-base",
  };
  const variants = {
    primary:
      "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-900/30 focus:ring-blue-500",
    secondary:
      "bg-[#1e2d4a] hover:bg-[#263d5e] text-slate-300 border border-[#2a3f5f] focus:ring-slate-500",
    danger:
      "bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-600/30 focus:ring-rose-500",
    ghost:
      "hover:bg-[#1e2d4a] text-slate-400 hover:text-slate-200 focus:ring-slate-500",
    success:
      "bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-600/30 focus:ring-emerald-500",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

// ── Input ────────────────────────────────────────────────────────
export function Input({ label, error, className = "", ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
          {label}
        </label>
      )}
      <input
        {...props}
        className="w-full bg-[#080d1a] border border-[#1e2d4a] rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
      />
      {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
    </div>
  );
}

// ── Select ───────────────────────────────────────────────────────
export function Select({
  label,
  options = [],
  error,
  className = "",
  ...props
}) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
          {label}
        </label>
      )}
      <select
        {...props}
        className="w-full bg-[#080d1a] border border-[#1e2d4a] rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
    </div>
  );
}

// ── Table ────────────────────────────────────────────────────────
export function Table({
  cols,
  rows,
  onRowClick,
  loading,
  emptyMsg = "No data found",
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#1e2d4a]">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#080d1a]">
            {cols.map((c) => (
              <th
                key={c.key}
                className="text-left text-[10px] uppercase tracking-widest text-slate-500 px-4 py-3 font-semibold border-b border-[#1e2d4a]"
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td
                colSpan={cols.length}
                className="text-center py-12 text-slate-500 text-sm"
              >
                Loading...
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td
                colSpan={cols.length}
                className="text-center py-12 text-slate-600 text-sm"
              >
                {emptyMsg}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={i}
                onClick={() => onRowClick?.(row)}
                className={`border-b border-[#0f172a] transition-colors ${onRowClick ? "cursor-pointer hover:bg-[#0f1d2e]" : ""} ${i % 2 === 0 ? "" : "bg-[#080d1a]/40"}`}
              >
                {cols.map((c) => (
                  <td key={c.key} className="px-4 py-3 text-sm">
                    {c.render ? (
                      c.render(row[c.key], row)
                    ) : (
                      <span
                        className={
                          c.mono
                            ? "font-mono text-xs text-sky-400"
                            : "text-slate-300"
                        }
                      >
                        {row[c.key] ?? "—"}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = "md" }) {
  if (!open) return null;
  const sizes = {
    sm: "max-w-md",
    md: "max-w-2xl",
    lg: "max-w-4xl",
    xl: "max-w-6xl",
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${sizes[size]} bg-[#0a0f1e] border border-[#1e2d4a] rounded-2xl shadow-2xl max-h-[90vh] overflow-hidden`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e2d4a]">
          <h2 className="text-base font-bold text-slate-200">{title}</h2>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-300 text-xl leading-none"
          >
            ✕
          </button>
        </div>
        <div className="overflow-y-auto p-6 max-h-[calc(90vh-72px)]">
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Progress Bar ─────────────────────────────────────────────────
export function ProgressBar({ value, max = 100, color = "#38bdf8" }) {
  const pct = Math.min(Math.round((value / max) * 100), 100);
  const col = pct > 90 ? "#ef4444" : pct > 75 ? "#fb923c" : color;
  return (
    <div className="h-1.5 bg-[#1e2d4a] rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, background: col }}
      />
    </div>
  );
}

// ── Page Header ──────────────────────────────────────────────────
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-2xl font-black text-slate-100 tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

// ── Empty State ──────────────────────────────────────────────────
export function Empty({ icon = "📦", message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4 opacity-30">{icon}</div>
      <p className="text-slate-500 text-sm mb-4">{message}</p>
      {action}
    </div>
  );
}

// ── Loading Spinner ──────────────────────────────────────────────
export function Spinner({ size = "md" }) {
  const s = { sm: "w-4 h-4", md: "w-8 h-8", lg: "w-12 h-12" }[size];
  return (
    <div
      className={`${s} border-2 border-[#1e2d4a] border-t-blue-500 rounded-full animate-spin`}
    />
  );
}
