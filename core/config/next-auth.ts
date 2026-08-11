import type { NextAuthOptions, User } from "next-auth";
import NextAuth from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { env } from "@/config/enviroment.variables";
import { apiHttpClient } from "@/config/http-client";
import {
  authenticatedUserSchema,
  backendTokensSchema,
  getJwtExpiration,
  loginCredentialsSchema,
} from "@/lib/auth/schemas";

async function getAuthenticatedUser(accessToken: string) {
  const response = await apiHttpClient.get<unknown>("/api/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  return authenticatedUserSchema.safeParse(response.data);
}

async function refreshAccessToken(token: JWT): Promise<JWT> {
  if (!token.refreshToken)
    return { ...token, error: "RefreshAccessTokenError" as const };

  try {
    const response = await apiHttpClient.post<unknown>("/api/auth/refresh", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: token.refreshToken }),
    });
    const parsedTokens = backendTokensSchema.safeParse(response.data);
    const expiresAt = parsedTokens.success
      ? getJwtExpiration(parsedTokens.data.accessToken)
      : null;

    if (!parsedTokens.success || !expiresAt) {
      return { ...token, error: "RefreshAccessTokenError" as const };
    }

    return {
      ...token,
      accessToken: parsedTokens.data.accessToken,
      refreshToken: parsedTokens.data.refreshToken,
      accessTokenExpiresAt: expiresAt,
      error: undefined,
    };
  } catch {
    return { ...token, error: "RefreshAccessTokenError" as const };
  }
}

export const authOptions: NextAuthOptions = {
  secret: env.NEXT_AUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: env.NEXT_REFRESH_TOKEN_EXPIRES_IN_SECONDS,
  },
  providers: [
    CredentialsProvider({
      name: "Credenciais institucionais",
      credentials: {
        email: { label: "E-mail institucional", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        const parsedCredentials = loginCredentialsSchema.safeParse(credentials);

        if (!parsedCredentials.success) return null;

        try {
          const loginResponse = await apiHttpClient.post<unknown>(
            "/api/auth/login",
            {
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(parsedCredentials.data),
            },
          );
          const parsedTokens = backendTokensSchema.safeParse(
            loginResponse.data,
          );

          if (!parsedTokens.success) return null;

          const expiresAt = getJwtExpiration(parsedTokens.data.accessToken);
          const userResult = await getAuthenticatedUser(
            parsedTokens.data.accessToken,
          );

          if (!expiresAt || !userResult?.success) return null;

          return {
            ...userResult.data,
            backendAccessToken: parsedTokens.data.accessToken,
            backendRefreshToken: parsedTokens.data.refreshToken,
            accessTokenExpiresAt: expiresAt,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const backendUser = user as User;

        if (!backendUser.name || !backendUser.email) return token;

        const signedInToken: JWT = {
          ...token,
          user: {
            id: backendUser.id,
            name: backendUser.name,
            email: backendUser.email,
            role: backendUser.role,
            createdAt: backendUser.createdAt,
            updatedAt: backendUser.updatedAt,
          },
          accessToken: backendUser.backendAccessToken,
          refreshToken: backendUser.backendRefreshToken,
          accessTokenExpiresAt: backendUser.accessTokenExpiresAt,
        };

        return signedInToken;
      }

      if (
        token.accessTokenExpiresAt &&
        Date.now() < token.accessTokenExpiresAt * 1000
      ) {
        return token;
      }

      return refreshAccessToken(token);
    },
    session({ session, token }) {
      const parsedUser = authenticatedUserSchema.safeParse(token.user);

      if (parsedUser.success) session.user = parsedUser.data;

      return session;
    },
  },
  pages: {
    signIn: "/",
  },
};

export default NextAuth(authOptions);
