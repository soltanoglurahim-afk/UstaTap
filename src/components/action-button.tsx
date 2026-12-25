import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const actionButtonVariants = cva(
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md border-[1.5px] px-5 text-[15px] font-semibold transition-colors focus-visible:outline-[3px] focus-visible:outline-accent focus-visible:outline-offset-2 disabled:cursor-not-allowed [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "border-primary bg-primary text-primary-foreground hover:border-primary-hover hover:bg-primary-hover disabled:border-disabled-bg disabled:bg-disabled-bg disabled:text-disabled-text",
        secondary:
          "border-primary bg-surface text-primary-hover hover:border-primary-hover hover:bg-primary-tint disabled:border-disabled-bg disabled:bg-disabled-bg disabled:text-disabled-text",
        ghost:
          "border-transparent bg-transparent text-foreground hover:bg-primary-tint focus-visible:border-transparent",
        inverse:
          "border-surface bg-surface text-primary-hover hover:bg-primary-tint hover:border-primary-tint",
        outlineInverse:
          "border-surface bg-transparent text-primary-foreground hover:bg-primary-foreground/10",
      },
      fullWidth: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      fullWidth: false,
    },
  },
);

export interface ActionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof actionButtonVariants> {
  asChild?: boolean;
}

export const ActionButton = React.forwardRef<HTMLButtonElement, ActionButtonProps>(
  ({ className, variant, fullWidth, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(actionButtonVariants({ variant, fullWidth }), className)}
        {...props}
      />
    );
  },
);
ActionButton.displayName = "ActionButton";
