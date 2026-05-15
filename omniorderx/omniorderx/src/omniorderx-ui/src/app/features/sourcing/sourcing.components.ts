import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { SourcingRuleService, SourcingRule, SourcingDecisionService, SourcingDecision } from './sourcing.service';
import { ToastService } from '../../core/services/toast.service';



function chipClass(status?: string) {
  const s = (status ?? '').toLowerCase().replace(/\s+/g, '');
  return `chip chip-${s}`;
}


@Component({ selector: 'app-rule-list', standalone: true, imports: [CommonModule, RouterLink], templateUrl: './rule-list.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class SourcingRuleListComponent implements OnInit {
  private svc: SourcingRuleService = inject(SourcingRuleService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); ding = signal(false);
  items = signal<SourcingRule[]>([]); del = signal<SourcingRule|null>(null);
  chipClass = chipClass;
  ngOnInit() { this.svc.getAll().subscribe({ next: (r: SourcingRule[]) => { this.items.set(r); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  execDel() {
    const id = this.del()!.ruleId!; this.ding.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.items.update(a => a.filter(x => x.ruleId !== id)); this.del.set(null); this.ding.set(false); this.toast.success('Deleted.'); }, error: () => this.ding.set(false) });
  }
}


@Component({ selector: 'app-rule-create', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './rule-create.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class SourcingRuleCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: SourcingRuleService = inject(SourcingRuleService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ priority: [1, [Validators.required, Validators.min(1)]], criteriaJson: ['{}', Validators.required], strategy: ['', Validators.required], status: ['Active'] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: () => { this.toast.success('Rule created!'); this.router.navigate(['/sourcing/rules']); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-rule-edit', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './rule-edit.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class SourcingRuleEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: SourcingRuleService = inject(SourcingRuleService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ priority: [1], criteriaJson: [''], strategy: [''], status: [''] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (r: SourcingRule) => { this.form.patchValue(r); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    this.svc.update(this.id, this.form.value).subscribe({ next: () => { this.toast.success('Updated.'); this.router.navigate(['/sourcing/rules']); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-decision-list', standalone: true, imports: [CommonModule, RouterLink], templateUrl: './decision-list.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class SourcingDecisionListComponent implements OnInit {
  private svc: SourcingDecisionService = inject(SourcingDecisionService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); ding = signal(false);
  items = signal<SourcingDecision[]>([]); del = signal<SourcingDecision|null>(null);
  ngOnInit() { this.svc.getAll().subscribe({ next: (d: SourcingDecision[]) => { this.items.set(d); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  execDel() {
    const id = this.del()!.decisionId!; this.ding.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.items.update(a => a.filter(x => x.decisionId !== id)); this.del.set(null); this.ding.set(false); this.toast.success('Deleted.'); }, error: () => this.ding.set(false) });
  }
}


@Component({ selector: 'app-decision-create', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './decision-create.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class SourcingDecisionCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: SourcingDecisionService = inject(SourcingDecisionService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ orderId: [null, Validators.required], lineId: [null, Validators.required], selectedLocationId: [null, Validators.required] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: () => { this.toast.success('Decision created!'); this.router.navigate(['/sourcing/decisions']); }, error: () => this.saving.set(false) });
  }
}


@Component({ selector: 'app-decision-edit', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './decision-edit.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class SourcingDecisionEditComponent implements OnInit {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: SourcingDecisionService = inject(SourcingDecisionService);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); saving = signal(false); id = 0;
  form: FormGroup = this.fb.group({ orderId: [null], lineId: [null], selectedLocationId: [null] });
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.id).subscribe({ next: (d: SourcingDecision) => { this.form.patchValue(d); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
  submit() {
    this.saving.set(true);
    this.svc.update(this.id, this.form.value).subscribe({ next: () => { this.toast.success('Updated.'); this.router.navigate(['/sourcing/decisions']); }, error: () => this.saving.set(false) });
  }
}
