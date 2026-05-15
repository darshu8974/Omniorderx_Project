import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BusinessRuleService, BusinessRule } from '../business-rules.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-rule-list',
  standalone: true,
  imports: [CommonModule, FormsModule, StatusBadgeComponent, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './rule-list.component.html',
  styleUrls: ['./rule-list.component.css']
})
export class RuleListComponent implements OnInit {
  private svc   = inject(BusinessRuleService);
  private toast = inject(ToastService);
  rules    = signal<BusinessRule[]>([]);
  showForm = signal(false);
  form: BusinessRule = { name: '', configJson: '', status: 'Active' };

  ngOnInit() { this.svc.getAll().subscribe((r: BusinessRule[]) => this.rules.set(r)); }

  save() {
    this.svc.create(this.form).subscribe((r: BusinessRule) => {
      this.rules.update(arr => [...arr, r]);
      this.showForm.set(false);
      this.toast.success('Business rule created.');
      this.form = { name: '', configJson: '', status: 'Active' };
    });
  }

  delete(id: number) {
    if (!confirm('Delete this rule?')) return;
    this.svc.delete(id).subscribe(() => {
      this.rules.update(arr => arr.filter(x => x.ruleId !== id));
      this.toast.success('Rule deleted.');
    });
  }
}
