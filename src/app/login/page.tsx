"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, User, Eye, EyeOff, AlertCircle } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Form pane */}
      <div className="flex items-center justify-center px-6 py-12" style={{ background: "var(--bg)" }}>
        <div className="w-full max-w-sm">
          <div className="mb-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/bversity.avif"
              alt="Bversity — School of Bioscience"
              className="h-10 w-auto mb-3"
            />
            <div
              className="mono text-[10px] tracking-widest uppercase pl-3"
              style={{ color: "var(--ink-3)", borderLeft: "2px solid var(--accent)" }}
            >
              Medical inventory · Admin portal
            </div>
          </div>

          <h1 className="h-page mb-2">Welcome back.</h1>
          <p className="mb-8" style={{ color: "var(--ink-2)" }}>
            Sign in to manage the shelves, prescriptions, and stock.
          </p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="username" className="label">
                Username
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "var(--ink-3)" }}
                />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  className="input"
                  style={{ paddingLeft: "40px" }}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoFocus
                  placeholder="sritharun"
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "var(--ink-3)" }}
                />
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  className="input"
                  style={{ paddingLeft: "40px", paddingRight: "40px" }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded hover:bg-black/5"
                  style={{ color: "var(--ink-3)" }}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger">
                <AlertCircle size={18} className="flex-shrink-0 mt-[1px]" />
                <div>{error}</div>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg w-full" disabled={busy}>
              {busy ? "Signing in…" : "Sign in"}
              {!busy && <ArrowRight size={16} strokeWidth={2.5} />}
            </button>
          </form>

          <p className="mono text-[11px] mt-8 text-center" style={{ color: "var(--ink-4)" }}>
            Admin credentials live in <code style={{ color: "var(--ink-3)" }}>.env.local</code>
          </p>
        </div>
      </div>

      {/* Brand pane */}
      <div
        className="hidden lg:flex relative overflow-hidden items-center justify-center px-12"
        style={{
          background:
            "linear-gradient(135deg, var(--accent) 0%, var(--accent-active) 100%)",
          color: "var(--bg)"
        }}
      >
        {/* Ambient dots pattern */}
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "radial-gradient(circle, currentColor 1px, transparent 1px)",
            backgroundSize: "22px 22px"
          }}
        />
        {/* Content */}
        <div className="relative max-w-lg text-left">
          <div className="mono text-[11px] tracking-widest uppercase opacity-80 mb-6">
            Inventory · v0.1
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/bversity.avif"
            alt="Bversity — School of Bioscience"
            className="w-auto mb-8"
            style={{
              height: "clamp(80px, 12vh, 140px)",
              filter: "brightness(0) invert(1)",
              opacity: 0.95
            }}
          />
          <p
            className="mono text-lg leading-relaxed opacity-95 mb-8"
            style={{ maxWidth: "36ch" }}
          >
            Track every strip, bottle, and batch. See what's low, what's expiring, and what's in stock — at a glance.
          </p>
          <div className="grid grid-cols-2 gap-6 max-w-md">
            <Stat label="Categories" value="7" />
            <Stat label="Auth" value="Single admin" />
            <Stat label="Storage" value="Neon Postgres" />
            <Stat label="Hosted on" value="Vercel" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="mono text-[10px] tracking-widest uppercase opacity-70 mb-1">{label}</div>
      <div className="mono text-base font-semibold">{value}</div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
