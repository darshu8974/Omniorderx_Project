import { Routes } from '@angular/router';

export const BUSINESS_RULE_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./business-rules.components').then(m => m.BusinessRuleListComponent) },
  { path: 'new', loadComponent: () => import('./business-rules.components').then(m => m.BusinessRuleCreateComponent) },
  { path: ':id/edit', loadComponent: () => import('./business-rules.components').then(m => m.BusinessRuleEditComponent) }
];
