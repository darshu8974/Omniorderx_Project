import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { InventoryService, Inventory } from '../inventory.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-inventory-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './inventory-create.component.html',
  styleUrls: ['./inventory-create.component.css']
})
export class InventoryCreateComponent {
  private fb = inject(FormBuilder);
  private svc = inject(InventoryService);
  private router = inject(Router);
  private toast = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({
    sku:          ['', Validators.required],
    locationId:   [null, [Validators.required, Validators.min(1)]],
    availableQty: [0,  [Validators.required, Validators.min(0)]],
    reservedQty:  [0]
  });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({
      next: () => { this.toast.success('Item added!'); this.router.navigate(['/inventory']); },
      error: () => this.saving.set(false)
    });
  }
}
