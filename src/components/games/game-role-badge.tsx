'use client';

import { Badge } from '@components/ui/badge';
import { useTranslations } from 'next-intl';

export type GameRoleBadgeProps = Omit<
  React.ComponentProps<typeof Badge>,
  'variant' | 'children'
> & {
  owned: boolean;
};

export const GameRoleBadge: React.FC<GameRoleBadgeProps> = ({
  owned,
  size = 'sm',
  ...props
}) => {
  const t = useTranslations('Games.role');

  return (
    <Badge variant="outline" size={size} {...props}>
      {owned ? t('owner') : t('player')}
    </Badge>
  );
};
