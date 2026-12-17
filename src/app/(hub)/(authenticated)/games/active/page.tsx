import { GamesList } from '@components/games/games-list';
import { GameListScope } from '@tokenizer/shared/types';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('Games.metaTitles');

  return { title: t('ACTIVE') };
};

const Page: React.FC = () => <GamesList scope={GameListScope.Active} />;

export default Page;
