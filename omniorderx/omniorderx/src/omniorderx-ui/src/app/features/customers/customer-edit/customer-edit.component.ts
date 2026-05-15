import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CustomerService, Customer } from '../customers.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-customer-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './customer-edit.component.html',
  styleUrls: ['./customer-edit.component.css']
})
export class CustomerEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(CustomerService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  loading = signal(true); saving = signal(false);
  customerId = 0;
  form: FormGroup = this.fb.group({
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    role:  ['']
  });
  get f() { return this.form.controls; }
  ngOnInit() {
    this.customerId = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.customerId).subscribe({
      next: (c: Customer) => { this.form.patchValue(c); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.update(this.customerId, this.form.value).subscribe({
      next: () => { this.toast.success('Customer updated.'); this.router.navigate(['/customers', this.customerId]); },
      error: () => this.saving.set(false)
    });
  }
}
