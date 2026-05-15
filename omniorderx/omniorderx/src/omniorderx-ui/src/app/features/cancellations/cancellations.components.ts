import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CancellationService, Cancellation } from './cancellations.service';
import { ToastService } from '../../core/services/toast.service';



@Component({
  selector: 'app-cancellation-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cancellation-list.component.html',
  styleUrl: '../../shared/styles/shared-styles.css'
})
export class CancellationListComponent implements OnInit {
  private svc: CancellationService = inject(CancellationService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); deleting = signal(false);
  items = signal<Cancellation[]>([]); deleteTarget = signal<Cancellation | null>(null);
  ngOnInit() { this.svc.getAll().subscribe({ next: (c: Cancellation[]) => { this.items.set(c); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  executeDelete() {
    const id = this.deleteTarget()!.cancellationId!; this.deleting.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.items.update(a => a.filter(x => x.cancellationId !== id)); this.deleteTarget.set(null); this.deleting.set(false); this.toast.success('Cancellation deleted.'); }, error: () => this.deleting.set(false) });
  }
}

@Component({
  selector: 'app-cancellation-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './cancellation-create.component.html',
  styleUrl: '../../shared/styles/shared-styles.css'
})
export class CancellationCreateComponent {

  private fb: FormBuilder = inject(FormBuilder);
  private svc: CancellationService = inject(CancellationService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ orderId: [null, Validators.required], lineId: [null], reason: ['', Validators.required], cancelDate: [''], status: ['Pending'] });
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: () => { this.toast.success('Cancellation created!'); this.router.navigate(['/cancellations']); }, error: () => this.saving.set(false) });
  }
}

@Component({
  selector: 'app-cancellation-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './cancellation-edit.component.html',
  styleUrl: '../../shared/styles/shared-styles.css'
})
export class CancellationEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: CancellationService = inject(CancellationService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ orderId: [null], lineId: [null], reason: [''], cancelDate: [''], status: [''] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (c: Cancellation) => { this.form.patchValue(c); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    this.svc.update(this.id, this.form.value).subscribe({ next: () => { this.toast.success('Updated.'); this.router.navigate(['/cancellations']); }, error: () => this.saving.set(false) });
  }
}
