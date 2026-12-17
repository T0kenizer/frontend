'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@components/ui/avatar';
import { cn } from '@lib/utils';
import { LIST_GAMES_PLAYERS_PREVIEW } from '@tokenizer/shared/constants/games.constants';
import type { GameListItem } from '@tokenizer/shared/types';
import { useTranslations } from 'next-intl';

export type GamePlayersProps = Omit<
  React.ComponentProps<typeof AvatarGroup>,
  'children'
> & {
  game: GameListItem;
};

export const GamePlayers: React.FC<GamePlayersProps> = ({
  game,
  className,
  ...props
}) => {
  const t = useTranslations('Games.players');
  const shown = game.players.slice(0, LIST_GAMES_PLAYERS_PREVIEW);
  const more = Math.max(game.seatCount - shown.length, 0);
  const names = shown
    .filter((player) => player.claimed)
    .map((player) => player.displayName)
    .join(', ');

  if (!shown.length) {
    return <span className="text-muted-foreground text-xs">—</span>;
  }

  return (
    <AvatarGroup
      role="img"
      aria-label={
        names
          ? t('labelWithNames', {
              count: game.playerCount,
              seats: game.seatCount,
              names,
            })
          : t('label', { count: game.playerCount, seats: game.seatCount })
      }
      className={cn('-space-x-1.5', className)}
      {...props}
    >
      {shown.map((player) => (
        <Avatar
          key={player.id}
          size="sm"
          title={
            player.claimed
              ? player.displayName
              : t('free', { name: player.displayName })
          }
          data-claimed={player.claimed}
          className="data-[claimed=false]:opacity-45"
        >
          {player.avatarUrl && <AvatarImage src={player.avatarUrl} alt="" />}
          <AvatarFallback className="[&>svg]:size-3.5" />
        </Avatar>
      ))}
      {more > 0 && (
        <AvatarGroupCount className="text-[0.625rem] font-semibold tabular-nums">
          +{more}
        </AvatarGroupCount>
      )}
    </AvatarGroup>
  );
};
