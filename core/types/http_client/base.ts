export type HttpResponseDataType =
  | "arrayBuffer"
  | "blob"
  | "formData"
  | "json"
  | "response"
  | "stream"
  | "text";

export interface NextFetchConfig {
  revalidate?: number | false;
  tags?: string[];
}

/** Opções nativas do fetch acrescidas dos recursos do cliente HTTP. */
export interface RequestConfig extends Omit<RequestInit, "headers" | "next"> {
  headers?: HeadersInit;
  next?: NextFetchConfig;
  responseType?: HttpResponseDataType;
  extra?: Record<string, unknown>;
}

export interface HttpRequestConfig extends RequestConfig {
  url: string;
}

export interface ResponseType<T> {
  data: T;
  status: number;
  statusText: string;
  headers: Headers;
  config: HttpRequestConfig;
  response: Response;
}
