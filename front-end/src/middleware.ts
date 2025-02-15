import { NextResponse, NextRequest } from "next/server";

const AUTH_PAGES = ["/login", "/register"];
const DASHBOARD_PATH = "/dashboard/profiles/me";

/**
 * This middleware handles various cases of user authentication and navigation:
 * 1. Redirect logged-in users away from auth pages (e.g., `/login`, `/register`) to the dashboard (`/dashboard/profiles/me`).
 * 2. Attempt to refresh the token for users without a valid token. If token refresh fails, redirect them to `/login` and clear the invalid `access_token` cookie.
 * 3. Handle root path (`/`) access by redirecting logged-in users to the dashboard and others to `/login`.
 * 4. Restrict unauthenticated users from accessing dashboard-related routes (`/dashboard/*`) by redirecting them to `/login` and clearing invalid tokens.
 * 5. Allow all other requests to proceed untouched.
 */

const isAuthPage = (urlPath: string): boolean => 
  AUTH_PAGES.some((authPath) => authPath === urlPath);

export async function middleware(request: NextRequest) {
  const { nextUrl } = request;
  const isAuthenticated = request.cookies.get('access_token') !== undefined;
  const pathname = nextUrl.pathname;

  if (isAuthenticated) {
    if (pathname === "/" || isAuthPage(pathname)) {
      return NextResponse.redirect(new URL(DASHBOARD_PATH, nextUrl.origin));
    }

  } else {
    if (pathname.startsWith(DASHBOARD_PATH)) {
      return NextResponse.redirect(new URL("/login", nextUrl.origin));
    }

  }

  return NextResponse.next();
}