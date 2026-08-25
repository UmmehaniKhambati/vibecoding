import Link from "next/link";
import LogoutButton from "./LogoutButton";
import ThemeToggle from "./ThemeToggle";
import { LayoutDashboard, PackageSearch, Plus } from "lucide-react";

export default function Shell({
  active,
  children
}: {
  active: "dashboard" | "inventory";
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          background: "var(--surface)",
          borderColor: "var(--border)",
          backdropFilter: "saturate(180%) blur(6px)"
        }}
      >
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center gap-2 sm:gap-6 lg:gap-8">
          <Link href="/" className="flex items-center gap-3 min-w-0" aria-label="Bversity home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/bversity.avif"
              alt="Bversity — School of Bioscience"
              className="h-7 sm:h-8 w-auto flex-shrink-0"
            />
            <div
              className="hidden lg:block leading-tight min-w-0 pl-3"
              style={{ borderLeft: "1px solid var(--border)" }}
            >
              <div
                className="mono text-[10px] tracking-widest uppercase truncate"
                style={{ color: "var(--ink-3)" }}
              >
                Medical inventory
              </div>
              <div className="mono text-[11px] truncate" style={{ color: "var(--ink-2)" }}>
                Admin console
              </div>
            </div>
          </Link>

          <nav className="flex gap-1 ml-1 sm:ml-2 md:ml-4">
            <TabLink
              href="/"
              active={active === "dashboard"}
              icon={<LayoutDashboard size={15} />}
              label="Dashboard"
            />
            <TabLink
              href="/inventory"
              active={active === "inventory"}
              icon={<PackageSearch size={15} />}
              label="Inventory"
            />
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Link
              href="/inventory/new"
              className="btn btn-primary"
              aria-label="Add product"
              title="Add product"
            >
              <Plus size={15} strokeWidth={2.5} />
              <span className="hidden lg:inline">Add product</span>
            </Link>
            <div
              className="hidden sm:block h-6 w-px mx-1"
              style={{ background: "var(--border)" }}
              aria-hidden
            />
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      <footer style={{ borderTop: "1px solid var(--border)" }} className="py-4">
        <div
          className="max-w-[1400px] mx-auto px-4 sm:px-6 mono text-[10px] sm:text-[11px] tracking-widest uppercase"
          style={{ color: "var(--ink-4)" }}
        >
          Bversity · Medical inventory · v0.1 · single-admin
        </div>
      </footer>
    </div>
  );
}

function TabLink({
  href,
  active,
  icon,
  label
}: {
  href: string;
  active: boolean;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="mono text-[13px] px-2 sm:px-3 py-2 rounded-md flex items-center gap-2 transition-colors"
      style={{
        color: active ? "var(--accent)" : "var(--ink-2)",
        background: active ? "var(--accent-soft)" : "transparent",
        textDecoration: "none"
      }}
      title={label}
      aria-label={label}
    >
      {icon}
      <span className="hidden lg:inline">{label}</span>
    </Link>
  );
}
