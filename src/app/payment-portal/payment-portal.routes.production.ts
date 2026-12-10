import type { Routes } from '@angular/router';

/** Rutas publicadas por el portal de pagos en producción. */
export const PAYMENT_PORTAL_ROUTES: Routes = [
  {
    path: 'pago-en-proceso',
    loadComponent: () =>
      import('./pages/payment-transition/payment-transition.page').then(
        (m) => m.PaymentTransitionPage,
      ),
  },
  {
    path: 'retorno',
    loadComponent: () =>
      import('./pages/payment-return/payment-return.page').then((m) => m.PaymentReturnPage),
  },
  {
    path: 'cancelado',
    loadComponent: () =>
      import('./pages/payment-return/payment-return.page').then((m) => m.PaymentReturnPage),
  },
  {
    path: 'cuotas-grupales',
    loadComponent: () =>
      import('./pages/group-lookup/group-lookup.page').then((m) => m.GroupLookupPage),
  },
  {
    path: 'verificar-comprobante',
    loadComponent: () =>
      import('./pages/receipt-verification/receipt-verification.page').then(
        (m) => m.ReceiptVerificationPage,
      ),
  },
  {
    path: 'consultar-boleta',
    loadComponent: () =>
      import('./pages/tax-document-verification/tax-document-verification.page').then(
        (m) => m.TaxDocumentVerificationPage,
      ),
  },
  {
    path: 'privacidad',
    loadComponent: () =>
      import('./pages/privacy-policy/privacy-policy.page').then((m) => m.PrivacyPolicyPage),
  },
  {
    path: 'informacion-legal',
    loadComponent: () =>
      import('./pages/legal-information/legal-information.page').then(
        (m) => m.LegalInformationPage,
      ),
  },
  { path: '', loadComponent: () => import('./pages/lookup/lookup.page').then((m) => m.LookupPage) },
  { path: '**', redirectTo: '' },
];
