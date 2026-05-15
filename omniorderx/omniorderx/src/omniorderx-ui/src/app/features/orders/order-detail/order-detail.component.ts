import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { OrderService, OrderHeader, OrderLine, Address } from '../orders.service';
import { environment } from '../../../../environments/environment';
import { computed } from '@angular/core';

type Tab = 'lines' | 'addresses' | 'payments' | 'shipments' | 'cancellations' | 'returns' | 'tickets';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.css']
})
export class OrderDetailComponent implements OnInit {
  private orderSvc = inject(OrderService);
  private route    = inject(ActivatedRoute);
  private http     = inject(HttpClient);
  private api      = environment.apiUrl;

  loading    = signal(true);
  tabLoading = signal(false);
  order      = signal<OrderHeader | null>(null);
  lines      = signal<OrderLine[]>([]);
  addresses  = signal<Address[]>([]);
  payments   = signal<any[]>([]);
  shipments  = signal<any[]>([]);
  cancellations = signal<any[]>([]);
  returns    = signal<any[]>([]);
  tickets    = signal<any[]>([]);
  activeTab  = signal<Tab>('lines');

  tabs = [
    { key: 'lines'         as Tab, label: 'Lines',         icon: '📋', count: null as number | null },
    { key: 'addresses'     as Tab, label: 'Addresses',     icon: '📍', count: null as number | null },
    { key: 'payments'      as Tab, label: 'Payments',      icon: '💳', count: null as number | null },
    { key: 'shipments'     as Tab, label: 'Shipments',     icon: '🚚', count: null as number | null },
    { key: 'cancellations' as Tab, label: 'Cancellations', icon: '✕',  count: null as number | null },
    { key: 'returns'       as Tab, label: 'Returns',       icon: '↩️', count: null as number | null },
    { key: 'tickets'       as Tab, label: 'CSA Tickets',   icon: '🎫', count: null as number | null },
  ];

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.orderSvc.getById(id).subscribe({
      next: o => {
        this.order.set(o);
        this.loading.set(false);
        this.loadLines(id);
        this.loadAddresses(id);
      },
      error: () => this.loading.set(false)
    });
  }

  switchTab(tab: Tab): void {
    this.activeTab.set(tab);
    const id = this.order()!.orderId!;
    if (tab === 'payments'      && !this.payments().length)      this.loadPayments(id);
    if (tab === 'shipments'     && !this.shipments().length)     this.loadShipments(id);
    if (tab === 'cancellations' && !this.cancellations().length) this.loadCancellations(id);
    if (tab === 'returns'       && !this.returns().length)       this.loadReturns(id);
    if (tab === 'tickets'       && !this.tickets().length)       this.loadTickets(id);
  }

  private setTabCount(key: Tab, count: number): void {
    const t = this.tabs.find(t => t.key === key);
    if (t) t.count = count;
  }

  private loadLines(id: number): void {
    this.orderSvc.getLines(id).subscribe(l => { this.lines.set(l); this.setTabCount('lines', l.length); });
  }
  private loadAddresses(id: number): void {
    this.orderSvc.getAddresses(id).subscribe(a => { this.addresses.set(a); this.setTabCount('addresses', a.length); });
  }
  private loadPayments(id: number): void {
    this.tabLoading.set(true);
    this.http.get<any[]>(`${this.api}/api/v1/payments/order/${id}`)
      .subscribe({ next: d => { this.payments.set(d); this.setTabCount('payments', d.length); this.tabLoading.set(false); }, error: () => this.tabLoading.set(false) });
  }
  private loadShipments(id: number): void {
    this.tabLoading.set(true);
    this.http.get<any[]>(`${this.api}/api/v1/shipments/order/${id}`)
      .subscribe({ next: d => { this.shipments.set(d); this.setTabCount('shipments', d.length); this.tabLoading.set(false); }, error: () => this.tabLoading.set(false) });
  }
  private loadCancellations(id: number): void {
    this.tabLoading.set(true);
    this.http.get<any[]>(`${this.api}/api/v1/cancellations/order/${id}`)
      .subscribe({ next: d => { this.cancellations.set(d); this.setTabCount('cancellations', d.length); this.tabLoading.set(false); }, error: () => this.tabLoading.set(false) });
  }
  private loadReturns(id: number): void {
    this.tabLoading.set(true);
    this.http.get<any[]>(`${this.api}/api/v1/returns/order/${id}`)
      .subscribe({ next: d => { this.returns.set(d); this.setTabCount('returns', d.length); this.tabLoading.set(false); }, error: () => this.tabLoading.set(false) });
  }
  private loadTickets(id: number): void {
    this.tabLoading.set(true);
    this.http.get<any[]>(`${this.api}/api/v1/csa/tickets/order/${id}`)
      .subscribe({ next: d => { this.tickets.set(d); this.setTabCount('tickets', d.length); this.tabLoading.set(false); }, error: () => this.tabLoading.set(false) });
  }

  formatJson(raw: string): string {
    try { return JSON.stringify(JSON.parse(raw), null, 2); }
    catch { return raw; }
  }

  totalAmount = computed(() => {
  return this.lines().reduce((sum, l: any) => {
    const qty = Number(l.quantity ?? 0);
    const price = Number(l.unitPrice ?? 0);
    const lineAmount = l.lineAmount != null ? Number(l.lineAmount) : qty * price;
    return sum + (Number.isFinite(lineAmount) ? lineAmount : 0);
  }, 0);
});

}
