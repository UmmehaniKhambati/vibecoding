import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { CATEGORIES, normalizeProduct, type ProductRow } from "@/lib/types";
import { daysUntil } from "@/lib/utils";

const CreateBody = z.object({
  name: z.string().min(1, "Name required"),
  category: z.enum(CATEGORIES),
  brand: z.string().optional().nullable(),
  batch_no: z.string().optional().nullable(),
  quantity: z.coerce.number().int().nonnegative(),
  unit: z.string().min(1).default("unit"),
  cost_price: z.coerce.number().nonnegative().default(0),
  mrp: z.coerce.number().nonnegative().default(0),
  expiry_date: z.string().optional().nullable(),
  supplier: z.string().optional().nullable(),
  shelf: z.string().optional().nullable(),
  reorder_level: z.coerce.number().int().nonnegative().default(10),
  notes: z.string().optional().nullable()
});

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const search = (searchParams.get("q") ?? "").trim().toLowerCase();
  const category = (searchParams.get("category") ?? "").trim();
  const lowStock = searchParams.get("low") === "1";
  const expiringSoon = searchParams.get("expiring") === "1";

  // Keep the query surface small — tagged-template only. Filter in JS.
  const rows = (await sql`SELECT * FROM products ORDER BY name ASC`) as ProductRow[];

  const filtered = rows.filter((r) => {
    if (search) {
      const hay = (r.name + " " + (r.brand ?? "")).toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (category && (CATEGORIES as readonly string[]).includes(category)) {
      if (r.category !== category) return false;
    }
    if (lowStock && r.quantity > r.reorder_level) return false;
    if (expiringSoon) {
      const d = daysUntil(r.expiry_date);
      if (d === null || d < 0 || d > 60) return false;
    }
    return true;
  });

  return NextResponse.json({ products: filtered.map(normalizeProduct) });
}

export async function POST(req: NextRequest) {
  const json = await req.json().catch(() => null);
  const parsed = CreateBody.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const p = parsed.data;

  const rows = (await sql`
    INSERT INTO products
      (name, category, brand, batch_no, quantity, unit, cost_price, mrp, expiry_date, supplier, shelf, reorder_level, notes)
    VALUES
      (${p.name}, ${p.category}, ${p.brand ?? null}, ${p.batch_no ?? null}, ${p.quantity}, ${p.unit},
       ${p.cost_price}, ${p.mrp}, ${p.expiry_date || null}, ${p.supplier ?? null}, ${p.shelf ?? null},
       ${p.reorder_level}, ${p.notes ?? null})
    RETURNING *
  `) as ProductRow[];

  return NextResponse.json({ product: normalizeProduct(rows[0]) }, { status: 201 });
}
