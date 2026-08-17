"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Check, Search, X } from "lucide-react";
import { twMerge } from "tailwind-merge";

import type { CommandOption } from "@/schemas/command-option.schema";
import { Button } from "@/ui/atoms/button";

export type { CommandOption } from "@/schemas/command-option.schema";

interface CommandProps {
  className?: string;
  emptyMessage: string;
  id: string;
  inputPlaceholder: string;
  items: CommandOption[];
  label: string;
  loading?: boolean;
  onInputValueChange: (query: string) => void;
  onValueChange: (option: CommandOption | null) => void;
  value: CommandOption | null;
}

export function Command({
  className,
  emptyMessage,
  id,
  inputPlaceholder,
  items,
  label,
  loading = false,
  onInputValueChange,
  onValueChange,
  value,
}: CommandProps) {
  return (
    <Combobox.Root<CommandOption>
      isItemEqualToValue={(item, selected) => item.value === selected.value}
      items={items}
      itemToStringLabel={(item) => item.label}
      itemToStringValue={(item) => item.value}
      onInputValueChange={onInputValueChange}
      onValueChange={onValueChange}
      value={value}
    >
      <div className={twMerge("relative", className)} data-slot="command">
        <Combobox.InputGroup className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Combobox.Input
            aria-label={label}
            className={twMerge(
              "h-11 w-full truncate rounded-control border border-input bg-app-surface py-0 pl-9 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring",
              value ? "pr-10" : "pr-3",
            )}
            id={id}
            placeholder={inputPlaceholder}
          />
          {value ? (
            <Button
              aria-label={`Remover ${value.label}`}
              className="absolute top-1/2 right-2 -translate-y-1/2 hover:bg-muted"
              onClick={() => onValueChange(null)}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <X aria-hidden="true" className="size-4" />
            </Button>
          ) : null}
        </Combobox.InputGroup>
        <Combobox.Portal>
          <Combobox.Positioner align="start" className="z-[30]" sideOffset={6}>
            <Combobox.Popup
              className="max-h-64 w-[var(--anchor-width)] max-w-[var(--available-width)] overflow-y-auto rounded-control border border-input bg-app-surface p-1 shadow-control transition-[opacity,transform] data-ending-style:translate-y-1 data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0"
              data-slot="command-popup"
            >
              <Combobox.List className="outline-none data-empty:hidden">
                {(item: CommandOption) => (
                  <Combobox.Item
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-control px-3 py-2 text-sm text-foreground outline-none data-[highlighted]:bg-brand/10"
                    key={item.value}
                    value={item}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">
                        {item.label}
                      </span>
                      {item.description ? (
                        <span className="block truncate text-xs text-muted-foreground">
                          {item.description}
                        </span>
                      ) : null}
                    </span>
                    <Combobox.ItemIndicator>
                      <Check aria-hidden="true" className="size-4 text-brand" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
              <Combobox.Empty className="px-3 py-2 text-sm text-muted-foreground">
                {loading ? "Buscando escolas…" : emptyMessage}
              </Combobox.Empty>
              <Combobox.Status className="sr-only">
                {loading ? "Buscando opções." : ""}
              </Combobox.Status>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </div>
    </Combobox.Root>
  );
}
