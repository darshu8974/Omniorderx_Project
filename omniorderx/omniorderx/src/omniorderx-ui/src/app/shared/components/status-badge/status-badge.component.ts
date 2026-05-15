import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-badge.component.html',
  styleUrls: ['./status-badge.component.css']
})
export class StatusBadgeComponent {
  @Input() status = '';

  get cls(): string {
    const s = this.status?.toLowerCase() ?? '';
    if (['active','delivered','completed','paid','approved','refunded','open'].includes(s)) return 'badge-success';
    if (['pending','initiated','reserved','inprogress','inTransit','shipped'].includes(s)) return 'badge-warning';
    if (['cancelled','failed','rejected','released'].includes(s)) return 'badge-danger';
    if (['created','confirmed','allocated'].includes(s)) return 'badge-info';
    return 'badge-muted';
  }
}
