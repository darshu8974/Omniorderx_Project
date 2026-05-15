import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SourcingRuleService, SourcingDecisionService, SourcingRule, SourcingDecision } from '../sourcing.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-sourcing-home',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './sourcing-home.component.html',
  styleUrls: ['./sourcing-home.component.css']
})
export class SourcingHomeComponent implements OnInit {
  private rulesSvc     = inject(SourcingRuleService);
  private decisionsSvc = inject(SourcingDecisionService);
  tab       = signal<'rules' | 'decisions'>('rules');
  rules     = signal<SourcingRule[]>([]);
  decisions = signal<SourcingDecision[]>([]);
  ngOnInit() {
    this.rulesSvc.getAll().subscribe((r: SourcingRule[]) => this.rules.set(r));
    this.decisionsSvc.getAll().subscribe((d: SourcingDecision[]) => this.decisions.set(d));
  }
}
