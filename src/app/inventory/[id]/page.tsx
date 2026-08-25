import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import Shell from "@/components/Shell";
import ProductForm from "@/components/ProductForm";
import { sql } from "@/lib/db";
import { normalizeProduct, type ProductRow } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = (await sql`SELECT * FROM products WHERE id = ${Number(id)}`) as ProductRow[];
  if (!rows[0]) notFound();
  const product = normalizeProduct(rows[0]);

  return (
    <Shell active="inventory">
      <div className="mb-6">
        <Link
          href="/inventory"
          className="mono text-[11px] tracking-widest uppercase inline-flex items-center gap-1"
          style={{ color: "var(--ink-3)", textDecoration: "none" }}
        >
          <ChevronLeft size={13} />
          Back to inventory
        </Link>
        <div className="mt-2 flex items-baseline gap-3 flex-wrap">
          <h1 className="h-page">{product.name}</h1>
          <span className={`badge badge-cat cat-${product.category}`}>{product.category}</span>
        </div>
        <div className="text-xs mt-2 flex flex-wrap gap-x-4 gap-y-1 mono" style={{ color: "var(--ink-3)" }}>
          <span>ID #{product.id}</span>
          <span>·</span>
          <span>Created {formatDate(product.created_at)}</span>
          <span>·</span>
          <span>Updated {formatDate(product.updated_at)}</span>
        </div>
      </div>
      <ProductForm product={product} />
    </Shell>
  );
}
