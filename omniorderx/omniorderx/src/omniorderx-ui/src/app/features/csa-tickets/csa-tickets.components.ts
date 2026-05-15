import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CsaTicketService, CsaTicket } from './csa-tickets.service';
import { ToastService } from '../../core/services/toast.service';



function chip(s?: string) { return 'chip chip-' + (s ?? '').toLowerCase().replace(/\s+/g, ''); }


@Component({ selector: 'app-ticket-list', standalone: true, imports: [CommonModule, FormsModule, RouterLink], templateUrl: './ticket-list.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class TicketListComponent implements OnInit {
  private svc: CsaTicketService = inject(CsaTicketService);
  private toast: ToastService = inject(ToastService);
  private router: Router = inject(Router);
  loading = signal(true); ding = signal(false);
  all = signal<CsaTicket[]>([]); del = signal<CsaTicket|null>(null);
  orderF: number|null = null;
  filtered = computed(() => this.orderF ? this.all().filter(t => t.orderId === this.orderF) : this.all());
  chip = chip;
  ngOnInit() { this.svc.getAll().subscribe({ next: (t: CsaTicket[]) => { this.all.set(t); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  applyF() { if (this.orderF) this.svc.getByOrderId(this.orderF).subscribe((t: CsaTicket[]) => this.all.set(t)); else this.svc.getAll().subscribe((t: CsaTicket[]) => this.all.set(t)); }
  go(id: number) { this.router.navigate(['/csa-tickets', id]); }
  execDel() {
    const id = this.del()!.ticketId!; this.ding.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.all.update(a => a.filter(x => x.ticketId !== id)); this.del.set(null); this.ding.set(false); this.toast.success('Deleted.'); }, error: () => this.ding.set(false) });
  }
}


@Component({ selector: 'app-ticket-create', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './ticket-create.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class TicketCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: CsaTicketService = inject(CsaTicketService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ orderId: [null, Validators.required], issueType: ['', Validators.required], notes: [''], status: ['Open'] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: (t: CsaTicket) => { this.toast.success('Ticket created!'); this.router.navigate(['/csa-tickets', t.ticketId]); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-ticket-detail', standalone: true, imports: [CommonModule, RouterLink], templateUrl: './ticket-detail.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class TicketDetailComponent implements OnInit {
  private svc: CsaTicketService = inject(CsaTicketService);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); updating = signal(false); id = 0;
  ticket = signal<CsaTicket|null>(null);
  chip = chip;
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (t: CsaTicket) => { this.ticket.set(t); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  setStatus(status: string) {
    this.updating.set(true);
    this.svc.update(this.id, { ...this.ticket()!, status }).subscribe({
      next: (t: CsaTicket) => { this.ticket.set(t); this.updating.set(false); this.toast.success(`Status → ${status}`); },
      error: () => this.updating.set(false)
    });
  }
}
