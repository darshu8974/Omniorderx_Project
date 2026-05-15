import { Routes } from '@angular/router';

export const FULFILLMENT_ROUTES: Routes = [
  { path: 'tasks', loadComponent: () => import('./fulfillment.components').then(m => m.FulfillmentTaskListComponent) },
  { path: 'tasks/new', loadComponent: () => import('./fulfillment.components').then(m => m.FulfillmentTaskCreateComponent) },
  { path: 'tasks/:id/edit', loadComponent: () => import('./fulfillment.components').then(m => m.FulfillmentTaskEditComponent) },
  { path: 'events', loadComponent: () => import('./fulfillment.components').then(m => m.FulfillmentEventListComponent) },
  { path: 'events/new', loadComponent: () => import('./fulfillment.components').then(m => m.FulfillmentEventCreateComponent) },
  { path: 'events/:id/edit', loadComponent: () => import('./fulfillment.components').then(m => m.FulfillmentEventEditComponent) },
  { path: '', redirectTo: 'tasks', pathMatch: 'full' }
];
