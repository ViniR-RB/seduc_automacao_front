export default class HttpClientException extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly data?: unknown,
    public readonly response?: Response,
  ) {
    super(message);
    this.name = "HttpClientException";
  }
}
