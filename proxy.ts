import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const loginPath = "/";

export async function proxy(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXT_AUTH_SECRET,
  });

  if (!token?.accessToken || !token.user) {
    return NextResponse.redirect(new URL(loginPath, request.url));
  }

  if (token.user.role !== "ADMIN") {
    return NextResponse.redirect(
      new URL(`${loginPath}?error=forbidden`, request.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/escolas/:path*", "/turmas/:path*", "/disciplinas/:path*"],
};
