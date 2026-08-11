import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Consumers associate this reusable atom with its input through htmlFor or nesting.
    <label
      className={twMerge("text-sm font-semibold text-foreground", className)}
      data-slot="label"
      {...props}
    />
  );
}
