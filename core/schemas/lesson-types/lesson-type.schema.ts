import { z } from "zod";

import { sharedSchema } from "@/core/lib/shared.schema";

export const lessonTypeSchema = sharedSchema.pick({ id: true }).extend({
  idExternal: z.number().int().positive(),
  name: z.string().trim().min(1),
});

export type LessonType = z.infer<typeof lessonTypeSchema>;
