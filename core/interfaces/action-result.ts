/** Falha esperada retornada por uma Server Action. */
export type ActionFailure = {
  success: false;
  message: string;
  status?: number;
};

/** Resultado bem-sucedido retornado por uma Server Action. */
export type ActionSuccess<T> = {
  success: true;
  data: T;
};

/** Contrato compartilhado para resultados de mutações em Server Actions. */
export type ActionResult<T> = ActionFailure | ActionSuccess<T>;
