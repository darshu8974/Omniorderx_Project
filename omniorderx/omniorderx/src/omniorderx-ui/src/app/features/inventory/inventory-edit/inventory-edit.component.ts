import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { InventoryService, Inventory } from '../inventory.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-inventory-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './inventory-edit.component.html',
  styleUrls: ['./inventory-edit.component.css']
})
export class InventoryEditComponent implements OnInit {
  private fb = inject(FormBuilder); private svc = inject(InventoryService);
  private router = inject(Router); private route = inject(ActivatedRoute); private toast = inject(ToastService);
  loading = signal(true); saving = signal(false); itemId = 0;
  form: FormGroup = this.fb.group({
    sku: ['', Validators.required], locationId: [null, Validators.required],
    availableQty: [0, [Validators.required, Validators.min(0)]], reservedQty: [0]
  });
  get f() { return this.form.controls; }
  ngOnInit() {
    this.itemId = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.itemId).subscribe({ next: (i: Inventory) => { this.form.patchValue(i); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.update(this.itemId, this.form.value).subscribe({
      next: () => { this.toast.success('Item updated.'); this.router.navigate(['/inventory']); },
      error: () => this.saving.set(false)
    });
  }
}
