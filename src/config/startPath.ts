import { appConfig } from './env';

/** Where "Get started" leads: account creation when accounts exist, otherwise straight in. */
export const START_PATH = appConfig.mode === 'connected' ? '/register' : '/dashboard';
