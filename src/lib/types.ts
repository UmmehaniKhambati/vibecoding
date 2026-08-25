export const CATEGORIES = [
  "Tablets",
  "Tonics",
  "Syrups",
  "Injections",
  "Ointments",
  "Drugs",
  "Other"
] as const;

export type Category = (typeof CATEGORIES)[number];

// Neon HTTP driver returns DATE/TIMESTAMP as JS Date; NUMERIC as string.
// The Product type below accepts either — normalize before rendering.
export type Product = {
  id: number;
  name: string;
  category: Category;
  brand: string | null;
  batch_no: string | null;
  quantity: number;
  unit: string;
  cost_price: number;
  mrp: number;
  expiry_date: string | Date | null;
  supplier: string | null;
  shelf: string | null;
  reorder_level: number;
  notes: string | null;
  created_at: string | Date;
  updated_at: string | Date;
};

export type ProductRow = {
  id: number;
  name: string;
  category: Category;
  brand: string | null;
  batch_no: string | null;
  quantity: number;
  unit: string;
  cost_price: string | number;
  mrp: string | number;
  expiry_date: string | Date | null;
  supplier: string | null;
  shelf: string | null;
  reorder_level: number;
  notes: string | null;
  created_at: string | Date;
  updated_at: string | Date;
};

export function normalizeProduct(row: ProductRow): Product {
  return {
    ...row,
    cost_price: Number(row.cost_price),
    mrp: Number(row.mrp)
  };
}
