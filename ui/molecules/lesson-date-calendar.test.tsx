import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LessonDateCalendar } from "./lesson-date-calendar";

const TUESDAY_AUGUST_4_2026 = /terça-feira, 4 de agosto de 2026/i;

describe("LessonDateCalendar", () => {
  it("destaca e habilita somente os dias configurados nos horários", () => {
    render(
      <LessonDateCalendar
        allowedDayOfWeekIds={[1]}
        id="lesson-date"
        onValueChange={vi.fn()}
        value="2026-08-03"
      />,
    );

    const monday = screen.getByRole("button", {
      name: /segunda-feira, 10 de agosto de 2026/i,
    });
    const tuesday = screen.getByRole("button", {
      name: TUESDAY_AUGUST_4_2026,
    });

    expect((monday as HTMLButtonElement).disabled).toBe(false);
    expect(monday.className).toContain("bg-brand/10");
    expect((tuesday as HTMLButtonElement).disabled).toBe(true);
  });

  it("informa a data selecionada apenas para um dia disponível", () => {
    const onValueChange = vi.fn();

    render(
      <LessonDateCalendar
        allowedDayOfWeekIds={[1]}
        id="lesson-date"
        onValueChange={onValueChange}
        value="2026-08-03"
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /segunda-feira, 10 de agosto de 2026/i,
      }),
    );

    expect(onValueChange).toHaveBeenCalledWith("2026-08-10");
  });
});
