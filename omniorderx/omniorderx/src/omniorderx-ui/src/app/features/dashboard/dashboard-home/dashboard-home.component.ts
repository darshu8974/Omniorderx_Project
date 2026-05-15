import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';

interface KpiCard {
  label: string;
  value: number;
  icon: string;
  color: string;
  gradient: string;
  link: string;
  suffix?: string;
}

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-home.component.html',
  styleUrls: ['./dashboard-home.component.css']
})
export class DashboardHomeComponent implements OnInit {
  private http = inject(HttpClient);
  private api  = environment.apiUrl;

  loading      = signal(true);
  kpis         = signal<KpiCard[]>([]);
  recentOrders = signal<any[]>([]);
  today        = new Date();

  get username(): string {
    try {
      const token = localStorage.getItem('omni_token');
      if (!token) return 'User';
      return JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub ?? 'User';
    } catch { return 'User'; }
  }

  ngOnInit(): void {
    
    this.kpis.set([
      { label: 'Total Orders',          value: 0, icon: '📦', color: '#6366f1', gradient: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(99,102,241,0.05))',   link: '/orders' },
      { label: 'Open CSA Tickets',      value: 0, icon: '🎫', color: '#f59e0b', gradient: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(245,158,11,0.05))',   link: '/csa-tickets' },
      { label: 'Active Reservations',   value: 0, icon: '🔒', color: '#8b5cf6', gradient: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(139,92,246,0.05))',   link: '/reservations' },
      { label: 'Pending Fulfillment',   value: 0, icon: '⚙️', color: '#0ea5e9', gradient: 'linear-gradient(135deg, rgba(14,165,233,0.2), rgba(14,165,233,0.05))',   link: '/fulfillment' },
      { label: 'Shipments In Transit',  value: 0, icon: '🚚', color: '#22c55e', gradient: 'linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.05))',     link: '/shipments' },
      { label: 'Unread Notifications',  value: 0, icon: '🔔', color: '#ef4444', gradient: 'linear-gradient(135deg, rgba(239,68,68,0.2), rgba(239,68,68,0.05))',     link: '/notifications' },
    ]);

    
    this.fetchAll();
  }

  private fetchAll(): void {
    this.loading.set(true);

    
    this.http.get<any[]>(`${this.api}/api/v1/orders`).subscribe({
      next: data => {
        this.recentOrders.set(data.slice(0, 8));
        this.updateKpi('Total Orders', data.length);
      },
      error: () => this.updateKpi('Total Orders', 0)
    });

    
    this.http.get<any[]>(`${this.api}/api/v1/csa/tickets`).subscribe({
      next: data => this.updateKpi('Open CSA Tickets', data.filter(t => t.status === 'Open').length),
      error: () => this.updateKpi('Open CSA Tickets', 0)
    });

    
    this.http.get<any[]>(`${this.api}/api/v1/reservations`).subscribe({
      next: data => this.updateKpi('Active Reservations', data.filter(r => r.status === 'Active').length),
      error: () => this.updateKpi('Active Reservations', 0)
    });

    
    this.http.get<any[]>(`${this.api}/api/v1/fulfillment/tasks`).subscribe({
      next: data => this.updateKpi('Pending Fulfillment', data.filter(t => t.status === 'Pending').length),
      error: () => this.updateKpi('Pending Fulfillment', 0)
    });

    
    this.http.get<any[]>(`${this.api}/api/v1/shipments`).subscribe({
      next: data => this.updateKpi('Shipments In Transit', data.filter(s => s.status === 'InTransit' || s.status === 'Shipped').length),
      error: () => this.updateKpi('Shipments In Transit', 0)
    });

    
    this.http.get<any[]>(`${this.api}/api/v1/notifications`).subscribe({
      next: data => {
        this.updateKpi('Unread Notifications', data.filter(n => n.status === 'Unread').length);
        this.loading.set(false);
      },
      error: () => { this.updateKpi('Unread Notifications', 0); this.loading.set(false); }
    });
  }

  private updateKpi(label: string, value: number): void {
    this.kpis.update(cards =>
      cards.map(c => c.label === label ? { ...c, value } : c)
    );
  }
}
