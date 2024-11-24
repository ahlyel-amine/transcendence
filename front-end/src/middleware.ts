import { NextResponse, NextRequest } from "next/server";
import { refreshToken } from "./app/actions/authActions";

const AUTH_PAGES = ["/login", "/register"];
const DASHBOARD_PATH = "/dashboard/home";

/**
 * This middleware handles various cases of user authentication and navigation:
 * 1. Redirect logged-in users away from auth pages (e.g., `/login`, `/register`) to the dashboard (`/dashboard/home`).
 * 2. Attempt to refresh the token for users without a valid token. If token refresh fails, redirect them to `/login` and clear the invalid `access_token` cookie.
 * 3. Handle root path (`/`) access by redirecting logged-in users to the dashboard and others to `/login`.
 * 4. Restrict unauthenticated users from accessing dashboard-related routes (`/dashboard/*`) by redirecting them to `/login` and clearing invalid tokens.
 * 5. Allow all other requests to proceed untouched.
 */

const isAuthPage = (urlPath: string): boolean => 
  AUTH_PAGES.some((authPath) => authPath === urlPath);


export async function middleware(request: NextRequest) {
  const { url, nextUrl, cookies } = request;
  const token = cookies.get("access_token")?.value;

  const isAuthPageRequested = isAuthPage(nextUrl.pathname);

  if (token && isAuthPageRequested) {
    return NextResponse.redirect(new URL(DASHBOARD_PATH, url));
  }
  
  if (token && isAuthPageRequested) {
    return NextResponse.redirect(new URL(DASHBOARD_PATH, url));
  }

  if (!token) {
    const tokenRefreshed = await refreshToken();

    if (!tokenRefreshed) {
      const response = NextResponse.redirect(new URL("/login", url));
      response.cookies.delete("access_token");
      return response;
    }
  }

  if (nextUrl.pathname === "/") {
    if (token) {
      return NextResponse.redirect(new URL(DASHBOARD_PATH, url));
    } else {
      return NextResponse.redirect(new URL("/login", url));
    }
  }

  if (!token && nextUrl.pathname.startsWith("/dashboard")) {
    const response = NextResponse.redirect(new URL("/login", url));
    response.cookies.delete("access_token");
    return response;
  }

  return NextResponse.next();
}


export const config = {
  matcher: [
    "/",
    "/login",
    "/register",
    "/dashboard/:path*",
  ],
};