import {NextRequest, NextResponse } from "next/server";
const AUTH_PAGES = ["/login", "/register","reset-password"];
const DASHBOARD_PATH = "/pimpon/";

/**
 * This middleware handles various cases of user authentication and navigation:
 * 1. Redirect logged-in users away from auth pages (e.g., `/login`, `/register`) to the dashboard (`/pimpon/profiles/me`).
 * 2. Attempt to refresh the token for users without a valid token. If token refresh fails, redirect them to `/login` and clear the invalid `access_token` cookie.
 * 3. Handle root path (`/`) access by redirecting logged-in users to the dashboard and others to `/login`.
 * 4. Restrict unauthenticated users from accessing dashboard-related routes (`/pimpon/*`) by redirecting them to `/login` and clearing invalid tokens.
 * 5. Allow all other requests to proceed untouched.
 */

const isAuthPage = (urlPath: string): boolean =>
  AUTH_PAGES.some((authPath) => authPath === urlPath);


/**
 * Helper function to fetch data from an API endpoint with authentication cookies
 * @param url The API endpoint URL
 * @param cookies Object containing cookie values
 * @param redirectUrl URL to redirect to if fetch fails
 * @returns Promise resolving to the response data or a redirect response
 */
async function fetchURL(url: string, cookies: Record<string, string>, redirectUrl?: URL) {
  const cookieString = Object.entries(cookies)
    .map(([key, value]) => `${key}=${value}`)
    .join('; ');
  
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Cookie": cookieString,
      },
      credentials: 'include',
    });
    
    if (res.status !== 200 && redirectUrl) {
      return NextResponse.redirect(redirectUrl);
    }
    
    return await res.json();
  } catch (error) {
    console.error(`[Middleware] Fetch error for ${url}:`, error);
    if (redirectUrl) {
      return NextResponse.redirect(redirectUrl);
    }
    throw error;
  }
}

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
  const two2favalid = request.cookies.get("kookia")?.value === "True" || false;
  const isAuthenticated = !!access_token && !!refresh && !!csrftoken;

  let profileData = null;
  let twofastat = null;

  if (isAuthenticated) {
    const loginRedirectUrl = new URL("/login", nextUrl.origin);

    twofastat = await fetchURL(
      "http://localhost:8000/api/2fa/api/2fa_stat/",
      { access_token, refresh, csrftoken },
      loginRedirectUrl
    );
    twofastat = twofastat["2FA stat"];    

    profileData = await fetchURL(
      "http://localhost:8000/api/profile/",
      { access_token, refresh, csrftoken },
      loginRedirectUrl
    );
  }
  
  const pathname = nextUrl.pathname;
  if(pathname === "/2fa" && two2favalid) {
    return NextResponse.redirect(new URL(DASHBOARD_PATH + '/profiles/me', nextUrl.origin));
  }   
  // If user is authenticated but 2FA is active and not yet validated
  if (isAuthenticated && twofastat && !two2favalid) {
    console.log(":twofastat: ", twofastat, " \n:two2faval: ", two2favalid);
    // If user is not on 2FA page, redirect them there
    // if ((pathname.startsWith(DASHBOARD_PATH) || isAuthPage(pathname)) || pathname === "/") {
    if (pathname.startsWith(DASHBOARD_PATH) || isAuthPage(pathname) || pathname === "/") {
      return NextResponse.redirect(new URL("/2fa", nextUrl.origin));
    }
  } else if (isAuthenticated) {

    // Regular authenticated user flow (with 2FA completed if required)
    if (pathname === "/" || isAuthPage(pathname) || pathname === "/2fa") {
      return NextResponse.redirect(new URL(DASHBOARD_PATH + '/profiles/me', nextUrl.origin));
    }
    
    // Allow access to dashboard paths since user is authenticated and passed 2FA if needed
    return NextResponse.next();
  } else {
    // Unauthenticated user
    if (pathname.startsWith(DASHBOARD_PATH)) {
      return NextResponse.redirect(new URL("/login", nextUrl.origin));
    }
  }

    return NextResponse.next();
  }

  return NextResponse.next();
}