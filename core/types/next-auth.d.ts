import type { DefaultSession } from "next-auth";
import type { AuthenticatedUser } from "@/core/lib/auth/schemas";

declare module "next-auth" {
  interface Session {
    user: AuthenticatedUser & DefaultSession["user"];
  }

  interface User extends AuthenticatedUser {
    backendAccessToken: string;
    backendRefreshToken: string;
    accessTokenExpiresAt: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    user?: AuthenticatedUser;
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpiresAt?: number;
    error?: "RefreshAccessTokenError";
  }
}
