import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Notification {
  notificationId?: number;
  userId:          number;
  orderId:         number;
  message:         string;
  category?:       string;
  status?:         string;
  createdDate?:    string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/notifications`;

  
  getAll(): Observable<Notification[]> {
    return this.http.get<Notification[]>(this.base);
  }

  
  getById(id: number): Observable<Notification> {
    return this.http.get<Notification>(`${this.base}/${id}`);
  }

  
  getByUserId(userId: number): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.base}/user/${userId}`);
  }

  
  getByOrderId(orderId: number): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.base}/order/${orderId}`);
  }

  
  create(notification: Notification): Observable<Notification> {
    return this.http.post<Notification>(this.base, notification);
  }

  
  update(id: number, notification: Notification): Observable<Notification> {
    return this.http.put<Notification>(`${this.base}/${id}`, notification);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
