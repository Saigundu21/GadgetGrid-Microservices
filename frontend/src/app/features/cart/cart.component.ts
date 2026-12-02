import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartItem } from '../../core/models/cart.model';
import { Product } from '../../core/models/product.model';
import { CartService } from '../../core/services/cart.service';
import { Order } from '../../core/models/order.model';
import { Payment } from '../../core/models/payment.model';
import { OrderService } from '../../core/services/order.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { PaymentDialogComponent } from '../../shared/payment-dialog.component';
import { ProductImageComponent } from '../../shared/product-image.component';
import { StoreHeaderComponent } from '../../shared/store-header.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, ProductImageComponent, RouterLink, PaymentDialogComponent, StoreHeaderComponent],
  template: `
    <app-store-header />
    <main class="page-wrap cart-page">
      <div class="cart-title"><div><span class="eyebrow">YOUR GOOD FINDS</span><h1>Your shopping bag<span>.</span></h1><p>A few great choices, all in one place.</p></div><a routerLink="/" class="continue-link"><span class="material-symbols-rounded">arrow_back</span> Keep browsing</a></div>
      @if (cart.loading()) { <div class="cart-layout"><div class="cart-items">@for (s of [1,2,3];track s){<div class="cart-skeleton"></div>}</div><div class="summary-skeleton"></div></div> }
      @else if (cart.items().length) {
        <div class="cart-layout">
          <section class="cart-items">
            <div class="cart-list-header"><span>{{ cart.totalItemCount() }} {{ cart.totalItemCount() === 1 ? 'item' : 'items' }} in your bag</span><button type="button" (click)="clearCart()">Clear bag</button></div>
            @for (item of cart.items(); track item.id) {
              <article class="cart-row">
                <a class="cart-thumb" [routerLink]="['/products',item.productId]"><app-product-image [imageUrl]="productFor(item.productId)?.imageUrl" [name]="item.productName" [category]="productFor(item.productId)?.category ?? ''" mode="thumbnail" /></a>
                <div class="cart-product"><a [routerLink]="['/products',item.productId]">{{ item.productName }}</a><small>Genuine GadgetGrid pick</small><div class="cart-qty">Qty <b>{{ item.quantity }}</b></div></div>
                <div class="cart-line-price"><b>{{ item.price * item.quantity | currency:'INR':'symbol':'1.0-0' }}</b><small>{{ item.price | currency:'INR':'symbol':'1.0-0' }} each</small><button type="button" (click)="remove(item)" aria-label="Remove item"><span class="material-symbols-rounded">delete</span></button></div>
              </article>
            }
          </section>
          <aside class="order-summary"><span class="summary-eyebrow">THE FINAL CHECK</span><h2>Order summary</h2><div class="summary-row"><span>Subtotal · {{ cart.totalItemCount() }} items</span><b>{{ cart.subtotal() | currency:'INR':'symbol':'1.0-0' }}</b></div><div class="summary-row"><span>Delivery</span><b class="free">FREE</b></div><div class="summary-row"><span>Taxes</span><b>Included</b></div><div class="summary-total"><span>Total</span><b>{{ cart.subtotal() | currency:'INR':'symbol':'1.0-0' }}</b></div><button class="checkout-btn" type="button" (click)="placeOrder()" [disabled]="placing()">@if (placing()) { <span class="spinner"></span> } @else { Continue to payment <span class="material-symbols-rounded">arrow_forward</span> }</button><p class="secure-note"><span class="material-symbols-rounded">lock</span> Safe, secure checkout</p><div class="summary-delivery"><span class="material-symbols-rounded">local_shipping</span><span>Free delivery on all your favorites</span></div></aside>
        </div>
      } @else {
        <section class="cart-empty"><div class="empty-art"><span class="material-symbols-rounded">shopping_bag</span><i></i></div><span class="eyebrow">NOTHING HERE (YET)</span><h2>Your bag could use a little tech.</h2><p>Go find something that makes you smile. We’ll keep your bag ready.</p><a class="btn-primary" routerLink="/">Browse gadgets <span class="material-symbols-rounded">arrow_forward</span></a></section>
      }
    </main>
    @if (paymentOrder(); as order) { <app-payment-dialog [order]="order" (close)="closePayment()" (paidEvent)="onPaid($event)" /> }
  `,
  styles: [`
    .cart-page{padding:42px 0 84px}.cart-title{display:flex;align-items:end;justify-content:space-between;margin-bottom:30px}.eyebrow,.summary-eyebrow{color:#818cf8;font-size:9px;font-weight:850;letter-spacing:1.5px}.cart-title h1{margin:7px 0 4px;font-size:34px;letter-spacing:-1.6px}.cart-title h1 span{color:#6d52e8}.cart-title p{margin:0;color:#94a3b8;font-size:12px}.continue-link{display:flex;align-items:center;gap:6px;color:#6366f1;font-size:11px;font-weight:750}.continue-link span{font-size:17px}.cart-layout{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(270px,.8fr);align-items:start;gap:23px}.cart-items,.order-summary{border:1px solid #e8edf5;border-radius:18px;background:white}.cart-list-header{display:flex;justify-content:space-between;padding:18px 20px;border-bottom:1px solid #f1f5f9;color:#64748b;font-size:11px;font-weight:750}.cart-list-header button{border:0;background:transparent;color:#f97316;font-size:10px;font-weight:750;cursor:pointer}.cart-row{display:flex;align-items:center;gap:16px;padding:18px 20px;border-bottom:1px solid #f1f5f9}.cart-row:last-child{border:0}.cart-thumb{display:grid;place-items:center;flex:none;width:75px;height:75px;border-radius:15px;background:linear-gradient(140deg,#dbeafe,#ede9fe);color:#4f46e5}.cart-thumb span{font-size:37px}.cart-product{flex:1;min-width:0}.cart-product>a{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:800}.cart-product>small{display:block;margin-top:5px;color:#94a3b8;font-size:9px}.cart-qty{margin-top:11px;color:#94a3b8;font-size:9px}.cart-qty b{margin-left:4px;color:#334155}.cart-line-price{display:grid;justify-items:end;gap:4px}.cart-line-price>b{font-size:13px}.cart-line-price>small{color:#94a3b8;font-size:9px}.cart-line-price button{display:grid;place-items:center;width:27px;height:27px;margin-top:3px;border:0;border-radius:8px;background:#fff1f2;color:#e11d48;cursor:pointer}.cart-line-price button span{font-size:16px}.order-summary{position:sticky;top:95px;padding:22px}.order-summary h2{margin:7px 0 21px;font-size:20px;letter-spacing:-.7px}.summary-row{display:flex;justify-content:space-between;gap:10px;margin:14px 0;color:#64748b;font-size:10px}.summary-row>b{color:#334155}.summary-row .free{color:#059669}.summary-total{display:flex;justify-content:space-between;margin-top:19px;padding-top:16px;border-top:1px solid #e2e8f0;font-weight:800;font-size:12px}.summary-total b{font-size:21px}.checkout-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;margin-top:18px;border:0;border-radius:12px;background:linear-gradient(100deg,#4f46e5,#7c3aed);color:white;font-size:11px;font-weight:800;cursor:pointer}.checkout-btn:disabled{opacity:.6;cursor:wait}.checkout-btn span{font-size:16px}.secure-note{display:flex;align-items:center;justify-content:center;gap:5px;color:#94a3b8;font-size:9px}.secure-note span{font-size:15px;color:#10b981}.summary-delivery{display:flex;align-items:center;gap:8px;margin-top:14px;padding:11px;border-radius:10px;background:#f0fdfa;color:#0f766e;font-size:9px}.summary-delivery span:first-child{font-size:18px}.cart-empty{text-align:center;margin:15px auto 0;padding:48px 20px 55px;border:1px solid #e8edf5;border-radius:22px;background:white}.empty-art{position:relative;display:grid;place-items:center;width:112px;height:112px;margin:0 auto 20px;border-radius:36px;background:linear-gradient(145deg,#eef2ff,#cffafe);color:#6366f1}.empty-art span{font-size:54px}.empty-art i{position:absolute;right:11px;top:12px;width:13px;height:13px;border-radius:50%;background:#fb923c;box-shadow:0 0 0 6px #fb923c25}.cart-empty h2{margin:9px 0;color:#0f172a;font-size:24px;letter-spacing:-.8px}.cart-empty p{margin:0 auto 21px;color:#94a3b8;font-size:11px}.cart-empty .btn-primary{display:inline-flex;align-items:center;gap:9px}.cart-empty .btn-primary span{font-size:16px}.cart-skeleton{height:112px;margin:12px;border-radius:12px;background:linear-gradient(90deg,#f1f5f9,#e2e8f0,#f1f5f9);animation:shimmer 1.3s infinite}.summary-skeleton{height:360px;border-radius:18px;background:#e2e8f0;animation:shimmer 1.3s infinite}@keyframes shimmer{to{background-position:-200% 0}}@media(max-width:760px){.cart-page{padding:30px 0 60px}.cart-layout{grid-template-columns:1fr}.order-summary{position:static}.cart-title{align-items:flex-start;gap:10px;flex-direction:column}.cart-title h1{font-size:29px}.cart-row{gap:11px;padding:14px}.cart-thumb{width:58px;height:58px}.cart-thumb span{font-size:30px}.cart-line-price>b{font-size:11px}}
  `]
})
export class CartComponent implements OnInit {
  readonly cart = inject(CartService);
  private readonly orders = inject(OrderService);
  private readonly productsService = inject(ProductService);
  private readonly toast = inject(ToastService);
  readonly catalogProducts = signal<Product[]>([]);
  readonly placing = signal(false);
  readonly paymentOrder = signal<Order | null>(null);

  ngOnInit(): void {
    this.productsService.getAll().subscribe({
      next: products => this.catalogProducts.set(products),
      error: error => this.toast.error(this.errorMessage(error, 'Could not load product thumbnails'))
    });
  }

  productFor(productId: number): Product | undefined {
    return this.catalogProducts().find(product => product.id === productId);
  }

  remove(item: CartItem): void {
    this.cart.remove(item.productId).subscribe({
      next: () => { this.cart.refresh(); this.toast.success(`${item.productName} removed from your bag`); },
      error: error => this.toast.error(this.errorMessage(error, 'Could not remove this item'))
    });
  }

  clearCart(): void {
    if (!window.confirm('Clear all items from your shopping bag?')) return;
    this.cart.clear().subscribe({
      next: () => { this.cart.refresh(); this.toast.info('Your bag is now empty'); },
      error: error => this.toast.error(this.errorMessage(error, 'Could not clear your bag'))
    });
  }

  placeOrder(): void {
    if (this.placing()) return;
    this.placing.set(true);
    this.orders.placeOrder().subscribe({
      next: order => { this.placing.set(false); this.paymentOrder.set(order); this.cart.refresh(); },
      error: error => { this.placing.set(false); this.toast.error(this.errorMessage(error, 'Could not place your order')); }
    });
  }

  closePayment(): void { this.paymentOrder.set(null); }
  onPaid(payment: Payment): void {
    this.paymentOrder.update(order => order ? { ...order, status: 'PAID' } : order);
    this.toast.info(`Payment ${payment.transactionId || `#${payment.id}`} confirmed.`);
  }

  private errorMessage(error: { error?: { error?: string; message?: string } }, fallback: string): string {
    return error.error?.error ?? error.error?.message ?? fallback;
  }
}
