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
import { Card } from '@components/ui/card';
import {
  createDataTableColumnHelper,
  DataTable,
} from '@components/ui/data-table';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@components/ui/empty';
import { OffsetPagination } from '@components/ui/pagination';
import { Progress } from '@components/ui/progress';
import { Skeleton } from '@components/ui/skeleton';
import { TableRow } from '@components/ui/table';
import ROUTES from '@constants/routes';
import { cn } from '@lib/utils';
import { listMyGamesOptions } from '@services/games/games.options';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  LIST_GAMES_DEFAULT_LIMIT,
  LIST_GAMES_DEFAULT_SORT,
} from '@tokenizer/shared/constants/games.constants';
import {
  type ActiveGamesQuota,
  type GameListItem,
  GameListScope,
  GameListSortField,
  type ListSort,
  SortOrder,
} from '@tokenizer/shared/types';
import { CircleDot, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useMemo, useState } from 'react';

const defaultSortFor = (scope: GameListScope): ListSort<GameListSortField> =>
  scope === GameListScope.Ended
    ? { sort: GameListSortField.ClosedAt, order: SortOrder.Desc }
    : LIST_GAMES_DEFAULT_SORT;

const column = createDataTableColumnHelper<GameListItem>();

const useGameColumns = (scope: GameListScope) => {
  const t = useTranslations('Games.columns');

  return useMemo(
    () =>
      column.columns([
        column.accessor('name', {
          header: t('name'),
          enableSorting: true,
          cell: ({ row }) => (
            <div className="flex items-center gap-2">
              <span className="font-medium">{row.original.name}</span>
              <GameRoleBadge owned={row.original.owned} />
            </div>
          ),
          meta: { skeleton: <Skeleton className="h-3.5 w-32" /> },
        }),
        column.accessor('status', {
          header: t('status'),
          enableSorting: true,
          cell: ({ getValue }) => <GameStatusBadge status={getValue()} />,
          meta: { skeleton: <Skeleton className="h-5 w-16 rounded-full" /> },
        }),
        column.accessor('playerCount', {
          header: t('players'),
          cell: ({ row }) => <GamePlayers game={row.original} />,
          meta: {
            skeleton: <Skeleton className="h-6 w-20 rounded-full" />,
          },
        }),
        scope === GameListScope.Ended
          ? column.accessor('closedAt', {
              header: t('endedAt'),
              enableSorting: true,
              sortDescFirst: true,
              cell: ({ getValue }) => {
                const value = getValue();
                return value ? <GameDate value={value} /> : '—';
              },
              meta: {
                cellClassName: 'text-muted-foreground font-light',
                skeleton: <Skeleton className="h-3.5 w-28" />,
              },
            })
          : column.accessor('lastActivityAt', {
              header: t('lastPlayed'),
              enableSorting: true,
              sortDescFirst: true,
              cell: ({ getValue }) => <GameDate value={getValue()} />,
              meta: {
                cellClassName: 'text-muted-foreground font-light',
                skeleton: <Skeleton className="h-3.5 w-28" />,
              },
            }),
        column.display({
          id: 'actions',
          header: () => <span className="sr-only">{t('actions')}</span>,
          cell: () => <GameActionsMenu />,
          meta: {
            headerClassName: 'w-px',
            cellClassName: 'w-px py-1 text-right',
            skeleton: <Skeleton className="ml-auto size-7 rounded-md" />,
          },
        }),
      ]),
    [t, scope],
  );
};

const QuotaCard: React.FC<{ quota: Optional<ActiveGamesQuota> }> = ({
  quota,
}) => {
  const t = useTranslations('Games.quota');
  const isFull = !!quota && quota.max !== null && quota.count >= quota.max;

  return (
    <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-medium">
          {!quota || quota.max === null ? (
            <Skeleton className="h-4 w-40" />
          ) : (
            t('used', { count: quota.count, max: quota.max })
          )}
        </p>
        {quota && quota.max !== null && (
          <Progress
            value={Math.min(100, (quota.count / Math.max(quota.max, 1)) * 100)}
            aria-label={t('used', { count: quota.count, max: quota.max })}
            className={cn(
              'h-2 max-w-sm',
              isFull && '[&>[data-slot=progress-indicator]]:bg-warning',
            )}
          />
        )}
        {isFull && <p className="text-muted-foreground text-xs">{t('full')}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {isFull ? (
          <>
            <Button variant="secondary" disabled>
              <Plus data-icon="inline-start" aria-hidden />
              {t('create')}
            </Button>
            <Button variant="gold" asChild>
              <Link href={ROUTES.pricing()}>{t('upgrade')}</Link>
            </Button>
          </>
        ) : (
          <Button variant="primary" asChild>
            <Link href={ROUTES.game.new()}>
              <Plus data-icon="inline-start" aria-hidden />
              {t('create')}
            </Link>
          </Button>
        )}
      </div>
    </Card>
  );
};

const EMPTY_KEYS = {
  [GameListScope.Active]: 'active',
  [GameListScope.Ended]: 'ended',
  [GameListScope.All]: 'all',
} as const;

const GamesEmpty: React.FC<{ scope: GameListScope }> = ({ scope }) => {
  const t = useTranslations('Games.empty');
  const key = EMPTY_KEYS[scope];

  return (
    <Empty className="pt-6 pb-2">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CircleDot />
        </EmptyMedia>
        <EmptyTitle className="font-semibold">{t(`${key}Title`)}</EmptyTitle>
        <EmptyDescription className="text-xs font-light">
          {t(`${key}Description`)}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
};

export const GamesQuota: React.FC = () => {
  const { data } = useQuery(listMyGamesOptions());
  if (data?.activeGames.max === null) return null;

  return <QuotaCard quota={data?.activeGames} />;
};

export const GamesList: React.FC<{ scope: GameListScope }> = ({ scope }) => {
  const t = useTranslations('Games');
  const [offset, setOffset] = useState(0);
  const [sorting, setSorting] = useState(() => defaultSortFor(scope));
  const columns = useGameColumns(scope);
  const {
    data: games,
    isPending,
    isError,
    isPlaceholderData,
    refetch,
    isRefetching,
  } = useQuery({
    ...listMyGamesOptions({ scope, offset, ...sorting }),
    placeholderData: keepPreviousData,
  });

  const handleSortingChange = (next: ListSort<GameListSortField>) => {
    setSorting(next);
    setOffset(0);
  };

  if (isError) {
    return (
      <div className="flex flex-wrap items-center gap-3 py-3.5">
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

  if (!isPending && !games.total) return <GamesEmpty scope={scope} />;

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={games?.items}
        getRowId={(game) => game.id}
        loading={isPending}
        aria-label={isPending ? t('loading') : undefined}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        renderRow={(game, props) => (
          <GameActions game={game}>
            {(actions) => (
              <TableRow
                {...props}
                {...gameRowProps(actions)}
                className={cn(
                  props.className,
                  'data-[state=open]:bg-muted/50 aria-busy:opacity-60 data-clickable:cursor-pointer',
                )}
              />
            )}
          </GameActions>
        )}
      />
      {games && (
        <OffsetPagination
          offset={offset}
          limit={LIST_GAMES_DEFAULT_LIMIT}
          total={games.total}
          onOffsetChange={setOffset}
          disabled={isPlaceholderData}
        />
      )}
    </div>
  );
};
