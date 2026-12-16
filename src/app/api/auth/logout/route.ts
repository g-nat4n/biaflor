import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/auth";

/** Encerra só a sessão do painel admin — não mexe na conta da loja. */
export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(AUTH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
