import { LandingSection } from '@constants/landing';
import type { LegalDocument } from '@constants/legal';
import { REDIRECT_URL_PARAM } from '@lib/redirect-url';
import { offerSlug } from '@services/offers/offers.utils';
import { Offer } from '@tokenizer/shared/types';
import { buildGameJoinPath } from '@tokenizer/shared/utils/games.utils';

const withRedirectUrl = (path: string, redirectUrl?: string) =>
  redirectUrl
    ? `${path}?${REDIRECT_URL_PARAM}=${encodeURIComponent(redirectUrl)}`
    : path;

const AUTH_ROUTES = {
  signIn: (redirectUrl?: string) => withRedirectUrl('/signin', redirectUrl),
  signUp: (redirectUrl?: string) => withRedirectUrl('/signup', redirectUrl),

  forgotPassword: () => '/forgot-password',
  resetPassword: () => '/reset-password',

  confirmAccount: () => '/confirm-account',

  deleteAccount: () => '/delete-account',

  googleOAuth: (redirectUrl?: string) =>
    withRedirectUrl('/oauth/google', redirectUrl),
} as const;

const SETTINGS_ROUTES = () => '/settings';
SETTINGS_ROUTES.profile = () => '/settings/profile';
SETTINGS_ROUTES.preferences = () => '/settings/preferences';
SETTINGS_ROUTES.security = () => '/settings/security';
SETTINGS_ROUTES.subscription = () => '/settings/subscription';

/**
 * Out to Stripe Checkout to buy `offer`, to the subscription settings
 * otherwise.
 */
const SUBSCRIPTION_ROUTE = (offer?: Offer) =>
  offer ? `/subscription/${offerSlug(offer)}` : '/subscription';

const ADMIN_ROUTES = () => '/admin';

const GAME_ROUTES = (uuid: string) => `/game/${uuid}`;
GAME_ROUTES.new = () => '/game/new';
GAME_ROUTES.spectator = (uuid: string) => `/game/${uuid}/spectator`;

const PROFILE_ROUTES = (uuid?: string) =>
  uuid ? `/profile/${uuid}` : '/profile';

const JOIN_ROUTES = (uuid?: string) =>
  uuid ? buildGameJoinPath(uuid) : '/game/join';
GAME_ROUTES.join = JOIN_ROUTES;

const LANDING_ROUTE = (section?: LandingSection) =>
  section ? `/#${section}` : '/';
const PRICING_ROUTE = () => '/pricing';
const DASHBOARD_ROUTE = () => '/dashboard';

const GAMES_ROUTE = () => '/games';
GAMES_ROUTE.active = () => '/games/active';
GAMES_ROUTE.ended = () => '/games/ended';

const LEGAL_ROUTE = (document: LegalDocument) => `/${document}`;

const HOME_ROUTE = (isAuthenticated: boolean) =>
  isAuthenticated ? DASHBOARD_ROUTE() : LANDING_ROUTE();

const ROUTES = {
  home: HOME_ROUTE,

  landing: LANDING_ROUTE,

  pricing: PRICING_ROUTE,

  legal: LEGAL_ROUTE,

  dashboard: DASHBOARD_ROUTE,

  games: GAMES_ROUTE,

  auth: AUTH_ROUTES,

  profile: PROFILE_ROUTES,

  settings: SETTINGS_ROUTES,

  subscription: SUBSCRIPTION_ROUTE,

  admin: ADMIN_ROUTES,

  game: GAME_ROUTES,
} as const;

export default ROUTES;
