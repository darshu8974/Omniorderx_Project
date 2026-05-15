

import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  
  { path: '', redirectTo: 'auth', pathMatch: 'full' },
  {
    path: 'auth',
    loadComponent: () =>
      import('./features/auth/auth-page/auth-page.component')
        .then(m => m.AuthPageComponent),
    title: 'OmniOrderX — Sign In'
  },

  
  {
    path: '',
    loadComponent: () =>
      import('./layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [

      
      { path: 'dashboard', loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES), title: 'Dashboard' },

      
      { path: 'orders', loadChildren: () => import('./features/orders/orders.routes').then(m => m.ORDER_ROUTES), title: 'Orders' },

      
      { path: 'customers', loadChildren: () => import('./features/customers/customers.routes').then(m => m.CUSTOMER_ROUTES), title: 'Customers' },

      
      { path: 'inventory', loadChildren: () => import('./features/inventory/inventory.routes').then(m => m.INVENTORY_ROUTES), title: 'Inventory' },

      
      { path: 'reservations', loadChildren: () => import('./features/reservations/reservations.routes').then(m => m.RESERVATION_ROUTES), title: 'Reservations' },

      
      { path: 'sourcing', loadChildren: () => import('./features/sourcing/sourcing.routes').then(m => m.SOURCING_ROUTES), title: 'Sourcing' },

      
      { path: 'fulfillment', loadChildren: () => import('./features/fulfillment/fulfillment.routes').then(m => m.FULFILLMENT_ROUTES), title: 'Fulfillment' },

      
      { path: 'shipments', loadChildren: () => import('./features/shipments/shipments.routes').then(m => m.SHIPMENT_ROUTES), title: 'Shipments' },

      
      { path: 'payments', loadChildren: () => import('./features/payments/payments.routes').then(m => m.PAYMENT_ROUTES), title: 'Payments' },

      
      { path: 'cancellations', loadChildren: () => import('./features/cancellations/cancellations.routes').then(m => m.CANCELLATION_ROUTES), title: 'Cancellations' },

      
      { path: 'returns', loadChildren: () => import('./features/returns/returns.routes').then(m => m.RETURNS_ROUTES), title: 'Returns' },

      
      {
        path: 'refunds',
        children: [
          { path: '', loadComponent: () => import('./features/returns/returns.components').then(m => m.RefundListComponent), title: 'Refunds' },
          { path: 'new', loadComponent: () => import('./features/returns/returns.components').then(m => m.RefundCreateComponent), title: 'New Refund' },
          { path: ':id/edit', loadComponent: () => import('./features/returns/returns.components').then(m => m.RefundEditComponent), title: 'Edit Refund' }
        ]
      },

      
      { path: 'notifications', loadChildren: () => import('./features/notifications/notifications.routes').then(m => m.NOTIFICATION_ROUTES), title: 'Notifications' },

      
      { path: 'csa-tickets', loadChildren: () => import('./features/csa-tickets/csa-tickets.routes').then(m => m.CSA_ROUTES), title: 'CSA Tickets' },

      
      { path: 'analytics', loadChildren: () => import('./features/analytics/analytics.routes').then(m => m.ANALYTICS_ROUTES), title: 'Analytics' },

      
      { path: 'business-rules', loadChildren: () => import('./features/business-rules/business-rules.routes').then(m => m.BUSINESS_RULE_ROUTES), title: 'Business Rules' },

      
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  
  { path: '**', redirectTo: 'dashboard' }
];
