'use client';

import { Badge } from '@components/ui/badge';
import { Dot } from '@components/ui/dot';
import { GameSessionStatus } from '@tokenizer/shared/types';
import { useTranslations } from 'next-intl';

const STATUS_VARIANTS: Record<
  GameSessionStatus,
  React.ComponentProps<typeof Badge>['variant']
> = {
  [GameSessionStatus.Lobby]: 'warning',
  [GameSessionStatus.Running]: 'success',
  [GameSessionStatus.Finished]: 'outline',
  [GameSessionStatus.Abandoned]: 'destructive',
};

export type GameStatusBadgeProps = Omit<
  React.ComponentProps<typeof Badge>,
  'variant' | 'children'
> & { status: GameSessionStatus };

export const GameStatusBadge: React.FC<GameStatusBadgeProps> = ({
  status,
  ...props
}) => {
  const t = useTranslations('Games.status');

  return (
    <Badge variant={STATUS_VARIANTS[status]} {...props}>
      <Dot
        size="sm"
        pulse={status === GameSessionStatus.Running}
        data-icon="inline-start"
      />
      {t(status)}
    </Badge>
  );
};
