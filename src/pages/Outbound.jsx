import { useState } from "react";
import toast from "react-hot-toast";
import { outboundAPI } from "../api";
import { Badge, Btn, Input, Modal, PageHeader, Table } from "../components/ui";
import { fmt, fmtDate } from "../utils";

const BLANK = {
  tenantID: 1,
  customerName: "",
  deliveryAddress: "",
  scheduledDate: "",
  notes: "",
  lines: [{ itemID: "", requestedQty: 1 }],
};

export function Outbound() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pickList, setPickList] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [fetchId, setFetchId] = useState("");

  const addLine = () => {
    setForm((prev) => ({
      ...prev,
      lines: [...prev.lines, { itemID: "", requestedQty: 1 }],
    }));
  };

  const updateLine = (idx, key, value) => {
    setForm((prev) => ({
      ...prev,
      lines: prev.lines.map((line, i) =>
        i === idx ? { ...line, [key]: value } : line,
      ),
    }));
  };

  const removeLine = (idx) => {
    setForm((prev) => ({
      ...prev,
      lines: prev.lines.filter((_, i) => i !== idx),
    }));
  };

  const handleCreate = async () => {
    try {
      const { data } = await outboundAPI.create({
        ...form,
        tenantID: Number(form.tenantID),
        lines: form.lines
          .filter((line) => line.itemID)
          .map((line) => ({
            itemID: Number(line.itemID),
            requestedQty: Number(line.requestedQty),
          })),
      });
      toast.success("Outbound order created");
      setPickList(data);
      setShowCreate(false);
      setForm(BLANK);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create order");
    }
  };

  const handleLoadPickList = async () => {
    if (!fetchId) {
      toast.error("Enter outbound order ID first");
      return;
    }

    setLoading(true);
    try {
      const { data } = await outboundAPI.getPickList(fetchId);
      setPickList(data);
      setOrders((prev) => {
        if (prev.some((row) => row.outboundOrderID === data.outboundOrderID)) {
          return prev;
        }
        return [data, ...prev];
      });
      toast.success("Pick list loaded");
    } catch (error) {
      toast.error(error.response?.data?.message || "Pick list load failed");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!pickList?.outboundOrderID) return;

    try {
      await outboundAPI.confirmPicking(pickList.outboundOrderID);
      toast.success("Picking confirmed");
      setPickList(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Confirm failed");
    }
  };

  const cols = [
    {
      key: "outboundOrderID",
      label: "Order ID",
      render: (v) => (
        <span className="text-sky-400 font-mono text-xs">{v}</span>
      ),
    },
    { key: "orderNo", label: "Order No", mono: true },
    {
      key: "customerName",
      label: "Customer",
      render: (v) => (
        <span className="text-slate-200 font-medium">{v || "-"}</span>
      ),
    },
    {
      key: "createdAt",
      label: "Created",
      render: (v) => (
        <span className="text-xs text-slate-500">{fmtDate(v)}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (v) => <Badge status={v || "Pending"}>{v || "Pending"}</Badge>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Outbound"
        subtitle="Create outbound, fetch pick list, and confirm picking"
        actions={<Btn onClick={() => setShowCreate(true)}>+ New Outbound</Btn>}
      />

      <div className="p-4 border border-[#1e2d4a] rounded-2xl bg-[#0d1525] flex flex-wrap items-end gap-3">
        <Input
          label="Outbound ID"
          type="number"
          value={fetchId}
          onChange={(e) => setFetchId(e.target.value)}
          className="w-56"
        />
        <Btn onClick={handleLoadPickList} disabled={loading}>
          {loading ? "Loading..." : "Load Pick List"}
        </Btn>
      </div>

      <Table
        cols={cols}
        rows={orders}
        loading={loading}
        emptyMsg="No outbound loaded yet"
      />

      {pickList && (
        <Modal
          open={!!pickList}
          onClose={() => setPickList(null)}
          title={`Pick List - ${pickList.orderNo || pickList.outboundOrderID}`}
          size="lg"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">
                Customer:{" "}
                <span className="text-slate-200 font-semibold">
                  {pickList.customerName || "-"}
                </span>
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Total Charge:{" "}
                {fmt(pickList.totalCharge || pickList.outboundCharge || 0)}
              </p>
            </div>
            <Btn variant="success" onClick={handleConfirm}>
              Confirm Picking
            </Btn>
          </div>

          <div className="space-y-2">
            {(pickList.pickItems || []).map((item, i) => (
              <div
                key={i}
                className="p-3 bg-[#080d1a] rounded-xl border border-[#1e2d4a]"
              >
                <p className="text-sm text-slate-200 font-semibold">
                  {item.itemName || `Item ${item.itemID}`}
                </p>
                <p className="text-xs text-slate-500 font-mono">
                  {item.locationCode || "-"} | Qty:{" "}
                  {item.quantityToPick || item.requestedQty || 0}
                </p>
              </div>
            ))}
          </div>
        </Modal>
      )}

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Outbound"
        size="lg"
      >
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Input
            label="Tenant ID"
            type="number"
            value={form.tenantID}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, tenantID: e.target.value }))
            }
          />
          <Input
            label="Customer Name"
            value={form.customerName}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, customerName: e.target.value }))
            }
          />
          <Input
            label="Delivery Address"
            value={form.deliveryAddress}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, deliveryAddress: e.target.value }))
            }
          />
          <Input
            label="Scheduled Date"
            type="date"
            value={form.scheduledDate}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, scheduledDate: e.target.value }))
            }
          />
          <Input
            label="Notes"
            value={form.notes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, notes: e.target.value }))
            }
            className="col-span-2"
          />
        </div>

        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs uppercase tracking-widest text-slate-500">
            Order Lines
          </p>
          <Btn size="sm" variant="secondary" onClick={addLine}>
            + Add Line
          </Btn>
        </div>

        <div className="space-y-2 mb-4">
          {form.lines.map((line, idx) => (
            <div
              key={idx}
              className="grid grid-cols-5 gap-2 p-3 bg-[#080d1a] rounded-xl border border-[#1e2d4a]"
            >
              <Input
                label="Item ID"
                type="number"
                value={line.itemID}
                onChange={(e) => updateLine(idx, "itemID", e.target.value)}
                className="col-span-2"
              />
              <Input
                label="Requested Qty"
                type="number"
                value={line.requestedQty}
                onChange={(e) =>
                  updateLine(idx, "requestedQty", e.target.value)
                }
                className="col-span-2"
              />
              <div className="flex items-end">
                {form.lines.length > 1 && (
                  <Btn
                    variant="danger"
                    size="sm"
                    onClick={() => removeLine(idx)}
                  >
                    Remove
                  </Btn>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <Btn variant="secondary" onClick={() => setShowCreate(false)}>
            Cancel
          </Btn>
          <Btn onClick={handleCreate}>Create Order</Btn>
        </div>
      </Modal>
    </div>
  );
}
