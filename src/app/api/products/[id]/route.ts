import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { CATEGORIES, normalizeProduct, type ProductRow } from "@/lib/types";

const FullBody = z.object({
  name: z.string().min(1, "Name required"),
  category: z.enum(CATEGORIES),
  brand: z.string().optional().nullable(),
  batch_no: z.string().optional().nullable(),
  quantity: z.coerce.number().int().nonnegative(),
  unit: z.string().min(1),
  cost_price: z.coerce.number().nonnegative(),
  mrp: z.coerce.number().nonnegative(),
  expiry_date: z.string().optional().nullable(),
  supplier: z.string().optional().nullable(),
  shelf: z.string().optional().nullable(),
  reorder_level: z.coerce.number().int().nonnegative(),
  notes: z.string().optional().nullable()
});

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const rows = (await sql`SELECT * FROM products WHERE id = ${Number(id)}`) as ProductRow[];
  if (!rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ product: normalizeProduct(rows[0]) });
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const json = await req.json().catch(() => null);
  const parsed = FullBody.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const p = parsed.data;

  const rows = (await sql`
    UPDATE products SET
      name          = ${p.name},
      category      = ${p.category},
      brand         = ${p.brand ?? null},
      batch_no      = ${p.batch_no ?? null},
      quantity      = ${p.quantity},
      unit          = ${p.unit},
      cost_price    = ${p.cost_price},
      mrp           = ${p.mrp},
      expiry_date   = ${p.expiry_date || null},
      supplier      = ${p.supplier ?? null},
      shelf         = ${p.shelf ?? null},
      reorder_level = ${p.reorder_level},
      notes         = ${p.notes ?? null}
    WHERE id = ${Number(id)}
    RETURNING *
  `) as ProductRow[];

  if (!rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ product: normalizeProduct(rows[0]) });
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const rows = (await sql`DELETE FROM products WHERE id = ${Number(id)} RETURNING id`) as { id: number }[];
  if (!rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, id: rows[0].id });
}
