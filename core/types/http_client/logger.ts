export interface HttpLogger {
  debug?: (message: string, context?: Record<string, unknown>) => void;
  error?: (message: string, context?: Record<string, unknown>) => void;
}

export interface HttpLoggingOptions {
  request?: boolean;
  response?: boolean;
  error?: boolean;
}
