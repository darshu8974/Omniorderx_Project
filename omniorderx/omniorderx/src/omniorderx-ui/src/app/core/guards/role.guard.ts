import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { TokenService } from '../services/token.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const token  = inject(TokenService);
  const router = inject(Router);
  const required: string[] = route.data['roles'] ?? [];
  const user = token.decodePayload();

  if (!user) return router.createUrlTree(['/auth']);
  if (required.length === 0 || required.includes(user.role)) return true;
  return router.createUrlTree(['/dashboard']);
};
