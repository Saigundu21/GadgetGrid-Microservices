import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartItem, CartRequest } from '../models/cart.model';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly itemsState = signal<CartItem[]>([]);
  private readonly loadingState = signal(this.auth.isAuthenticated());
  readonly items = this.itemsState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly totalItemCount = computed(() => this.itemsState().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() => this.itemsState().reduce((sum, item) => sum + item.price * item.quantity, 0));
  private readonly url = `${environment.apiUrl}/api/cart`;

  constructor() {
    effect(() => {
      if (this.auth.currentUser()) this.load();
      else { this.itemsState.set([]); this.loadingState.set(false); }
    });
  }

  load(): void {
    this.loadingState.set(true);
    this.http.get<CartItem[]>(this.url).subscribe({
      next: items => { this.itemsState.set(items); this.loadingState.set(false); },
      error: error => { this.loadingState.set(false); this.toast.error(this.errorMessage(error, 'Could not load your cart')); }
    });
  }

  add(productId: number, quantity = 1): Observable<CartItem> {
    const payload: CartRequest = { productId, quantity };
    return this.http.post<CartItem>(`${this.url}/add`, payload);
  }

  remove(productId: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${productId}`);
  }

  clear(): Observable<void> {
    return this.http.delete<void>(`${this.url}/clear`);
  }

  refresh(): void {
    this.load();
  }

  private errorMessage(error: { error?: { error?: string; message?: string } }, fallback: string): string {
    return error.error?.error ?? error.error?.message ?? fallback;
  }
}
