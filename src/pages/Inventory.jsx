import { useState } from "react";
import toast from "react-hot-toast";
import { inventoryAPI } from "../api";
import { Badge, Btn, Input, Modal, PageHeader, Table } from "../components/ui";
import { fmtDate } from "../utils";

const ADJUST_BLANK = {
  itemID: "",
  locationID: "",
  quantity: "",
  batchNo: "",
  reason: "",
};

export function Inventory() {
  const [tenantID, setTenantID] = useState("1");
  const [itemID, setItemID] = useState("");
  const [daysAhead, setDaysAhead] = useState("30");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAdjust, setShowAdjust] = useState(false);
  const [adjustForm, setAdjustForm] = useState(ADJUST_BLANK);
  const [expiryAlerts, setExpiryAlerts] = useState([]);

  const loadByTenant = async () => {
    setLoading(true);
    try {
      const { data } = await inventoryAPI.byTenant(Number(tenantID), {
        Page: 1,
        PageSize: 100,
        Search: search || undefined,
      });
      setRows(Array.isArray(data) ? data : data.items || []);
      toast.success("Inventory loaded");
    } catch (error) {
      toast.error(error.response?.data?.message || "Inventory load failed");
    } finally {
      setLoading(false);
    }
  };

  const loadByItem = async () => {
    if (!itemID) {
      toast.error("Enter item ID");
      return;
    }

    setLoading(true);
    try {
      const { data } = await inventoryAPI.byItem(
        Number(itemID),
        Number(tenantID),
      );
      const normalized = Array.isArray(data) ? data : [data];
      setRows(normalized.filter(Boolean));
      toast.success("Item inventory loaded");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Item inventory load failed",
      );
    } finally {
      setLoading(false);
    }
  };

  const loadExpiryAlerts = async () => {
    setLoading(true);
    try {
      const { data } = await inventoryAPI.expiryAlerts(Number(daysAhead));
      setExpiryAlerts(Array.isArray(data) ? data : data.items || []);
      toast.success("Expiry alerts loaded");
    } catch (error) {
      toast.error(error.response?.data?.message || "Expiry alerts failed");
    } finally {
      setLoading(false);
    }
  };

  const submitAdjustment = async () => {
    try {
      await inventoryAPI.adjust({
        itemID: Number(adjustForm.itemID),
        locationID: Number(adjustForm.locationID),
        quantity: Number(adjustForm.quantity),
        batchNo: adjustForm.batchNo || null,
        reason: adjustForm.reason || null,
      });
      toast.success("Stock adjusted");
      setShowAdjust(false);
      setAdjustForm(ADJUST_BLANK);
      await loadByTenant();
    } catch (error) {
      toast.error(error.response?.data?.message || "Adjust failed");
    }
  };

  const cols = [
    { key: "locationCode", label: "Location", mono: true },
    {
      key: "itemName",
      label: "Item",
      render: (v) => (
        <span className="font-semibold text-slate-200">{v || "-"}</span>
      ),
    },
    {
      key: "sku",
      label: "SKU",
      render: (v) => (
        <span className="font-mono text-xs text-slate-500">{v || "-"}</span>
      ),
    },
    {
      key: "batchNo",
      label: "Batch",
      render: (v) => <span className="text-xs text-slate-500">{v || "-"}</span>,
    },
    {
      key: "expiryDate",
      label: "Expiry",
      render: (v) => (
        <span className="text-xs text-slate-500">{fmtDate(v)}</span>
      ),
    },
    {
      key: "availableQty",
      label: "Available",
      render: (v) => (
        <span className="font-bold text-emerald-400">{v ?? 0}</span>
      ),
    },
    {
      key: "stockHealth",
      label: "Health",
      render: (v) => <Badge status={v || "OK"}>{v || "OK"}</Badge>,
    },
  ];

  const alertCols = [
    { key: "itemName", label: "Item" },
    { key: "locationCode", label: "Location", mono: true },
    {
      key: "expiryDate",
      label: "Expiry",
      render: (v) => (
        <span className="text-xs text-slate-500">{fmtDate(v)}</span>
      ),
    },
    { key: "quantity", label: "Qty" },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inventory"
        subtitle="Tenant inventory, item drilldown, expiry alerts and stock adjustment"
        actions={<Btn onClick={() => setShowAdjust(true)}>Adjust Stock</Btn>}
      />

      <div className="p-4 border border-[#1e2d4a] rounded-2xl bg-[#0d1525] grid grid-cols-1 lg:grid-cols-5 gap-3">
        <Input
          label="Tenant ID"
          type="number"
          value={tenantID}
          onChange={(e) => setTenantID(e.target.value)}
        />
        <Input
          label="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Input
          label="Item ID"
          type="number"
          value={itemID}
          onChange={(e) => setItemID(e.target.value)}
        />
        <Input
          label="Days Ahead"
          type="number"
          value={daysAhead}
          onChange={(e) => setDaysAhead(e.target.value)}
        />
        <div className="flex items-end">
          <Btn
            onClick={loadByTenant}
            disabled={loading}
            className="w-full justify-center"
          >
            Load Tenant
          </Btn>
        </div>
        <div className="lg:col-span-5 flex flex-wrap gap-2">
          <Btn variant="secondary" onClick={loadByItem} disabled={loading}>
            Load By Item
          </Btn>
          <Btn
            variant="secondary"
            onClick={loadExpiryAlerts}
            disabled={loading}
          >
            Load Expiry Alerts
          </Btn>
        </div>
      </div>

      <Table
        cols={cols}
        rows={rows}
        loading={loading}
        emptyMsg="No inventory records"
      />

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-300">Expiry Alerts</h3>
        <Table
          cols={alertCols}
          rows={expiryAlerts}
          loading={false}
          emptyMsg="No expiry alerts"
        />
      </div>

      <Modal
        open={showAdjust}
        onClose={() => setShowAdjust(false)}
        title="Stock Adjustment"
        size="md"
      >
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Item ID"
            type="number"
            value={adjustForm.itemID}
            onChange={(e) =>
              setAdjustForm((prev) => ({ ...prev, itemID: e.target.value }))
            }
          />
          <Input
            label="Location ID"
            type="number"
            value={adjustForm.locationID}
            onChange={(e) =>
              setAdjustForm((prev) => ({ ...prev, locationID: e.target.value }))
            }
          />
          <Input
            label="Quantity (+/-)"
            type="number"
            value={adjustForm.quantity}
            onChange={(e) =>
              setAdjustForm((prev) => ({ ...prev, quantity: e.target.value }))
            }
          />
          <Input
            label="Batch No"
            value={adjustForm.batchNo}
            onChange={(e) =>
              setAdjustForm((prev) => ({ ...prev, batchNo: e.target.value }))
            }
          />
          <Input
            label="Reason"
            className="col-span-2"
            value={adjustForm.reason}
            onChange={(e) =>
              setAdjustForm((prev) => ({ ...prev, reason: e.target.value }))
            }
          />
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Btn variant="secondary" onClick={() => setShowAdjust(false)}>
            Cancel
          </Btn>
          <Btn onClick={submitAdjustment}>Submit</Btn>
        </div>
      </Modal>
    </div>
  );
}
