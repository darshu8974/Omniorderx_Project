import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ReturnRequest {
  returnId?:      number;
  orderId:        number;
  lineId:         number;
  reason:         string;
  requestedDate?: string;
  status?:        string;
}

export interface RefundRef {
  refundId?:    number;
  returnId:     number;
  refundAmount: number;
  refundDate?:  string;
  status?:      string;
}

@Injectable({ providedIn: 'root' })
export class ReturnService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/returns`;

  
  getAll(): Observable<ReturnRequest[]> {
    return this.http.get<ReturnRequest[]>(this.base);
  }

  
  getById(id: number): Observable<ReturnRequest> {
    return this.http.get<ReturnRequest>(`${this.base}/${id}`);
  }

  
  getByOrderId(orderId: number): Observable<ReturnRequest[]> {
    return this.http.get<ReturnRequest[]>(`${this.base}/order/${orderId}`);
  }

  
  create(returnRequest: ReturnRequest): Observable<ReturnRequest> {
    return this.http.post<ReturnRequest>(`${this.base}/initiate`, returnRequest);
  }

  
  update(id: number, returnRequest: ReturnRequest): Observable<ReturnRequest> {
    return this.http.put<ReturnRequest>(`${this.base}/${id}`, returnRequest);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class RefundService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/refunds`;

  
  getAll(): Observable<RefundRef[]> {
    return this.http.get<RefundRef[]>(this.base);
  }

  
  getById(id: number): Observable<RefundRef> {
    return this.http.get<RefundRef>(`${this.base}/${id}`);
  }

  
  getByReturnId(returnId: number): Observable<RefundRef[]> {
    return this.http.get<RefundRef[]>(`${this.base}/return/${returnId}`);
  }

  
  create(refund: RefundRef): Observable<RefundRef> {
    return this.http.post<RefundRef>(this.base, refund);
  }

  
  update(id: number, refund: RefundRef): Observable<RefundRef> {
    return this.http.put<RefundRef>(`${this.base}/${id}`, refund);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
