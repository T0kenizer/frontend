import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@lib/utils';

export const dotVariants = cva(
  'relative inline-flex shrink-0 rounded-full bg-current before:absolute before:inset-0 before:rounded-full before:bg-current before:opacity-75',
  {
    variants: {
      variant: {
        current: 'text-current',
        success: 'text-success',
        warning: 'text-warning',
        destructive: 'text-destructive',
        primary: 'text-primary',
      },
      size: {
        sm: 'size-1.5',
        default: 'size-2',
        lg: 'size-2.5',
      },
      pulse: {
        false: 'before:hidden',
        true: 'motion-safe:before:animate-ping',
      },
    },
    defaultVariants: {
      variant: 'current',
      size: 'default',
      pulse: false,
    },
  },
);

export interface DotProps
  extends React.ComponentProps<'span'>, VariantProps<typeof dotVariants> {}

export const Dot: React.FC<DotProps> = ({
  className,
  variant,
  size,
  pulse,
  ...props
}) => (
  <span
    data-slot="dot"
    data-pulse={pulse || undefined}
    aria-hidden
    className={cn(dotVariants({ variant, size, pulse }), className)}
    {...props}
  />
);
