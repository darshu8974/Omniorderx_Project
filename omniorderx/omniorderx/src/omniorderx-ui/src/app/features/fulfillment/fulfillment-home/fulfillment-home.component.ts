import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FulfillmentTaskService, FulfillmentEventService, FulfillmentTask, FulfillmentEvent } from '../fulfillment.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-fulfillment-home',
  standalone: true,
  imports: [CommonModule, StatusBadgeComponent, PageHeaderComponent, EmptyStateComponent],
  templateUrl: './fulfillment-home.component.html',
  styleUrls: ['./fulfillment-home.component.css']
})
export class FulfillmentHomeComponent implements OnInit {
  private tasksSvc  = inject(FulfillmentTaskService);
  private eventsSvc = inject(FulfillmentEventService);
  tab    = signal<'tasks' | 'events'>('tasks');
  tasks  = signal<FulfillmentTask[]>([]);
  events = signal<FulfillmentEvent[]>([]);
  ngOnInit() {
    this.tasksSvc.getAll().subscribe((t: FulfillmentTask[]) => this.tasks.set(t));
    this.eventsSvc.getAll().subscribe((e: FulfillmentEvent[]) => this.events.set(e));
  }
}
