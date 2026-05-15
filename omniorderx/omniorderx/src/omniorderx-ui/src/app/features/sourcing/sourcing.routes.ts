import { Routes } from '@angular/router';

export const SOURCING_ROUTES: Routes = [
  { path: 'rules', loadComponent: () => import('./sourcing.components').then(m => m.SourcingRuleListComponent) },
  { path: 'rules/new', loadComponent: () => import('./sourcing.components').then(m => m.SourcingRuleCreateComponent) },
  { path: 'rules/:id/edit', loadComponent: () => import('./sourcing.components').then(m => m.SourcingRuleEditComponent) },
  { path: 'decisions', loadComponent: () => import('./sourcing.components').then(m => m.SourcingDecisionListComponent) },
  { path: 'decisions/new', loadComponent: () => import('./sourcing.components').then(m => m.SourcingDecisionCreateComponent) },
  { path: 'decisions/:id/edit', loadComponent: () => import('./sourcing.components').then(m => m.SourcingDecisionEditComponent) },
  { path: '', redirectTo: 'rules', pathMatch: 'full' }
];
