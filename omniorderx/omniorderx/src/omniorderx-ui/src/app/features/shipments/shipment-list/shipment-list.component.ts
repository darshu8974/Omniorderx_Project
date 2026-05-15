import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ShipmentService, Shipment } from '../shipments.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-shipment-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, StatusBadgeComponent, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './shipment-list.component.html'
})
export class ShipmentListComponent implements OnInit {
  private svc = inject(ShipmentService);
  items = signal<Shipment[]>([]);
  statusFilter = '';
  ngOnInit() { this.svc.getAll().subscribe((s: Shipment[]) => this.items.set(s)); }
  onFilter() {
    if (this.statusFilter) this.svc.getByStatus(this.statusFilter).subscribe((s: Shipment[]) => this.items.set(s));
    else this.svc.getAll().subscribe((s: Shipment[]) => this.items.set(s));
  }
}
