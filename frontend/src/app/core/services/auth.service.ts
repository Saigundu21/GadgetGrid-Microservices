import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest, SessionUser } from '../models/auth.model';

const SESSION_KEY = 'gadgetgrid.session';

function readSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) as SessionUser : null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly userState = signal<SessionUser | null>(readSession());
  readonly currentUser = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => !!this.userState()?.jwtToken);
  readonly isAdmin = computed(() => this.userState()?.role === 'ADMIN');
  readonly userRole = computed(() => this.userState()?.role ?? null);

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/api/auth/login`, payload).pipe(
      tap(user => {
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
        this.userState.set(user);
      })
    );
  }

  register(payload: RegisterRequest): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/api/auth/register`, payload);
  }

  logout(): void {
    this.clearSession();
    void this.router.navigateByUrl('/login');
  }

  expireSession(): void {
    this.clearSession();
  }

  private clearSession(): void {
    localStorage.removeItem(SESSION_KEY);
    this.userState.set(null);
  }
}
