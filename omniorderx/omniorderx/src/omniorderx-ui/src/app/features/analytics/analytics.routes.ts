import { Routes } from '@angular/router';

export const ANALYTICS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./analytics.components').then(m => m.AnalyticsDashboardComponent) },
  { path: 'new', loadComponent: () => import('./analytics.components').then(m => m.AnalyticsCreateComponent) }
];
