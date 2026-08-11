import type { HttpRequestConfig } from "./base";

export interface Interceptor {
  request?: (
    config: HttpRequestConfig,
  ) => HttpRequestConfig | Promise<HttpRequestConfig>;
  response?: (response: Response) => Response | Promise<Response>;
  error?: (error: unknown) => unknown | Promise<unknown>;
}
