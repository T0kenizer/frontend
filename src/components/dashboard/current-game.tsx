'use client';

import { GameResumeButton } from '@components/games/game-resume-button';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { ChipsGroup } from '@components/ui/chips-group';
import { Dot } from '@components/ui/dot';
import { Skeleton } from '@components/ui/skeleton';
import { cn } from '@lib/utils';
import { type GameListItem, GameSessionStatus } from '@tokenizer/shared/types';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

const CURRENT_GAME_CHIPS = [50, 100, 500, '1k'] as const;

export type CurrentGameProps = Omit<
  React.ComponentProps<typeof Card>,
  'children' | 'variant' | 'rim'
> & {
  game: GameListItem;
};

export const CurrentGame: React.FC<CurrentGameProps> = ({
  game,
  className,
  ...props
}) => {
  const t = useTranslations('Dashboard.current');
  const tRole = useTranslations('Games.role');
  const isRunning = game.status === GameSessionStatus.Running;

  return (
    <Card
      variant="chip"
      rim={5}
      className={cn(
        'from-felt to-felt-deep text-white-95 gap-3.5 bg-linear-150 pt-4.5 pb-5',
        '[--chip-rim-dash:12px] [--chip-rim-gap:12px]',
        'before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-[radial-gradient(circle_at_85%_110%,var(--on-media-film),transparent_50%)]',
        className,
      )}
      {...props}
    >
      <CardHeader className="px-5">
        <CardTitle className="text-[0.9375rem] font-bold">
          {t('title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5">
        <span className="text-on-media-muted-foreground inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-wider uppercase">
          <Dot pulse={isRunning} className="text-white-95" />
          {t(`status.${isRunning ? 'RUNNING' : 'LOBBY'}`)}
        </span>
        <p className="font-heading mt-2.5 truncate text-lg font-extrabold tracking-tight">
          {game.name}
        </p>
        <p className="text-on-media-muted-foreground text-[0.8125rem]">
          {t('players', { count: game.playerCount, seats: game.seatCount })} ·{' '}
          {game.owned ? tRole('owner') : tRole('player')}
        </p>
        <ChipsGroup
          denominations={CURRENT_GAME_CHIPS}
          size={48}
          className="my-4"
        />
        <GameResumeButton
          game={game}
          variant="felt-inverse"
          size="lg"
          className="w-full"
        >
          {t('resume')}
          <ArrowRight data-icon="inline-end" aria-hidden />
        </GameResumeButton>
      </CardContent>
    </Card>
  );
};

export const CurrentGameSkeleton: React.FC<{ className?: string }> = ({
  className,
}) => <Skeleton className={cn('h-72 rounded-xl', className)} />;
