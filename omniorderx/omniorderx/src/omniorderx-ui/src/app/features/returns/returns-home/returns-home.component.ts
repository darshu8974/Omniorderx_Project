import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReturnService, RefundService, ReturnRequest, RefundRef } from '../returns.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-returns-home',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './returns-home.component.html',
  styleUrls: ['./returns-home.component.css']
})
export class ReturnsHomeComponent implements OnInit {
  private returnsSvc = inject(ReturnService);
  private refundsSvc = inject(RefundService);
  tab     = signal<'returns' | 'refunds'>('returns');
  returns = signal<ReturnRequest[]>([]);
  refunds = signal<RefundRef[]>([]);

  ngOnInit() {
    this.returnsSvc.getAll().subscribe((r: ReturnRequest[]) => this.returns.set(r));
    this.refundsSvc.getAll().subscribe((r: RefundRef[]) => this.refunds.set(r));
  }
}
