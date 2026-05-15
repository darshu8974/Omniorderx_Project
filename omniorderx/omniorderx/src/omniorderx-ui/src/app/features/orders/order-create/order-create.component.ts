import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { OrderService } from '../orders.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-order-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './order-create.component.html',
  styleUrls: ['./order-create.component.css']
})
export class OrderCreateComponent {
  private fb     = inject(FormBuilder);
  private svc    = inject(OrderService);
  private router = inject(Router);
  private toast  = inject(ToastService);

  saving = signal(false);
  createdOrderId = signal<number | null>(null);

  form: FormGroup = this.fb.group({
    customerId:      [null, [Validators.required, Validators.min(1)]],
    channel:         ['',   Validators.required],
    fulfillmentType: ['',   Validators.required],
    orderLines:      this.fb.array([]),
    addresses:       this.fb.array([])
  });

  get f()             { return this.form.controls; }
  get linesArray()    { return this.form.get('orderLines') as FormArray; }
  get addressesArray(){ return this.form.get('addresses')  as FormArray; }

  getLineGroup(i: number) { return this.linesArray.at(i) as FormGroup; }
  getAddrGroup(i: number) { return this.addressesArray.at(i) as FormGroup; }

 estimatedTotal(): number {
  return this.linesArray.controls.reduce((sum, c) => {
    const g = c as FormGroup;
    const qty = Number(g.get('quantity')?.value) || 0;
    const price = Number(g.get('unitPrice')?.value) || 0;
    return sum + qty * price;
  }, 0);
}

  addLine(): void {
    this.linesArray.push(this.fb.group({
      sku:       ['', Validators.required],
      quantity:  [1,  [Validators.required, Validators.min(1)]],
      unitPrice: [0,  [Validators.required, Validators.min(0)]]
    }));
  }

  removeLine(i: number): void { this.linesArray.removeAt(i); }

  addAddress(): void {
    this.addressesArray.push(this.fb.group({
      type:        ['', Validators.required],
      addressJson: ['', Validators.required]
    }));
  }

  removeAddress(i: number): void { this.addressesArray.removeAt(i); }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({
      next: o => {
        this.saving.set(false);
        this.createdOrderId.set(o.orderId ?? null);
      },
      error: () => this.saving.set(false)
    });
  }

  closeSuccessModal(): void {
    const id = this.createdOrderId();
    this.createdOrderId.set(null);
    if (id) this.router.navigate(['/orders', id]);
    else    this.router.navigate(['/orders']);
  }
}
