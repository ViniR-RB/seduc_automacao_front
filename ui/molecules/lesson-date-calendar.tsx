"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/ui/atoms/button";

interface LessonDateCalendarProps {
  allowedDayOfWeekIds: number[];
  id: string;
  onValueChange: (value: string) => void;
  value: string;
}

const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTH_FORMATTER = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const FULL_DATE_FORMATTER = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "full",
  timeZone: "UTC",
});

export function LessonDateCalendar({
  allowedDayOfWeekIds,
  id,
  onValueChange,
  value,
}: LessonDateCalendarProps) {
  const initialDate = value ? parseDate(value) : new Date();
  const [displayedMonth, setDisplayedMonth] = useState(
    toMonthStart(initialDate),
  );
  const allowedWeekdays = useMemo(
    () => new Set(allowedDayOfWeekIds),
    [allowedDayOfWeekIds],
  );

  useEffect(() => {
    if (value) setDisplayedMonth(toMonthStart(parseDate(value)));
  }, [value]);

  const days = getCalendarDays(displayedMonth);

  return (
    <fieldset
      className="rounded-[14px] border border-input bg-background p-4"
      data-slot="lesson-date-calendar"
    >
      <legend className="sr-only">Selecione a data da aula</legend>
      <header className="flex items-center justify-between gap-3">
        <Button
          aria-label="Mês anterior"
          onClick={() => setDisplayedMonth((month) => shiftMonth(month, -1))}
          size="icon-sm"
          variant="ghost"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </Button>
        <h3
          className="font-display text-base font-extrabold capitalize text-foreground"
          id={`${id}-title`}
        >
          {MONTH_FORMATTER.format(displayedMonth)}
        </h3>
        <Button
          aria-label="Próximo mês"
          onClick={() => setDisplayedMonth((month) => shiftMonth(month, 1))}
          size="icon-sm"
          variant="ghost"
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </header>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs">
        {WEEKDAY_LABELS.map((label) => (
          <span className="py-1 font-bold text-muted-foreground" key={label}>
            {label}
          </span>
        ))}
        {days.map((day) => {
          if (typeof day === "string") {
            return <span aria-hidden="true" key={day} />;
          }

          const dateValue = formatDateValue(day);
          const dayOfWeekId = day.getUTCDay() || 7;
          const isAvailable = allowedWeekdays.has(dayOfWeekId);
          const isSelected = value === dateValue;

          return (
            <Button
              aria-label={FULL_DATE_FORMATTER.format(day)}
              aria-pressed={isSelected}
              className={
                isSelected
                  ? "bg-brand text-on-brand hover:bg-brand-hover"
                  : isAvailable
                    ? "border border-brand/30 bg-brand/10 font-extrabold text-brand shadow-sm hover:bg-brand hover:text-on-brand"
                    : "text-muted-foreground"
              }
              disabled={!isAvailable}
              key={dateValue}
              onClick={() => onValueChange(dateValue)}
              size="icon-sm"
              title={
                isAvailable
                  ? "Data disponível para cadastrar aula"
                  : "Data indisponível para os horários cadastrados"
              }
              variant="ghost"
            >
              {day.getUTCDate()}
            </Button>
          );
        })}
      </div>

      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Dias em verde estão disponíveis para cadastrar aula. Os demais ficam
        bloqueados conforme os horários cadastrados.
      </p>
    </fieldset>
  );
}

function getCalendarDays(month: Date): Array<Date | string> {
  const firstDay = new Date(
    Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), 1),
  );
  const daysInMonth = new Date(
    Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const days: Array<Date | string> = Array.from(
    { length: firstDay.getUTCDay() },
    (_, index) => `empty-${month.toISOString()}-${index}`,
  );

  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push(
      new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), day)),
    );
  }

  return days;
}

function formatDateValue(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseDate(value: string) {
  return new Date(`${value}T00:00:00Z`);
}

function shiftMonth(month: Date, amount: number) {
  return new Date(
    Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + amount, 1),
  );
}

function toMonthStart(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}
