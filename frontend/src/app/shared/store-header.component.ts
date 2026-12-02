import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { CartService } from '../core/services/cart.service';

@Component({
  selector: 'app-store-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="store-header">
      <div class="page-wrap nav-inner">
        <a class="brand" routerLink="/" aria-label="GadgetGrid home"><span class="brand-mark"><span class="material-symbols-rounded">grid_view</span></span><span>gadget<span>grid</span><small>TECH, REIMAGINED</small></span></a>
        <ng-content select="[header-search]" />
        <nav class="nav-actions">
          @if (auth.isAuthenticated()) {
            <a class="nav-link" routerLink="/orders"><span class="material-symbols-rounded">package_2</span><span class="nav-label">Orders</span></a>
            <a class="cart-link" routerLink="/cart"><span class="material-symbols-rounded">shopping_bag</span><span class="nav-label">Cart</span>@if (cart.totalItemCount() > 0) { <b>{{ cart.totalItemCount() }}</b> }</a>
            <button type="button" class="user-menu" (click)="menuOpen.update(open => !open)"><span class="avatar">{{ auth.currentUser()?.username?.slice(0, 1)?.toUpperCase() }}</span><span class="nav-label">{{ auth.currentUser()?.username }}</span><span class="material-symbols-rounded">expand_more</span></button>
            @if (menuOpen()) {
              <div class="account-menu">
                <div class="account-meta"><strong>{{ auth.currentUser()?.username }}</strong><small>{{ auth.currentUser()?.email }}</small></div>
                @if (auth.isAdmin()) { <a routerLink="/admin" (click)="menuOpen.set(false)">Admin control center</a> }
                <button type="button" (click)="auth.logout()">Sign out</button>
              </div>
            }
          } @else {
            <a class="cart-link" routerLink="/login" [queryParams]="{returnUrl: '/cart'}"><span class="material-symbols-rounded">shopping_bag</span><span class="nav-label">Cart</span></a>
            <a class="sign-in" routerLink="/login">Sign in</a>
          }
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .store-header { position: sticky; z-index: 20; top: 0; color: white; background: linear-gradient(110deg,#4f46e5,#6d3ce6 60%,#7c3aed); box-shadow: 0 5px 22px #312e8130; }
    .nav-inner { display: flex; align-items: center; gap: 30px; min-height: 74px; }
    .brand { display:flex; align-items:center; gap:9px; flex:none; font-size:18px; font-weight:800; line-height:1; letter-spacing:-.7px; }
    .brand > span:last-child > span { color:#b9f1ff; }.brand small { display:block; margin-top:5px; font-size:8px; letter-spacing:1.55px; font-weight:700; opacity:.72; }
    .brand-mark { width:35px;height:35px;border-radius:12px;display:grid;place-items:center;background:#ffffff25; }.brand-mark span {font-size:21px;}
    .nav-actions { position:relative; margin-left:auto; display:flex; align-items:center; gap:18px; }
    .nav-link,.cart-link,.user-menu { display:flex; align-items:center; gap:7px; border:0; color:white; background:transparent; font-size:13px; font-weight:700; cursor:pointer; white-space:nowrap; }
    .nav-link span:first-child,.cart-link span:first-child { font-size:21px; }
    .cart-link { position:relative; }.cart-link b { display:grid;place-items:center;min-width:19px;height:19px;padding:0 5px;margin-left:-10px;margin-top:-17px;border-radius:20px;background:#fb7a30;color:white;font-size:10px;border:2px solid #6d3ce6; }
    .avatar { display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#c4b5fd;color:#4338ca;font-weight:800; }
    .sign-in { padding:9px 16px; border:1px solid #ffffff65; border-radius:999px; font-size:13px; font-weight:700; }
    .account-menu { position:absolute; top:52px; right:0; width:230px; padding:9px; border:1px solid #e2e8f0; border-radius:15px; background:white; box-shadow:0 18px 40px #0f172a24; color:#0f172a; }
    .account-meta { padding:10px 11px 13px; border-bottom:1px solid #f1f5f9; }.account-meta strong,.account-meta small {display:block;}.account-meta small {margin-top:4px;color:#64748b;font-size:11px;}
    .account-menu a,.account-menu button { display:block;width:100%;padding:11px;text-align:left;border:0;border-radius:9px;background:white;color:#334155;font-size:12px;font-weight:700;cursor:pointer; }.account-menu a:hover,.account-menu button:hover {background:#f1f5f9;}
    @media(max-width:720px){.nav-inner{gap:12px;min-height:66px}.nav-actions{gap:12px}.nav-label{display:none}.brand{font-size:16px}.brand small{font-size:7px}.nav-link{display:none}}
  `]
})
export class StoreHeaderComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly menuOpen = signal(false);
}
