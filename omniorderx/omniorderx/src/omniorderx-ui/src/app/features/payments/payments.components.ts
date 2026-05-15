import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { PaymentService, PaymentRef } from './payments.service';
import { ToastService } from '../../core/services/toast.service';




@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './payment-list.component.html',
  styleUrl: '../../shared/styles/shared-styles.css'
})
export class PaymentListComponent implements OnInit {
  private svc: PaymentService = inject(PaymentService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); deleting = signal(false);
  all = signal<PaymentRef[]>([]); deleteTarget = signal<PaymentRef | null>(null);
  orderFilter: number | null = null;
  filtered = computed(() => this.orderFilter ? this.all().filter(p => p.orderId === this.orderFilter) : this.all());
  ngOnInit() { this.svc.getAll().subscribe({ next: (p: PaymentRef[]) => { this.all.set(p); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  filterByOrder() { if (this.orderFilter) this.svc.getByOrderId(this.orderFilter).subscribe((p: PaymentRef[]) => this.all.set(p)); else this.svc.getAll().subscribe((p: PaymentRef[]) => this.all.set(p)); }
  executeDelete() {
    const id = this.deleteTarget()!.paymentRefId!; this.deleting.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.all.update(a => a.filter(x => x.paymentRefId !== id)); this.deleteTarget.set(null); this.deleting.set(false); this.toast.success('Payment deleted.'); }, error: () => this.deleting.set(false) });
  }
}


@Component({
  selector: 'app-payment-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './payment-create.component.html',
  styleUrl: '../../shared/styles/shared-styles.css'
})
export class PaymentCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: PaymentService = inject(PaymentService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ orderId: [null, Validators.required], amount: [0, [Validators.required, Validators.min(0)]], mode: ['', Validators.required], authCode: [''], status: ['Pending'] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: () => { this.toast.success('Payment recorded!'); this.router.navigate(['/payments']); }, error: () => this.saving.set(false) });
  }
}


@Component({
  selector: 'app-payment-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './payment-edit.component.html',
  styleUrl: '../../shared/styles/shared-styles.css'
})
export class PaymentEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: PaymentService = inject(PaymentService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ orderId: [null], amount: [0], mode: [''], authCode: [''], status: [''] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (p: PaymentRef) => { this.form.patchValue(p); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    this.svc.update(this.id, this.form.value).subscribe({ next: () => { this.toast.success('Payment updated.'); this.router.navigate(['/payments']); }, error: () => this.saving.set(false) });
  }
}
