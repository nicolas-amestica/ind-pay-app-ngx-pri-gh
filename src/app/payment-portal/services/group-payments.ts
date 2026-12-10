import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { GroupPaymentAccount } from '../interfaces/group-payment-account.interface';
import type { GroupPaymentAttempt } from '../interfaces/group-payment-attempt.interface';

interface GroupAccountResponse extends Omit<GroupPaymentAccount, 'kind' | 'session'> {
  readonly session?: { readonly accessToken: string; readonly expiresAt: number };
}

type GroupAttemptResponse = Omit<GroupPaymentAttempt, 'kind'>;

@Injectable({ providedIn: 'root' })
export class GroupPayments {
  private readonly http = inject(HttpClient);

  /** Inicia una sesión grupal sin poner el código de acceso en la URL. */
  lookup(contractId: string, tripCode: string): Observable<GroupPaymentAccount> {
    return this.http
      .post<{ data: GroupAccountResponse }>(`${environment.apiUrl}/pagos/grupos/consultas`, {
        contractId: contractId.trim().toUpperCase(),
        tripCode: tripCode.trim().toUpperCase(),
      })
      .pipe(map(({ data }) => this.toAccount(data)));
  }

  account(token: string): Observable<GroupPaymentAccount> {
    return this.http
      .get<{ data: GroupAccountResponse }>(`${environment.apiUrl}/pagos/grupos/cuenta`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .pipe(map(({ data }) => this.toAccount(data)));
  }

  checkout(
    email: string,
    requestId: string,
    token: string,
    recaptchaToken: string,
  ): Observable<GroupPaymentAttempt> {
    return this.http
      .post<{ data: GroupAttemptResponse }>(
        `${environment.apiUrl}/pagos/grupos/checkout`,
        { email, recaptchaToken },
        { headers: { Authorization: `Bearer ${token}`, 'Idempotency-Key': requestId } },
      )
      .pipe(map(({ data }) => ({ ...data, kind: 'group-payment' as const })));
  }

  attempt(id: string, token: string): Observable<GroupPaymentAttempt> {
    return this.http
      .get<{ data: GroupAttemptResponse }>(
        `${environment.apiUrl}/pagos/grupos/intentos/${encodeURIComponent(id)}`,
        { headers: { Authorization: `Bearer ${token}` } },
      )
      .pipe(map(({ data }) => ({ ...data, kind: 'group-payment' as const })));
  }

  private toAccount(data: GroupAccountResponse): GroupPaymentAccount {
    return {
      ...data,
      kind: 'group-payment',
      session: data.session ? { ...data.session, kind: 'group-payment' } : undefined,
    };
  }
}
