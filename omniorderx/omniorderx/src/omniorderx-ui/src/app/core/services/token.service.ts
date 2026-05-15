import { Injectable, signal, computed } from '@angular/core';
import { AppUser } from '../models/auth.model';

const TOKEN_KEY = 'omni_token';

@Injectable({ providedIn: 'root' })
export class TokenService {

  private _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));

  readonly token = this._token.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());

  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    this._token.set(token);
  }

  clearToken(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._token.set(null);
  }

  decodePayload(): AppUser | null {
    const token = this._token();
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return { username: payload.sub, role: payload.role ?? 'USER' };
    } catch {
      return null;
    }
  }
}
