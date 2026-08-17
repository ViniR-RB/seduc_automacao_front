"use server";

import { updateTag } from "next/cache";

import { failureFrom } from "@/actions/_shared";
import { apiHttpClient } from "@/config/http-client";
import type { ActionResult } from "@/interfaces/action-result";
import type { ClassSubjectSchedulePayload } from "@/schemas/class-subject-schedules/class-subject-schedule.schema";

export async function createClassSubjectScheduleAction(
  input: ClassSubjectSchedulePayload,
): Promise<ActionResult<null>> {
  try {
    await apiHttpClient.auth.post<null>("/api/class-subject-schedules", {
      body: JSON.stringify(input),
      headers: { "Content-Type": "application/json" },
    });

    updateTag("class-subjects");
    updateTag("class-subject-schedules");
    return { success: true, data: null };
  } catch (error) {
    return failureFrom(error);
  }
}
