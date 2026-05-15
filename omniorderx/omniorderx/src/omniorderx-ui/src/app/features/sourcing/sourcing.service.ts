import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface SourcingRule {
  ruleId?:      number;
  priority:     number;
  criteriaJson: string;
  strategy:     string;
  status?:      string;
}

export interface SourcingDecision {
  decisionId?:        number;
  orderId:            number;
  lineId:             number;
  selectedLocationId: number;
  decisionDate?:      string;
}

@Injectable({ providedIn: 'root' })
export class SourcingRuleService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/sourcing/rules`;

  
  getAll(): Observable<SourcingRule[]> {
    return this.http.get<SourcingRule[]>(this.base);
  }

  
  getById(id: number): Observable<SourcingRule> {
    return this.http.get<SourcingRule>(`${this.base}/${id}`);
  }

  
  create(rule: SourcingRule): Observable<SourcingRule> {
    return this.http.post<SourcingRule>(this.base, rule);
  }

  
  update(id: number, rule: SourcingRule): Observable<SourcingRule> {
    return this.http.put<SourcingRule>(`${this.base}/${id}`, rule);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class SourcingDecisionService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/sourcing/decisions`;

  
  getAll(): Observable<SourcingDecision[]> {
    return this.http.get<SourcingDecision[]>(this.base);
  }

  
  getById(id: number): Observable<SourcingDecision> {
    return this.http.get<SourcingDecision>(`${this.base}/${id}`);
  }

  
  getByOrderId(orderId: number): Observable<SourcingDecision[]> {
    return this.http.get<SourcingDecision[]>(`${this.base}/order/${orderId}`);
  }

  
  create(decision: SourcingDecision): Observable<SourcingDecision> {
    return this.http.post<SourcingDecision>(this.base, decision);
  }

  
  update(id: number, decision: SourcingDecision): Observable<SourcingDecision> {
    return this.http.put<SourcingDecision>(`${this.base}/${id}`, decision);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
