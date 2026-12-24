import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { getAuthRouteRedirect } from "@/lib/auth-routes";
import { contentSecurityPolicy } from "@/lib/content-security-policy";

// Optimistic auth gate only; real authorization happens in pages/actions.
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const redirectPath = getAuthRouteRedirect(nextUrl.pathname, !!req.auth);

  if (redirectPath) {
    return NextResponse.redirect(new URL(redirectPath, nextUrl));
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = contentSecurityPolicy(nonce, process.env.NODE_ENV === "development", req.nextUrl.protocol === "https:");
  const requestHeaders = new Headers(req.headers);
  // Overwrite client-provided values; only the server chooses the nonce.
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
