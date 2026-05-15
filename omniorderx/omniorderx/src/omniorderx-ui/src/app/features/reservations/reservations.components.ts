import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ReservationService, Reservation } from './reservations.service';
import { ToastService } from '../../core/services/toast.service';




@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reservation-list.component.html',
  styleUrl: '../../shared/styles/shared-styles.css'
})
export class ReservationListComponent implements OnInit {
  private svc: ReservationService = inject(ReservationService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); deleting = signal(false);
  all = signal<Reservation[]>([]); deleteTarget = signal<Reservation | null>(null);
  statusFilter = '';
  filtered = computed(() => { const a = this.all(); return this.statusFilter ? a.filter(r => r.status === this.statusFilter) : a; });
  ngOnInit() { this.svc.getAll().subscribe({ next: (r: Reservation[]) => { this.all.set(r); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  onFilterChange(val: string) { this.statusFilter = val; this.all.update(a => [...a]); }
  executeDelete() {
    const id = this.deleteTarget()!.reservationId!; this.deleting.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.all.update(a => a.filter(x => x.reservationId !== id)); this.deleteTarget.set(null); this.deleting.set(false); this.toast.success('Deleted.'); }, error: () => this.deleting.set(false) });
  }
}


@Component({
  selector: 'app-reservation-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reservation-create.component.html',
  styleUrl: '../../shared/styles/shared-styles.css'
})
export class ReservationCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: ReservationService = inject(ReservationService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ orderId: [null, Validators.required], lineId: [null, Validators.required], sku: ['', Validators.required], locationId: [null, Validators.required], quantity: [1, [Validators.required, Validators.min(1)]], status: ['Active'] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: () => { this.toast.success('Reservation created!'); this.router.navigate(['/reservations']); }, error: () => this.saving.set(false) });
  }
}


@Component({
  selector: 'app-reservation-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reservation-edit.component.html',
  styleUrl: '../../shared/styles/shared-styles.css'
})
export class ReservationEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: ReservationService = inject(ReservationService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ orderId: [null], lineId: [null], sku: [''], locationId: [null], quantity: [1], status: [''] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (r: Reservation) => { this.form.patchValue(r); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    this.svc.update(this.id, this.form.value).subscribe({ next: () => { this.toast.success('Updated.'); this.router.navigate(['/reservations']); }, error: () => this.saving.set(false) });
  }
}
