import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

const TOKEN_KEY = 'omni_token';

export interface AuthResponse {
  message: string;
  token: string | null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http   = inject(HttpClient);
  private router = inject(Router);
  private base   = `${environment.apiUrl}/auth`;

  

  
  login(username: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.base}/login`, { username, password })
      .pipe(
        tap(res => {
          if (res.token) {
            localStorage.setItem(TOKEN_KEY, res.token);
          }
        })
      );
  }

  
  register(username: string, password: string, role: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/register`, {
      username,
      password,
      role
    });
  }

  
  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.router.navigate(['/auth']);
  }

  

  
  isLoggedIn(): boolean {
    return !!localStorage.getItem(TOKEN_KEY);
  }

  
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  
  getUsername(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      
      const payloadBase64 = token.split('.')[1];
      
      const padded = payloadBase64
        .replace(/-/g, '+')
        .replace(/_/g, '/');
      const decoded = atob(padded);
      const payload = JSON.parse(decoded);
      return payload.sub ?? null;
    } catch {
      
      return null;
    }
  }

  
  getRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payloadBase64 = token.split('.')[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/');
      const payload = JSON.parse(atob(payloadBase64));
      return payload.role ?? null;
    } catch {
      return null;
    }
  }

  
  hasRole(role: string): boolean {
    const userRole = this.getRole();
    return userRole?.toUpperCase() === role.toUpperCase();
  }
}
