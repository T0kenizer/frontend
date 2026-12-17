'use client';

import { Button } from '@components/ui/button';
import ROUTES from '@constants/routes';
import { joinGameOptions } from '@services/games/games.options';
import { readPlayerToken } from '@services/games/games.tokens';
import { useMutation } from '@tanstack/react-query';
import type { GameListItem } from '@tokenizer/shared/types';
import { Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export const useResumeGame = (game: GameListItem) => {
  const router = useRouter();
  const { mutate: join, isPending } = useMutation(joinGameOptions());

  const resume = () => {
    if (isPending) return;
    if (readPlayerToken(game.id)) return router.push(ROUTES.game(game.id));

    join(
      { uuid: game.id, data: {} },
      {
        onSuccess: () => router.push(ROUTES.game(game.id)),
        onError: (error) => toast.error(error.data.message),
      },
    );
  };

  return { resume, isPending };
};

export type GameResumeButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  'onClick' | 'loading' | 'asChild'
> & {
  game: GameListItem;
};

export const GameResumeButton: React.FC<GameResumeButtonProps> = ({
  game,
  variant = 'primary',
  size = 'xs',
  children,
  ...props
}) => {
  const t = useTranslations('Games.actions');
  const { resume, isPending } = useResumeGame(game);

  return (
    <Button
      variant={variant}
      size={size}
      loading={isPending}
      onClick={resume}
      {...props}
    >
      {children ?? (
        <>
          <Play data-icon="inline-start" aria-hidden />
          {t('play')}
        </>
      )}
    </Button>
  );
};
