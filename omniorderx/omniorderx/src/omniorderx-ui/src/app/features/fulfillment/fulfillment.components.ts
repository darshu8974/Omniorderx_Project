import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FulfillmentTaskService, FulfillmentTask, FulfillmentEventService, FulfillmentEvent } from './fulfillment.service';
import { ToastService } from '../../core/services/toast.service';



function chip(s?: string) { return 'chip chip-' + (s ?? '').toLowerCase().replace(/\s+/g, ''); }


@Component({ selector: 'app-task-list', standalone: true, imports: [CommonModule, FormsModule, RouterLink], templateUrl: './task-list.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class FulfillmentTaskListComponent implements OnInit {
  private svc: FulfillmentTaskService = inject(FulfillmentTaskService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); ding = signal(false);
  all = signal<FulfillmentTask[]>([]); del = signal<FulfillmentTask|null>(null);
  statusF = ''; locF: number|null = null;
  filtered = computed(() => {
    let r = this.all();
    if (this.statusF) r = r.filter(t => t.status === this.statusF);
    if (this.locF) r = r.filter(t => t.locationId === this.locF);
    return r;
  });
  chip = chip;
  ngOnInit() { this.svc.getAll().subscribe({ next: (t: FulfillmentTask[]) => { this.all.set(t); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  applyF() { this.all.update(a => [...a]); }
  execDel() {
    const id = this.del()!.taskId!; this.ding.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.all.update(a => a.filter(x => x.taskId !== id)); this.del.set(null); this.ding.set(false); this.toast.success('Deleted.'); }, error: () => this.ding.set(false) });
  }
}


@Component({ selector: 'app-task-create', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './task-create.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class FulfillmentTaskCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: FulfillmentTaskService = inject(FulfillmentTaskService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ orderId: [null, Validators.required], lineId: [null, Validators.required], locationId: [null, Validators.required], taskType: ['', Validators.required], assignedTo: [''], status: ['Pending'] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: () => { this.toast.success('Task created!'); this.router.navigate(['/fulfillment/tasks']); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-task-edit', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './task-edit.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class FulfillmentTaskEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: FulfillmentTaskService = inject(FulfillmentTaskService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ orderId: [null], lineId: [null], locationId: [null], taskType: [''], assignedTo: [''], status: [''] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (t: FulfillmentTask) => { this.form.patchValue(t); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    this.svc.update(this.id, this.form.value).subscribe({ next: () => { this.toast.success('Updated.'); this.router.navigate(['/fulfillment/tasks']); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-event-list', standalone: true, imports: [CommonModule, FormsModule, RouterLink], templateUrl: './event-list.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class FulfillmentEventListComponent implements OnInit {
  private svc: FulfillmentEventService = inject(FulfillmentEventService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); ding = signal(false);
  all = signal<FulfillmentEvent[]>([]); del = signal<FulfillmentEvent|null>(null);
  orderF: number|null = null;
  filtered = computed(() => this.orderF ? this.all().filter(e => e.orderId === this.orderF) : this.all());
  ngOnInit() { this.svc.getAll().subscribe({ next: (e: FulfillmentEvent[]) => { this.all.set(e); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  applyF() { if (this.orderF) this.svc.getByOrderId(this.orderF).subscribe((e: FulfillmentEvent[]) => this.all.set(e)); else this.svc.getAll().subscribe((e: FulfillmentEvent[]) => this.all.set(e)); }
  execDel() {
    const id = this.del()!.eventId!; this.ding.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.all.update(a => a.filter(x => x.eventId !== id)); this.del.set(null); this.ding.set(false); this.toast.success('Deleted.'); }, error: () => this.ding.set(false) });
  }
}


@Component({ selector: 'app-event-create', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './event-create.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class FulfillmentEventCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: FulfillmentEventService = inject(FulfillmentEventService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ orderId: [null, Validators.required], eventType: ['', Validators.required], eventTime: [''], notes: [''] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: () => { this.toast.success('Event created!'); this.router.navigate(['/fulfillment/events']); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-event-edit', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './event-edit.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class FulfillmentEventEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: FulfillmentEventService = inject(FulfillmentEventService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ orderId: [null], eventType: [''], eventTime: [''], notes: [''] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (e: FulfillmentEvent) => { this.form.patchValue(e); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    this.svc.update(this.id, this.form.value).subscribe({ next: () => { this.toast.success('Updated.'); this.router.navigate(['/fulfillment/events']); }, error: () => this.saving.set(false) });
  }
}
