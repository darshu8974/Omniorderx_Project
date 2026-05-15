import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../orders.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-order-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './order-edit.component.html',
  styleUrls: ['./order-edit.component.css']
})
export class OrderEditComponent implements OnInit {
  private fb     = inject(FormBuilder);
  private svc    = inject(OrderService);
  private router = inject(Router);
  private route  = inject(ActivatedRoute);
  private toast  = inject(ToastService);

  loading = signal(true);
  saving  = signal(false);
  orderId = 0;

  form: FormGroup = this.fb.group({
    customerId:      [null, [Validators.required, Validators.min(1)]],
    channel:         ['',   Validators.required],
    fulfillmentType: ['',   Validators.required],
    status:          [''],
    paymentStatus:   ['']
  });

  get f() { return this.form.controls; }

  ngOnInit(): void {
    this.orderId = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.orderId).subscribe({
      next: o => {
        this.form.patchValue({
          customerId:      o.customerId,
          channel:         o.channel,
          fulfillmentType: o.fulfillmentType,
          status:          o.status,
          paymentStatus:   o.paymentStatus
        });
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.update(this.orderId, this.form.value).subscribe({
      next: () => {
        this.toast.success(`Order #${this.orderId} updated.`);
        this.router.navigate(['/orders', this.orderId]);
      },
      error: () => this.saving.set(false)
    });
  }
}
