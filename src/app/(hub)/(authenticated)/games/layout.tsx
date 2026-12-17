import { GamesQuota } from '@components/games/games-list';
import { GamesTabs } from '@components/games/games-tabs';
import { Container } from '@components/layout/container';
import { Main } from '@components/layout/main';
import { getTranslations } from 'next-intl/server';

const GamesLayout: React.FC<React.PropsWithChildren> = async ({ children }) => {
  const t = await getTranslations('Games');

  return (
    <Main>
      <Container className="space-y-6">
        <div className="space-y-0.5">
          <h1 className="font-heading text-foreground text-3xl font-extrabold tracking-tight">
            {t('title')}
          </h1>
          <p className="text-muted-foreground text-sm">{t('description')}</p>
        </div>
        <GamesQuota />
        <GamesTabs />
        {children}
      </Container>
    </Main>
  );
};

export default GamesLayout;
