import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { AUTH_COOKIE } from "@/lib/auth-constants";
import { getJwtSecretBytes, jwtVerifyOptions } from "@/lib/jwt";

async function isValidAdminToken(token: string) {
  try {
    const { payload } = await jwtVerify(
      token,
      getJwtSecretBytes(),
      jwtVerifyOptions,
    );
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
    return (
      payload.role === "admin" &&
      typeof payload.email === "string" &&
      typeof payload.exp === "number" &&
      Boolean(adminEmail) &&
      payload.email.toLowerCase() === adminEmail
    );
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  if (pathname === "/admin/login") {
    const token = request.cookies.get(AUTH_COOKIE)?.value;
    if (token && (await isValidAdminToken(token))) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  if (!token || !(await isValidAdminToken(token))) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
