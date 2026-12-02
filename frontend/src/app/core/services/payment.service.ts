import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Payment, PaymentRequest } from '../models/payment.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/payments`;

  processPayment(payload: PaymentRequest): Observable<Payment> {
    return this.http.post<Payment>(`${this.url}/process`, payload);
  }

  getMyPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(this.url);
  }

  getPaymentByOrder(orderId: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.url}/order/${orderId}`);
  }
}
