import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface OrderHeader {
  orderId?:         number;
  customerId:       number;
  channel:          string;
  orderDate?:       string;
  totalAmount?:     number;
  paymentStatus?:   string;
  fulfillmentType:  string;
  status?:          string;
  orderLines?:      OrderLine[];
  addresses?:       Address[];
}

export interface OrderLine {
  lineId?:      number;
  orderId?:     number;
  sku:          string;
  quantity:     number;
  unitPrice:    number;
  lineAmount?:  number;
  status?:      string;
}

export interface Address {
  addressId?:   number;
  orderId?:     number;
  type:         string;
  addressJson:  string;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/orders`;

  
  getAll(): Observable<OrderHeader[]> {
    return this.http.get<OrderHeader[]>(this.base);
  }

  
  getById(id: number): Observable<OrderHeader> {
    return this.http.get<OrderHeader>(`${this.base}/${id}`);
  }

  
  getByCustomer(customerId: number): Observable<OrderHeader[]> {
    return this.http.get<OrderHeader[]>(`${this.base}/my-history?customerId=${customerId}`);
  }

  
  create(order: OrderHeader): Observable<OrderHeader> {
    return this.http.post<OrderHeader>(`${this.base}/capture`, order);
  }

  
  update(id: number, order: OrderHeader): Observable<OrderHeader> {
    return this.http.put<OrderHeader>(`${this.base}/${id}`, order);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  

  
  getLines(orderId: number): Observable<OrderLine[]> {
    return this.http.get<OrderLine[]>(`${this.base}/${orderId}/lines`);
  }

  
  getLineById(lineId: number): Observable<OrderLine> {
    return this.http.get<OrderLine>(`${this.base}/lines/${lineId}`);
  }

  
  createLine(orderId: number, line: OrderLine): Observable<OrderLine> {
    return this.http.post<OrderLine>(`${this.base}/${orderId}/lines`, line);
  }

  
  updateLine(lineId: number, line: OrderLine): Observable<OrderLine> {
    return this.http.put<OrderLine>(`${this.base}/lines/${lineId}`, line);
  }

  
  deleteLine(lineId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/lines/${lineId}`);
  }

  

  
  getAddresses(orderId: number): Observable<Address[]> {
    return this.http.get<Address[]>(`${this.base}/${orderId}/addresses`);
  }

  
  createAddress(orderId: number, address: Address): Observable<Address> {
    return this.http.post<Address>(`${this.base}/${orderId}/addresses`, address);
  }

  
  updateAddress(addressId: number, address: Address): Observable<Address> {
    return this.http.put<Address>(`${this.base}/addresses/${addressId}`, address);
  }

  
  deleteAddress(addressId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/addresses/${addressId}`);
  }
}
