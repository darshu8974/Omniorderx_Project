import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CustomerService } from '../customers.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-customer-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './customer-create.component.html',
  styleUrls: ['./customer-create.component.css']
})
export class CustomerCreateComponent {
  private fb = inject(FormBuilder);
  private svc = inject(CustomerService);
  private router = inject(Router);
  private toast = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^(\+\d{1,3}[\s-]?)?\d{10}$/)]],
    role:  ['', Validators.required]
  });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({
      next: (c: any) => { this.toast.success('Customer created!'); this.router.navigate(['/customers', c.userId]); },
      error: () => this.saving.set(false)
    });
  }
}
