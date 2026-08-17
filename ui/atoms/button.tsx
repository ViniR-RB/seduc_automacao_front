import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { tv, type VariantProps } from "tailwind-variants";

export const buttonVariants = tv({
  base: "inline-flex cursor-pointer items-center justify-center rounded-control font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-70",
  variants: {
    variant: {
      primary: "bg-brand text-on-brand shadow-control hover:bg-brand-hover",
      secondary: "border border-input bg-app-surface text-foreground",
      ghost: "text-muted-foreground hover:text-foreground",
    },
    size: {
      sm: "h-8 px-3 text-sm",
      md: "h-10 px-4 text-sm",
      lg: "h-12 px-5 text-sm",
      "icon-sm": "size-8",
      icon: "size-10",
      "icon-lg": "size-12",
    },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

export interface ButtonProps
  extends ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {}

export function Button({
  children,
  className,
  size,
  type = "button",
  variant,
  ...props
}: ButtonProps) {
  return (
    <button
      className={twMerge(buttonVariants({ size, variant }), className)}
      data-slot="button"
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
