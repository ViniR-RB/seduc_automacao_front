import "server-only";

import { env } from "@/config/enviroment.variables";
import { HttpClient } from "@/core/http_client";
import { AuthInterceptor } from "@/core/http_client/interceptors/auth.interceptor";
import { createLoggingInterceptor } from "@/core/http_client/interceptors/logging.interceptor";

/** Cliente do backend usado exclusivamente nas operações executadas no servidor. */
export const apiHttpClient = HttpClient.getInstance(env.NEXT_API_URL, {
  cache: "no-store",
});

apiHttpClient.addInterceptor(new AuthInterceptor());

apiHttpClient.addInterceptor(
  createLoggingInterceptor(console, {
    request: env.NEXT_HTTP_LOG_REQUEST,
    response: env.NEXT_HTTP_LOG_RESPONSE,
    error: env.NEXT_HTTP_LOG_ERROR,
  }),
);
