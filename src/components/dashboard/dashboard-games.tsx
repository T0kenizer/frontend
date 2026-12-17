'use client';

import {
  CurrentGame,
  CurrentGameSkeleton,
} from '@components/dashboard/current-game';
import { RecentGames } from '@components/dashboard/recent-games';
import { cn } from '@lib/utils';
import { listMyGamesOptions } from '@services/games/games.options';
import { useQuery } from '@tanstack/react-query';
import { GameListScope } from '@tokenizer/shared/types';

export const DashboardGames: React.FC = () => {
  const { data, isPending } = useQuery(
    listMyGamesOptions({ scope: GameListScope.Active, limit: 1 }),
  );
  const current = data?.items[0];
  const hasAside = isPending || !!current;

  return (
    <div
      className={cn(
        'grid items-start gap-5',
        hasAside && 'lg:grid-cols-[1.6fr_1fr]',
      )}
    >
      {isPending ? (
        <CurrentGameSkeleton className="lg:order-last" />
      ) : (
        current && <CurrentGame game={current} className="lg:order-last" />
      )}
      <RecentGames />
    </div>
  );
};
