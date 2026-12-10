import type { GroupPaymentSession } from './group-payment-session.interface';
import type { PublicInstallment } from './public-account.interface';

/** Cuenta grupal sin credenciales de acceso ni datos personales. */
export interface GroupPaymentAccount {
  readonly kind: 'group-payment';
  readonly openAttemptId?: string;
  readonly reviewRequired?: boolean;
  readonly reviewAttemptId?: string;
  readonly session?: GroupPaymentSession;
  readonly active: boolean;
  readonly free: boolean;
  readonly checkoutEnabled: boolean;
  readonly recaptchaSiteKey?: string;
  readonly installments: readonly PublicInstallment[];
}
