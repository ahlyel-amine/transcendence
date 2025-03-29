import {NextRequest, NextResponse } from "next/server";
const AUTH_PAGES = ["/login", "/register", "/reset-password","/login/callback"];
const pimpon_PATH = "/pimpon/";
const API_HOST = process.env.API_HOST_URL
const BASE_URL = `${API_HOST}/api`;
/**
 * This middleware handles various cases of user authentication and navigation:
 * 1. Redirect logged-in users away from auth pages (e.g., `/login`, `/register`) to the pimpon (`/pimpon/profiles/me`).
 * 2. Attempt to refresh the token for users without a valid token. If token refresh fails, redirect them to `/login` and clear the invalid `access_token` cookie.
 * 3. Handle root path (`/`) access by redirecting logged-in users to the pimpon and others to `/login`.
 * 4. Restrict unauthenticated users from accessing pimpon-related routes (`/pimpon/*`) by redirecting them to `/login` and clearing invalid tokens.
 * 5. Allow all other requests to proceed untouched.
 */

const isAuthPage = (urlPath: string): boolean =>
  AUTH_PAGES.some((authPath) => authPath === urlPath);

const lougout = async (cookie:string) => {
  const response = await fetch(BASE_URL + "/auth/logout/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cookie": cookie,
    },
    credentials: 'include',
  });
  return response.json();
}

export async function middleware(request: NextRequest) {
  const { nextUrl } = request;

  // Remove this check as NextURL doesn't have a status property
  // We'll handle 401 responses in the fetch response handling below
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
    
     fetchPromise = fetch(BASE_URL + "/profile/", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Cookie": `access_token=${access_token}; refresh=${refresh}; csrftoken=${csrftoken}`,
      },
      credentials: 'include',
    })
      .then(async (res) => {
        if (res.status === 401) {
          const log = await lougout(`access_token=${access_token}; refresh=${refresh}; csrftoken=${csrftoken}`);
          console.log("Logout response:", log);
          return NextResponse.redirect(new URL("/login", nextUrl.origin));
        }
        return await res.json();
      })
      .catch((error) => {
        console.error("[Middleware] Fetch error:", error);
        return NextResponse.redirect(new URL("/login", nextUrl.origin));
      });
  }
  const username =  (await fetchPromise)?.username;
  console.log("profileData", username);

  const pathname = nextUrl.pathname;

  if (isAuthenticated) {
    if (pathname === "/" || isAuthPage(pathname) || pathname.startsWith(pimpon_PATH + `profiles/${username}` )) {
      return NextResponse.redirect(new URL(pimpon_PATH + 'profiles/me', nextUrl.origin));
    }
    return NextResponse.next();
  }
    if (pathname.startsWith(pimpon_PATH) && !isAuthenticated) {
      return NextResponse.redirect(new URL("/login", nextUrl.origin));
    }

    return NextResponse.next();
}
