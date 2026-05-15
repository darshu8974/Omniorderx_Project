import { Routes } from '@angular/router';

export const ORDER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./order-list/order-list.component').then(m => m.OrderListComponent)
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./order-create/order-create.component').then(m => m.OrderCreateComponent)
  },
  {
    path: ':id/edit',
    loadComponent: () =>
      import('./order-edit/order-edit.component').then(m => m.OrderEditComponent)
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./order-detail/order-detail.component').then(m => m.OrderDetailComponent)
  }
];
