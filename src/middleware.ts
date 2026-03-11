import { auth } from "@/auth"
import { NextResponse } from "next/server"

// Check if the route requires authentication
const protectedRoutes = ["/workouts", "/progress", "/profile"]

export default auth((req) => {
    const isLoggedIn = !!req.auth;
    const isProtectedRoute = protectedRoutes.some(route => 
        req.nextUrl.pathname.startsWith(route)
    )

    if (isProtectedRoute && !isLoggedIn) {
        // Redirect logic using URL format matching the current request url
        const redirectUrl = new URL("/", req.nextUrl);
        return NextResponse.redirect(redirectUrl);
    }

    return NextResponse.next();
})

// Configure the matcher to run on specific routes
export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
