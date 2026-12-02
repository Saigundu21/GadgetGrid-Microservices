import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Order, OrderStatus } from '../../core/models/order.model';
import { Payment } from '../../core/models/payment.model';
import { OrderService } from '../../core/services/order.service';
import { PaymentService } from '../../core/services/payment.service';
import { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { PaymentDialogComponent } from '../../shared/payment-dialog.component';
import { ProductImageComponent } from '../../shared/product-image.component';
import { StoreHeaderComponent } from '../../shared/store-header.component';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ProductImageComponent, RouterLink, PaymentDialogComponent, StoreHeaderComponent],
  template: `
    <app-store-header />
    <main class="page-wrap orders-page">
      <header class="orders-heading"><div><span class="eyebrow">YOUR GADGETGRID JOURNEY</span><h1>Orders & payments<span>.</span></h1><p>All the good things you’ve got coming.</p></div><a routerLink="/" class="continue-link"><span class="material-symbols-rounded">shopping_bag</span> Keep exploring</a></header>
      @if (loading()) {
        <div class="order-skeletons">@for (s of [1,2,3];track s){<div class="order-skeleton"></div>}</div>
      } @else if (orders().length) {
        <div class="order-list">
          @for (order of orders(); track order.id) {
            <article class="order-card">
              <header class="order-card-header"><div><span class="order-number">ORDER #GG-{{ order.id }}</span><small>Placed {{ order.createdAt | date:'MMM d, y · h:mm a' }}</small></div><span class="status-pill" [class.status-paid]="order.status === 'PAID'" [class.status-pending]="order.status === 'PENDING'" [class.status-cancelled]="order.status === 'CANCELLED'">{{ order.status }}</span></header>
              <div class="ordered-items">@for (item of order.items;track item.id){<div class="ordered-item"><span class="ordered-icon"><app-product-image [imageUrl]="productFor(item.productId)?.imageUrl" [name]="item.productName" [category]="productFor(item.productId)?.category ?? ''" mode="thumbnail" /></span><span class="ordered-name">{{ item.productName }} <small>× {{ item.quantity }}</small></span><b>{{ item.price * item.quantity | currency:'INR':'symbol':'1.0-0' }}</b></div>}</div>
              <footer class="order-card-footer"><div class="order-total"><span>Total paid</span><b>{{ order.totalAmount | currency:'INR':'symbol':'1.0-0' }}</b></div>
                @if (paymentFor(order.id); as payment) { <div class="payment-meta"><span class="material-symbols-rounded">receipt_long</span><span><b>{{ payment.paymentMethod }}</b><small>Transaction {{ payment.transactionId || ('#' + payment.id) }}</small></span></div> }
                @else if (order.status === 'PENDING') { <div class="pay-pending"><span>Payment pending</span><button type="button" class="pay-btn" (click)="payNow(order)">Pay now <span class="material-symbols-rounded">arrow_forward</span></button></div> }
                @else { <span class="no-payment">{{ order.status === 'CANCELLED' ? 'Order cancelled' : 'Payment details unavailable' }}</span> }
              </footer>
            </article>
          }
        </div>
      } @else {
        <section class="orders-empty"><div class="empty-art"><span class="material-symbols-rounded">inventory_2</span><i></i></div><span class="eyebrow">THE FUN PART STARTS HERE</span><h2>No orders. Yet.</h2><p>Your next favorite gadget is waiting to be found.</p><a routerLink="/" class="btn-primary">Start shopping <span class="material-symbols-rounded">arrow_forward</span></a></section>
      }
    </main>
    @if (paymentOrder(); as order) { <app-payment-dialog [order]="order" (close)="paymentOrder.set(null)" (paidEvent)="onPaid($event)" /> }
  `,
  styles: [`
    .orders-page{padding:42px 0 90px}.orders-heading{display:flex;align-items:end;justify-content:space-between;margin-bottom:29px}.eyebrow{color:#818cf8;font-size:9px;font-weight:850;letter-spacing:1.5px}.orders-heading h1{margin:8px 0 5px;font-size:34px;letter-spacing:-1.6px}.orders-heading h1 span{color:#6d52e8}.orders-heading p{margin:0;color:#94a3b8;font-size:12px}.continue-link{display:flex;align-items:center;gap:7px;color:#6366f1;font-size:11px;font-weight:750}.continue-link span{font-size:18px}.order-list{display:grid;gap:15px}.order-card{overflow:hidden;border:1px solid #e8edf5;border-radius:17px;background:white;box-shadow:0 6px 20px #0f172a06}.order-card-header{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;background:#fafbff}.order-number{display:block;color:#334155;font-size:11px;font-weight:850;letter-spacing:.3px}.order-card-header small{display:block;margin-top:5px;color:#94a3b8;font-size:9px}.ordered-items{padding:4px 20px}.ordered-item{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #f1f5f9}.ordered-item:last-child{border:0}.ordered-icon{display:block;flex:none;width:42px;height:42px;overflow:hidden;border-radius:11px;background:#eef2ff}.ordered-name{flex:1;font-size:11px;font-weight:750}.ordered-name small{margin-left:5px;color:#94a3b8;font-size:9px;font-weight:500}.ordered-item>b{font-size:11px}.order-card-footer{display:flex;align-items:center;gap:24px;padding:15px 20px;border-top:1px solid #f1f5f9}.order-total span,.order-total b{display:block}.order-total span{color:#94a3b8;font-size:9px}.order-total b{margin-top:4px;font-size:15px}.payment-meta{display:flex;align-items:center;gap:8px;padding-left:22px;border-left:1px solid #e2e8f0}.payment-meta>.material-symbols-rounded{color:#10b981;font-size:19px}.payment-meta b,.payment-meta small{display:block}.payment-meta b{color:#334155;font-size:10px}.payment-meta small{margin-top:3px;color:#94a3b8;font-size:9px}.pay-pending{display:flex;align-items:center;gap:12px;margin-left:auto;color:#b45309;font-size:10px;font-weight:700}.pay-btn{display:flex;align-items:center;gap:5px;padding:9px 13px;border:0;border-radius:9px;background:#f97316;color:white;font-size:10px;font-weight:800;cursor:pointer}.pay-btn span{font-size:15px}.no-payment{margin-left:auto;color:#94a3b8;font-size:9px}.orders-empty{text-align:center;margin:15px auto 0;padding:52px 20px 58px;border:1px solid #e8edf5;border-radius:22px;background:white}.empty-art{position:relative;display:grid;place-items:center;width:112px;height:112px;margin:0 auto 20px;border-radius:36px;background:linear-gradient(145deg,#eef2ff,#dbeafe);color:#6366f1}.empty-art>span{font-size:53px}.empty-art i{position:absolute;right:11px;top:12px;width:13px;height:13px;border-radius:50%;background:#fb923c;box-shadow:0 0 0 6px #fb923c25}.orders-empty h2{margin:9px 0;color:#0f172a;font-size:25px;letter-spacing:-.7px}.orders-empty p{margin:0 auto 20px;color:#94a3b8;font-size:11px}.orders-empty .btn-primary{display:inline-flex;align-items:center;gap:8px}.orders-empty .btn-primary span{font-size:16px}.order-skeleton{height:220px;border-radius:17px;background:linear-gradient(90deg,#f1f5f9,#e2e8f0,#f1f5f9);background-size:200% 100%;animation:shimmer 1.3s infinite}@keyframes shimmer{to{background-position:-200% 0}}@media(max-width:650px){.orders-page{padding:30px 0 60px}.orders-heading{align-items:flex-start;gap:12px;flex-direction:column}.orders-heading h1{font-size:28px}.order-card-footer{flex-wrap:wrap;gap:14px}.payment-meta{padding-left:0;border:0}.pay-pending{width:100%;margin-left:0;justify-content:space-between}.no-payment{margin-left:0}}
  `]
})
export class OrdersComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly paymentService = inject(PaymentService);
  private readonly productService = inject(ProductService);
  private readonly toast = inject(ToastService);
  readonly orders = signal<Order[]>([]);
  readonly payments = signal<Payment[]>([]);
  readonly catalogProducts = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly paymentOrder = signal<Order | null>(null);

  ngOnInit(): void {
    this.orderService.getMyOrders().subscribe({
      next: orders => { this.orders.set(orders); this.loading.set(false); },
      error: error => { this.loading.set(false); this.toast.error(this.errorMessage(error, 'Could not load your orders')); }
    });
    this.paymentService.getMyPayments().subscribe({
      next: payments => this.payments.set(payments),
      error: error => this.toast.error(this.errorMessage(error, 'Could not load payment details'))
    });
    this.productService.getAll().subscribe({
      next: products => this.catalogProducts.set(products),
      error: error => this.toast.error(this.errorMessage(error, 'Could not load product thumbnails'))
    });
  }

  productFor(productId: number): Product | undefined {
    return this.catalogProducts().find(product => product.id === productId);
  }

  paymentFor(orderId: number): Payment | undefined {
    return this.payments().find(payment => payment.orderId === orderId);
  }

  payNow(order: Order): void { this.paymentOrder.set(order); }

  onPaid(payment: Payment): void {
    this.payments.update(items => [...items.filter(item => item.orderId !== payment.orderId), payment]);
    this.orders.update(items => items.map(order => order.id === payment.orderId ? { ...order, status: 'PAID' as OrderStatus } : order));
  }

  private errorMessage(error: { error?: { error?: string; message?: string } }, fallback: string): string {
    return error.error?.error ?? error.error?.message ?? fallback;
  }
}
