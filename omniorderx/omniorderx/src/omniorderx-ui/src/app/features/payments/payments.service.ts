import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PaymentRef {
  paymentRefId?: number;
  orderId:       number;
  amount:        number;
  mode:          string;
  authCode?:     string;
  status?:       string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/payments`;

  
  getAll(): Observable<PaymentRef[]> {
    return this.http.get<PaymentRef[]>(this.base);
  }

  
  getById(id: number): Observable<PaymentRef> {
    return this.http.get<PaymentRef>(`${this.base}/${id}`);
  }

  
  getByOrderId(orderId: number): Observable<PaymentRef[]> {
    return this.http.get<PaymentRef[]>(`${this.base}/order/${orderId}`);
  }

  
  create(payment: PaymentRef): Observable<PaymentRef> {
    return this.http.post<PaymentRef>(this.base, payment);
  }

  
  update(id: number, payment: PaymentRef): Observable<PaymentRef> {
    return this.http.put<PaymentRef>(`${this.base}/${id}`, payment);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
