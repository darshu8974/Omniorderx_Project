import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BusinessRule {
  ruleId?:       number;
  name:          string;
  configJson:    string;
  effectiveFrom?: string;
  effectiveTo?:  string;
  status?:       string;
}

@Injectable({ providedIn: 'root' })
export class BusinessRuleService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/business-rules`;

  
  getAll(): Observable<BusinessRule[]> {
    return this.http.get<BusinessRule[]>(this.base);
  }

  
  getById(id: number): Observable<BusinessRule> {
    return this.http.get<BusinessRule>(`${this.base}/${id}`);
  }

  
  create(rule: BusinessRule): Observable<BusinessRule> {
    return this.http.post<BusinessRule>(this.base, rule);
  }

  
  update(id: number, rule: BusinessRule): Observable<BusinessRule> {
    return this.http.put<BusinessRule>(`${this.base}/${id}`, rule);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
