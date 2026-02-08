import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Public routes — no auth check needed
  const isPublic =
    pathname === "/" ||
    pathname === "/login" ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/accept-invitation") ||
    /^\/api\/invitations\/[^/]+\/accept$/.test(pathname);

  // Check for session token (NextAuth v5 sets this cookie)
  const token =
    req.cookies.get("authjs.session-token") ??
    req.cookies.get("__Secure-authjs.session-token");
  const isAuthenticated = !!token;

  // Read role from plain-text cookie set by auth callbacks
  const role = req.cookies.get("guardpro-role")?.value;

  if (isPublic) {
    // Redirect authenticated users away from login page
    if (pathname === "/login" && isAuthenticated) {
      if (role === "GUARD") {
        return NextResponse.redirect(new URL("/officer", req.url));
      }
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  }

  // Protect everything else
  if (!isAuthenticated) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Redirect guards away from dashboard to officer app
  if (pathname.startsWith("/dashboard") && role === "GUARD") {
    return NextResponse.redirect(new URL("/officer", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
