import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Cancellation {
  cancellationId?: number;
  orderId:         number;
  lineId?:         number;
  reason:          string;
  cancelDate?:     string;
  status?:         string;
}

@Injectable({ providedIn: 'root' })
export class CancellationService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/cancellations`;

  
  getAll(): Observable<Cancellation[]> {
    return this.http.get<Cancellation[]>(this.base);
  }

  
  getById(id: number): Observable<Cancellation> {
    return this.http.get<Cancellation>(`${this.base}/${id}`);
  }

  
  getByOrderId(orderId: number): Observable<Cancellation[]> {
    return this.http.get<Cancellation[]>(`${this.base}/order/${orderId}`);
  }

  
  create(cancellation: Cancellation): Observable<Cancellation> {
    return this.http.post<Cancellation>(this.base, cancellation);
  }

  
  update(id: number, cancellation: Cancellation): Observable<Cancellation> {
    return this.http.put<Cancellation>(`${this.base}/${id}`, cancellation);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
