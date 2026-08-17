import { z } from "zod";

/** Opção selecionável pelos comandos compartilhados da interface. */
export const commandOptionSchema = z.object({
  description: z.string().optional(),
  label: z.string().trim().min(1),
  value: z.string().trim().min(1),
});

export type CommandOption = z.infer<typeof commandOptionSchema>;
