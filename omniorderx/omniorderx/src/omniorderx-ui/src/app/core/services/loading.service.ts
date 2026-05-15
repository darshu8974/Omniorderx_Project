import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private _count = 0;
  loading = signal(false);

  start(): void {
    this._count++;
    this.loading.set(true);
  }

  stop(): void {
    this._count = Math.max(0, this._count - 1);
    if (this._count === 0) this.loading.set(false);
  }
}
