import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ShipmentService, Shipment, TrackingEventService, TrackingEvent } from './shipments.service';
import { ToastService } from '../../core/services/toast.service';



function chip(s?: string) { return 'chip chip-' + (s ?? '').toLowerCase().replace(/\s+/g, ''); }


@Component({ selector: 'app-shipment-list', standalone: true, imports: [CommonModule, FormsModule, RouterLink], templateUrl: './shipment-list.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class ShipmentListComponent implements OnInit {
  private svc: ShipmentService = inject(ShipmentService);
  private toast: ToastService = inject(ToastService);
  private router: Router = inject(Router);
  loading = signal(true); ding = signal(false);
  all = signal<Shipment[]>([]); del = signal<Shipment|null>(null);
  statusF = '';
  filtered = computed(() => this.statusF ? this.all().filter(s => s.status === this.statusF) : this.all());
  chip = chip;
  ngOnInit() { this.svc.getAll().subscribe({ next: (s: Shipment[]) => { this.all.set(s); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  goDetail(id: number) { this.router.navigate(['/shipments', id]); }
  execDel() {
    const id = this.del()!.shipmentId!; this.ding.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.all.update(a => a.filter(x => x.shipmentId !== id)); this.del.set(null); this.ding.set(false); this.toast.success('Deleted.'); }, error: () => this.ding.set(false) });
  }
}


@Component({ selector: 'app-shipment-detail', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './shipment-detail.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class ShipmentDetailComponent implements OnInit {
  private svc: ShipmentService = inject(ShipmentService);
  private tSvc: TrackingEventService = inject(TrackingEventService);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  private fb: FormBuilder = inject(FormBuilder);
  loading = signal(true); adding = signal(false); id = 0;
  shipment = signal<Shipment|null>(null);
  events = signal<TrackingEvent[]>([]);
  chip = chip;
  evType = this.fb.control('');
  evLoc = this.fb.control('');
  evRem = this.fb.control('');
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (s: Shipment) => { this.shipment.set(s); this.loading.set(false); }, error: () => this.loading.set(false) });
    this.tSvc.getByShipmentId(this.id).subscribe({ next: (e: TrackingEvent[]) => this.events.set(e) });
  }
  addEvent() {
    this.adding.set(true);
    const ev: TrackingEvent = { eventType: this.evType.value!, location: this.evLoc.value!, remarks: this.evRem.value || undefined };
    this.tSvc.create(this.id, ev).subscribe({
      next: (created: TrackingEvent) => {
        this.events.update(arr => [created, ...arr]);
        this.evType.reset(''); this.evLoc.reset(''); this.evRem.reset('');
        this.adding.set(false); this.toast.success('Tracking event added!');
      },
      error: () => this.adding.set(false)
    });
  }
}


@Component({ selector: 'app-shipment-create', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './shipment-create.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class ShipmentCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: ShipmentService = inject(ShipmentService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ orderId: [null, Validators.required], carrier: ['', Validators.required], trackingNumber: ['', Validators.required], shippedDate: [''], status: ['Shipped'] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const payload = { ...this.form.value };
    if (payload.shippedDate && payload.shippedDate.length === 10) payload.shippedDate += 'T00:00:00';
    this.svc.create(payload).subscribe({ next: (s: Shipment) => { this.toast.success('Shipment created!'); this.router.navigate(['/shipments', s.shipmentId]); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-shipment-edit', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './shipment-edit.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class ShipmentEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: ShipmentService = inject(ShipmentService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ orderId: [null], carrier: [''], trackingNumber: [''], shippedDate: [''], deliveredDate: [''], status: [''] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (s: Shipment) => { 
      const patch = { ...s } as any;
      if (patch.shippedDate) patch.shippedDate = patch.shippedDate.toString().substring(0, 10);
      if (patch.deliveredDate) patch.deliveredDate = patch.deliveredDate.toString().substring(0, 10);
      this.form.patchValue(patch); 
      this.loading.set(false); 
    }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    const payload = { ...this.form.value };
    if (payload.shippedDate && payload.shippedDate.length === 10) payload.shippedDate += 'T00:00:00';
    if (payload.deliveredDate && payload.deliveredDate.length === 10) payload.deliveredDate += 'T00:00:00';
    this.svc.update(this.id, payload).subscribe({ next: () => { this.toast.success('Updated.'); this.router.navigate(['/shipments', this.id]); }, error: () => this.saving.set(false) });
  }
}
