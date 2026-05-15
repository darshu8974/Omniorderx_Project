import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface FulfillmentTask {
  taskId?:    number;
  orderId:    number;
  lineId:     number;
  locationId: number;
  taskType:   string;
  assignedTo?: string;
  status?:    string;
}

export interface FulfillmentEvent {
  eventId?:   number;
  orderId:    number;
  eventType:  string;
  eventTime?: string;
  notes?:     string;
}

@Injectable({ providedIn: 'root' })
export class FulfillmentTaskService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/fulfillment/tasks`;

  
  getAll(): Observable<FulfillmentTask[]> {
    return this.http.get<FulfillmentTask[]>(this.base);
  }

  
  getById(id: number): Observable<FulfillmentTask> {
    return this.http.get<FulfillmentTask>(`${this.base}/${id}`);
  }

  
  getByOrderId(orderId: number): Observable<FulfillmentTask[]> {
    return this.http.get<FulfillmentTask[]>(`${this.base}/order/${orderId}`);
  }

  
  getByStatus(status: string): Observable<FulfillmentTask[]> {
    return this.http.get<FulfillmentTask[]>(`${this.base}/status/${status}`);
  }

  
  getByLocation(locationId: number): Observable<FulfillmentTask[]> {
    return this.http.get<FulfillmentTask[]>(`${this.base}/location/${locationId}`);
  }

  
  create(task: FulfillmentTask): Observable<FulfillmentTask> {
    return this.http.post<FulfillmentTask>(this.base, task);
  }

  
  update(id: number, task: FulfillmentTask): Observable<FulfillmentTask> {
    return this.http.put<FulfillmentTask>(`${this.base}/${id}`, task);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class FulfillmentEventService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/fulfillment/events`;

  
  getAll(): Observable<FulfillmentEvent[]> {
    return this.http.get<FulfillmentEvent[]>(this.base);
  }

  
  getById(id: number): Observable<FulfillmentEvent> {
    return this.http.get<FulfillmentEvent>(`${this.base}/${id}`);
  }

  
  getByOrderId(orderId: number): Observable<FulfillmentEvent[]> {
    return this.http.get<FulfillmentEvent[]>(`${this.base}/order/${orderId}`);
  }

  
  create(event: FulfillmentEvent): Observable<FulfillmentEvent> {
    return this.http.post<FulfillmentEvent>(this.base, event);
  }

  
  update(id: number, event: FulfillmentEvent): Observable<FulfillmentEvent> {
    return this.http.put<FulfillmentEvent>(`${this.base}/${id}`, event);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
