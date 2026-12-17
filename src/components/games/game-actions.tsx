'use client';

import { useResumeGame } from '@components/games/game-resume-button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@components/ui/alert-dialog';
import { Button } from '@components/ui/button';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@components/ui/context-menu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@components/ui/dropdown-menu';
import { abandonGameOptions } from '@services/games/games.options';
import { useMutation } from '@tanstack/react-query';
import { type GameListItem, GameSessionStatus } from '@tokenizer/shared/types';
import { EllipsisVertical, Flag, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { createContext, useContext, useState } from 'react';
import { toast } from 'sonner';

export const isGamePlayable = (game: GameListItem) =>
  game.status === GameSessionStatus.Lobby ||
  game.status === GameSessionStatus.Running;

interface GameActionsValue {
  game: GameListItem;
  canPlay: boolean;
  canAbandon: boolean;
  hasActions: boolean;
  play: () => void;
  isPlaying: boolean;
  requestAbandon: () => void;
}

const GameActionsContext = createContext<Nullable<GameActionsValue>>(null);

const useGameActions = (): GameActionsValue => {
  const value = useContext(GameActionsContext);
  if (!value) throw new Error('Game actions must sit inside <GameActions>');

  return value;
};

const AbandonDialog: React.FC<{
  game: GameListItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}> = ({ game, open, onOpenChange }) => {
  const t = useTranslations('Games.abandon');
  const { mutate: abandon, isPending } = useMutation(abandonGameOptions());

  const handleConfirm = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (isPending) return;

    abandon(game.id, {
      onSuccess: () => {
        onOpenChange(false);
        toast.success(t('success', { name: game.name }));
      },
      onError: (error) => toast.error(error.data.message),
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('title', { name: game.name })}</AlertDialogTitle>
          <AlertDialogDescription>{t('description')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            {t('keep')}
          </AlertDialogCancel>
          <AlertDialogAction
            variant="danger"
            disabled={isPending}
            onClick={handleConfirm}
          >
            {t('confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const GameActionItems: React.FC<{
  Item: typeof DropdownMenuItem | typeof ContextMenuItem;
  Separator: typeof DropdownMenuSeparator | typeof ContextMenuSeparator;
}> = ({ Item, Separator }) => {
  const t = useTranslations('Games');
  const { canPlay, canAbandon, play, requestAbandon } = useGameActions();

  return (
    <>
      {canPlay && (
        <Item onSelect={play}>
          <Play aria-hidden />
          {t('actions.play')}
        </Item>
      )}
      {canPlay && canAbandon && <Separator />}
      {canAbandon && (
        <Item variant="destructive" onSelect={requestAbandon}>
          <Flag aria-hidden />
          {t('abandon.trigger')}
        </Item>
      )}
    </>
  );
};

export type GameActionsProps = {
  game: GameListItem;
  children: (actions: GameActionsValue) => React.ReactElement;
};

export const GameActions: React.FC<GameActionsProps> = ({ game, children }) => {
  const [abandonOpen, setAbandonOpen] = useState(false);
  const { resume, isPending } = useResumeGame(game);
  const canPlay = isGamePlayable(game);
  const canAbandon = canPlay && game.owned;

  const value: GameActionsValue = {
    game,
    canPlay,
    canAbandon,
    hasActions: canPlay || canAbandon,
    play: resume,
    isPlaying: isPending,
    requestAbandon: () => setAbandonOpen(true),
  };

  return (
    <GameActionsContext.Provider value={value}>
      <ContextMenu modal={false}>
        <ContextMenuTrigger asChild disabled={!value.hasActions}>
          {children(value)}
        </ContextMenuTrigger>
        <ContextMenuContent>
          <GameActionItems
            Item={ContextMenuItem}
            Separator={ContextMenuSeparator}
          />
        </ContextMenuContent>
      </ContextMenu>
      {canAbandon && (
        <AbandonDialog
          game={game}
          open={abandonOpen}
          onOpenChange={setAbandonOpen}
        />
      )}
    </GameActionsContext.Provider>
  );
};

export const GameActionsMenu: React.FC = () => {
  const t = useTranslations('Games.actions');
  const { game, hasActions } = useGameActions();
  if (!hasActions) return null;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t('menu', { name: game.name })}
          onClick={(event) => event.stopPropagation()}
        >
          <EllipsisVertical aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-auto"
        onClick={(event) => event.stopPropagation()}
      >
        <GameActionItems
          Item={DropdownMenuItem}
          Separator={DropdownMenuSeparator}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const gameRowProps = ({
  canPlay,
  play,
  isPlaying,
}: GameActionsValue): React.HTMLAttributes<HTMLElement> & {
  'data-clickable'?: boolean;
} =>
  canPlay
    ? {
        'data-clickable': true,
        'aria-busy': isPlaying || undefined,
        onClick: (event) => {
          if ((event.target as Element).closest('button, a, [role=menuitem]'))
            return;
          play();
        },
      }
    : {};
