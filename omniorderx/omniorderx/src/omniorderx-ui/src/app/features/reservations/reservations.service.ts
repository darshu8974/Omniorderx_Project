import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Reservation {
  reservationId?: number;
  orderId:        number;
  lineId:         number;
  sku:            string;
  locationId:     number;
  quantity:       number;
  reservedDate?:  string;
  status?:        string;
}

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/reservations`;

  
  getAll(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.base);
  }

  
  getById(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.base}/${id}`);
  }

  
  getByOrderId(orderId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.base}/order/${orderId}`);
  }

  
  getByStatus(status: string): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${this.base}/status/${status}`);
  }

  
  create(reservation: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(this.base, reservation);
  }

  
  update(id: number, reservation: Reservation): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.base}/${id}`, reservation);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
