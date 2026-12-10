/** Credencial grupal breve. Se conserva solo en memoria. */
export interface GroupPaymentSession {
  readonly kind: 'group-payment';
  readonly accessToken: string;
  readonly expiresAt: number;
}
