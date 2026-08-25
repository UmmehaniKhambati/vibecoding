import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Copy .env.local.example → .env.local and fill it.");
  process.exit(1);
}

const sql = neon(url);

const CATEGORIES = ["Tablets", "Tonics", "Syrups", "Injections", "Ointments", "Drugs", "Other"];

const SEED = [
  { name: "Paracetamol 500mg", category: "Tablets", brand: "Cipla", batch: "P500-A24", quantity: 500, unit: "strip", cost: 8.5, mrp: 15, expiry: "2027-06-30", supplier: "MedWorld Distributors", shelf: "A-01", reorder: 100 },
  { name: "Aspirin 300mg", category: "Tablets", brand: "GSK", batch: "ASP-3-11", quantity: 220, unit: "strip", cost: 6, mrp: 12, expiry: "2026-11-15", supplier: "MedWorld Distributors", shelf: "A-02", reorder: 80 },
  { name: "Metformin 500mg", category: "Tablets", brand: "Sun Pharma", batch: "MTF-500B", quantity: 340, unit: "strip", cost: 11, mrp: 22, expiry: "2027-01-20", supplier: "PharmaLink", shelf: "B-14", reorder: 100 },
  { name: "Amoxicillin 250mg", category: "Tablets", brand: "Cipla", batch: "AMX-250D", quantity: 145, unit: "strip", cost: 24, mrp: 42, expiry: "2026-09-10", supplier: "MedWorld Distributors", shelf: "C-07", reorder: 60 },
  { name: "Cetirizine 10mg", category: "Tablets", brand: "Dr Reddy's", batch: "CET-10K", quantity: 820, unit: "strip", cost: 4, mrp: 9, expiry: "2027-03-01", supplier: "PharmaLink", shelf: "D-03", reorder: 150 },
  { name: "Vitamin D3 60K", category: "Tablets", brand: "Alkem", batch: "VD3-60L", quantity: 95, unit: "sachet", cost: 22, mrp: 40, expiry: "2026-12-31", supplier: "Alkem Direct", shelf: "E-01", reorder: 50 },
  { name: "Azithromycin 500", category: "Tablets", brand: "Cipla", batch: "AZI-500Q", quantity: 115, unit: "strip", cost: 45, mrp: 78, expiry: "2026-08-15", supplier: "MedWorld Distributors", shelf: "C-08", reorder: 40 },
  { name: "Insulin Glargine", category: "Injections", brand: "Sanofi", batch: "INS-GLR-M", quantity: 18, unit: "vial", cost: 620, mrp: 900, expiry: "2026-04-30", supplier: "Sanofi India", shelf: "F-Cold-01", reorder: 15 },
  { name: "Benadryl Cough Syrup", category: "Syrups", brand: "J&J", batch: "BEN-100R", quantity: 42, unit: "bottle", cost: 65, mrp: 110, expiry: "2026-10-01", supplier: "PharmaLink", shelf: "G-05", reorder: 20 },
  { name: "Betadine Ointment", category: "Ointments", brand: "Win-Medicare", batch: "BET-15S", quantity: 60, unit: "tube", cost: 45, mrp: 80, expiry: "2027-05-20", supplier: "MedWorld Distributors", shelf: "H-02", reorder: 25 },
  { name: "Zandu Multivitamin Tonic", category: "Tonics", brand: "Zandu", batch: "ZAN-T-08", quantity: 28, unit: "bottle", cost: 120, mrp: 195, expiry: "2026-07-25", supplier: "Zandu Direct", shelf: "G-08", reorder: 20 },
  { name: "ORS Powder", category: "Drugs", brand: "FDC", batch: "ORS-P-19", quantity: 210, unit: "sachet", cost: 12, mrp: 22, expiry: "2027-02-14", supplier: "FDC Distributors", shelf: "I-01", reorder: 80 },
  { name: "Pantoprazole 40mg", category: "Tablets", brand: "Torrent", batch: "PAN-40T", quantity: 175, unit: "strip", cost: 18, mrp: 32, expiry: "2027-04-10", supplier: "PharmaLink", shelf: "B-16", reorder: 60 },
  { name: "Cough Lozenges", category: "Drugs", brand: "Vicks", batch: "VCK-L-22", quantity: 8, unit: "pack", cost: 45, mrp: 85, expiry: "2026-06-30", supplier: "MedWorld Distributors", shelf: "I-04", reorder: 30 },
  { name: "Diclofenac Gel", category: "Ointments", brand: "Novartis", batch: "DIC-G-05", quantity: 35, unit: "tube", cost: 60, mrp: 105, expiry: "2027-08-01", supplier: "PharmaLink", shelf: "H-04", reorder: 20 },
  { name: "Iron + Folic Acid", category: "Tablets", brand: "Emcure", batch: "IFA-B12", quantity: 260, unit: "strip", cost: 9, mrp: 18, expiry: "2027-07-01", supplier: "Emcure Direct", shelf: "E-04", reorder: 100 },
  { name: "Digene Antacid", category: "Tonics", brand: "Abbott", batch: "DIG-A-31", quantity: 52, unit: "bottle", cost: 78, mrp: 135, expiry: "2026-09-30", supplier: "Abbott Direct", shelf: "G-11", reorder: 25 }
];

async function main() {
  console.log("→ Dropping existing table (if any) and recreating…");
  await sql`DROP TABLE IF EXISTS products CASCADE`;

  await sql`
    CREATE TABLE products (
      id            SERIAL PRIMARY KEY,
      name          TEXT NOT NULL,
      category      TEXT NOT NULL CHECK (category IN ('Tablets','Tonics','Syrups','Injections','Ointments','Drugs','Other')),
      brand         TEXT,
      batch_no      TEXT,
      quantity      INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
      unit          TEXT NOT NULL DEFAULT 'unit',
      cost_price    NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
      mrp           NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (mrp >= 0),
      expiry_date   DATE,
      supplier      TEXT,
      shelf         TEXT,
      reorder_level INTEGER NOT NULL DEFAULT 10 CHECK (reorder_level >= 0),
      notes         TEXT,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`CREATE INDEX products_category_idx ON products (category)`;
  await sql`CREATE INDEX products_expiry_idx ON products (expiry_date)`;
  await sql`CREATE INDEX products_name_idx ON products (LOWER(name))`;

  await sql`
    CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql
  `;

  await sql`
    CREATE TRIGGER products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION touch_updated_at()
  `;

  console.log("→ Schema created. Seeding sample inventory…");

  for (const p of SEED) {
    await sql`
      INSERT INTO products
        (name, category, brand, batch_no, quantity, unit, cost_price, mrp, expiry_date, supplier, shelf, reorder_level)
      VALUES
        (${p.name}, ${p.category}, ${p.brand}, ${p.batch}, ${p.quantity}, ${p.unit},
         ${p.cost}, ${p.mrp}, ${p.expiry}, ${p.supplier}, ${p.shelf}, ${p.reorder})
    `;
  }

  const count = await sql`SELECT COUNT(*)::int AS c FROM products`;
  console.log(`✔ Done. ${count[0].c} products seeded.`);
  console.log(`  Categories: ${CATEGORIES.join(", ")}`);
}

main().catch((err) => {
  console.error("Setup failed:", err);
  process.exit(1);
});
