import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../environments/environment';
import { GroupPayments } from './group-payments';

describe('GroupPayments', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }),
  );
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('envía contrato y código solo en el cuerpo y discrimina la sesión grupal', () => {
    let resultKind = '';
    TestBed.inject(GroupPayments)
      .lookup(' 01JQZ8N4F6V2K7M9T3X5C8A1BD ', ' ab23cd ')
      .subscribe((account) => {
        resultKind = `${account.kind}:${account.session?.kind}`;
      });
    const request = TestBed.inject(HttpTestingController).expectOne(
      `${environment.apiUrl}/pagos/grupos/consultas`,
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      contractId: '01JQZ8N4F6V2K7M9T3X5C8A1BD',
      tripCode: 'AB23CD',
    });
    expect(request.request.headers.has('Authorization')).toBe(false);
    expect(request.request.url).not.toContain('AB23CD');
    request.flush({
      data: {
        active: true,
        free: false,
        checkoutEnabled: true,
        installments: [],
        session: { accessToken: 'group-token', expiresAt: 9999999999 },
      },
    });
    expect(resultKind).toBe('group-payment:group-payment');
  });

  it('usa la sesión grupal para cuenta, checkout e intento sin exponerla en URL', () => {
    const service = TestBed.inject(GroupPayments);
    service.account('group-token').subscribe();
    const account = TestBed.inject(HttpTestingController).expectOne(
      `${environment.apiUrl}/pagos/grupos/cuenta`,
    );
    expect(account.request.headers.get('Authorization')).toBe('Bearer group-token');
    account.flush({ data: { active: true, free: false, checkoutEnabled: true, installments: [] } });

    service.checkout('grupo@example.com', 'request-id', 'group-token', 'recaptcha').subscribe();
    const checkout = TestBed.inject(HttpTestingController).expectOne(
      `${environment.apiUrl}/pagos/grupos/checkout`,
    );
    expect(checkout.request.body).toEqual({
      email: 'grupo@example.com',
      recaptchaToken: 'recaptcha',
    });
    expect(checkout.request.headers.get('Idempotency-Key')).toBe('request-id');
    expect(checkout.request.headers.get('Authorization')).toBe('Bearer group-token');
    checkout.flush({ data: { id: 'attempt', status: 'PENDING_PAYMENT' } });

    service.attempt('attempt/unsafe', 'group-token').subscribe();
    const attempt = TestBed.inject(HttpTestingController).expectOne(
      `${environment.apiUrl}/pagos/grupos/intentos/attempt%2Funsafe`,
    );
    expect(attempt.request.headers.get('Authorization')).toBe('Bearer group-token');
    attempt.flush({ data: { id: 'attempt', status: 'CONFIRMED' } });
  });
});
