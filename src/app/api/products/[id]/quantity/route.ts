import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";

const Body = z.object({
  delta: z.coerce.number().int().refine((n) => Number.isFinite(n), "delta must be a finite integer")
});

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const { delta } = parsed.data;

  // Atomic increment/decrement. GREATEST clamps at 0 so we never go negative.
  const rows = (await sql`
    UPDATE products
    SET quantity = GREATEST(0, quantity + ${delta})
    WHERE id = ${Number(id)}
    RETURNING id, quantity, reorder_level, unit
  `) as { id: number; quantity: number; reorder_level: number; unit: string }[];

  if (!rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({
    id: rows[0].id,
    quantity: rows[0].quantity,
    reorder_level: rows[0].reorder_level,
    unit: rows[0].unit
  });
}
