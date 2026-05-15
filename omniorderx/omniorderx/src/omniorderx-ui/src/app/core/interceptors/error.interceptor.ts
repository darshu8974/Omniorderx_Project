import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { ToastService } from '../services/toast.service';
import { TokenService } from '../services/token.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const toast  = inject(ToastService);
  const token  = inject(TokenService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        token.clearToken();
        router.navigate(['/auth']);
        toast.error('Session expired. Please log in again.');
      } else if (err.status === 403) {
        toast.error('Access denied. Insufficient permissions.');
      } else if (err.status === 0) {
        toast.error('Cannot reach server. Is the backend running?');
      } else {
        const msg = err.error?.message ?? err.message ?? 'An unexpected error occurred.';
        toast.error(msg);
      }
      return throwError(() => err);
    })
  );
};
