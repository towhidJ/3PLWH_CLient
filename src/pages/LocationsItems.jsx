// src/pages/Locations.jsx
import { useEffect, useState } from "react";
import { itemAPI, locationAPI } from "../api";
import {
  Badge,
  Btn,
  Input,
  Modal,
  PageHeader,
  ProgressBar,
  Select,
  Table,
} from "../components/ui";

import toast from "react-hot-toast";

const ZONE_COLORS = {
  ZA: "#38bdf8",
  ZB: "#a78bfa",
  ZC: "#34d399",
  ZD: "#fb923c",
};

export function Locations() {
  const [locations, setLocations] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterZone, setFilterZone] = useState("");
  const [filterEmpty, setFilterEmpty] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    zoneID: 1,
    typeID: 2,
    locationCode: "",
    aisleNo: "",
    rackNo: "",
    takNo: "",
    totalSqFt: 20,
    maxWeightKG: "",
  });

  const load = async () => {
    setLoading(true);
    try {
      const [locRes, zoneRes] = await Promise.all([
        locationAPI.getAll({
          zoneCode: filterZone || undefined,
          onlyEmpty: filterEmpty || undefined,
        }),
        locationAPI.zones(),
      ]);
      setLocations(locRes.data);
      setZones(zoneRes.data);
    } catch {
      setLocations([
        {
          locationID: 1,
          locationCode: "ZA-A01-R01-T01",
          zoneName: "Zone-A (Fast Moving)",
          typeName: "Tak/Shelf",
          isOccupied: true,
          currentTenantName: "Meghna Group",
          totalSqFt: 20,
        },
        {
          locationID: 2,
          locationCode: "ZA-A01-R01-T02",
          zoneName: "Zone-A (Fast Moving)",
          typeName: "Tak/Shelf",
          isOccupied: true,
          currentTenantName: "ACI Limited",
          totalSqFt: 20,
        },
        {
          locationID: 3,
          locationCode: "ZA-A01-R01-T03",
          zoneName: "Zone-A (Fast Moving)",
          typeName: "Tak/Shelf",
          isOccupied: false,
          currentTenantName: null,
          totalSqFt: 20,
        },
        {
          locationID: 4,
          locationCode: "ZB-B01-R05-T04",
          zoneName: "Zone-B (Heavy Items)",
          typeName: "Pallet Position",
          isOccupied: true,
          currentTenantName: "ACI Limited",
          totalSqFt: 50,
        },
        {
          locationID: 5,
          locationCode: "ZC-C01-R02-T01",
          zoneName: "Zone-C (Cold Storage)",
          typeName: "Cold Storage",
          isOccupied: true,
          currentTenantName: "Square Pharma",
          totalSqFt: 30,
        },
        {
          locationID: 6,
          locationCode: "ZA-A03-R02-T03",
          zoneName: "Zone-A (Fast Moving)",
          typeName: "Tak/Shelf",
          isOccupied: true,
          currentTenantName: "Meghna Group",
          totalSqFt: 20,
        },
        {
          locationID: 7,
          locationCode: "ZD-D01-OS-001",
          zoneName: "Zone-D (Bulk/Open)",
          typeName: "Open Space",
          isOccupied: false,
          currentTenantName: null,
          totalSqFt: 200,
        },
      ]);
      setZones([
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
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filterZone, filterEmpty]);

  const handleCreate = async () => {
    try {
      await locationAPI.create(form);
      toast.success("Location added!");
      setShowAdd(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || "Error");
    }
  };

  const cols = [
    { key: "locationCode", label: "Code", mono: true },
    {
      key: "zoneName",
      label: "Zone",
      render: (v) => <span className="text-xs text-slate-400">{v}</span>,
    },
    {
      key: "typeName",
      label: "Type",
      render: (v) => <span className="text-xs text-slate-400">{v}</span>,
    },
    {
      key: "totalSqFt",
      label: "SqFt",
      render: (v) => <span className="text-slate-400 text-xs">{v} sqft</span>,
    },
    {
      key: "isOccupied",
      label: "Status",
      render: (v) => (
        <Badge status={v ? "Completed" : "Pending"}>
          {v ? "Occupied" : "Empty"}
        </Badge>
      ),
    },
    {
      key: "currentTenantName",
      label: "Tenant",
      render: (v) => <span className="text-slate-300 text-xs">{v || "—"}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Locations"
        subtitle="Rack & tak map across all zones"
        actions={<Btn onClick={() => setShowAdd(true)}>+ Add Location</Btn>}
      />

      {/* Zone summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {zones.map((z, i) => {
          const colors = ["#38bdf8", "#a78bfa", "#34d399", "#fb923c"];
          return (
            <div
              key={z.zoneCode}
              className="bg-[#0d1525] border border-[#1e2d4a] rounded-2xl p-4 cursor-pointer hover:border-[#2a3f5f] transition-colors"
              onClick={() =>
                setFilterZone(filterZone === z.zoneCode ? "" : z.zoneCode)
              }
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-xs font-mono"
                  style={{ color: colors[i] }}
                >
                  {z.zoneCode}
                </span>
                <span
                  className="text-xs font-bold"
                  style={{ color: colors[i] }}
                >
                  {z.pct}%
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mb-2">{z.zoneName}</p>
              <ProgressBar value={z.pct} color={colors[i]} />
              <p className="text-[10px] text-slate-600 mt-1">
                {z.usedSqFt?.toLocaleString()} / {z.totalSqFt?.toLocaleString()}{" "}
                sqft
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setFilterEmpty((e) => !e)}
          className={`text-xs px-4 py-2 rounded-xl border transition-all ${filterEmpty ? "bg-blue-600/20 text-blue-400 border-blue-600/30" : "text-slate-500 border-[#1e2d4a] hover:text-slate-300"}`}
        >
          {filterEmpty ? "✓ " : ""}Only Empty
        </button>
        {filterZone && (
          <button
            onClick={() => setFilterZone("")}
            className="text-xs px-4 py-2 rounded-xl border border-[#1e2d4a] text-amber-400 hover:bg-amber-500/10 transition-all"
          >
            Zone: {filterZone} ✕
          </button>
        )}
      </div>

      <Table
        cols={cols}
        rows={locations}
        loading={loading}
        emptyMsg="No locations found"
      />

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add New Location"
      >
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Zone"
            value={form.zoneID}
            onChange={(e) =>
              setForm((f) => ({ ...f, zoneID: +e.target.value }))
            }
            options={[
              { value: 1, label: "Zone-A (Fast Moving)" },
              { value: 2, label: "Zone-B (Heavy Items)" },
              { value: 3, label: "Zone-C (Cold Storage)" },
              { value: 4, label: "Zone-D (Bulk/Open)" },
            ]}
          />
          <Select
            label="Type"
            value={form.typeID}
            onChange={(e) =>
              setForm((f) => ({ ...f, typeID: +e.target.value }))
            }
            options={[
              { value: 1, label: "Rack" },
              { value: 2, label: "Tak/Shelf" },
              { value: 3, label: "Pallet Position" },
              { value: 4, label: "Open Space" },
              { value: 5, label: "Cold Storage" },
            ]}
          />
          <Input
            label="Location Code"
            value={form.locationCode}
            onChange={(e) =>
              setForm((f) => ({ ...f, locationCode: e.target.value }))
            }
            placeholder="ZA-A01-R01-T01"
            className="col-span-2"
          />
          <Input
            label="Aisle No"
            value={form.aisleNo}
            onChange={(e) =>
              setForm((f) => ({ ...f, aisleNo: e.target.value }))
            }
            placeholder="A01"
          />
          <Input
            label="Rack No"
            value={form.rackNo}
            onChange={(e) => setForm((f) => ({ ...f, rackNo: e.target.value }))}
            placeholder="R01"
          />
          <Input
            label="Tak No"
            value={form.takNo}
            onChange={(e) => setForm((f) => ({ ...f, takNo: e.target.value }))}
            placeholder="T01"
          />
          <Input
            label="Total SqFt"
            type="number"
            value={form.totalSqFt}
            onChange={(e) =>
              setForm((f) => ({ ...f, totalSqFt: +e.target.value }))
            }
          />
          <Input
            label="Max Weight (KG)"
            type="number"
            value={form.maxWeightKG}
            onChange={(e) =>
              setForm((f) => ({ ...f, maxWeightKG: +e.target.value }))
            }
            className="col-span-2"
          />
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Btn variant="secondary" onClick={() => setShowAdd(false)}>
            Cancel
          </Btn>
          <Btn onClick={handleCreate}>Add Location</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
//  ITEMS PAGE
// ════════════════════════════════════════════════════════════════
export function Items() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    categoryID: 1,
    itemName: "",
    sku: "",
    barcode: "",
    uom: "PCS",
    reorderLevel: 0,
    weight_KG: "",
    expiryTracking: false,
    batchTracking: false,
  });

  const load = () => {
    setLoading(true);
    itemAPI
      .getAll(1, { search, page: 1, pageSize: 50 })
      .then((r) => setItems(r.data.items || r.data))
      .catch(() =>
        setItems([
          {
            itemID: 1,
            itemName: "Soap Bar 100g",
            sku: "FMCG-001",
            barcode: "8901030001",
            categoryName: "FMCG",
            uom: "PCS",
            reorderLevel: 500,
            expiryTracking: true,
            totalStock: 1200,
          },
          {
            itemID: 2,
            itemName: "Shampoo 200ml",
            sku: "FMCG-002",
            barcode: "8901030002",
            categoryName: "FMCG",
            uom: "PCS",
            reorderLevel: 200,
            expiryTracking: true,
            totalStock: 840,
          },
          {
            itemID: 3,
            itemName: "Paracetamol 500mg",
            sku: "PHR-001",
            barcode: "8901012001",
            categoryName: "Pharmaceutical",
            uom: "BOX",
            reorderLevel: 1000,
            expiryTracking: true,
            totalStock: 2400,
          },
          {
            itemID: 4,
            itemName: "Paint 20L Bucket",
            sku: "RAW-012",
            barcode: "8905010012",
            categoryName: "Raw Materials",
            uom: "PCE",
            reorderLevel: 50,
            expiryTracking: false,
            totalStock: 200,
          },
          {
            itemID: 5,
            itemName: "Fruit Juice 1L",
            sku: "BEV-034",
            barcode: "8901055034",
            categoryName: "Food & Beverage",
            uom: "CTN",
            reorderLevel: 300,
            expiryTracking: true,
            totalStock: 600,
          },
        ]),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [search]);

  const handleCreate = async () => {
    try {
      await itemAPI.create(1, form);
      toast.success("Item created!");
      setShowAdd(false);
      load();
    } catch {
      toast.error("Error");
    }
  };

  const cols = [
    { key: "sku", label: "SKU", mono: true },
    {
      key: "itemName",
      label: "Item Name",
      render: (v) => <span className="font-semibold text-slate-200">{v}</span>,
    },
    {
      key: "barcode",
      label: "Barcode",
      render: (v) => (
        <span className="font-mono text-xs text-slate-500">{v || "—"}</span>
      ),
    },
    {
      key: "categoryName",
      label: "Category",
      render: (v) => <span className="text-xs text-slate-400">{v}</span>,
    },
    {
      key: "uom",
      label: "UOM",
      render: (v) => <span className="text-xs text-slate-400">{v}</span>,
    },
    {
      key: "reorderLevel",
      label: "Reorder",
      render: (v) => <span className="text-xs text-amber-400">{v}</span>,
    },
    {
      key: "expiryTracking",
      label: "Expiry",
      render: (v) => (
        <Badge status={v ? "Alert" : "OK"}>{v ? "Yes" : "No"}</Badge>
      ),
    },
    {
      key: "totalStock",
      label: "Stock",
      render: (v) => (
        <span className="font-bold text-emerald-400">
          {v?.toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Items / SKUs"
        subtitle="Product catalog management"
        actions={
          <>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item / SKU / barcode..."
              className="bg-[#0d1525] border border-[#1e2d4a] rounded-xl px-4 py-2 text-sm text-slate-300 focus:outline-none focus:border-blue-500 w-64"
            />
            <Btn onClick={() => setShowAdd(true)}>+ Add Item</Btn>
          </>
        }
      />
      <Table
        cols={cols}
        rows={items}
        loading={loading}
        emptyMsg="No items found"
      />

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add New Item"
      >
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Item Name"
            value={form.itemName}
            onChange={(e) =>
              setForm((f) => ({ ...f, itemName: e.target.value }))
            }
            className="col-span-2"
          />
          <Input
            label="SKU"
            value={form.sku}
            onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
          />
          <Input
            label="Barcode"
            value={form.barcode}
            onChange={(e) =>
              setForm((f) => ({ ...f, barcode: e.target.value }))
            }
          />
          <Select
            label="Category"
            value={form.categoryID}
            onChange={(e) =>
              setForm((f) => ({ ...f, categoryID: +e.target.value }))
            }
            options={[
              { value: 1, label: "FMCG" },
              { value: 2, label: "Electronics" },
              { value: 3, label: "Pharmaceutical" },
              { value: 4, label: "Garments" },
              { value: 5, label: "Food & Beverage" },
              { value: 6, label: "Raw Materials" },
            ]}
          />
          <Select
            label="UOM"
            value={form.uom}
            onChange={(e) => setForm((f) => ({ ...f, uom: e.target.value }))}
            options={[
              { value: "PCS", label: "PCS" },
              { value: "BOX", label: "BOX" },
              { value: "CTN", label: "CTN" },
              { value: "KG", label: "KG" },
              { value: "PCE", label: "PCE" },
            ]}
          />
          <Input
            label="Weight (KG)"
            type="number"
            value={form.weight_KG}
            onChange={(e) =>
              setForm((f) => ({ ...f, weight_KG: e.target.value }))
            }
          />
          <Input
            label="Reorder Level"
            type="number"
            value={form.reorderLevel}
            onChange={(e) =>
              setForm((f) => ({ ...f, reorderLevel: +e.target.value }))
            }
          />
          <div className="col-span-2 flex gap-6">
            <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={form.expiryTracking}
                onChange={(e) =>
                  setForm((f) => ({ ...f, expiryTracking: e.target.checked }))
                }
                className="w-4 h-4 accent-blue-500"
              />
              Expiry Tracking
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={form.batchTracking}
                onChange={(e) =>
                  setForm((f) => ({ ...f, batchTracking: e.target.checked }))
                }
                className="w-4 h-4 accent-blue-500"
              />
              Batch Tracking
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Btn variant="secondary" onClick={() => setShowAdd(false)}>
            Cancel
          </Btn>
          <Btn onClick={handleCreate}>Create Item</Btn>
        </div>
      </Modal>
    </div>
  );
}
