import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ShipmentService, TrackingEventService, Shipment, TrackingEvent } from '../shipments.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-shipment-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent, PageHeaderComponent],
  templateUrl: './shipment-detail.component.html',
  styleUrls: ['./shipment-detail.component.css']
})
export class ShipmentDetailComponent implements OnInit {
  private shipSvc  = inject(ShipmentService);
  private trackSvc = inject(TrackingEventService);
  private route    = inject(ActivatedRoute);
  shipment = signal<Shipment | null>(null);
  events   = signal<TrackingEvent[]>([]);
  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.shipSvc.getById(id).subscribe((s: Shipment) => this.shipment.set(s));
    this.trackSvc.getByShipmentId(id).subscribe((e: TrackingEvent[]) => this.events.set(e));
  }
}
