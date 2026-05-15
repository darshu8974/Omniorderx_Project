import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaymentService, PaymentRef } from '../payments.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './payment-list.component.html'
})
export class PaymentListComponent implements OnInit {
  private svc = inject(PaymentService);
  items = signal<PaymentRef[]>([]);
  ngOnInit() { this.svc.getAll().subscribe((p: PaymentRef[]) => this.items.set(p)); }
}
