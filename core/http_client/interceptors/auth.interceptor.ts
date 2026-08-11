import "server-only";

import { cookies } from "next/headers";
import { getToken } from "next-auth/jwt";

import { env } from "@/config/enviroment.variables";
import type { HttpRequestConfig, Interceptor } from "@/core/types/http_client";

const REFRESH_MARGIN_MS = 60_000;

const refreshedTokens = new Map<
  string,
  { accessToken: string; expiresAt: number }
>();
const inflightRefreshes = new Map<string, Promise<string | undefined>>();

export class AuthInterceptor implements Interceptor {
  async request(config: HttpRequestConfig): Promise<HttpRequestConfig> {
    if (config.extra?.AUTH_REQUIRED === false) return config;

    const accessToken = await this.resolveAccessToken();
    if (!accessToken) return config;

    const headers = new Headers(config.headers);
    headers.set("Authorization", `Bearer ${accessToken}`);
    return { ...config, headers };
  }

  private async resolveAccessToken(): Promise<string | undefined> {
    try {
      const all = (await cookies()).getAll();
      if (all.length === 0) return undefined;

      const cookieHeader = all
        .map(({ name, value }) => `${name}=${value}`)
        .join("; ");
      const cookieObject = Object.fromEntries(
        all.map(({ name, value }) => [name, value]),
      );
      const request = {
        cookies: cookieObject,
        headers: { cookie: cookieHeader },
      } as never;
      const token = await getToken({
        req: request,
        secret: env.NEXT_AUTH_SECRET,
      });
      if (!token?.accessToken) return undefined;

      const isStale =
        typeof token.accessTokenExpiresAt === "number" &&
        Date.now() > token.accessTokenExpiresAt * 1000 - REFRESH_MARGIN_MS;
      if (!isStale || !token.refreshToken) return token.accessToken;

      return (
        (await this.refreshAccessToken(token.refreshToken)) ?? token.accessToken
      );
    } catch {
      return undefined;
    }
  }

  private async refreshAccessToken(
    refreshToken: string,
  ): Promise<string | undefined> {
    const cached = refreshedTokens.get(refreshToken);
    if (cached && Date.now() < cached.expiresAt) return cached.accessToken;

    const pending = inflightRefreshes.get(refreshToken);
    if (pending) return pending;

    const promise = (async (): Promise<string | undefined> => {
      try {
        const response = await fetch(`${env.NEXT_API_URL}/api/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
          cache: "no-store",
        });
        if (!response.ok) return undefined;

        const data = (await response.json()) as { accessToken?: string } | null;
        if (!data?.accessToken) return undefined;

        refreshedTokens.set(refreshToken, {
          accessToken: data.accessToken,
          expiresAt:
            Date.now() +
            env.NEXT_ACESS_TOKEN_EXPIRES_IN_SECONDS * 1000 -
            REFRESH_MARGIN_MS,
        });
        this.removeExpiredTokens();
        return data.accessToken;
      } catch {
        return undefined;
      } finally {
        inflightRefreshes.delete(refreshToken);
      }
    })();

    inflightRefreshes.set(refreshToken, promise);
    return promise;
  }

  private removeExpiredTokens() {
    for (const [key, value] of refreshedTokens) {
      if (Date.now() >= value.expiresAt) refreshedTokens.delete(key);
    }
  }
}
