import { Routes } from '@angular/router';

export const PAYMENT_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./payments.components').then(m => m.PaymentListComponent) },
  { path: 'new', loadComponent: () => import('./payments.components').then(m => m.PaymentCreateComponent) },
  { path: ':id/edit', loadComponent: () => import('./payments.components').then(m => m.PaymentEditComponent) }
];
