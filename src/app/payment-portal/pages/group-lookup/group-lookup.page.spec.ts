import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeService } from '../../../core/theme/theme.service';
import type { GroupPaymentAccount } from '../../interfaces/group-payment-account.interface';
import { GroupPayments } from '../../services/group-payments';
import { RecaptchaService } from '../../services/recaptcha';
import { GroupLookupPage } from './group-lookup.page';

describe('GroupLookupPage', () => {
  const api = { lookup: vi.fn(), checkout: vi.fn(), attempt: vi.fn(), account: vi.fn() };
  const recaptcha = { execute: vi.fn() };
  const account: GroupPaymentAccount = {
    kind: 'group-payment',
    active: true,
    free: false,
    checkoutEnabled: true,
    recaptchaSiteKey: 'site-key',
    session: {
      kind: 'group-payment',
      accessToken: 'group-token',
      expiresAt: Math.floor(Date.now() / 1000) + 600,
    },
    installments: [
      {
        number: 1,
        dueDate: '2027-01-31',
        amount: 30000,
        paid: 0,
        outstanding: 30000,
        status: 'PENDING',
      },
    ],
  };

  beforeEach(() => {
    vi.resetAllMocks();
    api.lookup.mockReturnValue(of(account));
    api.account.mockReturnValue(of(account));
    recaptcha.execute.mockResolvedValue('recaptcha-token');
    vi.spyOn(window, 'open').mockReturnValue({
      closed: false,
      opener: null,
      close: vi.fn(),
      location: { replace: vi.fn() },
    } as unknown as Window);
    TestBed.configureTestingModule({
      imports: [GroupLookupPage],
      providers: [
        { provide: GroupPayments, useValue: api },
        { provide: RecaptchaService, useValue: recaptcha },
        {
          provide: ThemeService,
          useValue: {
            label: () => 'Cambiar tema',
            icon: () => 'icon-[tabler--moon]',
            toggle: vi.fn(),
          },
        },
        provideRouter([]),
      ],
    });
  });

  async function mount() {
    const fixture = TestBed.createComponent(GroupLookupPage);
    await fixture.whenStable();
    return fixture;
  }
  function input(root: HTMLElement, selector: string, value: string) {
    const field = root.querySelector(selector) as HTMLInputElement;
    field.value = value;
    field.dispatchEvent(new Event('input'));
  }
  function submit(form: HTMLFormElement) {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  }

  it('solicita ULID completo y código, nunca RUT', async () => {
    const fixture = await mount();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Cuotas individuales');
    expect(root.textContent).toContain('Cuotas grupales');
    expect(root.textContent).not.toContain('RUT del pasajero');
    input(root, '#group-contract-id', '01JQZ8N4F6V2K7M9T3X5C8A1BD');
    input(root, '#trip-code', 'AB23CD');
    submit(root.querySelector('form')!);
    await fixture.whenStable();
    expect(api.lookup).toHaveBeenCalledWith('01JQZ8N4F6V2K7M9T3X5C8A1BD', 'AB23CD');
    expect(root.textContent).toContain('primera cuota pendiente completa');
  });

  it('rechaza contrato incompleto y paga la primera cuota con sesión grupal', async () => {
    const fixture = await mount();
    const root = fixture.nativeElement as HTMLElement;
    input(root, '#group-contract-id', 'contrato-corto');
    input(root, '#trip-code', 'AB23CD');
    submit(root.querySelector('form')!);
    await fixture.whenStable();
    expect(api.lookup).not.toHaveBeenCalled();
    expect(root.textContent).toContain('ULID de contrato válido');

    input(root, '#group-contract-id', '01JQZ8N4F6V2K7M9T3X5C8A1BD');
    submit(root.querySelector('form')!);
    await fixture.whenStable();
    api.checkout.mockReturnValue(
      of({
        kind: 'group-payment',
        id: 'group-attempt',
        status: 'PENDING_PAYMENT',
        paymentUrl: 'https://khipu.com/payment/group',
      }),
    );
    input(root, '#receipt-email', 'grupo@example.com');
    submit((root.querySelector('#receipt-email') as HTMLInputElement).closest('form')!);
    await fixture.whenStable();
    expect(api.checkout).toHaveBeenCalledWith(
      'grupo@example.com',
      expect.stringMatching(/^[0-9A-HJKMNP-TV-Z]{26}$/),
      'group-token',
      'recaptcha-token',
    );
    expect(window.open).toHaveBeenCalledWith('/pago-en-proceso', '_blank');
  });

  it('recupera y consulta el intento grupal sin crear otro cobro', async () => {
    api.lookup.mockReturnValue(of({ ...account, openAttemptId: 'existing' }));
    api.attempt.mockReturnValue(of({ kind: 'group-payment', id: 'existing', status: 'CONFIRMED' }));
    const fixture = await mount();
    const root = fixture.nativeElement as HTMLElement;
    input(root, '#group-contract-id', '01JQZ8N4F6V2K7M9T3X5C8A1BD');
    input(root, '#trip-code', 'AB23CD');
    submit(root.querySelector('form')!);
    await fixture.whenStable();
    expect(api.attempt).toHaveBeenCalledWith('existing', 'group-token');
    expect(api.checkout).not.toHaveBeenCalled();
    expect(root.textContent).toContain('Pago confirmado');
  });
});
