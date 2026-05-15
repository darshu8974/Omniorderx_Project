import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Inventory {
  inventoryId?:  number;
  sku:           string;
  locationId:    number;
  availableQty?: number;
  reservedQty?:  number;
}

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/api/v1/inventory`;

  
  getAll(): Observable<Inventory[]> {
    return this.http.get<Inventory[]>(this.base);
  }

  
  getById(id: number): Observable<Inventory> {
    return this.http.get<Inventory>(`${this.base}/${id}`);
  }

  
  getBySku(sku: string): Observable<Inventory[]> {
    return this.http.get<Inventory[]>(`${this.base}/sku/${encodeURIComponent(sku)}`);
  }

  
  create(inventory: Inventory): Observable<Inventory> {
    return this.http.post<Inventory>(this.base, inventory);
  }

  
  update(id: number, inventory: Inventory): Observable<Inventory> {
    return this.http.put<Inventory>(`${this.base}/${id}`, inventory);
  }

  
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
