import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Order } from '../../core/models/order.model';
import { Product } from '../../core/models/product.model';
import { OrderService } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink],
  template: `
    <section class="dashboard">
      <header class="admin-heading"><div><span class="admin-eyebrow">YOUR STORE AT A GLANCE</span><h1>Good morning, {{ greetingName() }} <span>✦</span></h1><p>Here’s what’s happening across your GadgetGrid store today.</p></div><a routerLink="/" class="view-store"><span class="material-symbols-rounded">open_in_new</span> View storefront</a></header>
      @if (loading()) { <div class="kpi-grid">@for (s of [1,2,3,4]; track s){<div class="kpi-skeleton"></div>}</div> }
      @else {
        <div class="kpi-grid">
          <article class="kpi-card revenue"><div class="kpi-top"><span>Total revenue</span><i class="material-symbols-rounded">payments</i></div><strong>{{ revenue() | currency:'INR':'symbol':'1.0-0' }}</strong><small>From paid customer orders</small><span class="kpi-decoration"></span></article>
          <article class="kpi-card products"><div class="kpi-top"><span>Total products</span><i class="material-symbols-rounded">inventory_2</i></div><strong>{{ products().length }}</strong><small>In your product catalog</small><span class="kpi-decoration"></span></article>
          <article class="kpi-card pending"><div class="kpi-top"><span>Pending orders</span><i class="material-symbols-rounded">pending_actions</i></div><strong>{{ pendingOrders() }}</strong><small>Orders awaiting payment</small><span class="kpi-decoration"></span></article>
          <article class="kpi-card paid"><div class="kpi-top"><span>Paid orders</span><i class="material-symbols-rounded">task_alt</i></div><strong>{{ paidOrders() }}</strong><small>Successfully completed</small><span class="kpi-decoration"></span></article>
        </div>
      }
      <div class="dashboard-grid">
        <section class="panel recent-panel"><header class="panel-heading"><div><h2>Recent orders</h2><p>A quick look at the latest activity.</p></div><a routerLink="/admin/orders">All orders <span class="material-symbols-rounded">arrow_forward</span></a></header>
          @if (loading()) { @for (s of [1,2,3];track s){<div class="recent-skeleton"></div>} }
          @else if (recentOrders().length) {
            <div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>
              @for (order of recentOrders();track order.id) { <tr><td class="order-ref">#GG-{{ order.id }}</td><td>{{ order.userId }}</td><td>{{ order.createdAt | date:'MMM d, y' }}</td><td><b>{{ order.totalAmount | currency:'INR':'symbol':'1.0-0' }}</b></td><td><span class="status-pill" [class.status-paid]="order.status === 'PAID'" [class.status-pending]="order.status === 'PENDING'" [class.status-cancelled]="order.status === 'CANCELLED'">{{ order.status }}</span></td></tr> }
            </tbody></table></div>
          } @else { <div class="no-orders"><span class="material-symbols-rounded">shopping_bag</span><p>Your first order is just around the corner.</p></div> }
        </section>
        <aside class="quick-panel"><span class="quick-eyebrow">MAKE IT HAPPEN</span><h2>Quick actions</h2><p>Keep your store humming along.</p><a routerLink="/admin/products"><span class="quick-icon purple material-symbols-rounded">add_box</span><span><b>Add a product</b><small>Grow your catalog</small></span><span class="material-symbols-rounded quick-arrow">arrow_forward</span></a><a routerLink="/admin/orders"><span class="quick-icon orange material-symbols-rounded">local_shipping</span><span><b>Manage orders</b><small>Review recent activity</small></span><span class="material-symbols-rounded quick-arrow">arrow_forward</span></a><a routerLink="/"><span class="quick-icon cyan material-symbols-rounded">storefront</span><span><b>Visit storefront</b><small>See your store live</small></span><span class="material-symbols-rounded quick-arrow">arrow_forward</span></a></aside>
      </div>
    </section>
  `,
  styles: [`
    .admin-heading{display:flex;align-items:end;justify-content:space-between;margin-bottom:25px}.admin-eyebrow,.quick-eyebrow{color:#818cf8;font-size:9px;font-weight:850;letter-spacing:1.5px}.admin-heading h1{margin:7px 0 5px;color:#0f172a;font-size:28px;letter-spacing:-1.1px}.admin-heading h1 span{color:#f59e0b;font-size:21px}.admin-heading p{margin:0;color:#94a3b8;font-size:11px}.view-store{display:flex;align-items:center;gap:6px;padding:9px 12px;border:1px solid #e2e8f0;border-radius:10px;background:white;color:#475569;font-size:10px;font-weight:750}.view-store span{color:#6366f1;font-size:16px}.kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.kpi-card{position:relative;overflow:hidden;padding:18px;border-radius:16px;color:white;box-shadow:0 10px 20px #0f172a14}.kpi-card.revenue{background:linear-gradient(130deg,#4f46e5,#7c3aed)}.kpi-card.products{background:linear-gradient(130deg,#0891b2,#06b6d4)}.kpi-card.pending{background:linear-gradient(130deg,#ea580c,#fb923c)}.kpi-card.paid{background:linear-gradient(130deg,#059669,#34d399)}.kpi-top{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:700}.kpi-top i{display:grid;place-items:center;width:31px;height:31px;border-radius:10px;background:#ffffff2b;font-size:17px;font-style:normal}.kpi-card>strong{position:relative;z-index:1;display:block;margin:14px 0 5px;font-size:27px;letter-spacing:-.8px}.kpi-card>small{position:relative;z-index:1;color:#ffffffc9;font-size:9px}.kpi-decoration{position:absolute;right:-20px;bottom:-48px;width:130px;height:130px;border:1px solid #ffffff25;border-radius:50%;box-shadow:0 0 0 15px #ffffff0e,0 0 0 30px #ffffff0b}.dashboard-grid{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(240px,.8fr);gap:17px;margin-top:19px}.panel,.quick-panel{overflow:hidden;border:1px solid #e8edf5;border-radius:16px;background:white}.panel-heading{display:flex;align-items:center;justify-content:space-between;padding:18px 19px}.panel-heading h2,.quick-panel h2{margin:0;font-size:14px;letter-spacing:-.3px}.panel-heading p,.quick-panel>p{margin:4px 0 0;color:#94a3b8;font-size:9px}.panel-heading>a{display:flex;align-items:center;gap:4px;color:#6366f1;font-size:9px;font-weight:800}.panel-heading>a span{font-size:15px}.table-wrap{border:0;border-radius:0}table{min-width:560px}th{padding:11px 14px;font-size:8px}td{padding:13px 14px;font-size:9px}.order-ref{color:#4f46e5;font-weight:800}.quick-panel{padding:19px}.quick-panel h2{margin-top:7px;font-size:17px}.quick-panel>p{margin:4px 0 15px}.quick-panel>a{display:flex;align-items:center;gap:10px;padding:11px 0;border-top:1px solid #f1f5f9}.quick-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:10px;font-size:19px}.purple{background:#eef2ff;color:#4f46e5}.orange{background:#fff7ed;color:#ea580c}.cyan{background:#ecfeff;color:#0891b2}.quick-panel>a b,.quick-panel>a small{display:block}.quick-panel>a b{font-size:9px}.quick-panel>a small{margin-top:3px;color:#94a3b8;font-size:8px}.quick-arrow{margin-left:auto;color:#94a3b8;font-size:16px}.kpi-skeleton{height:112px;border-radius:16px;background:#e2e8f0;animation:pulse 1.2s infinite}.recent-skeleton{height:42px;margin:0 15px;border-bottom:1px solid #f1f5f9;background:#f8fafc;animation:pulse 1.2s infinite}.no-orders{padding:35px;text-align:center;color:#94a3b8}.no-orders span{font-size:35px;color:#c7d2fe}.no-orders p{font-size:10px}@keyframes pulse{50%{opacity:.5}}@media(max-width:1050px){.kpi-grid{grid-template-columns:repeat(2,1fr)}.dashboard-grid{grid-template-columns:1fr}}@media(max-width:600px){.admin-heading{align-items:flex-start;gap:14px;flex-direction:column}.admin-heading h1{font-size:24px}.kpi-grid{gap:9px}.kpi-card{padding:14px}.kpi-card>strong{font-size:22px}.kpi-top{font-size:9px}.dashboard-grid{margin-top:13px}}
  `]
})
export class AdminDashboardComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly orderService = inject(OrderService);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthService);
  readonly products = signal<Product[]>([]);
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);
  readonly paidOrders = computed(() => this.orders().filter(order => order.status === 'PAID').length);
  readonly pendingOrders = computed(() => this.orders().filter(order => order.status === 'PENDING').length);
  readonly revenue = computed(() => this.orders().filter(order => order.status === 'PAID').reduce((total, order) => total + order.totalAmount, 0));
  readonly recentOrders = computed(() => [...this.orders()].sort((a, b) => b.id - a.id).slice(0, 5));

  ngOnInit(): void {
    let remaining = 2;
    const finished = () => { remaining -= 1; if (remaining === 0) this.loading.set(false); };
    this.productService.getAll().subscribe({
      next: products => { this.products.set(products); finished(); },
      error: error => { this.toast.error(this.errorMessage(error, 'Could not load products')); finished(); }
    });
    this.orderService.getAllOrdersAdmin().subscribe({
      next: orders => { this.orders.set(orders); finished(); },
      error: error => { this.toast.error(this.errorMessage(error, 'Could not load orders')); finished(); }
    });
  }

  greetingName(): string { return this.auth.currentUser()?.username ?? 'there'; }

  private errorMessage(error: { error?: { error?: string; message?: string } }, fallback: string): string {
    return error.error?.error ?? error.error?.message ?? fallback;
  }
}
