import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Customer {
  userId?:  number;
  username: string;
  email?:   string;
  role?:    string;
  phone?:   string;
}

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/customers`;

  
  getAll(): Observable<Customer[]> {
    return this.http.get<Customer[]>(this.base);
  }

  
  getById(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.base}/${id}`);
  }

  
  getByEmail(email: string): Observable<Customer> {
    return this.http.get<Customer>(`${this.base}/email/${encodeURIComponent(email)}`);
  }

  
  create(customer: Customer): Observable<Customer> {
    return this.http.post<Customer>(this.base, customer);
  }

  
  update(id: number, customer: Customer): Observable<Customer> {
    return this.http.put<Customer>(`${this.base}/${id}`, customer);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
