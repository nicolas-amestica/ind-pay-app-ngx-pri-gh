import type { PortalAttempt } from './portal-attempt.interface';

/** Intento asociado exclusivamente a una sesión de pago grupal. */
export type GroupPaymentAttempt = PortalAttempt & {
  readonly kind: 'group-payment';
};
