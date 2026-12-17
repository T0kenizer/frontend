'use client';

import { Tabs, TabsList, TabsThumb, TabsTrigger } from '@components/ui/tabs';
import ROUTES from '@constants/routes';
import { GameListScope } from '@tokenizer/shared/types';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const GAMES_TABS = [
  { scope: GameListScope.Active, href: ROUTES.games.active(), key: 'active' },
  { scope: GameListScope.Ended, href: ROUTES.games.ended(), key: 'ended' },
  { scope: GameListScope.All, href: ROUTES.games(), key: 'all' },
] as const;

export const GamesTabs: React.FC = () => {
  const t = useTranslations('Games');
  const pathname = usePathname();

  const scope =
    GAMES_TABS.find((tab) => pathname === tab.href)?.scope ?? GameListScope.All;

  return (
    <Tabs value={scope}>
      <TabsList variant="pill" aria-label={t('tabsLabel')}>
        <TabsThumb />
        {GAMES_TABS.map((tab) => (
          <TabsTrigger key={tab.scope} value={tab.scope} asChild>
            <Link href={tab.href}>{t(`tabs.${tab.key}`)}</Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};
