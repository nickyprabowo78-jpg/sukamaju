import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Protect /admin routes with Basic Auth. Set ADMIN_USER and ADMIN_PASS in .env
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin")) {
    const auth = req.headers.get("authorization");

    const user = process.env.ADMIN_USER;
    const pass = process.env.ADMIN_PASS;

    if (!user || !pass) {
      // If not configured, deny access to avoid exposing admin by accident
      return new NextResponse("Admin auth not configured", {
        status: 401,
        headers: { "WWW-Authenticate": "Basic realm=\"Admin\"" },
      });
    }

    if (!auth || !auth.startsWith("Basic ")) {
      return new NextResponse("Authentication required", {
        status: 401,
        headers: { "WWW-Authenticate": "Basic realm=\"Admin\"" },
      });
    }

    const base64 = auth.split(" ")[1] ?? "";
    const [name, password] = Buffer.from(base64, "base64").toString().split(":");
    if (name !== user || password !== pass) {
      return new NextResponse("Unauthorized", {
        status: 401,
        headers: { "WWW-Authenticate": "Basic realm=\"Admin\"" },
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/pages/:path*",
  ],
};
