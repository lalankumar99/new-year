import { NextResponse, type NextRequest } from "next/server";

const ALLOWED_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const BLOCKED_PATH_PATTERNS = [
  /^\/\.env/i,
  /^\/\.git/i,
  /^\/\.htaccess/i,
  /^\/wp-admin/i,
  /^\/wp-login/i,
  /^\/wp-content/i,
  /^\/wp-includes/i,
  /^\/xmlrpc\.php/i,
  /^\/phpmyadmin/i,
  /\.php$/i,
  /\.asp$/i,
  /\.aspx$/i,
  /\.sql$/i,
  /\.bak$/i,
  /\.\./,
];

const MAX_OG_QUERY_LENGTH = 2400;
const MAX_GENERAL_QUERY_LENGTH = 3000;

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. Block unexpected HTTP write/probe methods on read-only routes
  if (!ALLOWED_METHODS.has(request.method)) {
    return new NextResponse("Method Not Allowed", {
      status: 405,
      headers: {
        Allow: "GET, HEAD, OPTIONS",
        "Cache-Control": "no-store",
      },
    });
  }

  // 2. Block common vulnerability scanner / exploit probes with custom 403 page
  if (BLOCKED_PATH_PATTERNS.some((pattern) => pattern.test(pathname))) {
    const url = request.nextUrl.clone();
    url.pathname = "/403";
    url.search = "";
    return NextResponse.rewrite(url, { status: 403 });
  }

  // 3. Protect /api/og from oversized query payloads while allowing 45-member VIP codes
  if (pathname.startsWith("/api/og") && search.length > MAX_OG_QUERY_LENGTH) {
    return NextResponse.json(
      { error: "Payload too large for OG preview." },
      { status: 414, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 4. Reject abnormally large query strings on regular pages
  if (search.length > MAX_GENERAL_QUERY_LENGTH) {
    const url = request.nextUrl.clone();
    url.pathname = "/403";
    url.search = "";
    return NextResponse.rewrite(url, { status: 403 });
  }

  const response = NextResponse.next();
  response.headers.set("X-Edge-Shield", "active");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|posters/|audio/|icons/|favicon\\.ico|icon\\.svg|manifest\\.json|sw\\.js|robots\\.txt|sitemap\\.xml).*)",
  ],
};
