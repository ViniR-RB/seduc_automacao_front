import "server-only";

import HttpClientException from "@/exceptions/http-client.exception";
import type { ActionFailure } from "@/interfaces/action-result";

/** Converte erros de infraestrutura no contrato de falha das Server Actions. */
export function failureFrom(error: unknown): ActionFailure {
  if (error instanceof HttpClientException) {
    return {
      success: false,
      message: error.message,
      status: error.statusCode,
    };
  }

  return {
    success: false,
    message: "Não foi possível concluir a solicitação.",
  };
}
