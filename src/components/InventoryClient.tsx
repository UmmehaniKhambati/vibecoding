"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
  RefreshCw,
  AlertTriangle,
  Clock,
  Search,
  Package,
  Minus,
  Plus
} from "lucide-react";
import { CATEGORIES, type Product } from "@/lib/types";
import { daysUntil, expiryStatus, formatDate, formatINR } from "@/lib/utils";
import { useToast } from "./Toaster";

type SortKey = "name" | "category" | "brand" | "quantity" | "mrp" | "expiry";
type SortDir = "asc" | "desc";

export default function InventoryClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { push } = useToast();

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState(params.get("q") ?? "");
  const [cat, setCat] = useState(params.get("category") ?? "");
  const [low, setLow] = useState(params.get("low") === "1");
  const [exp, setExp] = useState(params.get("expiring") === "1");

  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "Failed to load");
      setAllProducts(data.products || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // URL sync (no refetch)
  useEffect(() => {
    const url = new URL(window.location.href);
    ["q", "category", "low", "expiring"].forEach((k) => url.searchParams.delete(k));
    if (q) url.searchParams.set("q", q);
    if (cat) url.searchParams.set("category", cat);
    if (low) url.searchParams.set("low", "1");
    if (exp) url.searchParams.set("expiring", "1");
    window.history.replaceState({}, "", url.toString());
  }, [q, cat, low, exp]);

  // Filter + sort — instant, client-side.
  const products = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = allProducts.filter((p) => {
      if (needle) {
        const hay = (p.name + " " + (p.brand ?? "") + " " + (p.batch_no ?? "")).toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (cat && p.category !== cat) return false;
      if (low && p.quantity > p.reorder_level) return false;
      if (exp) {
        const d = daysUntil(p.expiry_date);
        if (d === null || d < 0 || d > 60) return false;
      }
      return true;
    });

    const dirMul = sortDir === "asc" ? 1 : -1;
    const cmp = (a: Product, b: Product) => {
      switch (sortKey) {
        case "name":     return a.name.localeCompare(b.name) * dirMul;
        case "category": return a.category.localeCompare(b.category) * dirMul;
        case "brand":    return (a.brand ?? "").localeCompare(b.brand ?? "") * dirMul;
        case "quantity": return (a.quantity - b.quantity) * dirMul;
        case "mrp":      return (a.mrp - b.mrp) * dirMul;
        case "expiry": {
          const da = daysUntil(a.expiry_date);
          const db = daysUntil(b.expiry_date);
          if (da === null && db === null) return 0;
          if (da === null) return 1;
          if (db === null) return -1;
          return (da - db) * dirMul;
        }
      }
    };
    return [...filtered].sort(cmp);
  }, [allProducts, q, cat, low, exp, sortKey, sortDir]);

  const totalUnits = useMemo(() => products.reduce((s, p) => s + p.quantity, 0), [products]);
  const totalValue = useMemo(() => products.reduce((s, p) => s + p.quantity * p.mrp, 0), [products]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir(key === "quantity" || key === "mrp" ? "desc" : "asc");
    }
  }

  async function del(id: number, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAllProducts((prev) => prev.filter((p) => p.id !== id));
      push("success", `Deleted "${name}".`);
      router.refresh();
    } else {
      const d = await res.json().catch(() => ({}));
      push("danger", "Delete failed: " + (d.error || res.status));
    }
  }

  async function adjustQty(id: number, delta: number) {
    // Optimistic — snap the UI, then reconcile with server.
    const snapshot = allProducts;
    setAllProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, quantity: Math.max(0, p.quantity + delta) } : p))
    );
    try {
      const res = await fetch(`/api/products/${id}/quantity`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta })
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Update failed");
      const data = (await res.json()) as { id: number; quantity: number };
      // Sync exact server value (in case DB clamped at 0)
      setAllProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, quantity: data.quantity } : p))
      );
    } catch (err) {
      // Roll back
      setAllProducts(snapshot);
      push("danger", err instanceof Error ? err.message : "Failed to update quantity");
    }
  }

  const anyFilter = q || cat || low || exp;

  return (
    <>
      {/* Filter bar */}
      <div className="card p-4 mb-5 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[240px]">
          <label htmlFor="q" className="label">Search</label>
          <input
            id="q"
            className="input input-search"
            placeholder="Name, brand, or batch…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
          />
        </div>
        <div className="min-w-[180px]">
          <label htmlFor="cat" className="label">Category</label>
          <select id="cat" className="select" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex gap-2 items-center">
          <label className={"chip" + (low ? " chip-warn" : "")}>
            <input type="checkbox" checked={low} onChange={(e) => setLow(e.target.checked)} className="sr-only" />
            <AlertTriangle size={13} strokeWidth={2.5} />
            Low stock
          </label>
          <label className={"chip" + (exp ? " chip-warn" : "")}>
            <input type="checkbox" checked={exp} onChange={(e) => setExp(e.target.checked)} className="sr-only" />
            <Clock size={13} strokeWidth={2.5} />
            Expiring soon
          </label>
          {anyFilter && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => { setQ(""); setCat(""); setLow(false); setExp(false); }}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Meta row */}
      <div className="mb-3 flex items-center justify-between text-sm gap-3 flex-wrap">
        <div style={{ color: "var(--ink-2)" }}>
          {loading ? (
            <span className="flex items-center gap-2">
              <RefreshCw size={14} className="animate-spin" style={{ color: "var(--ink-3)" }} />
              Loading inventory…
            </span>
          ) : (
            <span>
              <strong style={{ color: "var(--ink)" }}>{products.length}</strong>{" "}
              {products.length === 1 ? "product" : "products"} ·{" "}
              <span className="tabnum">{totalUnits.toLocaleString("en-IN")}</span> units ·{" "}
              <span className="tabnum">{formatINR(totalValue)}</span> at MRP
              {anyFilter && (
                <span className="mono ml-2 text-[11px] tracking-wider" style={{ color: "var(--ink-3)" }}>
                  (filtered from {allProducts.length})
                </span>
              )}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={load}
          className="mono text-[11px] tracking-wider flex items-center gap-1.5 py-1 px-2 rounded"
          style={{ color: "var(--ink-3)" }}
          title="Refresh from server"
        >
          <RefreshCw size={12} />
          refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger mb-4">
          <AlertTriangle size={18} />
          <div>{error}</div>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <SortableTH label="Name" k="name" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortableTH label="Category" k="category" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortableTH label="Brand" k="brand" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortableTH label="Qty" k="quantity" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} align="right" />
                <SortableTH label="MRP" k="mrp" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} align="right" />
                <SortableTH label="Expiry" k="expiry" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <th>Shelf</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && products.length === 0 && (
                <SkeletonRows />
              )}
              {products.map((p) => {
                const isLow = p.quantity <= p.reorder_level;
                const status = expiryStatus(p.expiry_date);
                return (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/inventory/${p.id}`} className="td-name" style={{ textDecoration: "none" }}>
                        {p.name}
                      </Link>
                      {p.batch_no && <div className="td-sub mono">batch {p.batch_no}</div>}
                    </td>
                    <td>
                      <span className={`badge badge-cat cat-${p.category}`}>{p.category}</span>
                    </td>
                    <td style={{ color: "var(--ink-2)" }}>{p.brand || <span style={{ color: "var(--ink-4)" }}>—</span>}</td>
                    <td className="text-right">
                      <QtyStepper
                        quantity={p.quantity}
                        unit={p.unit}
                        low={isLow}
                        onAdjust={(d) => adjustQty(p.id, d)}
                      />
                    </td>
                    <td className="text-right mono tabnum">{formatINR(p.mrp)}</td>
                    <td>
                      {status === "expired" ? (
                        <span className="badge badge-danger">Expired · {formatDate(p.expiry_date)}</span>
                      ) : status === "soon" ? (
                        <span className="badge badge-warn">{formatDate(p.expiry_date)}</span>
                      ) : (
                        <span style={{ color: "var(--ink-2)" }}>{formatDate(p.expiry_date)}</span>
                      )}
                    </td>
                    <td style={{ color: "var(--ink-3)" }} className="mono text-xs">
                      {p.shelf || "—"}
                    </td>
                    <td className="text-right whitespace-nowrap">
                      <Link
                        href={`/inventory/${p.id}`}
                        className="inline-flex items-center gap-1 p-1.5 rounded hover:bg-black/5"
                        style={{ color: "var(--accent)" }}
                        title="Edit"
                      >
                        <Pencil size={14} />
                      </Link>
                      <button
                        onClick={() => del(p.id, p.name)}
                        className="inline-flex items-center gap-1 p-1.5 rounded hover:bg-black/5 ml-1"
                        style={{ color: "var(--danger)" }}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <EmptyState
                      onClear={anyFilter ? () => { setQ(""); setCat(""); setLow(false); setExp(false); } : undefined}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function QtyStepper({
  quantity,
  unit,
  low,
  onAdjust
}: {
  quantity: number;
  unit: string;
  low: boolean;
  onAdjust: (delta: number) => void;
}) {
  const [draft, setDraft] = useState(String(quantity));
  const [focused, setFocused] = useState(false);

  // Re-sync input when the underlying quantity changes (from + / − clicks,
  // server reconcile, or another user's update).
  useEffect(() => {
    if (!focused) setDraft(String(quantity));
  }, [quantity, focused]);

  function commit() {
    const n = parseInt(draft, 10);
    if (Number.isFinite(n) && n >= 0 && n !== quantity) {
      onAdjust(n - quantity);
    } else {
      setDraft(String(quantity)); // reset if invalid or unchanged
    }
  }

  const numberColor = low ? "var(--warn)" : "var(--ink)";
  const bg = low ? "var(--warn-soft)" : "transparent";
  const border = low ? "var(--warn)" : "var(--border-strong)";

  return (
    <div
      className="inline-flex items-center rounded-md overflow-hidden"
      style={{ background: bg, border: `1px solid ${border}` }}
    >
      <button
        type="button"
        onClick={() => onAdjust(-1)}
        disabled={quantity === 0}
        className="qty-btn"
        title="Decrease by 1"
        aria-label="Decrease quantity"
      >
        <Minus size={12} strokeWidth={2.5} />
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={draft}
        onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, ""))}
        onFocus={(e) => {
          setFocused(true);
          e.currentTarget.select();
        }}
        onBlur={() => {
          setFocused(false);
          commit();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.blur();
          } else if (e.key === "Escape") {
            setDraft(String(quantity));
            e.currentTarget.blur();
          }
        }}
        className="qty-input mono tabnum"
        style={{ color: numberColor, fontWeight: low ? 600 : 500 }}
        aria-label={`Quantity in ${unit}`}
        title="Type a new quantity and press Enter"
      />
      <span
        className="text-[10px] font-normal pr-1.5 whitespace-nowrap"
        style={{ color: "var(--ink-3)" }}
      >
        {unit}
      </span>
      <button
        type="button"
        onClick={() => onAdjust(1)}
        className="qty-btn"
        title="Increase by 1"
        aria-label="Increase quantity"
      >
        <Plus size={12} strokeWidth={2.5} />
      </button>
    </div>
  );
}

function SortableTH({
  label,
  k,
  sortKey,
  sortDir,
  onSort,
  align = "left"
}: {
  label: string;
  k: SortKey;
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (k: SortKey) => void;
  align?: "left" | "right";
}) {
  const active = sortKey === k;
  return (
    <th
      className={"sortable" + (active ? " sorted" : "")}
      onClick={() => onSort(k)}
      style={{ textAlign: align }}
    >
      <span className="inline-flex items-center gap-1" style={{ flexDirection: align === "right" ? "row-reverse" : "row" }}>
        {label}
        <span className="sort-indicator">
          {active ? (sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={12} />}
        </span>
      </span>
    </th>
  );
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <tr key={i}>
          {Array.from({ length: 8 }).map((__, j) => (
            <td key={j}>
              <div className="skeleton h-4" style={{ width: j === 0 ? "70%" : "60%" }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function EmptyState({ onClear }: { onClear?: () => void }) {
  return (
    <div className="py-12 flex flex-col items-center text-center gap-3">
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center"
        style={{ background: "var(--surface-2)", color: "var(--ink-3)" }}
      >
        {onClear ? <Search size={22} /> : <Package size={22} />}
      </div>
      <div>
        <div className="mono text-sm font-medium mb-1" style={{ color: "var(--ink)" }}>
          {onClear ? "No products match these filters." : "No products yet."}
        </div>
        <div className="text-sm" style={{ color: "var(--ink-3)" }}>
          {onClear ? "Try clearing filters or search terms." : "Add your first medicine to get started."}
        </div>
      </div>
      {onClear && (
        <button type="button" className="btn btn-secondary btn-sm mt-2" onClick={onClear}>
          Clear all filters
        </button>
      )}
    </div>
  );
}
