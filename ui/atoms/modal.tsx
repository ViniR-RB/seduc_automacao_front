import { Dialog } from "@base-ui/react/dialog";
import type { ComponentProps, ReactNode } from "react";
import { twMerge } from "tailwind-merge";

interface ModalProps {
  children: ReactNode;
  className?: string;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

export function Modal({ children, className, onOpenChange, open }: ModalProps) {
  return (
    <Dialog.Root onOpenChange={onOpenChange} open={open}>
      <Dialog.Portal>
        <Dialog.Backdrop
          className="fixed inset-0 z-10 bg-institutional/45 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0"
          data-slot="modal-backdrop"
        />
        <Dialog.Viewport className="fixed inset-0 z-10 flex items-center justify-center p-4">
          <Dialog.Popup
            className={twMerge(
              "max-h-[calc(100svh-2rem)] w-full max-w-lg overflow-y-auto rounded-[18px] bg-app-surface shadow-control transition-[opacity,transform] data-ending-style:translate-y-1 data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0",
              className,
            )}
            data-slot="modal"
          >
            {children}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface ModalTitleProps
  extends Omit<ComponentProps<typeof Dialog.Title>, "className"> {
  className?: string;
}

export function ModalTitle({ className, ...props }: ModalTitleProps) {
  return (
    <Dialog.Title
      className={twMerge(
        "font-display text-2xl font-extrabold text-foreground",
        className,
      )}
      data-slot="modal-title"
      {...props}
    />
  );
}

interface ModalDescriptionProps
  extends Omit<ComponentProps<typeof Dialog.Description>, "className"> {
  className?: string;
}

export function ModalDescription({
  className,
  ...props
}: ModalDescriptionProps) {
  return (
    <Dialog.Description
      className={twMerge("mt-1 text-sm text-muted-foreground", className)}
      data-slot="modal-description"
      {...props}
    />
  );
}
