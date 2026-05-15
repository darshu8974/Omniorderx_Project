import { Routes } from '@angular/router';

export const CUSTOMER_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./customer-list/customer-list.component').then(m => m.CustomerListComponent) },
  { path: 'new', loadComponent: () => import('./customer-create/customer-create.component').then(m => m.CustomerCreateComponent) },
  { path: ':id/edit', loadComponent: () => import('./customer-edit/customer-edit.component').then(m => m.CustomerEditComponent) },
  { path: ':id', loadComponent: () => import('./customer-detail/customer-detail.component').then(m => m.CustomerDetailComponent) }
];
