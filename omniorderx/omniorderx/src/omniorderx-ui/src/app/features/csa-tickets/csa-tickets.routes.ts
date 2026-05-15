import { Routes } from '@angular/router';

export const CSA_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./csa-tickets.components').then(m => m.TicketListComponent) },
  { path: 'new', loadComponent: () => import('./csa-tickets.components').then(m => m.TicketCreateComponent) },
  { path: ':id', loadComponent: () => import('./csa-tickets.components').then(m => m.TicketDetailComponent) }
];
