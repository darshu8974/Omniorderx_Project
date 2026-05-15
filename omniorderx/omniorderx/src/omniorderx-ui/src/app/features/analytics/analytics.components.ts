import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AnalyticsService, AnalyticsReport } from './analytics.service';
import { ToastService } from '../../core/services/toast.service';



function parseMetrics(json: string): { key: string; value: string }[] {
  try {
    const obj = JSON.parse(json);
    return Object.entries(obj).map(([key, value]) => ({ key, value: String(value) }));
  } catch { return []; }
}


@Component({ selector: 'app-analytics-dash', standalone: true, imports: [CommonModule, RouterLink], templateUrl: './analytics-dash.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class AnalyticsDashboardComponent implements OnInit {
  private svc: AnalyticsService = inject(AnalyticsService);
  private toast: ToastService = inject(ToastService);
  loading = signal(true); ding = signal(false);
  items = signal<AnalyticsReport[]>([]); del = signal<AnalyticsReport|null>(null);
  parseM = parseMetrics;
  ngOnInit() { this.svc.getAll().subscribe({ next: (r: AnalyticsReport[]) => { this.items.set(r); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  execDel() {
    const id = this.del()!.reportId!; this.ding.set(true);
    this.svc.delete(id).subscribe({ next: () => { this.items.update(a => a.filter(x => x.reportId !== id)); this.del.set(null); this.ding.set(false); this.toast.success('Deleted.'); }, error: () => this.ding.set(false) });
  }
}


@Component({ selector: 'app-analytics-create', standalone: true, imports: [CommonModule, ReactiveFormsModule, RouterLink], templateUrl: './analytics-create.component.html', styleUrl: '../../shared/styles/shared-styles.css' })
export class AnalyticsCreateComponent {
  private fb: FormBuilder = inject(FormBuilder);
  private svc: AnalyticsService = inject(AnalyticsService);
  private router: Router = inject(Router);
  private toast: ToastService = inject(ToastService);
  saving = signal(false);
  form: FormGroup = this.fb.group({ scope: ['', Validators.required], metrics: ['{}', Validators.required], generatedDate: [''] });
  get f() { return this.form.controls; }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.svc.create(this.form.value).subscribe({ next: () => { this.toast.success('Report generated!'); this.router.navigate(['/analytics']); }, error: () => this.saving.set(false) });
  }
}
