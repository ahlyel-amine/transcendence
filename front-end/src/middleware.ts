import {NextRequest, NextResponse } from "next/server";
const AUTH_PAGES = ["/login", "/register"];
const DASHBOARD_PATH = "/dashboard/";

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

    // Skip middleware for static files and Next.js internal requests
    if (
      nextUrl.pathname.startsWith("/_next/") ||
      nextUrl.pathname.includes("/api/") ||
      nextUrl.pathname.startsWith("/static/") ||
      nextUrl.pathname.endsWith(".ico") ||
      nextUrl.pathname.endsWith(".png") ||
      nextUrl.pathname.endsWith(".jpg") ||
      nextUrl.pathname.endsWith(".jpeg") ||
      nextUrl.pathname.endsWith(".svg")
    ) {
      return NextResponse.next();
    }
  const access_token = request.cookies.get("access_token")?.value || "";
  const refresh = request.cookies.get("refresh")?.value || "";
  const csrftoken = request.cookies.get("csrftoken")?.value || "";
  const isAuthenticated = !!access_token && !!refresh && !!csrftoken;

  let fetchPromise = null;

  if (isAuthenticated) {
    
     fetchPromise = fetch("http://localhost:8000/api/profile/", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Cookie": `access_token=${access_token}; refresh=${refresh}; csrftoken=${csrftoken}`,
      },
      credentials: 'include',
    })
      .then(async (res) => {
        if (res.status !== 200) {
          return NextResponse.redirect(new URL("/login", nextUrl.origin));
        }
        return await res.json();
      })
      .catch((error) => {
        console.error("[Middleware] Fetch error:", error);
        return NextResponse.redirect(new URL("/login", nextUrl.origin));
      });
  }
  console.log("profileData", await fetchPromise);

  const pathname = nextUrl.pathname;

  if (isAuthenticated) {
    if (pathname === "/" || isAuthPage(pathname)) {
      return NextResponse.redirect(new URL(DASHBOARD_PATH + '/profiles/me', nextUrl.origin));
    }
  } else {
    if (pathname.startsWith(DASHBOARD_PATH)) {
      return NextResponse.redirect(new URL("/login", nextUrl.origin));
    }

    return NextResponse.next();
  }
}
