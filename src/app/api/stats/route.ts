import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  // Fire all four queries in parallel — 4 round-trips → 1 wall-clock latency.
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
      SELECT id, name, quantity, reorder_level, unit FROM products
      WHERE quantity <= reorder_level
      ORDER BY (reorder_level - quantity) DESC, name ASC
      LIMIT 6
    ` as unknown as Promise<{ id: number; name: string; quantity: number; reorder_level: number; unit: string }[]>,
    sql`
      SELECT id, name, expiry_date, quantity FROM products
      WHERE expiry_date IS NOT NULL AND expiry_date <= (CURRENT_DATE + INTERVAL '60 days')
      ORDER BY expiry_date ASC
      LIMIT 6
    ` as unknown as Promise<{ id: number; name: string; expiry_date: string; quantity: number }[]>
  ]);

  const a = aggregatesRow[0];
  return NextResponse.json({
    totals: {
      total_products: a.total_products,
      total_units: a.total_units,
      stock_value_mrp: Number(a.stock_value_mrp),
      stock_value_cost: Number(a.stock_value_cost)
    },
    counts: {
      low_stock: a.low_stock,
      expiring_soon: a.expiring_soon,
      expired: a.expired
    },
    by_category: byCategory,
    low_stock_items: lowStockItems,
    expiring_items: expiringItems
  });
}
