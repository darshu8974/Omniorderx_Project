import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CancellationService, Cancellation } from '../cancellations.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-cancellation-list',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './cancellation-list.component.html'
})
export class CancellationListComponent implements OnInit {
  private svc = inject(CancellationService);
  items = signal<Cancellation[]>([]);
  ngOnInit() { this.svc.getAll().subscribe((c: Cancellation[]) => this.items.set(c)); }
}
