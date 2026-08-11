import HttpClientException from "@/core/exceptions/http-client.exception";
import type {
  HttpLogger,
  HttpLoggingOptions,
  Interceptor,
} from "@/core/types/http_client";

export function createLoggingInterceptor(
  logger: HttpLogger = console,
  options: HttpLoggingOptions = {},
): Interceptor {
  const { request = false, response = false, error = true } = options;

  return {
    request: request
      ? (config) => {
          logger.debug?.("\n[http] request", {
            method: config.method ?? "GET",
            url: config.url,
            body: config.body,
          });
          return config;
        }
      : undefined,
    response: response
      ? async (response) => {
          const data = await response
            .clone()
            .json()
            .catch(() => null);

          logger.debug?.("\n[http] response", {
            status: response.status,
            url: response.url,
            data: data,
          });

          return response;
        }
      : undefined,
    error: error
      ? (error) => {
          logger.error?.("\n[http] error", {
            message: error instanceof HttpClientException ? error.data : error,
          });
          return error;
        }
      : undefined,
  };
}
