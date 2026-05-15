import { Routes } from '@angular/router';

export const RETURNS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./returns.components').then(m => m.ReturnListComponent) },
  { path: 'new', loadComponent: () => import('./returns.components').then(m => m.ReturnCreateComponent) },
  { path: ':id/edit', loadComponent: () => import('./returns.components').then(m => m.ReturnEditComponent) },
  { path: 'refunds', loadComponent: () => import('./returns.components').then(m => m.RefundListComponent) },
  { path: 'refunds/new', loadComponent: () => import('./returns.components').then(m => m.RefundCreateComponent) },
  { path: 'refunds/:id/edit', loadComponent: () => import('./returns.components').then(m => m.RefundEditComponent) }
];
