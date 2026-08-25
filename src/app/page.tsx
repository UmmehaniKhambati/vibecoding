import Link from "next/link";
import { cookies } from "next/headers";
import Shell from "@/components/Shell";
import { sql } from "@/lib/db";
import { formatDate, formatINR, expiryStatus } from "@/lib/utils";
import { SESSION_COOKIE, verifySession } from "@/lib/session";
import {
  Boxes,
  IndianRupee,
  TrendingUp,
  AlertTriangle,
  AlertOctagon,
  ArrowRight,
  Plus,
  PackageSearch,
  Clock,
  Pill
} from "lucide-react";

export const dynamic = "force-dynamic";

async function loadStats() {
  // Fire every query in parallel. All aggregates go in ONE SQL round-trip
  // (subqueries) so we make 4 concurrent Neon calls instead of 7 sequential.
  const [aggregatesRow, byCategory, lowStockItems, expiringItems] = await Promise.all([
    sql`
      SELECT
        (SELECT COUNT(*)::int FROM products) AS total_products,
        (SELECT COALESCE(SUM(quantity),0)::int FROM products) AS total_units,
        (SELECT COALESCE(SUM(quantity * mrp),0)::numeric FROM products) AS stock_value_mrp,
        (SELECT COALESCE(SUM(quantity * cost_price),0)::numeric FROM products) AS stock_value_cost,
        (SELECT COUNT(*)::int FROM products WHERE quantity <= reorder_level) AS low_stock,
        (SELECT COUNT(*)::int FROM products
           WHERE expiry_date IS NOT NULL
             AND expiry_date >= CURRENT_DATE
             AND expiry_date <= (CURRENT_DATE + INTERVAL '60 days')) AS expiring_soon,
        (SELECT COUNT(*)::int FROM products
           WHERE expiry_date IS NOT NULL AND expiry_date < CURRENT_DATE) AS expired
    ` as unknown as Promise<{
      total_products: number;
      total_units: number;
      stock_value_mrp: string;
      stock_value_cost: string;
      low_stock: number;
      expiring_soon: number;
      expired: number;
    }[]>,
    sql`
      SELECT category, COUNT(*)::int AS count, COALESCE(SUM(quantity),0)::int AS units
      FROM products GROUP BY category ORDER BY category ASC
    ` as unknown as Promise<{ category: string; count: number; units: number }[]>,
    sql`
      SELECT id, name, quantity, reorder_level, unit, category FROM products
      WHERE quantity <= reorder_level
      ORDER BY (reorder_level - quantity) DESC, name ASC
      LIMIT 6
    ` as unknown as Promise<{ id: number; name: string; quantity: number; reorder_level: number; unit: string; category: string }[]>,
    sql`
      SELECT id, name, expiry_date, quantity, category FROM products
      WHERE expiry_date IS NOT NULL AND expiry_date <= (CURRENT_DATE + INTERVAL '60 days')
      ORDER BY expiry_date ASC
      LIMIT 6
    ` as unknown as Promise<{ id: number; name: string; expiry_date: string; quantity: number; category: string }[]>
  ]);

  const a = aggregatesRow[0];
  return {
    totals: {
      total_products: a.total_products,
      total_units: a.total_units,
      stock_value_mrp: Number(a.stock_value_mrp),
      stock_value_cost: Number(a.stock_value_cost)
    },
    counts: { low_stock: a.low_stock, expiring_soon: a.expiring_soon, expired: a.expired },
    byCategory,
    lowStockItems,
    expiringItems
  };
}

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;
  const username = (session?.sub as string) || "Sritharun";
  const displayName = username.charAt(0).toUpperCase() + username.slice(1);

  const stats = await loadStats();
  const potentialProfit = stats.totals.stock_value_mrp - stats.totals.stock_value_cost;
  const margin =
    stats.totals.stock_value_mrp > 0
      ? Math.round((potentialProfit / stats.totals.stock_value_mrp) * 100)
      : 0;
  const totalAlerts = stats.counts.low_stock + stats.counts.expiring_soon + stats.counts.expired;

  return (
    <Shell active="dashboard">
      {/* Page header */}
      <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="mono text-[11px] tracking-widest uppercase mb-1" style={{ color: "var(--ink-3)" }}>
            Overview · {new Date().toLocaleDateString("en-IN", { weekday: "long" })}
          </div>
          <h1 className="h-page">Good day, {displayName}.</h1>
          <p className="mt-1" style={{ color: "var(--ink-2)" }}>
            {totalAlerts === 0
              ? "Everything looks well-stocked and fresh. Have a calm day."
              : `${totalAlerts} ${totalAlerts === 1 ? "item needs" : "items need"} your attention today.`}
          </p>
        </div>
        <div className="mono text-[11px] tracking-widest uppercase" style={{ color: "var(--ink-4)" }}>
          {new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
        </div>
      </div>

      {/* Quick actions — top */}
      <div className="card p-5 mb-6">
        <h2 className="h-section">Quick actions</h2>
        <div className="flex flex-wrap gap-2">
          <Link href="/inventory/new" className="btn btn-primary">
            <Plus size={15} strokeWidth={2.5} /> Add new product
          </Link>
          <Link href="/inventory" className="btn btn-secondary">
            <PackageSearch size={15} /> Browse full inventory
          </Link>
          <Link href="/inventory?low=1" className="btn btn-secondary">
            <AlertTriangle size={15} /> View low stock
          </Link>
          <Link href="/inventory?expiring=1" className="btn btn-secondary">
            <Clock size={15} /> View expiring soon
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={<Boxes size={18} />}
          label="Total products"
          value={stats.totals.total_products.toLocaleString("en-IN")}
          sub={`${stats.totals.total_units.toLocaleString("en-IN")} units on shelves`}
        />
        <StatCard
          icon={<IndianRupee size={18} />}
          label="Stock value (MRP)"
          value={formatINR(stats.totals.stock_value_mrp)}
          sub={`cost basis ${formatINR(stats.totals.stock_value_cost)}`}
        />
        <StatCard
          icon={<TrendingUp size={18} />}
          label="Potential profit"
          value={formatINR(potentialProfit)}
          sub={`${margin}% margin if all sold at MRP`}
          tone="ok"
        />
        <StatCard
          icon={<AlertTriangle size={18} />}
          label="Attention needed"
          value={totalAlerts.toString()}
          sub={`${stats.counts.expired} expired · ${stats.counts.low_stock} low · ${stats.counts.expiring_soon} expiring`}
          tone={totalAlerts > 0 ? "warn" : "ok"}
        />
      </div>

      {/* Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <PanelCard
          title="Low stock"
          icon={<PackageSearch size={15} />}
          href={stats.lowStockItems.length > 0 ? "/inventory?low=1" : undefined}
        >
          {stats.lowStockItems.length === 0 ? (
            <EmptyRow text="Everything is well-stocked." />
          ) : (
            <ul className="divide-line">
              {stats.lowStockItems.map((p) => (
                <li key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/inventory/${p.id}`}
                      className="text-sm font-medium block truncate"
                      style={{ color: "var(--ink)", textDecoration: "none" }}
                    >
                      {p.name}
                    </Link>
                    <div className="mono text-[10px] tracking-widest uppercase mt-0.5" style={{ color: "var(--ink-3)" }}>
                      {p.category}
                    </div>
                  </div>
                  <span className="badge badge-warn">
                    {p.quantity} / {p.reorder_level} {p.unit}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </PanelCard>

        <PanelCard
          title="Expiring in 60 days"
          icon={<Clock size={15} />}
          href={stats.expiringItems.length > 0 ? "/inventory?expiring=1" : undefined}
        >
          {stats.expiringItems.length === 0 ? (
            <EmptyRow text="Nothing expiring soon." />
          ) : (
            <ul className="divide-line">
              {stats.expiringItems.map((p) => {
                const status = expiryStatus(p.expiry_date);
                return (
                  <li key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/inventory/${p.id}`}
                        className="text-sm font-medium block truncate"
                        style={{ color: "var(--ink)", textDecoration: "none" }}
                      >
                        {p.name}
                      </Link>
                      <div className="mono text-[10px] tracking-widest uppercase mt-0.5" style={{ color: "var(--ink-3)" }}>
                        {p.category}
                      </div>
                    </div>
                    <span className={"badge " + (status === "expired" ? "badge-danger" : "badge-warn")}>
                      {formatDate(p.expiry_date)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </PanelCard>

        <PanelCard title="By category" icon={<Pill size={15} />}>
          <ul className="divide-line">
            {stats.byCategory.map((c) => (
              <li key={c.category} className="py-2.5 flex items-center justify-between gap-2">
                <span className={`badge badge-cat cat-${c.category}`}>{c.category}</span>
                <span className="mono text-[13px]" style={{ color: "var(--ink-2)" }}>
                  <span style={{ color: "var(--ink)", fontWeight: 500 }}>{c.count}</span>
                  <span className="mx-1" style={{ color: "var(--ink-4)" }}>·</span>
                  <span className="tabnum">{c.units}</span>
                  <span className="ml-1" style={{ color: "var(--ink-3)" }}>units</span>
                </span>
              </li>
            ))}
            {stats.byCategory.length === 0 && <EmptyRow text="No products yet." />}
          </ul>
        </PanelCard>
      </div>

      {/* Alert banners — bottom */}
      {(stats.counts.expired > 0 || stats.counts.low_stock > 0) && (
        <div className="grid gap-3">
          <h2 className="h-section mb-0">Attention needed</h2>
          {stats.counts.expired > 0 && (
            <Link href="/inventory?expiring=1" className="alert alert-danger no-underline hover:brightness-95">
              <AlertOctagon size={20} className="flex-shrink-0 mt-[1px]" />
              <div className="flex-1">
                <div className="alert-title">
                  {stats.counts.expired} expired {stats.counts.expired === 1 ? "product is" : "products are"} still on the shelf
                </div>
                <div className="text-sm mt-0.5" style={{ opacity: 0.85 }}>
                  Remove or replace immediately — expired stock can't be sold.
                </div>
              </div>
              <ArrowRight size={18} className="flex-shrink-0 mt-[2px]" />
            </Link>
          )}
          {stats.counts.low_stock > 0 && (
            <Link href="/inventory?low=1" className="alert alert-warn no-underline hover:brightness-95">
              <AlertTriangle size={20} className="flex-shrink-0 mt-[1px]" />
              <div className="flex-1">
                <div className="alert-title">
                  {stats.counts.low_stock} {stats.counts.low_stock === 1 ? "medicine is" : "medicines are"} at or below reorder level
                </div>
                <div className="text-sm mt-0.5" style={{ opacity: 0.85 }}>
                  Place a re-order with your suppliers to avoid stock-outs.
                </div>
              </div>
              <ArrowRight size={18} className="flex-shrink-0 mt-[2px]" />
            </Link>
          )}
        </div>
      )}
    </Shell>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  tone = "default"
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "ok" | "warn";
}) {
  const color =
    tone === "ok" ? "var(--accent)" : tone === "warn" ? "var(--warn)" : "var(--ink)";
  const iconBg =
    tone === "ok" ? "var(--accent-soft)" : tone === "warn" ? "var(--warn-soft)" : "var(--surface-2)";
  const iconColor =
    tone === "ok" ? "var(--accent)" : tone === "warn" ? "var(--warn)" : "var(--ink-3)";
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="mono text-[10px] tracking-widest uppercase" style={{ color: "var(--ink-3)" }}>
          {label}
        </div>
        <div
          className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
          style={{ background: iconBg, color: iconColor }}
          aria-hidden
        >
          {icon}
        </div>
      </div>
      <div className="mono text-3xl font-semibold tabnum tracking-tight" style={{ color }}>
        {value}
      </div>
      {sub && (
        <div className="mt-2 text-xs" style={{ color: "var(--ink-3)" }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function PanelCard({
  title,
  icon,
  href,
  children
}: {
  title: string;
  icon?: React.ReactNode;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2" style={{ color: "var(--ink-3)" }}>
          {icon}
          <h3 className="mono text-[11px] tracking-widest uppercase font-medium">{title}</h3>
        </div>
        {href && (
          <Link
            href={href}
            className="mono text-[11px] tracking-wider flex items-center gap-1"
            style={{ color: "var(--accent)", textDecoration: "none" }}
          >
            view all <ArrowRight size={12} />
          </Link>
        )}
      </div>
      {children}
    </div>
  );
}

function EmptyRow({ text }: { text: string }) {
  return (
    <div className="text-sm py-6 text-center" style={{ color: "var(--ink-3)" }}>
      {text}
    </div>
  );
}
