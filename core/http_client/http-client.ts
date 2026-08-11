import HttpClientException from "@/core/exceptions/http-client.exception";
import type {
  HttpRequestConfig,
  HttpResponseDataType,
  Interceptor,
  RequestConfig,
  ResponseType,
} from "@/core/types/http_client";
import HttpStatusCode from "@/core/types/http-status-code";

const browserInstances = new Map<string, HttpClient>();

function mergeHeaders(...headers: (HeadersInit | undefined)[]) {
  const mergedHeaders = new Headers();

  for (const value of headers) {
    if (!value) continue;

    new Headers(value).forEach((headerValue, headerName) => {
      mergedHeaders.set(headerName, headerValue);
    });
  }

  return mergedHeaders;
}

function isConnectionError(error: unknown) {
  if (!(error instanceof TypeError)) return false;

  const message = error.message.toLowerCase();
  return [
    "failed to fetch",
    "fetch failed",
    "networkerror",
    "network request failed",
  ].some((connectionError) => message.includes(connectionError));
}

function getErrorMessage(data: unknown) {
  if (!data || typeof data !== "object" || !("message" in data)) {
    return "Request failed";
  }

  const { message } = data;
  return Array.isArray(message)
    ? message.join(", ")
    : typeof message === "string"
      ? message
      : "Request failed";
}

function getRequestUrl(baseURL: string, url: string) {
  if (/^https?:\/\//i.test(url)) return url;

  return `${baseURL.replace(/\/$/, "")}/${url.replace(/^\//, "")}`;
}

/** Cliente HTTP inspirado no Axios, implementado exclusivamente sobre fetch. */
export class HttpClient {
  private readonly interceptors: Interceptor[];
  private readonly extra: Record<string, unknown>;

  private constructor(
    private readonly baseURL: string,
    private readonly config: RequestConfig = {},
    interceptors: Interceptor[] = [],
    extra: Record<string, unknown> = {},
  ) {
    this.interceptors = interceptors;
    this.extra = extra;
  }

  public static getInstance(baseURL: string, config: RequestConfig = {}) {
    if (typeof window === "undefined") return new HttpClient(baseURL, config);

    const instanceKey = baseURL.replace(/\/$/, "");
    const existingInstance = browserInstances.get(instanceKey);
    if (existingInstance) return existingInstance;

    const instance = new HttpClient(baseURL, config);
    browserInstances.set(instanceKey, instance);
    return instance;
  }

  public static clearBrowserInstances() {
    browserInstances.clear();
  }

  public addInterceptor(interceptor: Interceptor) {
    this.interceptors.push(interceptor);

    return () => {
      const index = this.interceptors.indexOf(interceptor);
      if (index >= 0) this.interceptors.splice(index, 1);
    };
  }

  public get auth() {
    return this.withExtra("AUTH_REQUIRED", true);
  }

  public get unauth() {
    return this.withExtra("AUTH_REQUIRED", false);
  }

  public get apiKey() {
    return this.withExtra("API_KEY_REQUIRED", true);
  }

  public get unApiKey() {
    return this.withExtra("API_KEY_REQUIRED", false);
  }

  private withExtra(key: string, value: unknown) {
    return new HttpClient(this.baseURL, this.config, this.interceptors, {
      ...this.extra,
      [key]: value,
    });
  }

  private async runRequestInterceptors(config: HttpRequestConfig) {
    let interceptedConfig = config;
    for (const interceptor of this.interceptors) {
      if (interceptor.request) {
        interceptedConfig = await interceptor.request(interceptedConfig);
      }
    }

    return interceptedConfig;
  }

  private async runResponseInterceptors(response: Response) {
    let interceptedResponse = response;
    for (const interceptor of this.interceptors) {
      if (interceptor.response) {
        interceptedResponse = await interceptor.response(interceptedResponse);
      }
    }

    return interceptedResponse;
  }

  private async runErrorInterceptors(error: unknown) {
    let interceptedError = error;
    for (const interceptor of this.interceptors) {
      if (interceptor.error)
        interceptedError = await interceptor.error(interceptedError);
    }

    return interceptedError;
  }

  private async parseResponse<T>(
    response: Response,
    responseType: HttpResponseDataType,
  ): Promise<T> {
    if (response.status === 204 || response.status === 205) return null as T;

    switch (responseType) {
      case "arrayBuffer":
        return (await response.arrayBuffer()) as T;
      case "blob":
        return (await response.blob()) as T;
      case "formData":
        return (await response.formData()) as T;
      case "response":
        return response as T;
      case "stream":
        return response.body as T;
      case "text":
        return (await response.text()) as T;
      default:
        return (await response.json().catch(() => null)) as T;
    }
  }

  public async request<T>(
    url: string,
    config: RequestConfig = {},
  ): Promise<ResponseType<T>> {
    try {
      const mergedConfig: HttpRequestConfig = {
        ...this.config,
        ...config,
        headers: mergeHeaders(this.config.headers, config.headers),
        extra: { ...this.extra, ...this.config.extra, ...config.extra },
        url: getRequestUrl(this.baseURL, url),
      };
      const interceptedConfig = await this.runRequestInterceptors(mergedConfig);
      const {
        extra: _extra,
        responseType = "json",
        url: requestUrl,
        ...requestInit
      } = interceptedConfig;
      const response = await fetch(requestUrl, requestInit);
      const responseForInterceptors = await this.runResponseInterceptors(
        response.clone(),
      );
      const responseCopy = response.clone();
      const data = await this.parseResponse<T>(response, responseType);

      if (!response.ok) {
        throw new HttpClientException(
          getErrorMessage(data),
          response.status,
          data,
          responseCopy,
        );
      }

      return {
        data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        config: interceptedConfig,
        response: responseForInterceptors,
      };
    } catch (error) {
      const interceptedError = await this.runErrorInterceptors(error);
      if (interceptedError instanceof HttpClientException)
        throw interceptedError;

      if (isConnectionError(error)) {
        throw new HttpClientException(
          "Desculpe o transtorno, mas nosso servidor está fora do ar.",
          HttpStatusCode.SERVICE_UNAVAILABLE,
        );
      }

      if (interceptedError instanceof Error) {
        throw new HttpClientException(
          interceptedError.message,
          HttpStatusCode.INTERNAL_SERVER_ERROR,
        );
      }

      throw new HttpClientException(
        "Unknown error",
        HttpStatusCode.INTERNAL_SERVER_ERROR,
        interceptedError,
      );
    }
  }

  public get<T>(url: string, config?: RequestConfig) {
    return this.request<T>(url, { ...config, method: "GET" });
  }
  public post<T>(url: string, config?: RequestConfig) {
    return this.request<T>(url, { ...config, method: "POST" });
  }
  public put<T>(url: string, config?: RequestConfig) {
    return this.request<T>(url, { ...config, method: "PUT" });
  }
  public patch<T>(url: string, config?: RequestConfig) {
    return this.request<T>(url, { ...config, method: "PATCH" });
  }
  public delete<T>(url: string, config?: RequestConfig) {
    return this.request<T>(url, { ...config, method: "DELETE" });
  }

  public async downloadFile(url: string, config?: RequestConfig) {
    const result = await this.get<Blob>(url, {
      ...config,
      responseType: "blob",
    });
    if (result.status === 202) {
      const pendingBody = await result.response.json().catch(() => ({}));
      throw new HttpClientException(
        getErrorMessage(pendingBody),
        result.status,
        pendingBody,
        result.response,
      );
    }

    const contentDisposition = result.headers.get("content-disposition") ?? "";
    const fileName =
      contentDisposition.match(/filename="?([^"]+)"?/)?.[1] ?? "download";
    return { blob: result.data, fileName, headers: result.headers };
  }
}
