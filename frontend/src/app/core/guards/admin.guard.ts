import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.userRole() === 'ADMIN') return true;
  inject(ToastService).error('Access denied: Admin privileges required');
  return router.createUrlTree(['/']);
};
