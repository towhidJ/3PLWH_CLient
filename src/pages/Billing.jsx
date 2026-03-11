import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { billingAPI } from "../api";
import {
  Badge,
  Btn,
  Input,
  Modal,
  PageHeader,
  StatCard,
  Table,
} from "../components/ui";
import { fmt, fmtDate } from "../utils";

export function Billing() {
  const [tenantID, setTenantID] = useState("1");
  const [billID, setBillID] = useState("");
  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [snapshotDate, setSnapshotDate] = useState("");
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  const totals = useMemo(() => {
    const total = bills.reduce(
      (sum, bill) => sum + Number(bill.grandTotal || 0),
      0,
    );
    const paid = bills.reduce(
      (sum, bill) => sum + Number(bill.paidAmount || 0),
      0,
    );
    return { total, paid, due: total - paid };
  }, [bills]);

  const loadByTenant = async () => {
    setLoading(true);
    try {
      const { data } = await billingAPI.byTenant(Number(tenantID));
      setBills(Array.isArray(data) ? data : data.items || []);
      toast.success("Tenant bills loaded");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load bills");
    } finally {
      setLoading(false);
    }
  };

  const loadById = async () => {
    if (!billID) {
      toast.error("Enter bill ID");
      return;
    }

    setLoading(true);
    try {
      const { data } = await billingAPI.getById(Number(billID));
      setSelected(data);
      setBills((prev) => {
        if (prev.some((row) => row.billID === data.billID)) return prev;
        return [data, ...prev];
      });
      toast.success("Bill loaded");
    } catch (error) {
      toast.error(error.response?.data?.message || "Bill not found");
    } finally {
      setLoading(false);
    }
  };

  const generateSingle = async () => {
    setLoading(true);
    try {
      await billingAPI.generate({
        tenantID: Number(tenantID),
        month: Number(month),
        year: Number(year),
      });
      toast.success("Bill generated");
      await loadByTenant();
    } catch (error) {
      toast.error(error.response?.data?.message || "Generate failed");
      setLoading(false);
    }
  };

  const generateAll = async () => {
    setLoading(true);
    try {
      await billingAPI.generateAll({
        month: Number(month),
        year: Number(year),
      });
      toast.success("All bills generated");
      await loadByTenant();
    } catch (error) {
      toast.error(error.response?.data?.message || "Generate all failed");
      setLoading(false);
    }
  };

  const runSnapshot = async () => {
    setLoading(true);
    try {
      await billingAPI.snapshot(snapshotDate || undefined);
      toast.success("Snapshot created");
    } catch (error) {
      toast.error(error.response?.data?.message || "Snapshot failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (row) => {
    const due = Number(row.grandTotal || 0) - Number(row.paidAmount || 0);
    if (due <= 0) {
      toast.error("No due amount");
      return;
    }

    try {
      await billingAPI.pay({
        billID: row.billID,
        amount: due,
        notes: "Paid from UI",
      });
      toast.success("Payment recorded");
      await loadByTenant();
    } catch (error) {
      toast.error(error.response?.data?.message || "Payment failed");
    }
  };

  const cols = [
    {
      key: "billID",
      label: "Bill",
      render: (v) => (
        <span className="text-sky-400 font-mono text-xs">BILL-{v}</span>
      ),
    },
    {
      key: "tenantName",
      label: "Tenant",
      render: (v) => (
        <span className="font-semibold text-slate-200">{v || "-"}</span>
      ),
    },
    {
      key: "billingMonth",
      label: "Period",
      render: (v, row) => (
        <span className="text-xs text-slate-400">
          {v || "-"}/{row.billingYear || "-"}
        </span>
      ),
    },
    {
      key: "grandTotal",
      label: "Total",
      render: (v) => <span className="text-slate-100 font-bold">{fmt(v)}</span>,
    },
    {
      key: "paidAmount",
      label: "Paid",
      render: (v) => <span className="text-emerald-400">{fmt(v)}</span>,
    },
    {
      key: "status",
      label: "Status",
      render: (v) => <Badge status={v || "Unpaid"}>{v || "Unpaid"}</Badge>,
    },
    {
      key: "billID",
      label: "Action",
      render: (_, row) => (
        <Btn
          size="sm"
          variant="success"
          onClick={(event) => {
            event.stopPropagation();
            handlePay(row);
          }}
        >
          Pay Due
        </Btn>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Billing"
        subtitle="Generate, review, snapshot and collect payments"
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 p-4 border border-[#1e2d4a] rounded-2xl bg-[#0d1525]">
        <Input
          label="Tenant ID"
          type="number"
          value={tenantID}
          onChange={(e) => setTenantID(e.target.value)}
        />
        <Input
          label="Month"
          type="number"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
        <Input
          label="Year"
          type="number"
          value={year}
          onChange={(e) => setYear(e.target.value)}
        />
        <Input
          label="Snapshot Date (optional)"
          type="datetime-local"
          value={snapshotDate}
          onChange={(e) => setSnapshotDate(e.target.value)}
        />

        <div className="lg:col-span-4 flex flex-wrap gap-2">
          <Btn onClick={loadByTenant} disabled={loading}>
            Load Tenant Bills
          </Btn>
          <Btn onClick={generateSingle} disabled={loading}>
            Generate Bill
          </Btn>
          <Btn onClick={generateAll} disabled={loading}>
            Generate All Bills
          </Btn>
          <Btn variant="secondary" onClick={runSnapshot} disabled={loading}>
            Create Snapshot
          </Btn>
        </div>

        <div className="lg:col-span-4 flex items-end gap-2">
          <Input
            label="Bill ID"
            type="number"
            value={billID}
            onChange={(e) => setBillID(e.target.value)}
            className="w-44"
          />
          <Btn variant="secondary" onClick={loadById} disabled={loading}>
            Fetch Bill By ID
          </Btn>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total" value={fmt(totals.total)} color="#38bdf8" />
        <StatCard label="Collected" value={fmt(totals.paid)} color="#34d399" />
        <StatCard label="Outstanding" value={fmt(totals.due)} color="#fb923c" />
      </div>

      <Table
        cols={cols}
        rows={bills}
        loading={loading}
        onRowClick={setSelected}
        emptyMsg="No bills loaded"
      />

      {selected && (
        <Modal
          open={!!selected}
          onClose={() => setSelected(null)}
          title={`Bill ${selected.billID}`}
          size="md"
        >
          <div className="space-y-2 text-sm">
            {[
              ["Tenant", selected.tenantName || "-"],
              ["Bill Date", fmtDate(selected.billDate)],
              ["Due Date", fmtDate(selected.dueDate)],
              ["Storage", fmt(selected.storageTotal)],
              ["Inbound", fmt(selected.inboundTotal)],
              ["Outbound", fmt(selected.outboundTotal)],
              ["VAT", fmt(selected.taxAmount)],
              ["Grand Total", fmt(selected.grandTotal)],
              ["Paid", fmt(selected.paidAmount)],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between py-2 border-b border-[#1e2d4a]"
              >
                <span className="text-slate-500">{label}</span>
                <span className="text-slate-300">{value}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
