"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CATEGORIES, type Category, type Product } from "@/lib/types";
import { toDateInputValue } from "@/lib/utils";
import { useToast } from "./Toaster";
import {
  Package,
  DollarSign,
  StickyNote,
  Save,
  Minus,
  Plus,
  X,
  AlertCircle
} from "lucide-react";

type Values = {
  name: string;
  category: Category;
  brand: string;
  batch_no: string;
  quantity: string;
  unit: string;
  cost_price: string;
  mrp: string;
  expiry_date: string;
  supplier: string;
  shelf: string;
  reorder_level: string;
  notes: string;
};

function initial(product?: Product): Values {
  return {
    name: product?.name ?? "",
    category: (product?.category as Category) ?? "Tablets",
    brand: product?.brand ?? "",
    batch_no: product?.batch_no ?? "",
    quantity: String(product?.quantity ?? 0),
    unit: product?.unit ?? "strip",
    cost_price: String(product?.cost_price ?? 0),
    mrp: String(product?.mrp ?? 0),
    expiry_date: toDateInputValue(product?.expiry_date),
    supplier: product?.supplier ?? "",
    shelf: product?.shelf ?? "",
    reorder_level: String(product?.reorder_level ?? 10),
    notes: product?.notes ?? ""
  };
}

const COMMON_UNITS = ["strip", "bottle", "tube", "sachet", "vial", "box", "pack", "tablet", "ml"];

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const { push } = useToast();
  const editing = Boolean(product);
  const [v, setV] = useState<Values>(() => initial(product));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setV((prev) => ({ ...prev, [key]: value }));
  }

  const costNum = Number(v.cost_price) || 0;
  const mrpNum = Number(v.mrp) || 0;
  const margin = mrpNum > 0 ? Math.round(((mrpNum - costNum) / mrpNum) * 100) : 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const url = editing ? `/api/products/${product!.id}` : "/api/products";
      const method = editing ? "PATCH" : "POST";
      const body = {
        ...v,
        expiry_date: v.expiry_date || null,
        brand: v.brand || null,
        batch_no: v.batch_no || null,
        supplier: v.supplier || null,
        shelf: v.shelf || null,
        notes: v.notes || null
      };
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      push("success", editing ? `Updated "${v.name}".` : `Added "${v.name}" to inventory.`);
      router.push("/inventory");
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Save failed";
      setError(msg);
      push("danger", msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5 pb-24">
      {/* Basics */}
      <div className="card p-6">
        <SectionHeader icon={<Package size={15} />} title="Basics" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="md:col-span-2">
            <label htmlFor="name" className="label">Product name *</label>
            <input
              id="name"
              className="input"
              value={v.name}
              onChange={(e) => set("name", e.target.value)}
              required
              placeholder="e.g. Paracetamol 500mg"
              autoFocus={!editing}
            />
          </div>

          <div className="md:col-span-2">
            <label className="label">Category *</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set("category", c)}
                  className={"badge badge-cat cat-" + c}
                  style={{
                    padding: "6px 14px",
                    fontSize: "12px",
                    borderWidth: v.category === c ? "2px" : "1px",
                    fontWeight: v.category === c ? 600 : 500,
                    cursor: "pointer",
                    opacity: v.category === c ? 1 : 0.55
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="brand" className="label">Brand / Manufacturer</label>
            <input
              id="brand"
              className="input"
              value={v.brand}
              onChange={(e) => set("brand", e.target.value)}
              placeholder="e.g. Cipla"
            />
          </div>
          <div>
            <label htmlFor="batch_no" className="label">Batch number</label>
            <input
              id="batch_no"
              className="input"
              value={v.batch_no}
              onChange={(e) => set("batch_no", e.target.value)}
              placeholder="e.g. P500-A24"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="supplier" className="label">Supplier</label>
            <input
              id="supplier"
              className="input"
              value={v.supplier}
              onChange={(e) => set("supplier", e.target.value)}
              placeholder="e.g. MedWorld Distributors"
            />
          </div>
        </div>
      </div>

      {/* Stock & pricing */}
      <div className="card p-6">
        <SectionHeader icon={<DollarSign size={15} />} title="Stock & pricing" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div>
            <label htmlFor="quantity" className="label">Quantity *</label>
            <div className="stepper">
              <button type="button" onClick={() => set("quantity", String(Math.max(0, (Number(v.quantity) || 0) - 1)))} title="Decrease">
                <Minus size={14} />
              </button>
              <input
                id="quantity"
                type="number"
                min={0}
                value={v.quantity}
                onChange={(e) => set("quantity", e.target.value)}
                required
              />
              <button type="button" onClick={() => set("quantity", String((Number(v.quantity) || 0) + 1))} title="Increase">
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="unit" className="label">Unit</label>
            <input
              id="unit"
              className="input"
              value={v.unit}
              onChange={(e) => set("unit", e.target.value)}
              list="unit-options"
              placeholder="strip"
            />
            <datalist id="unit-options">
              {COMMON_UNITS.map((u) => <option key={u} value={u} />)}
            </datalist>
          </div>

          <div>
            <label htmlFor="reorder_level" className="label">Reorder level</label>
            <div className="stepper">
              <button type="button" onClick={() => set("reorder_level", String(Math.max(0, (Number(v.reorder_level) || 0) - 1)))}>
                <Minus size={14} />
              </button>
              <input
                id="reorder_level"
                type="number"
                min={0}
                value={v.reorder_level}
                onChange={(e) => set("reorder_level", e.target.value)}
              />
              <button type="button" onClick={() => set("reorder_level", String((Number(v.reorder_level) || 0) + 1))}>
                <Plus size={14} />
              </button>
            </div>
            <div className="helper">Alert when quantity drops to this.</div>
          </div>

          <div>
            <label htmlFor="expiry_date" className="label">Expiry date</label>
            <input
              id="expiry_date"
              type="date"
              className="input"
              value={v.expiry_date}
              onChange={(e) => set("expiry_date", e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="cost_price" className="label">Cost / unit (₹)</label>
            <input
              id="cost_price"
              type="number"
              min={0}
              step="0.01"
              className="input"
              value={v.cost_price}
              onChange={(e) => set("cost_price", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="mrp" className="label">MRP (₹)</label>
            <input
              id="mrp"
              type="number"
              min={0}
              step="0.01"
              className="input"
              value={v.mrp}
              onChange={(e) => set("mrp", e.target.value)}
            />
            {mrpNum > 0 && costNum > 0 && (
              <div className="helper mono tabnum" style={{ color: margin >= 30 ? "var(--success)" : margin >= 15 ? "var(--warn)" : "var(--danger)" }}>
                margin {margin}%
              </div>
            )}
          </div>
          <div>
            <label htmlFor="shelf" className="label">Shelf location</label>
            <input
              id="shelf"
              className="input"
              value={v.shelf}
              onChange={(e) => set("shelf", e.target.value)}
              placeholder="e.g. A-02"
            />
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="card p-6">
        <SectionHeader icon={<StickyNote size={15} />} title="Notes" />
        <textarea
          className="textarea mt-4"
          rows={3}
          value={v.notes}
          onChange={(e) => set("notes", e.target.value)}
          placeholder="Storage instructions, prescription requirements, etc."
        />
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} className="flex-shrink-0 mt-[1px]" />
          <div>{error}</div>
        </div>
      )}

      {/* Sticky action bar */}
      <div
        className="fixed bottom-0 left-0 right-0 z-30 border-t"
        style={{ background: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-md)" }}
      >
        <div className="max-w-[1400px] mx-auto px-6 py-3 flex justify-between items-center gap-3">
          <div className="text-sm hidden sm:block" style={{ color: "var(--ink-3)" }}>
            {editing ? (
              <>Editing <strong style={{ color: "var(--ink)" }}>{product!.name}</strong></>
            ) : (
              <>Filling out a new product. * fields are required.</>
            )}
          </div>
          <div className="flex gap-2 ml-auto">
            <Link href="/inventory" className="btn btn-secondary">
              <X size={15} /> Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              <Save size={15} />
              {busy ? "Saving…" : editing ? "Save changes" : "Create product"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2" style={{ color: "var(--ink-3)" }}>
      {icon}
      <h3 className="mono text-[11px] tracking-widest uppercase font-medium m-0">{title}</h3>
    </div>
  );
}
