import { z } from "zod";

/** Campos compartilhados pelas entidades persistidas. */
export const sharedSchema = z.object({
  id: z.string().uuid(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Shared = z.infer<typeof sharedSchema>;
