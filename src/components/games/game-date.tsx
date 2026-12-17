'use client';

import { type DateTimeFormatOptions, useFormatter } from 'next-intl';

const DEFAULT_FORMAT = {
  dateStyle: 'medium',
  timeStyle: 'short',
} as const satisfies DateTimeFormatOptions;

export type GameDateProps = Omit<
  React.ComponentProps<'time'>,
  'children' | 'dateTime'
> & {
  value: Date | string;
  options?: DateTimeFormatOptions;
};

export const GameDate: React.FC<GameDateProps> = ({
  value,
  options = DEFAULT_FORMAT,
  ...props
}) => {
  const format = useFormatter();
  const date = new Date(value);

  return (
    <time dateTime={date.toISOString()} {...props}>
      {format.dateTime(date, options)}
    </time>
  );
};
