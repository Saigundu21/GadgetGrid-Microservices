import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Product } from '../../core/models/product.model';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { StoreHeaderComponent } from '../../shared/store-header.component';
import { ProductImageComponent } from '../../shared/product-image.component';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CurrencyPipe, ProductImageComponent, RouterLink, StoreHeaderComponent],
  template: `
    <app-store-header />
    <main class="page-wrap detail-page">
      <div class="breadcrumbs"><a routerLink="/">Home</a><span>/</span><span>{{ product()?.category ?? 'Product' }}</span><span>/</span><b>{{ product()?.name }}</b></div>
      @if (loading()) { <div class="detail-skeleton"><div></div><section><i></i><i></i><i></i></section></div> }
      @else if (product(); as item) {
        <section class="detail-layout fade-in">
          <div class="detail-art"><app-product-image [imageUrl]="item.imageUrl" [name]="item.name" [category]="item.category" mode="detail" /><div class="art-caption"><span>GADGETGRID PICK</span><b>{{ item.brand }}</b></div></div>
          <div class="detail-content">
            <span class="detail-category">{{ item.category }}</span><h1>{{ item.name }}</h1><p class="detail-brand">by {{ item.brand }} <span>·</span> Genuine product</p>
            <div class="detail-price">{{ item.price | currency:'INR':'symbol':'1.0-0' }} <small>incl. all taxes</small></div>
            <p class="detail-description">{{ item.description || 'Made for everyday use, with the performance and reliability you can count on.' }}</p>
            <div class="detail-stock"><span class="stock-dot" [class.available]="item.stockQuantity > 0"></span>{{ item.stockQuantity > 0 ? item.stockQuantity + ' in stock and ready to ship' : 'Currently out of stock' }}</div>
            @if (item.specs) { <div class="specs"><h3>Why you’ll love it</h3><p>{{ item.specs }}</p></div> }
            <div class="purchase-row"><div class="quantity"><button type="button" (click)="decreaseQuantity()">−</button><span>{{ quantity() }}</span><button type="button" [disabled]="quantity() >= item.stockQuantity" (click)="quantity.update(q => q + 1)">+</button></div><button class="btn-coral detail-add" [disabled]="item.stockQuantity === 0" (click)="addToCart(item)"><span class="material-symbols-rounded">shopping_bag</span>Add to cart</button></div>
            <div class="detail-perks"><span><span class="material-symbols-rounded">local_shipping</span>Fast, free delivery</span><span><span class="material-symbols-rounded">verified</span>100% authentic</span><span><span class="material-symbols-rounded">autorenew</span>Easy returns</span></div>
          </div>
        </section>
      } @else {
        <div class="not-found"><span class="material-symbols-rounded">inventory_2</span><h2>We couldn’t find that gadget</h2><p>It may have moved on to its next adventure.</p><a class="btn-primary" routerLink="/">Back to the store</a></div>
      }
    </main>
  `,
  styles: [`
    .detail-page{padding:26px 0 80px}.breadcrumbs{display:flex;align-items:center;gap:9px;margin-bottom:30px;color:#94a3b8;font-size:10px}.breadcrumbs a{color:#6366f1;font-weight:700}.breadcrumbs b{color:#334155}.detail-layout{display:grid;grid-template-columns:1fr 1fr;gap:7%;align-items:center}.detail-art{position:relative;min-height:490px;border-radius:28px;overflow:hidden;isolation:isolate}.detail-art app-product-image{position:absolute;inset:0}.art-caption{position:absolute;z-index:2;left:18px;bottom:18px;display:grid;gap:5px;padding:10px 13px;border:1px solid #ffffff85;border-radius:12px;background:#ffffffd9;color:#475569;backdrop-filter:blur(8px)}.art-caption span{font-size:8px;letter-spacing:1.4px;font-weight:800}.art-caption b{font-size:13px}.detail-category{color:#6366f1;font-size:10px;text-transform:uppercase;letter-spacing:1.4px;font-weight:800}.detail-content h1{margin:11px 0 6px;font-size:39px;line-height:1.1;letter-spacing:-1.6px}.detail-brand{margin:0;color:#94a3b8;font-size:12px}.detail-brand span{padding:0 5px;color:#cbd5e1}.detail-price{margin-top:27px;font-size:34px;font-weight:800;letter-spacing:-1px}.detail-price small{display:block;margin-top:4px;color:#94a3b8;font-size:10px;font-weight:500;letter-spacing:0}.detail-description{margin:22px 0;color:#64748b;font-size:13px;line-height:1.8}.detail-stock{display:flex;align-items:center;gap:8px;color:#334155;font-size:11px;font-weight:700}.stock-dot{width:8px;height:8px;border-radius:50%;background:#ef4444}.stock-dot.available{background:#10b981;box-shadow:0 0 0 4px #10b98120}.specs{margin-top:25px;padding-top:20px;border-top:1px solid #e2e8f0}.specs h3{margin:0 0 7px;font-size:12px}.specs p{margin:0;color:#64748b;font-size:12px;line-height:1.7;white-space:pre-line}.purchase-row{display:flex;gap:12px;margin-top:27px}.quantity{display:flex;align-items:center;gap:17px;padding:0 9px;border:1px solid #e2e8f0;border-radius:12px;background:white}.quantity button{width:25px;height:35px;border:0;background:transparent;color:#4f46e5;font-size:19px;cursor:pointer}.quantity button:disabled{color:#cbd5e1}.quantity span{min-width:12px;text-align:center;font-size:12px;font-weight:800}.detail-add{display:flex;align-items:center;justify-content:center;gap:8px;flex:1}.detail-add:disabled{background:#cbd5e1}.detail-perks{display:flex;gap:16px;margin-top:22px;padding-top:17px;border-top:1px solid #e2e8f0}.detail-perks>span{display:flex;align-items:center;gap:5px;color:#64748b;font-size:9px}.detail-perks .material-symbols-rounded{color:#10b981;font-size:16px}.detail-skeleton{display:grid;grid-template-columns:1fr 1fr;gap:7%}.detail-skeleton>div{height:490px;border-radius:28px;background:#e2e8f0;animation:pulse 1.2s infinite}.detail-skeleton section{padding-top:40px}.detail-skeleton i{display:block;height:18px;margin:20px 0;background:#e2e8f0;border-radius:8px;animation:pulse 1.2s infinite}.not-found{text-align:center;padding:90px 20px}.not-found>span{color:#a5b4fc;font-size:54px}.not-found p{color:#64748b;font-size:13px;margin-bottom:20px}@keyframes pulse{50%{opacity:.45}}@media(max-width:760px){.detail-page{padding-top:18px}.detail-layout{grid-template-columns:1fr;gap:28px}.detail-art{min-height:340px}.detail-content h1{font-size:32px}.detail-perks{gap:9px;justify-content:space-between}.detail-perks>span{font-size:8px}.detail-skeleton{grid-template-columns:1fr}.detail-skeleton>div{height:340px}}
  `]
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly products = inject(ProductService);
  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly quantity = signal(1);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id < 1) { this.loading.set(false); return; }
    this.products.getById(id).subscribe({
      next: product => { this.product.set(product); this.loading.set(false); },
      error: error => { this.loading.set(false); if (error.status !== 404) this.toast.error(this.errorMessage(error, 'Could not load product details')); }
    });
  }

  addToCart(product: Product): void {
    if (!this.auth.isAuthenticated()) {
      this.toast.info('Sign in to add this gadget to your cart.');
      void this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.cart.add(product.id, this.quantity()).subscribe({
      next: () => { this.cart.refresh(); this.toast.success(`${product.name} added to your cart`); },
      error: error => this.toast.error(this.errorMessage(error, 'Could not add this product to your cart'))
    });
  }

  decreaseQuantity(): void { this.quantity.update(value => Math.max(1, value - 1)); }

  private errorMessage(error: { error?: { error?: string; message?: string } }, fallback: string): string {
    return error.error?.error ?? error.error?.message ?? fallback;
  }
}
