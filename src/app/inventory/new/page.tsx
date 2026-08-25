import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import Shell from "@/components/Shell";
import ProductForm from "@/components/ProductForm";

export default function NewProductPage() {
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
        <h1 className="h-page mt-2">Add new product</h1>
        <p className="mt-1" style={{ color: "var(--ink-2)" }}>
          Fill in the details below. Fields marked * are required.
        </p>
      </div>
      <ProductForm />
    </Shell>
  );
}
