import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

interface NavGroup { title: string; items: NavItem[]; }
interface NavItem { label: string; icon: string; path: string; }

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.css']
})
export class MainLayoutComponent {
  private router = inject(Router);
  collapsed = signal(false);


  get username(): string {
    try {
      const token = localStorage.getItem('omni_token');
      if (!token) return 'User';
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload.sub ?? 'User';
    } catch { return 'User'; }
  }

  get userRole(): string {
    try {
      const token = localStorage.getItem('omni_token');
      if (!token) return '';
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload.role ?? 'USER';
    } catch { return 'USER'; }
  }

  get userInitial(): string {
    return (this.username[0] ?? 'U').toUpperCase();
  }

  logout(): void {
    localStorage.removeItem('omni_token');
    this.router.navigate(['/auth']);
  }


  get navGroups(): NavGroup[] {
    if (this.userRole.toUpperCase().includes('OWNER')) {
      return [
        {
          title: 'Overview',
          items: [
            { label: 'Dashboard', icon: '◈', path: '/dashboard' },
          ]
        },
        {
          title: 'Inventory reservations',
          items: [
            { label: 'Inventory', icon: '🗃️', path: '/inventory' },
            { label: 'Reservations', icon: '🔒', path: '/reservations' },
            // { label: 'Sourcing', icon: '🎯', path: '/sourcing' },
          ]
        }
      ];
    }

    if (this.userRole.toUpperCase().includes('CSAADMIN')) {
      return [
        {
          title: 'Support',
          items: [
            { label: 'CSA Tickets', icon: '🎫', path: '/csa-tickets' },
          ]
        }
      ];
    }

    if (this.userRole.toUpperCase() === 'ADMIN') {
      return [
        {
          title: 'Overview',
          items: [
            { label: 'Dashboard', icon: '◈', path: '/dashboard' },
          ]
        },
        {
          title: 'Order Management',
          items: [
            { label: 'Orders', icon: '📦', path: '/orders' },
            { label: 'Customers', icon: '👤', path: '/customers' },
            { label: 'Payments', icon: '💳', path: '/payments' },
            { label: 'Cancellations', icon: '✕', path: '/cancellations' },
          ]
        },
          {
          title: 'Sourcing',
          items: [
            { label: 'Sourcing', icon: '🎯', path: '/sourcing' },
          ]
        },
        
        {
          title: 'Fulfillment & Shipping',
          items: [
            { label: 'Fulfillment', icon: '⚙️', path: '/fulfillment' },
            { label: 'Shipments', icon: '🚚', path: '/shipments' },
          ]
        },
        {
          title: 'Returns & Refunds',
          items: [
            { label: 'Returns', icon: '↩️', path: '/returns' },
          ]
        },
        {
          title: 'Analytics',
          items: [
            { label: 'Notifications', icon: '🔔', path: '/notifications' },
            { label: 'Analytics', icon: '📊', path: '/analytics' },
            { label: 'Business Rules', icon: '📋', path: '/business-rules' },
          ]
        },
      ];
    }

    // Default sidebar for all other roles
    return [
      {
        title: 'Overview',
        items: [
          { label: 'Dashboard', icon: '◈', path: '/dashboard' },
        ]
      },
      {
        title: 'Order Management',
        items: [
          { label: 'Orders', icon: '📦', path: '/orders' },
          { label: 'Customers', icon: '👤', path: '/customers' },
          { label: 'Payments', icon: '💳', path: '/payments' },
          { label: 'Cancellations', icon: '✕', path: '/cancellations' },
        ]
      },
      {
        title: 'Inventory & Sourcing',
        items: [
          { label: 'Inventory', icon: '🗃️', path: '/inventory' },
          { label: 'Reservations', icon: '🔒', path: '/reservations' },
          { label: 'Sourcing', icon: '🎯', path: '/sourcing' },
        ]
      },
      {
        title: 'Fulfillment & Shipping',
        items: [
          { label: 'Fulfillment', icon: '⚙️', path: '/fulfillment' },
          { label: 'Shipments', icon: '🚚', path: '/shipments' },
        ]
      },
      {
        title: 'Returns & Refunds',
        items: [
          { label: 'Returns', icon: '↩️', path: '/returns' },
        ]
      },
      {
        title: 'Support & Analytics',
        items: [
          { label: 'Notifications', icon: '🔔', path: '/notifications' },
          { label: 'CSA Tickets', icon: '🎫', path: '/csa-tickets' },
          { label: 'Analytics', icon: '📊', path: '/analytics' },
          { label: 'Business Rules', icon: '📋', path: '/business-rules' },
        ]
      },
    ];
  }
}
