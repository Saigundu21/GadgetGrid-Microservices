import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);
  const isApiRequest = request.url.startsWith(environment.apiUrl);
  const isPublicAuth = request.url.includes('/api/auth/login') || request.url.includes('/api/auth/register');
  const token = auth.currentUser()?.jwtToken;
  const outgoing = isApiRequest && token && !isPublicAuth
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;

  return next(outgoing).pipe(catchError((error: unknown) => {
    if (error instanceof HttpErrorResponse && isApiRequest) {
      if (error.status === 401 && !isPublicAuth) {
        auth.expireSession();
        toast.info('Your session expired. Please sign in again.');
        void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      } else if (error.status === 403) {
        toast.error('Access denied: Admin privileges required');
      }
    }
    return throwError(() => error);
  }));
};
