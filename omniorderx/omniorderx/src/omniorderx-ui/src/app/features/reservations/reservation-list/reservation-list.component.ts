import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReservationService, Reservation } from '../reservations.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './reservation-list.component.html'
})
export class ReservationListComponent implements OnInit {
  private svc = inject(ReservationService);
  items = signal<Reservation[]>([]);
  ngOnInit() { this.svc.getAll().subscribe((r: Reservation[]) => this.items.set(r)); }
}
