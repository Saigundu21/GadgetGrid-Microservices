import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Order, OrderStatus } from '../../core/models/order.model';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  template: `
    <section>
      <header class="page-heading"><div><span class="admin-eyebrow">KEEP EVERY ORDER MOVING</span><h1>Manage orders</h1><p>Review customer orders and keep their status up to date.</p></div><span class="order-count"><span class="material-symbols-rounded">receipt_long</span>{{ orders().length }} total orders</span></header>
      <div class="order-panel">
        <div class="order-toolbar"><div class="filter-pills">@for (status of filters;track status){<button type="button" [class.active]="filter() === status" (click)="filter.set(status)">{{ status === 'ALL' ? 'All orders' : status }} <b>{{ countFor(status) }}</b></button>}</div><label class="order-search"><span class="material-symbols-rounded">search</span><input aria-label="Search order number or customer" placeholder="Order ID or customer..." [value]="query()" (input)="searchOrders($event)"></label></div>
        @if (loading()) { <div class="rows-loading">@for (s of [1,2,3,4];track s){<div></div>}</div> }
        @else if (visibleOrders().length) {
          <div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Date placed</th><th>Total</th><th>Status</th><th>Update status</th></tr></thead><tbody>
            @for (order of visibleOrders();track order.id) {
              <tr><td><b class="order-ref">#GG-{{ order.id }}</b></td><td class="customer-id">{{ order.userId }}</td><td><span class="items-count">{{ order.items.length }} {{ order.items.length === 1 ? 'item' : 'items' }}</span><small class="item-preview">{{ order.items[0]?.productName }}{{ order.items.length > 1 ? ' +' + (order.items.length - 1) + ' more' : '' }}</small></td><td>{{ order.createdAt | date:'MMM d, y' }}</td><td><b>{{ order.totalAmount | currency:'INR':'symbol':'1.0-0' }}</b></td><td><span class="status-pill" [class.status-paid]="order.status === 'PAID'" [class.status-pending]="order.status === 'PENDING'" [class.status-cancelled]="order.status === 'CANCELLED'">{{ order.status }}</span></td><td><select class="status-select" [value]="order.status" [disabled]="updatingId() === order.id" (change)="handleStatusChange(order,$event)"><option value="PENDING">PENDING</option><option value="PAID">PAID</option><option value="CANCELLED">CANCELLED</option></select></td></tr>
            }
          </tbody></table></div>
        } @else { <div class="orders-empty"><span class="material-symbols-rounded">receipt_long</span><h3>{{ query() || filter() !== 'ALL' ? 'No orders match these filters' : 'No orders yet' }}</h3><p>New customer orders will show up here.</p><button type="button" (click)="clearFilters()">Clear filters</button></div> }
      </div>
    </section>
  `,
  styles: [`
    .page-heading{display:flex;align-items:end;justify-content:space-between;margin-bottom:22px}.admin-eyebrow{color:#818cf8;font-size:9px;font-weight:850;letter-spacing:1.5px}.page-heading h1{margin:7px 0 5px;font-size:27px;letter-spacing:-1px}.page-heading p{margin:0;color:#94a3b8;font-size:11px}.order-count{display:flex;align-items:center;gap:7px;padding:9px 11px;border:1px solid #e2e8f0;border-radius:10px;background:white;color:#64748b;font-size:9px;font-weight:750}.order-count span{color:#6366f1;font-size:17px}.order-panel{overflow:hidden;border:1px solid #e8edf5;border-radius:16px;background:white}.order-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 17px}.filter-pills{display:flex;gap:5px;overflow:auto;scrollbar-width:none}.filter-pills button{display:flex;align-items:center;gap:5px;flex:none;padding:7px 9px;border:0;border-radius:8px;background:transparent;color:#64748b;font-size:9px;font-weight:750;cursor:pointer}.filter-pills button.active{background:#eef2ff;color:#4f46e5}.filter-pills b{display:grid;place-items:center;min-width:16px;height:16px;padding:0 3px;border-radius:12px;background:#ffffffa8;font-size:8px}.order-search{display:flex;align-items:center;gap:7px;flex:none;width:190px;padding:0 9px;border:1px solid #e2e8f0;border-radius:9px}.order-search span{color:#94a3b8;font-size:17px}.order-search input{width:100%;height:33px;border:0;outline:0;font-size:9px}.table-wrap{border:0;border-radius:0}table{min-width:930px}th{padding:12px 12px;font-size:8px}td{padding:12px;font-size:9px}.order-ref{color:#4f46e5}.customer-id{max-width:120px;overflow:hidden;text-overflow:ellipsis}.items-count,.item-preview{display:block}.items-count{font-weight:750}.item-preview{max-width:130px;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#94a3b8;font-size:8px}.status-select{padding:6px 7px;border:1px solid #e2e8f0;border-radius:7px;background:white;color:#475569;font-size:8px;font-weight:750}.status-select:disabled{opacity:.5}.orders-empty{text-align:center;padding:48px 20px}.orders-empty>span{color:#c7d2fe;font-size:40px}.orders-empty h3{margin:8px 0;font-size:13px}.orders-empty p{margin:0 0 12px;color:#94a3b8;font-size:9px}.orders-empty button{border:0;background:transparent;color:#4f46e5;font-size:9px;font-weight:800;cursor:pointer}.rows-loading{padding:8px 15px}.rows-loading div{height:45px;margin:6px 0;border-radius:8px;background:#f1f5f9;animation:pulse 1.2s infinite}@keyframes pulse{50%{opacity:.5}}@media(max-width:650px){.page-heading{align-items:flex-start;gap:12px;flex-direction:column}.page-heading h1{font-size:24px}.order-toolbar{align-items:flex-start;flex-direction:column}.order-search{width:100%}.filter-pills{width:100%}}
  `]
})
export class AdminOrdersComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly toast = inject(ToastService);
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);
  readonly updatingId = signal<number | null>(null);
  readonly filter = signal<'ALL' | OrderStatus>('ALL');
  readonly query = signal('');
  readonly filters: Array<'ALL' | OrderStatus> = ['ALL', 'PENDING', 'PAID', 'CANCELLED'];
  readonly visibleOrders = computed(() => {
    const query = this.query().trim().toLowerCase();
    return [...this.orders()]
      .filter(order => this.filter() === 'ALL' || order.status === this.filter())
      .filter(order => !query || String(order.id).includes(query) || order.userId.toLowerCase().includes(query))
      .sort((a, b) => b.id - a.id);
  });

  ngOnInit(): void {
    this.orderService.getAllOrdersAdmin().subscribe({
      next: orders => { this.orders.set(orders); this.loading.set(false); },
      error: error => { this.loading.set(false); this.toast.error(this.errorMessage(error, 'Could not load orders')); }
    });
  }

  countFor(status: 'ALL' | OrderStatus): number {
    return status === 'ALL' ? this.orders().length : this.orders().filter(order => order.status === status).length;
  }

  searchOrders(event: Event): void { this.query.set((event.target as HTMLInputElement).value); }

  handleStatusChange(order: Order, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'PENDING' || value === 'PAID' || value === 'CANCELLED') {
      this.updateStatus(order, value);
    }
  }

  updateStatus(order: Order, status: OrderStatus): void {
    if (status === order.status) return;
    this.updatingId.set(order.id);
    this.orderService.updateOrderStatus(order.id, status).subscribe({
      next: updated => { this.orders.update(items => items.map(item => item.id === order.id ? updated : item)); this.updatingId.set(null); this.toast.success(`Order #GG-${order.id} updated to ${status}`); },
      error: error => { this.updatingId.set(null); this.toast.error(this.errorMessage(error, 'Could not update order status')); }
    });
  }

  clearFilters(): void { this.filter.set('ALL'); this.query.set(''); }

  private errorMessage(error: { error?: { error?: string; message?: string } }, fallback: string): string {
    return error.error?.error ?? error.error?.message ?? fallback;
  }
}
