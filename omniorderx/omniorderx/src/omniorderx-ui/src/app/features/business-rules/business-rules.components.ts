import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { BusinessRuleService, BusinessRule } from './business-rules.service';
import { ToastService } from '../../core/services/toast.service';



function chip(s?: string) { return 'chip chip-' + (s ?? '').toLowerCase(); }


@Component({ selector: 'app-br-list', standalone: true, imports: [CommonModule, RouterLink], templateUrl: './br-list.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class BusinessRuleListComponent implements OnInit {
  private svc: BusinessRuleService = inject(BusinessRuleService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); ding = signal(false); toggling = signal<number|null>(null);
  items = signal<BusinessRule[]>([]); del = signal<BusinessRule|null>(null);
  chip = chip;
  ngOnInit() { this.svc.getAll().subscribe({ next: (r: BusinessRule[]) => { this.items.set(r); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  toggleStatus(r: BusinessRule) {
    const newStatus = r.status === 'Active' ? 'Inactive' : 'Active';
    this.toggling.set(r.ruleId!);
    this.svc.update(r.ruleId!, { ...r, status: newStatus }).subscribe({
      next: () => { this.items.update(a => a.map(x => x.ruleId === r.ruleId ? { ...x, status: newStatus } : x)); this.toggling.set(null); this.toast.success(`Rule → ${newStatus}`); },
      error: () => this.toggling.set(null)
    });
  }
  execDel() {
    const id = this.del()!.ruleId!; this.ding.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.items.update(a => a.filter(x => x.ruleId !== id)); this.del.set(null); this.ding.set(false); this.toast.success('Deleted.'); }, error: () => this.ding.set(false) });
  }
}


@Component({ selector: 'app-br-create', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './br-create.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class BusinessRuleCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: BusinessRuleService = inject(BusinessRuleService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ name: ['', Validators.required], configJson: ['{}', Validators.required], effectiveFrom: [''], effectiveTo: [''], status: ['Active'] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const payload = { ...this.form.value };
    if (payload.effectiveFrom) payload.effectiveFrom += 'T00:00:00'; else payload.effectiveFrom = null;
    if (payload.effectiveTo) payload.effectiveTo += 'T00:00:00'; else payload.effectiveTo = null;
    this.svc.create(payload).subscribe({ next: () => { this.toast.success('Rule created!'); this.router.navigate(['/business-rules']); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-br-edit', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './br-edit.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class BusinessRuleEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: BusinessRuleService = inject(BusinessRuleService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ name: [''], configJson: [''], effectiveFrom: [''], effectiveTo: [''], status: [''] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (r: BusinessRule) => { 
      const data = { ...r };
      if (data.effectiveFrom) data.effectiveFrom = data.effectiveFrom.substring(0, 10);
      if (data.effectiveTo) data.effectiveTo = data.effectiveTo.substring(0, 10);
      this.form.patchValue(data); 
      this.loading.set(false); 
    }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    const payload = { ...this.form.value };
    if (payload.effectiveFrom && payload.effectiveFrom.length === 10) payload.effectiveFrom += 'T00:00:00'; else if (!payload.effectiveFrom) payload.effectiveFrom = null;
    if (payload.effectiveTo && payload.effectiveTo.length === 10) payload.effectiveTo += 'T00:00:00'; else if (!payload.effectiveTo) payload.effectiveTo = null;
    this.svc.update(this.id, payload).subscribe({ next: () => { this.toast.success('Updated.'); this.router.navigate(['/business-rules']); }, error: () => this.saving.set(false) });
  }
}
