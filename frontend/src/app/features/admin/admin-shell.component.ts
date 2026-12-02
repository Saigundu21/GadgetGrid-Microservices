import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    @if (sidebarOpen()) { <button class="scrim" aria-label="Close admin menu" (click)="sidebarOpen.set(false)"></button> }
    <aside class="admin-sidebar" [class.mobile-open]="sidebarOpen()">
      <a class="admin-brand" routerLink="/admin"><span class="brand-mark"><span class="material-symbols-rounded">grid_view</span></span><span>gadget<span>grid</span><small>CONTROL CENTER</small></span></a>
      <div class="workspace-label">WORKSPACE</div>
      <nav class="admin-nav">
        <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}" (click)="sidebarOpen.set(false)"><span class="material-symbols-rounded">space_dashboard</span>Dashboard overview</a>
        <a routerLink="/admin/products" routerLinkActive="active" (click)="sidebarOpen.set(false)"><span class="material-symbols-rounded">inventory_2</span>Manage products</a>
        <a routerLink="/admin/orders" routerLinkActive="active" (click)="sidebarOpen.set(false)"><span class="material-symbols-rounded">receipt_long</span>Manage orders</a>
      </nav>
      <div class="sidebar-bottom">
        <div class="admin-profile"><span class="admin-avatar">{{ auth.currentUser()?.username?.slice(0,1)?.toUpperCase() }}</span><div><b>{{ auth.currentUser()?.username }}</b><small>Store administrator</small></div></div>
        <a class="side-action" routerLink="/"><span class="material-symbols-rounded">storefront</span>Back to storefront</a>
        <button class="side-action" type="button" (click)="auth.logout()"><span class="material-symbols-rounded">logout</span>Log out</button>
      </div>
    </aside>
    <div class="admin-main">
      <header class="admin-topbar"><button class="menu-toggle" type="button" aria-label="Open menu" (click)="sidebarOpen.set(true)"><span class="material-symbols-rounded">menu</span></button><div class="topbar-title"><span class="material-symbols-rounded">shield_person</span><span>GadgetGrid <b>Admin</b></span></div><div class="topbar-right"><span class="live-dot"></span> Store is live <span class="admin-avatar">{{ auth.currentUser()?.username?.slice(0,1)?.toUpperCase() }}</span></div></header>
      <div class="admin-content"><router-outlet /></div>
    </div>
  `,
  styles: [`
    :host{--sidebar-width:250px;display:block;min-height:100vh;background:#f8fafc}.admin-sidebar{position:fixed;z-index:40;inset:0 auto 0 0;display:flex;flex-direction:column;width:var(--sidebar-width);padding:24px 16px 16px;background:#0f172a;color:#cbd5e1}.admin-brand{display:flex;align-items:center;gap:10px;padding:0 7px;color:white;font-size:17px;font-weight:850;letter-spacing:-.6px}.admin-brand>span:last-child>span{color:#a5b4fc}.admin-brand small{display:block;margin-top:5px;color:#94a3b8;font-size:8px;letter-spacing:1.35px}.brand-mark{display:grid;place-items:center;width:35px;height:35px;border-radius:12px;background:linear-gradient(140deg,#4f46e5,#7c3aed)}.brand-mark span{font-size:20px}.workspace-label{margin:40px 10px 11px;color:#64748b;font-size:8px;font-weight:850;letter-spacing:1.5px}.admin-nav{display:grid;gap:5px}.admin-nav a,.side-action{display:flex;align-items:center;gap:11px;width:100%;padding:12px;border:0;border-radius:10px;background:transparent;color:#94a3b8;text-align:left;font-size:11px;font-weight:700;cursor:pointer;transition:.18s}.admin-nav a:hover,.side-action:hover{background:#ffffff0b;color:white}.admin-nav a.active{background:#4f46e530;color:white;box-shadow:inset 3px 0 #818cf8}.admin-nav .material-symbols-rounded,.side-action .material-symbols-rounded{font-size:19px}.sidebar-bottom{margin-top:auto}.admin-profile{display:flex;align-items:center;gap:10px;margin-bottom:12px;padding:13px 10px;border-bottom:1px solid #ffffff14}.admin-avatar{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:11px;background:#c4b5fd;color:#3730a3;font-size:12px;font-weight:850}.admin-profile b,.admin-profile small{display:block}.admin-profile b{color:#e2e8f0;font-size:10px}.admin-profile small{margin-top:4px;color:#64748b;font-size:8px}.side-action{padding:10px}.admin-main{min-height:100vh;margin-left:var(--sidebar-width)}.admin-topbar{position:sticky;z-index:15;top:0;display:flex;align-items:center;justify-content:space-between;height:67px;padding:0 32px;border-bottom:1px solid #e8edf5;background:#ffffffed;backdrop-filter:blur(14px)}.topbar-title,.topbar-right{display:flex;align-items:center;gap:10px}.topbar-title>.material-symbols-rounded{color:#6366f1;font-size:19px}.topbar-title span:last-child{color:#64748b;font-size:11px}.topbar-title b{color:#0f172a}.topbar-right{color:#64748b;font-size:10px}.topbar-right .admin-avatar{margin-left:8px}.live-dot{width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 0 4px #d1fae5}.admin-content{max-width:1450px;margin:0 auto;padding:29px 32px 55px}.menu-toggle,.scrim{display:none}
    @media(max-width:850px){.admin-sidebar{transform:translateX(-100%);transition:transform .22s ease}.admin-sidebar.mobile-open{transform:translateX(0)}.scrim{display:block;position:fixed;z-index:35;inset:0;border:0;background:#0f172a75}.admin-main{margin-left:0}.menu-toggle{display:grid;place-items:center;border:0;background:transparent;color:#334155;cursor:pointer}.admin-topbar{justify-content:flex-start;gap:14px;padding:0 18px}.topbar-right{margin-left:auto}.admin-content{padding:23px 18px 45px}}
  `]
})
export class AdminShellComponent {
  readonly auth = inject(AuthService);
  readonly sidebarOpen = signal(false);
}
