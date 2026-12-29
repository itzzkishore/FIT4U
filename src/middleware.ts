import { NextResponse, type NextRequest } from "next/server";

const protectedRoutes = ["/workouts", "/progress", "/settings", "/chat"];

export function middleware(req: NextRequest) {
  const isProtectedRoute = protectedRoutes.some((route) =>
    req.nextUrl.pathname.startsWith(route)
  );

  if (isProtectedRoute) {
    // Lightweight cookie presence check on Edge runtime;
    // full session verification happens on the Node.js runtime via auth().
    const hasSessionCookie =
      req.cookies.has("authjs.session-token") ||
      req.cookies.has("__Secure-authjs.session-token");

    if (!hasSessionCookie) {
      const redirectUrl = new URL("/", req.nextUrl);
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
