import "server-only";

import HttpClientException from "@/core/exceptions/http-client.exception";

export type ActionFailure = {
  success: false;
  message: string;
  status?: number;
};
export type ActionSuccess<T> = { success: true; data: T };
export type ActionResult<T> = ActionSuccess<T> | ActionFailure;

export function failureFrom(error: unknown): ActionFailure {
  if (error instanceof HttpClientException) {
    return { success: false, message: error.message, status: error.statusCode };
  }

  return {
    success: false,
    message: "Não foi possível concluir a solicitação.",
  };
}
