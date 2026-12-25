import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

interface AppDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children?: ReactNode;
  footer: ReactNode;
}

export function AppDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
}: AppDialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className="fixed bottom-0 left-1/2 z-50 max-h-[88dvh] w-full max-w-lg -translate-x-1/2 overflow-y-auto rounded-t-2xl border border-border bg-surface p-6 pb-[calc(24px+env(safe-area-inset-bottom))] shadow-card focus:outline-hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:rounded-2xl">
          <div
            className="mx-auto mb-4 h-1 w-9 rounded-full bg-border sm:hidden"
            aria-hidden="true"
          />
          <DialogPrimitive.Close
            className="absolute right-3 top-3 grid size-11 place-items-center rounded-lg text-muted-foreground hover:bg-primary-tint focus-visible:outline-[3px] focus-visible:outline-accent focus-visible:outline-offset-2"
            aria-label="Dialoqu bağla"
          >
            <X className="size-5" aria-hidden="true" />
          </DialogPrimitive.Close>
          <DialogPrimitive.Title className="pr-10 font-heading text-xl font-semibold leading-7 text-foreground">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="mt-2 text-base leading-6 text-muted-foreground">
            {description}
          </DialogPrimitive.Description>
          {children}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            {footer}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
