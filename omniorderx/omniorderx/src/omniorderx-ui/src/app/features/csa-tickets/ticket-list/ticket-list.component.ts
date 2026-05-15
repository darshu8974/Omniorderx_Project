import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CsaTicketService, CsaTicket } from '../csa-tickets.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './ticket-list.component.html'
})
export class TicketListComponent implements OnInit {
  private svc = inject(CsaTicketService);
  items = signal<CsaTicket[]>([]);
  ngOnInit() { this.svc.getAll().subscribe((t: CsaTicket[]) => this.items.set(t)); }
}
