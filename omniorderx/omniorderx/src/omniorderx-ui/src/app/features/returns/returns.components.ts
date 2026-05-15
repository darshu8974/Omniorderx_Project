import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ReturnService, ReturnRequest, RefundService, RefundRef } from './returns.service';
import { ToastService } from '../../core/services/toast.service';



function chip(s?: string) { return 'chip chip-' + (s ?? '').toLowerCase().replace(/\s+/g, ''); }


@Component({ selector: 'app-return-list', standalone: true, imports: [CommonModule, FormsModule, RouterLink], templateUrl: './return-list.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class ReturnListComponent implements OnInit {
  private svc: ReturnService = inject(ReturnService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); ding = signal(false);
  all = signal<ReturnRequest[]>([]); del = signal<ReturnRequest|null>(null);
  orderF: number|null = null;
  filtered = computed(() => this.orderF ? this.all().filter(r => r.orderId === this.orderF) : this.all());
  chip = chip;
  ngOnInit() { this.svc.getAll().subscribe({ next: (r: ReturnRequest[]) => { this.all.set(r); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  applyF() { if (this.orderF) this.svc.getByOrderId(this.orderF).subscribe((r: ReturnRequest[]) => this.all.set(r)); else this.svc.getAll().subscribe((r: ReturnRequest[]) => this.all.set(r)); }
  execDel() {
    const id = this.del()!.returnId!; this.ding.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.all.update(a => a.filter(x => x.returnId !== id)); this.del.set(null); this.ding.set(false); this.toast.success('Deleted.'); }, error: () => this.ding.set(false) });
  }
}


@Component({ selector: 'app-return-create', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './return-create.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class ReturnCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: ReturnService = inject(ReturnService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ orderId: [null, Validators.required], lineId: [null, Validators.required], reason: ['', Validators.required], status: ['Initiated'] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: (r: ReturnRequest) => { this.toast.success('Return initiated!'); this.router.navigate(['/returns']); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-return-edit', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './return-edit.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class ReturnEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: ReturnService = inject(ReturnService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ orderId: [null], lineId: [null], reason: [''], status: [''] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (r: ReturnRequest) => { this.form.patchValue(r); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    this.svc.update(this.id, this.form.value).subscribe({ next: () => { this.toast.success('Updated.'); this.router.navigate(['/returns']); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-refund-list', standalone: true, imports: [CommonModule, FormsModule, RouterLink], templateUrl: './refund-list.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class RefundListComponent implements OnInit {
  private svc: RefundService = inject(RefundService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); ding = signal(false);
  all = signal<RefundRef[]>([]); del = signal<RefundRef|null>(null);
  returnF: number|null = null;
  filtered = computed(() => this.returnF ? this.all().filter(r => r.returnId === this.returnF) : this.all());
  chip = chip;
  ngOnInit() { this.svc.getAll().subscribe({ next: (r: RefundRef[]) => { this.all.set(r); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  applyF() { if (this.returnF) this.svc.getByReturnId(this.returnF).subscribe((r: RefundRef[]) => this.all.set(r)); else this.svc.getAll().subscribe((r: RefundRef[]) => this.all.set(r)); }
  execDel() {
    const id = this.del()!.refundId!; this.ding.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.all.update(a => a.filter(x => x.refundId !== id)); this.del.set(null); this.ding.set(false); this.toast.success('Deleted.'); }, error: () => this.ding.set(false) });
  }
}


@Component({ selector: 'app-refund-create', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './refund-create.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class RefundCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: RefundService = inject(RefundService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ returnId: [null, Validators.required], refundAmount: [0, [Validators.required, Validators.min(0)]], refundDate: [''], status: ['Pending'] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: () => { this.toast.success('Refund created!'); this.router.navigate(['/returns/refunds']); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-refund-edit', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './refund-edit.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class RefundEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: RefundService = inject(RefundService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ returnId: [null], refundAmount: [0], refundDate: [''], status: [''] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (r: RefundRef) => { this.form.patchValue(r); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    this.svc.update(this.id, this.form.value).subscribe({ next: () => { this.toast.success('Updated.'); this.router.navigate(['/returns/refunds']); }, error: () => this.saving.set(false) });
  }
}
