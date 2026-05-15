import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Shipment {
  shipmentId?:    number;
  orderId:        number;
  carrier:        string;
  trackingNumber: string;
  shippedDate?:   string;
  deliveredDate?: string;
  status?:        string;
}

export interface TrackingEvent {
  trackId?:    number;
  shipmentId?: number;
  eventType:   string;
  eventTime?:  string;
  location:    string;
  remarks?:    string;
}

@Injectable({ providedIn: 'root' })
export class ShipmentService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/shipments`;

  
  getAll(): Observable<Shipment[]> {
    return this.http.get<Shipment[]>(this.base);
  }

  
  getById(id: number): Observable<Shipment> {
    return this.http.get<Shipment>(`${this.base}/${id}`);
  }

  
  getByOrderId(orderId: number): Observable<Shipment[]> {
    return this.http.get<Shipment[]>(`${this.base}/order/${orderId}`);
  }

  
  getByStatus(status: string): Observable<Shipment[]> {
    return this.http.get<Shipment[]>(`${this.base}/status/${status}`);
  }

  
  create(shipment: Shipment): Observable<Shipment> {
    return this.http.post<Shipment>(this.base, shipment);
  }

  
  update(id: number, shipment: Shipment): Observable<Shipment> {
    return this.http.put<Shipment>(`${this.base}/${id}`, shipment);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class TrackingEventService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/tracking-events`;

  
  getAll(): Observable<TrackingEvent[]> {
    return this.http.get<TrackingEvent[]>(this.base);
  }

  
  getById(id: number): Observable<TrackingEvent> {
    return this.http.get<TrackingEvent>(`${this.base}/${id}`);
  }

  
  getByShipmentId(shipmentId: number): Observable<TrackingEvent[]> {
    return this.http.get<TrackingEvent[]>(`${this.base}/shipment/${shipmentId}`);
  }

  
  create(shipmentId: number, event: TrackingEvent): Observable<TrackingEvent> {
    return this.http.post<TrackingEvent>(`${this.base}/shipment/${shipmentId}`, event);
  }

  
  update(id: number, event: TrackingEvent): Observable<TrackingEvent> {
    return this.http.put<TrackingEvent>(`${this.base}/${id}`, event);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
