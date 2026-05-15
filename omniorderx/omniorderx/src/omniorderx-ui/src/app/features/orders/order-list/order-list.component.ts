import { Component, DestroyRef, inject, signal, computed, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { OrderService, OrderHeader } from '../orders.service';
import { ToastService } from '../../../core/services/toast.service';

const STATUS_OPTIONS = ['', 'Created', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.css']
})
export class OrderListComponent implements OnInit {
  private svc        = inject(OrderService);
  private router     = inject(Router);
  private toast      = inject(ToastService);
  private destroyRef = inject(DestroyRef);

  statuses     = STATUS_OPTIONS;
  statusFilter = new FormControl('');
  searchCtrl   = new FormControl('');
  loading      = signal(true);
  deleting     = signal(false);
  orders       = signal<OrderHeader[]>([]);
  deleteTarget = signal<OrderHeader | null>(null);
  page         = signal(1);
  pageSize     = 10;
  sortCol      = signal<string>('orderId');
  sortDir      = signal<'asc' | 'desc'>('desc');

  filterTrigger = signal(0);
  filtered = computed(() => {
    this.filterTrigger();
    const status = this.statusFilter.value ?? '';
    const search = (this.searchCtrl.value ?? '').toLowerCase();
    let list = this.orders();
    if (status) list = list.filter(o => o.status === status);
    if (search) list = list.filter(o =>
      String(o.orderId).includes(search) ||
      String(o.customerId).includes(search) ||
      o.channel?.toLowerCase().includes(search)
    );
    const col = this.sortCol() as keyof OrderHeader;
    const dir = this.sortDir() === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      const av = a[col] ?? 0; const bv = b[col] ?? 0;
      return av < bv ? -dir : av > bv ? dir : 0;
    });
  });

  total      = computed(() => this.orders().length);
  totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));
  paginated  = computed(() => {
    const s = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(s, s + this.pageSize);
  });
  pageNumbers = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));
  min = Math.min;

  ngOnInit(): void {
    this.statusFilter.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.filterTrigger.update(n => n + 1);
        this.page.set(1);
      });

    this.searchCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.filterTrigger.update(n => n + 1);
        this.page.set(1);
      });

    this.svc.getAll().subscribe({
      next: o => { this.orders.set(o); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  sortBy(col: string): void {
    if (this.sortCol() === col) this.sortDir.update(d => d === 'asc' ? 'desc' : 'asc');
    else { this.sortCol.set(col); this.sortDir.set('asc'); }
  }

  prevPage(): void { this.page.update(p => p - 1); }
  nextPage(): void { this.page.update(p => p + 1); }
  goToDetail(id: number): void { this.router.navigate(['/orders', id]); }
  confirmDelete(o: OrderHeader): void { this.deleteTarget.set(o); }

  executeDelete(): void {
    const id = this.deleteTarget()!.orderId!;
    this.deleting.set(true);
    this.svc.delete(id).subscribe({
      next: () => {
        this.orders.update(arr => arr.filter(o => o.orderId !== id));
        this.deleteTarget.set(null);
        this.deleting.set(false);
        this.toast.success(`Order #${id} deleted.`);
      },
      error: () => this.deleting.set(false)
    });
  }
}
