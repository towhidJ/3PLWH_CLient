export const fmt = (n) =>
  "৳" + Number(n || 0).toLocaleString("en-BD", { minimumFractionDigits: 0 });

export const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

export const fmtDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

export const statusColors = {
  // Order statuses
  Pending: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Receiving: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  Completed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  Dispatched: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  Cancelled: "bg-red-500/15 text-red-400 border-red-500/30",
  "In Transit": "bg-violet-500/15 text-violet-400 border-violet-500/30",
  "Pick List Generated":
    "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  // Bill statuses
  Paid: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  Unpaid: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  Partial: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Overdue: "bg-red-600/20 text-red-400 border-red-600/40",
  // Stock health
  OK: "bg-emerald-500/15 text-emerald-400",
  Alert: "bg-amber-500/15 text-amber-400",
  Critical: "bg-red-500/15 text-red-400",
};

export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
export const pct = (used, total) =>
  total > 0 ? Math.round((used / total) * 100) : 0;
