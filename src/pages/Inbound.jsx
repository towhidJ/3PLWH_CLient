import { useState } from "react";
import toast from "react-hot-toast";
import { inboundAPI } from "../api";
import { Badge, Btn, Input, Modal, PageHeader, Table } from "../components/ui";
import { fmtDate } from "../utils";

const BLANK_FORM = {
  tenantID: 1,
  supplierName: "",
  expectedDate: "",
  truckNo: "",
  gatePassNo: "",
  notes: "",
  lines: [{ itemID: "", expectedQty: 1, batchNo: "", expiryDate: "" }],
};

const BLANK_SCAN = {
  id: "",
  lineID: "",
  scannedQty: "",
  actualLocationID: "",
  batchNo: "",
  expiryDate: "",
  qcStatus: "",
};

export function Inbound() {
  const [tenantID, setTenantID] = useState("1");
  const [searchID, setSearchID] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(BLANK_FORM);
  const [scanForm, setScanForm] = useState(BLANK_SCAN);
  const [suggestQuery, setSuggestQuery] = useState({
    itemID: "",
    tenantID: "1",
  });
  const [suggested, setSuggested] = useState(null);

  const loadByTenant = async () => {
    setLoading(true);
    try {
      const { data } = await inboundAPI.byTenant(Number(tenantID), {
        Page: 1,
        PageSize: 50,
      });
      setOrders(Array.isArray(data) ? data : data.items || []);
      toast.success("Inbound list loaded");
    } catch (error) {
      toast.error(error.response?.data?.message || "Load failed");
    } finally {
      setLoading(false);
    }
  };

  const loadById = async () => {
    if (!searchID) {
      toast.error("Enter inbound ID");
      return;
    }

    setLoading(true);
    try {
      const { data } = await inboundAPI.getById(Number(searchID));
      setOrders([data]);
      toast.success("Inbound found");
    } catch (error) {
      toast.error(error.response?.data?.message || "Inbound not found");
    } finally {
      setLoading(false);
    }
  };

  const addLine = () => {
    setForm((prev) => ({
      ...prev,
      lines: [
        ...prev.lines,
        { itemID: "", expectedQty: 1, batchNo: "", expiryDate: "" },
      ],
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

  const createInbound = async () => {
    try {
      await inboundAPI.create({
        ...form,
        tenantID: Number(form.tenantID),
        lines: form.lines
          .filter((line) => line.itemID)
          .map((line) => ({
            itemID: Number(line.itemID),
            expectedQty: Number(line.expectedQty),
            batchNo: line.batchNo || null,
            expiryDate: line.expiryDate || null,
          })),
      });
      toast.success("Inbound created");
      setShowCreate(false);
      setForm(BLANK_FORM);
      await loadByTenant();
    } catch (error) {
      toast.error(error.response?.data?.message || "Create failed");
    }
  };

  const submitScan = async () => {
    try {
      await inboundAPI.scan(Number(scanForm.id), {
        lineID: Number(scanForm.lineID),
        scannedQty: Number(scanForm.scannedQty),
        actualLocationID: Number(scanForm.actualLocationID),
        batchNo: scanForm.batchNo || null,
        expiryDate: scanForm.expiryDate || null,
        qcStatus: scanForm.qcStatus || null,
      });
      toast.success("Scan submitted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Scan failed");
    }
  };

  const completeInbound = async (id) => {
    try {
      await inboundAPI.complete(Number(id));
      toast.success("Inbound completed");
      await loadByTenant();
    } catch (error) {
      toast.error(error.response?.data?.message || "Complete failed");
    }
  };

  const suggestLocation = async () => {
    try {
      const { data } = await inboundAPI.suggestLocation({
        itemID: Number(suggestQuery.itemID),
        tenantID: Number(suggestQuery.tenantID),
      });
      setSuggested(data);
      toast.success("Location suggested");
    } catch (error) {
      toast.error(error.response?.data?.message || "Suggest failed");
    }
  };

  const cols = [
    {
      key: "inboundOrderID",
      label: "Inbound ID",
      render: (v) => (
        <span className="text-sky-400 font-mono text-xs">{v}</span>
      ),
    },
    { key: "orderNo", label: "Order No", mono: true },
    { key: "supplierName", label: "Supplier" },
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
    {
      key: "inboundOrderID",
      label: "Action",
      render: (v) => (
        <Btn size="sm" variant="success" onClick={() => completeInbound(v)}>
          Complete
        </Btn>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inbound"
        subtitle="Create, scan, complete, and suggest put-away location"
        actions={<Btn onClick={() => setShowCreate(true)}>+ New Inbound</Btn>}
      />

      <div className="p-4 border border-[#1e2d4a] rounded-2xl bg-[#0d1525] grid grid-cols-1 lg:grid-cols-5 gap-3">
        <Input
          label="Tenant ID"
          type="number"
          value={tenantID}
          onChange={(e) => setTenantID(e.target.value)}
        />
        <Input
          label="Inbound ID"
          type="number"
          value={searchID}
          onChange={(e) => setSearchID(e.target.value)}
        />
        <div className="flex items-end">
          <Btn
            onClick={loadByTenant}
            className="w-full justify-center"
            disabled={loading}
          >
            Load Tenant
          </Btn>
        </div>
        <div className="flex items-end">
          <Btn
            variant="secondary"
            onClick={loadById}
            className="w-full justify-center"
            disabled={loading}
          >
            Load By ID
          </Btn>
        </div>
      </div>

      <Table
        cols={cols}
        rows={orders}
        loading={loading}
        emptyMsg="No inbound records"
      />

      <div className="p-4 border border-[#1e2d4a] rounded-2xl bg-[#0d1525] grid grid-cols-1 lg:grid-cols-4 gap-3">
        <Input
          label="Scan - Inbound ID"
          type="number"
          value={scanForm.id}
          onChange={(e) =>
            setScanForm((prev) => ({ ...prev, id: e.target.value }))
          }
        />
        <Input
          label="Line ID"
          type="number"
          value={scanForm.lineID}
          onChange={(e) =>
            setScanForm((prev) => ({ ...prev, lineID: e.target.value }))
          }
        />
        <Input
          label="Scanned Qty"
          type="number"
          value={scanForm.scannedQty}
          onChange={(e) =>
            setScanForm((prev) => ({ ...prev, scannedQty: e.target.value }))
          }
        />
        <Input
          label="Location ID"
          type="number"
          value={scanForm.actualLocationID}
          onChange={(e) =>
            setScanForm((prev) => ({
              ...prev,
              actualLocationID: e.target.value,
            }))
          }
        />
        <Input
          label="Batch No"
          value={scanForm.batchNo}
          onChange={(e) =>
            setScanForm((prev) => ({ ...prev, batchNo: e.target.value }))
          }
        />
        <Input
          label="Expiry"
          type="datetime-local"
          value={scanForm.expiryDate}
          onChange={(e) =>
            setScanForm((prev) => ({ ...prev, expiryDate: e.target.value }))
          }
        />
        <Input
          label="QC Status"
          value={scanForm.qcStatus}
          onChange={(e) =>
            setScanForm((prev) => ({ ...prev, qcStatus: e.target.value }))
          }
        />
        <div className="flex items-end">
          <Btn onClick={submitScan} className="w-full justify-center">
            Submit Scan
          </Btn>
        </div>
      </div>

      <div className="p-4 border border-[#1e2d4a] rounded-2xl bg-[#0d1525] grid grid-cols-1 lg:grid-cols-4 gap-3">
        <Input
          label="Suggest - Item ID"
          type="number"
          value={suggestQuery.itemID}
          onChange={(e) =>
            setSuggestQuery((prev) => ({ ...prev, itemID: e.target.value }))
          }
        />
        <Input
          label="Suggest - Tenant ID"
          type="number"
          value={suggestQuery.tenantID}
          onChange={(e) =>
            setSuggestQuery((prev) => ({ ...prev, tenantID: e.target.value }))
          }
        />
        <div className="flex items-end">
          <Btn
            variant="secondary"
            onClick={suggestLocation}
            className="w-full justify-center"
          >
            Suggest Location
          </Btn>
        </div>
        <div className="flex items-center text-sm text-slate-400">
          {suggested ? JSON.stringify(suggested) : "No suggestion yet"}
        </div>
      </div>

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Inbound"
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
            label="Supplier Name"
            value={form.supplierName}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, supplierName: e.target.value }))
            }
          />
          <Input
            label="Expected Date"
            type="date"
            value={form.expectedDate}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, expectedDate: e.target.value }))
            }
          />
          <Input
            label="Truck No"
            value={form.truckNo}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, truckNo: e.target.value }))
            }
          />
          <Input
            label="Gate Pass No"
            value={form.gatePassNo}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, gatePassNo: e.target.value }))
            }
          />
          <Input
            label="Notes"
            value={form.notes}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, notes: e.target.value }))
            }
          />
        </div>

        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs uppercase tracking-widest text-slate-500">
            Inbound Lines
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
              />
              <Input
                label="Qty"
                type="number"
                value={line.expectedQty}
                onChange={(e) => updateLine(idx, "expectedQty", e.target.value)}
              />
              <Input
                label="Batch"
                value={line.batchNo}
                onChange={(e) => updateLine(idx, "batchNo", e.target.value)}
              />
              <Input
                label="Expiry"
                type="date"
                value={line.expiryDate}
                onChange={(e) => updateLine(idx, "expiryDate", e.target.value)}
              />
              <div className="flex items-end">
                {form.lines.length > 1 && (
                  <Btn
                    size="sm"
                    variant="danger"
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
          <Btn onClick={createInbound}>Create Inbound</Btn>
        </div>
      </Modal>
    </div>
  );
}
