import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../core/models/product.model';
import { ProductImageComponent } from './product-image.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe, ProductImageComponent, RouterLink],
  template: `
    <article class="product-card rounded-2xl bg-white shadow-sm">
      <a class="artwork" [class]="artClass()" [routerLink]="['/products', product().id]">
        <app-product-image [imageUrl]="product().imageUrl" [name]="product().name" [category]="product().category" mode="card" />
        @if (product().stockQuantity > 0 && product().stockQuantity <= 5) { <span class="art-badge">Almost gone</span> }
      </a>
      <div class="product-info">
        <div class="product-category"><span>{{ product().category }}</span><span class="stock" [class.in-stock]="product().stockQuantity > 5" [class.low-stock]="product().stockQuantity > 0 && product().stockQuantity <= 5" [class.out-stock]="product().stockQuantity === 0">{{ stockLabel() }}</span></div>
        <a class="product-name" [routerLink]="['/products', product().id]">{{ product().name }}</a>
        <p class="product-brand">{{ product().brand }}</p>
        <div class="card-bottom"><strong>{{ product().price | currency:'INR':'symbol':'1.0-0' }}</strong><button class="add-btn" [disabled]="product().stockQuantity === 0" type="button" aria-label="Add to cart" (click)="add.emit(product())"><span class="material-symbols-rounded">add_shopping_cart</span></button></div>
      </div>
    </article>
  `,
  styles: [`
    .product-card { overflow:hidden; background:white; border:1px solid #edf0f7; border-radius:18px; box-shadow:0 6px 22px #0f172a08; transition:transform .24s,box-shadow .24s; }
    .product-card:hover { transform:translateY(-5px);box-shadow:0 18px 34px #4338ca16; }
    .artwork { position:relative; height:205px; display:grid;place-items:center;overflow:hidden;background:linear-gradient(135deg,#dbeafe,#e0e7ff); }
    .artwork{padding:0}
    .art-badge{position:absolute;top:13px;left:13px;padding:6px 9px;border-radius:999px;background:#fff;color:#b45309;font-size:10px;font-weight:800}
    .product-info{padding:16px 16px 15px}.product-category{display:flex;align-items:center;justify-content:space-between;color:#6366f1;font-size:10px;text-transform:uppercase;letter-spacing:.08em;font-weight:800}
    .stock{font-size:9px;letter-spacing:0;text-transform:none;padding:4px 7px;border-radius:30px}.in-stock{background:#d1fae5;color:#047857}.low-stock{background:#fef3c7;color:#b45309}.out-stock{background:#ffe4e6;color:#be123c}
    .product-name{display:block;margin-top:12px;color:#0f172a;font-size:15px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.product-brand{margin:5px 0 16px;color:#94a3b8;font-size:12px}
    .card-bottom{display:flex;align-items:center;justify-content:space-between}.card-bottom strong{font-size:17px;font-weight:800}.add-btn{width:37px;height:37px;display:grid;place-items:center;border:0;border-radius:11px;color:white;background:#f97316;cursor:pointer;transition:.2s}.add-btn:hover:not(:disabled){background:#ea580c;transform:scale(1.05)}.add-btn:disabled{background:#cbd5e1;cursor:not-allowed}
  `]
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  readonly add = output<Product>();
  readonly artClass = () => {
    const category = `${this.product().category} ${this.product().name}`.toLowerCase();
    if (/phone|mobile|tablet/.test(category)) return 'art-phone';
    if (/laptop|computer|monitor|tv/.test(category)) return 'art-laptop';
    if (/audio|headphone|speaker|earbud/.test(category)) return 'art-audio';
    if (/home|appliance|kitchen/.test(category)) return 'art-home';
    if (/camera|photo/.test(category)) return 'art-camera';
    return 'art-default';
  };
  readonly stockLabel = () => this.product().stockQuantity === 0 ? 'Out of stock' : this.product().stockQuantity <= 5 ? 'Low stock' : 'In stock';
}
