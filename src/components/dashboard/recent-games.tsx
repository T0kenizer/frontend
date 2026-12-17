'use client';

import {
  GameActions,
  GameActionsMenu,
  gameRowProps,
} from '@components/games/game-actions';
import { GameDate } from '@components/games/game-date';
import { GamePlayers } from '@components/games/game-players';
import { GameRoleBadge } from '@components/games/game-role-badge';
import { GameStatusBadge } from '@components/games/game-status-badge';
import { Button } from '@components/ui/button';
import { Card, CardAction, CardHeader, CardTitle } from '@components/ui/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@components/ui/empty';
import { Skeleton } from '@components/ui/skeleton';
import ROUTES from '@constants/routes';
import { cn } from '@lib/utils';
import { listMyGamesOptions } from '@services/games/games.options';
import { useQuery } from '@tanstack/react-query';
import { type GameListItem, GameListScope } from '@tokenizer/shared/types';
import { ArrowRight, CircleDot } from 'lucide-react';
import { type DateTimeFormatOptions, useTranslations } from 'next-intl';
import Link from 'next/link';

const RECENT_GAMES_LIMIT = 4;

const SHORT_DATE = {
  day: 'numeric',
  month: 'short',
} as const satisfies DateTimeFormatOptions;

const ROW_CLASS_NAME =
  'col-span-full grid min-h-15 grid-cols-subgrid items-center gap-x-4 border-t px-5 py-3';

const RecentGameRow: React.FC<{ game: GameListItem }> = ({ game }) => {
  return (
    <GameActions game={game}>
      {(actions) => (
        <li
          {...gameRowProps(actions)}
          className={cn(
            ROW_CLASS_NAME,
            'data-clickable:hover:bg-surface-2 data-[state=open]:bg-surface-2 transition-colors aria-busy:opacity-60 data-clickable:cursor-pointer',
          )}
        >
          <div className="min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <p className="truncate text-sm font-semibold">{game.name}</p>
              <GameRoleBadge owned={game.owned} />
            </div>
            <div className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs whitespace-nowrap">
              <GameStatusBadge status={game.status} size="sm" />
              <GameDate
                value={game.closedAt ?? game.lastActivityAt}
                options={SHORT_DATE}
              />
            </div>
          </div>
          <GamePlayers
            game={game}
            className="*:data-[slot=avatar]:ring-card *:data-[slot=avatar-group-count]:ring-card hidden sm:flex"
          />
          <div className="flex w-7 justify-end">
            <GameActionsMenu />
          </div>
        </li>
      )}
    </GameActions>
  );
};

const RecentGameRowSkeleton: React.FC = () => (
  <li className={ROW_CLASS_NAME}>
    <div className="space-y-1.5">
      <Skeleton className="h-3.5 w-36" />
      <Skeleton className="h-3 w-28" />
    </div>
    <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
    <span className="w-7" />
  </li>
);

const RecentGamesBody: React.FC = () => {
  const t = useTranslations('Games');
  const {
    data: games,
    isPending,
    isError,
    refetch,
    isRefetching,
  } = useQuery(
    listMyGamesOptions({
      scope: GameListScope.All,
      limit: RECENT_GAMES_LIMIT,
    }),
  );

  if (isError) {
    return (
      <div className="flex flex-wrap items-center gap-3 border-t px-5 py-3.5">
        <p className="text-destructive text-sm">{t('loadError')}</p>
        <Button
          variant="ghost"
          size="sm"
          loading={isRefetching}
          onClick={() => refetch()}
        >
          {t('retry')}
        </Button>
      </div>
    );
  }

  if (!isPending && !games.items.length) {
    return (
      <Empty className="border-t pt-6 pb-8">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CircleDot />
          </EmptyMedia>
          <EmptyTitle className="font-semibold">
            {t('empty.allTitle')}
          </EmptyTitle>
          <EmptyDescription className="text-xs font-light">
            {t('empty.allDescription')}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <ul
      aria-busy={isPending || undefined}
      aria-label={isPending ? t('loading') : undefined}
      className="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_auto_auto]"
    >
      {isPending
        ? Array.from({ length: RECENT_GAMES_LIMIT }, (_, index) => (
            <RecentGameRowSkeleton key={index} />
          ))
        : games.items.map((game) => (
            <RecentGameRow key={game.id} game={game} />
          ))}
    </ul>
  );
};

export type RecentGamesProps = Omit<
  React.ComponentProps<typeof Card>,
  'children'
>;

export const RecentGames: React.FC<RecentGamesProps> = ({
  className,
  ...props
}) => {
  const t = useTranslations('Dashboard.recent');

  return (
    <Card
      className={cn('gap-3.5 overflow-hidden pt-4.5 pb-0', className)}
      {...props}
    >
      <CardHeader className="items-center px-5">
        <CardTitle className="text-[0.9375rem] font-bold">
          {t('title')}
        </CardTitle>
        <CardAction className="self-center">
          <Button
            variant="link"
            size="sm"
            className="h-auto px-0 font-semibold"
            asChild
          >
            <Link href={ROUTES.games()}>
              {t('history')}
              <ArrowRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <RecentGamesBody />
    </Card>
  );
};
