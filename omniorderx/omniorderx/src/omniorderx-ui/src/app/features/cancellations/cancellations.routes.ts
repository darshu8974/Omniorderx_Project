import { Routes } from '@angular/router';

export const CANCELLATION_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./cancellations.components').then(m => m.CancellationListComponent) },
  { path: 'new', loadComponent: () => import('./cancellations.components').then(m => m.CancellationCreateComponent) },
  { path: ':id/edit', loadComponent: () => import('./cancellations.components').then(m => m.CancellationEditComponent) }
];
