import { Routes } from '@angular/router';

export const RESERVATION_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./reservations.components').then(m => m.ReservationListComponent) },
  { path: 'new', loadComponent: () => import('./reservations.components').then(m => m.ReservationCreateComponent) },
  { path: ':id/edit', loadComponent: () => import('./reservations.components').then(m => m.ReservationEditComponent) }
];
