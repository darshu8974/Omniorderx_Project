import { Routes } from '@angular/router';

export const SHIPMENT_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./shipments.components').then(m => m.ShipmentListComponent) },
  { path: 'new', loadComponent: () => import('./shipments.components').then(m => m.ShipmentCreateComponent) },
  { path: ':id', loadComponent: () => import('./shipments.components').then(m => m.ShipmentDetailComponent) },
  { path: ':id/edit', loadComponent: () => import('./shipments.components').then(m => m.ShipmentEditComponent) }
];
