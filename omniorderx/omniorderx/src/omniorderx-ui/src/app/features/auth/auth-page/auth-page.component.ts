import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth-page.component.html',
  styleUrls: ['./auth-page.component.css']
})
export class AuthPageComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);


  mode = signal<'login' | 'register'>('login');
  loading = signal(false);
  errorMsg = signal('');
  successMsg = signal('');


  loginForm: FormGroup = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  registerForm: FormGroup = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['', [Validators.required]]
  });


  switchTo(m: 'login' | 'register'): void {
    this.mode.set(m);
    this.errorMsg.set('');

    if (m === 'login') return;
    this.successMsg.set('');
  }


  onLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMsg.set('');
    this.successMsg.set('');

    const { username, password } = this.loginForm.value;

    this.auth.login(username, password).subscribe({
      next: res => {
        if (res.token) {
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMsg.set('Login failed — no token received.');
        }
        this.loading.set(false);
      },
      error: err => {
        const msg = err.error?.message
          ?? err.error?.error
          ?? 'Invalid username or password.';
        this.errorMsg.set(msg);
        this.loading.set(false);
      }
    });
  }


  onRegister(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMsg.set('');
    this.successMsg.set('');

    const { username, password, role } = this.registerForm.value;

    this.auth.register(username, password, role).subscribe({
      next: res => {
        this.successMsg.set(res.message ?? 'Account created successfully! Please sign in.');
        this.registerForm.reset({ role: '' });
        this.mode.set('login');
        this.loading.set(false);
      },
      error: err => {
        const msg = err.error?.message
          ?? err.error?.error
          ?? 'Registration failed. Please try again.';
        this.errorMsg.set(msg);
        this.loading.set(false);
      }
    });
  }
}
