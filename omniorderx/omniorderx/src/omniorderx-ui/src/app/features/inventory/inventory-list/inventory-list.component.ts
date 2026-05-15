import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { InventoryService, Inventory } from '../inventory.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './inventory-list.component.html',
  styleUrls: ['./inventory-list.component.css']
})
export class InventoryListComponent implements OnInit {
  private svc = inject(InventoryService);
  private toast = inject(ToastService);
  loading = signal(true); deleting = signal(false);
  items = signal<Inventory[]>([]); deleteTarget = signal<Inventory | null>(null);
  searchCtrl = new FormControl('');
  filterTrigger = signal(0);
  filtered = computed(() => {
    this.filterTrigger();
    const q = (this.searchCtrl.value ?? '').toLowerCase();
    return q ? this.items().filter(i => i.sku?.toLowerCase().includes(q) || String(i.locationId).includes(q)) : this.items();
  });
  ngOnInit() { this.searchCtrl.valueChanges.subscribe(() => this.filterTrigger.update(n => n + 1)); this.svc.getAll().subscribe({ next: (i: Inventory[]) => { this.items.set(i); this.loading.set(false); }, error: () => this.loading.set(false) }); }
  confirmDelete(i: Inventory) { this.deleteTarget.set(i); }
  executeDelete() {
    const id = this.deleteTarget()!.inventoryId!;
    this.deleting.set(true);
    this.svc.delete(id).subscribe({
      next: () => { this.items.update(arr => arr.filter(x => x.inventoryId !== id)); this.deleteTarget.set(null); this.deleting.set(false); this.toast.success('Item deleted.'); },
      error: () => this.deleting.set(false)
    });
  }
}
