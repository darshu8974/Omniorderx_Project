import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CsaTicket {
  ticketId?:    number;
  orderId:      number;
  issueType:    string;
  notes?:       string;
  createdDate?: string;
  status?:      string;
}

@Injectable({ providedIn: 'root' })
export class CsaTicketService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/csa/tickets`;

  
  getAll(): Observable<CsaTicket[]> {
    return this.http.get<CsaTicket[]>(this.base);
  }

  
  getById(id: number): Observable<CsaTicket> {
    return this.http.get<CsaTicket>(`${this.base}/${id}`);
  }

  
  getByOrderId(orderId: number): Observable<CsaTicket[]> {
    return this.http.get<CsaTicket[]>(`${this.base}/order/${orderId}`);
  }

  
  create(ticket: CsaTicket): Observable<CsaTicket> {
    return this.http.post<CsaTicket>(this.base, ticket);
  }

  
  update(id: number, ticket: CsaTicket): Observable<CsaTicket> {
    return this.http.put<CsaTicket>(`${this.base}/${id}`, ticket);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
