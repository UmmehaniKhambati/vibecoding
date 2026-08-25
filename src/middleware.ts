import { NextRequest, NextResponse } from "next/server";
import { verifySession, SESSION_COOKIE } from "@/lib/session";

const PUBLIC_PATHS = ["/login", "/api/auth/login"];
// Static asset extensions that must be reachable without auth (logo, favicon, etc.)
const STATIC_EXT = /\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|txt|xml|json|woff2?|ttf|otf)$/i;

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Let public asset paths through (files in /public and Next's generated icons).
  if (STATIC_EXT.test(pathname)) return NextResponse.next();

  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const payload = token ? await verifySession(token) : null;

  if (!payload) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
