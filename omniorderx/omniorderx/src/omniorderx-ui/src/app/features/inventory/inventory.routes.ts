import { Routes } from '@angular/router';

export const INVENTORY_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./inventory-list/inventory-list.component').then(m => m.InventoryListComponent) },
  { path: 'new', loadComponent: () => import('./inventory-create/inventory-create.component').then(m => m.InventoryCreateComponent) },
  { path: ':id/edit', loadComponent: () => import('./inventory-edit/inventory-edit.component').then(m => m.InventoryEditComponent) }
];
