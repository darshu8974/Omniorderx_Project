import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CustomerService, Customer } from '../customers.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusBadgeComponent, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './customer-list.component.html'
})
export class CustomerListComponent implements OnInit {
  private svc   = inject(CustomerService);
  private toast = inject(ToastService);
  customers = signal<Customer[]>([]);
  search = '';
  filtered() { return this.customers().filter(c => !this.search || c.email?.includes(this.search)); }
  ngOnInit() { this.svc.getAll().subscribe((c: Customer[]) => this.customers.set(c)); }
  delete(id: number) {
    if (!confirm('Delete this customer?')) return;
    this.svc.delete(id).subscribe(() => { this.customers.update(c => c.filter(x => x.userId !== id)); this.toast.success('Deleted.'); });
  }
}
