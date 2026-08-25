import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import Shell from "@/components/Shell";
import InventoryClient from "@/components/InventoryClient";

export const dynamic = "force-dynamic";

export default function InventoryPage() {
  return (
    <Shell active="inventory">
      <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="mono text-[11px] tracking-widest uppercase mb-1" style={{ color: "var(--ink-3)" }}>
            Section · Shelves
          </div>
          <h1 className="h-page">Inventory</h1>
          <p className="mt-1" style={{ color: "var(--ink-2)" }}>
            Every medicine, every batch, every bottle.
          </p>
        </div>
        <Link href="/inventory/new" className="btn btn-primary">
          <Plus size={15} strokeWidth={2.5} />
          Add product
        </Link>
      </div>
      <Suspense fallback={<div className="mono text-sm">Loading…</div>}>
        <InventoryClient />
      </Suspense>
    </Shell>
  );
}
