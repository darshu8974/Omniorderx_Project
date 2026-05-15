import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AnalyticsReport {
  reportId?:      number;
  scope:          string;
  metrics:        string;
  generatedDate?: string;
}

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/analytics`;

  
  getAll(): Observable<AnalyticsReport[]> {
    return this.http.get<AnalyticsReport[]>(this.base);
  }

  
  getById(id: number): Observable<AnalyticsReport> {
    return this.http.get<AnalyticsReport>(`${this.base}/${id}`);
  }

  
  create(report: AnalyticsReport): Observable<AnalyticsReport> {
    return this.http.post<AnalyticsReport>(this.base, report);
  }

  
  update(id: number, report: AnalyticsReport): Observable<AnalyticsReport> {
    return this.http.put<AnalyticsReport>(`${this.base}/${id}`, report);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
