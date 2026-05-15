import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationService, Notification } from '../notifications.service';
import { ToastService } from '../../../core/services/toast.service';


function catIcon(c?: string): string {
  const map: Record<string, string> = { order: '🛒', shipped: '🚚', delivered: '✅', cancelled: '❌', return: '↩️', refund: '💰' };
  return map[(c ?? '').toLowerCase()] ?? '🔔';
}
function catClass(c?: string): string {
  const k = (c ?? '').toLowerCase();
  const map: Record<string, string> = { order: 'cat-order', shipped: 'cat-shipped', delivered: 'cat-delivered', cancelled: 'cat-cancelled', return: 'cat-return', refund: 'cat-refund' };
  return 'cat ' + (map[k] ?? 'cat-default');
}

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notification-list.component.html',
  styleUrls: ['./notification-list.component.css', '../../../shared/styles/shared-styles.css']
})
export class NotificationListComponent implements OnInit, OnDestroy {
  private svc   = inject(NotificationService);
  private toast = inject(ToastService);

  loading    = signal(true);
  ding       = signal(false);
  marking    = signal<number | null>(null);
  all        = signal<Notification[]>([]);
  del        = signal<Notification | null>(null);

  catIcon  = catIcon;
  catClass = catClass;

  unreadCount = computed(() => this.all().filter(n => n.status === 'Unread').length);
  sorted      = computed(() => [...this.all()].sort((a, b) =>
    new Date(b.createdDate ?? 0).getTime() - new Date(a.createdDate ?? 0).getTime()
  ));

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
  }

  load(): void {
    this.svc.getAll().subscribe({
      next: ns => { this.all.set(ns); this.loading.set(false); },
      error: ()  => this.loading.set(false)
    });
  }

  markRead(n: Notification): void {
    this.marking.set(n.notificationId!);
    this.svc.update(n.notificationId!, { ...n, status: 'Read' }).subscribe({
      next: () => {
        this.all.update(a => a.map(x => x.notificationId === n.notificationId ? { ...x, status: 'Read' } : x));
        this.marking.set(null);
        this.toast.success('Marked as read.');
      },
      error: () => this.marking.set(null)
    });
  }

  markAllRead(): void {
    const unread = this.all().filter(n => n.status === 'Unread');
    unread.forEach(n => this.markRead(n));
  }

  execDel(): void {
    const id = this.del()!.notificationId!;
    this.ding.set(true);
    this.svc.delete(id).subscribe({
      next: () => {
        this.all.update(a => a.filter(x => x.notificationId !== id));
        this.del.set(null);
        this.ding.set(false);
        this.toast.success('Notification deleted.');
      },
      error: () => this.ding.set(false)
    });
  }
}

