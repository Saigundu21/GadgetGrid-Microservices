import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Product } from '../../core/models/product.model';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { ProductCardComponent } from '../../shared/product-card.component';
import { StoreHeaderComponent } from '../../shared/store-header.component';

@Component({
  selector: 'app-store',
  standalone: true,
  imports: [RouterLink, ProductCardComponent, StoreHeaderComponent],
  template: `
    <app-store-header>
      <label header-search class="search-bar"><span class="material-symbols-rounded">search</span><input aria-label="Search gadgets" placeholder="Search gadgets, brands & more..." [value]="keyword()" (input)="onSearch($event)"><kbd>⌘ K</kbd></label>
    </app-store-header>
    <main>
      <section class="hero page-wrap">
        <div class="hero-content">
          <div class="hero-kicker"><span></span> YOUR NEXT FAVORITE THING IS HERE</div>
          <h1>Good tech.<br><em>Great energy.</em></h1>
          <p>Discover the devices that make every day a little more extraordinary.</p>
          <div class="hero-actions"><a class="shop-btn" href="#shop">Shop the collection <span class="material-symbols-rounded">arrow_forward</span></a><a class="explore-btn" href="#categories">Explore categories</a></div>
          <div class="hero-proof"><span class="proof-avatars"><i>J</i><i>A</i><i>M</i></span><span><b>4.9/5</b> from 2,400+ happy tech lovers</span></div>
        </div>
        <div class="hero-art" aria-label="Featured gadgets illustration">
          <div class="hero-glow"></div><div class="hero-device device-phone"><span class="material-symbols-rounded">smartphone</span></div><div class="hero-device device-headphones"><span class="material-symbols-rounded">headphones</span></div><div class="hero-device device-watch"><span class="material-symbols-rounded">watch</span></div>
          <div class="promo-bubble"><span class="material-symbols-rounded">bolt</span><div><b>Fresh finds</b><small>Just dropped</small></div></div><div class="discount-bubble">UP TO <b>30%</b><small>OFF SELECT TECH</small></div>
        </div>
        <div class="hero-dots"><i></i><i></i><i></i></div>
      </section>
      <section class="benefits page-wrap">
        <div><span class="material-symbols-rounded">local_shipping</span><p><b>Free delivery</b><small>On orders over ₹2,000</small></p></div>
        <div><span class="material-symbols-rounded">verified_user</span><p><b>Genuine tech</b><small>100% authentic products</small></p></div>
        <div><span class="material-symbols-rounded">autorenew</span><p><b>Easy returns</b><small>Hassle-free, 7-day returns</small></p></div>
        <div><span class="material-symbols-rounded">support_agent</span><p><b>Here to help</b><small>Real humans, always</small></p></div>
      </section>
      <section id="shop" class="shop-section page-wrap">
        <div class="section-heading"><div><span class="eyebrow">THE GOOD STUFF</span><h2>Find your next <span>favorite.</span></h2><p>Thoughtful picks for the way you live, work and play.</p></div><label class="sort-select">Sort by <select [value]="sort()" (change)="changeSort($event)"><option value="featured">Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="name">Name</option></select></label></div>
        <div id="categories" class="category-row">
          <button type="button" class="category-chip" [class.selected]="selectedCategory() === ''" (click)="selectCategory('')"><span class="material-symbols-rounded">apps</span> All gadgets</button>
          @for (category of categories(); track category) { <button type="button" class="category-chip" [class.selected]="selectedCategory() === category" (click)="selectCategory(category)"><span class="material-symbols-rounded">{{ categoryIcon(category) }}</span>{{ category }}</button> }
        </div>
        @if (loading()) {
          <div class="product-grid">@for (skeleton of [1,2,3,4,5,6,7,8]; track skeleton) { <div class="skeleton-card"><div class="skeleton-art"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div></div> }</div>
        } @else if (products().length) {
          <div class="result-summary"><span>{{ products().length }} delightful {{ products().length === 1 ? 'find' : 'finds' }}</span>@if (keyword() || selectedCategory()) { <button type="button" (click)="clearFilters()">Clear filters <span class="material-symbols-rounded">close</span></button> }</div>
          <div class="product-grid">@for (product of visibleProducts(); track product.id) { <app-product-card [product]="product" (add)="addToCart($event)" /> }</div>
        } @else {
          <div class="empty-state"><span class="material-symbols-rounded">search_off</span><h3>No gadgets found just yet</h3><p>Try another search or clear your filters to see everything.</p><button class="btn-primary" (click)="clearFilters()">Show all gadgets</button></div>
        }
      </section>
    </main>
    <footer class="store-footer"><div class="page-wrap footer-inner"><a class="brand" routerLink="/"><span class="brand-mark"><span class="material-symbols-rounded">grid_view</span></span><span>gadget<span>grid</span><small>TECH, REIMAGINED</small></span></a><span>Made for people who love what’s next. © 2025 GadgetGrid.</span><a routerLink="/orders">Track your order</a></div></footer>
  `,
  styles: [`
    .search-bar{display:flex;align-items:center;gap:11px;flex:1;max-width:570px;height:44px;padding:0 14px;border:1px solid #ffffff42;border-radius:999px;background:#ffffff1a;color:white}.search-bar>span{font-size:20px;opacity:.82}.search-bar input{width:100%;border:0;outline:0;background:transparent;color:white;font-size:12px}.search-bar input::placeholder{color:#ffffffbf}.search-bar kbd{padding:3px 6px;border-radius:5px;background:#ffffff20;font-size:9px;white-space:nowrap}
    .hero{position:relative;display:grid;grid-template-columns:1fr 1fr;min-height:405px;margin-top:27px;padding:48px 60px 42px;border-radius:28px;overflow:hidden;background:radial-gradient(ellipse at 75% 35%,#9ee7f5a1 0,transparent 30%),radial-gradient(ellipse at 90% 90%,#c4b5fd 0,transparent 35%),linear-gradient(112deg,#eef2ff,#f5f3ff 55%,#e0f2fe)}
    .hero-content{position:relative;z-index:2;align-self:center}.hero-kicker{display:flex;align-items:center;gap:9px;color:#4f46e5;font-size:9px;font-weight:800;letter-spacing:1.55px}.hero-kicker span{width:7px;height:7px;border-radius:50%;background:#06b6d4;box-shadow:0 0 0 5px #06b6d41b}
    h1{margin:17px 0 11px;font-size:clamp(44px,6vw,67px);line-height:1.02;letter-spacing:-4px;font-weight:800}.hero h1 em{font-style:normal;color:#6d52e8}.hero-content>p{max-width:410px;margin:0;color:#64748b;font-size:14px;line-height:1.7}.hero-actions{display:flex;align-items:center;gap:19px;margin-top:25px}.shop-btn{display:flex;align-items:center;gap:10px;padding:13px 17px;border-radius:12px;background:#4f46e5;color:white;font-size:12px;font-weight:800;box-shadow:0 9px 18px #4f46e535}.shop-btn span{font-size:17px}.explore-btn{color:#475569;font-size:12px;font-weight:750}.hero-proof{display:flex;align-items:center;gap:10px;margin-top:27px;color:#64748b;font-size:10px}.hero-proof b{color:#0f172a}.proof-avatars{display:flex;padding-left:4px}.proof-avatars i{display:grid;place-items:center;width:22px;height:22px;margin-left:-4px;border:2px solid white;border-radius:50%;background:#fbbf24;color:#713f12;font-size:9px;font-style:normal;font-weight:800}.proof-avatars i:nth-child(2){background:#a5f3fc}.proof-avatars i:nth-child(3){background:#fbcfe8}
    .hero-art{position:relative;display:flex;align-items:center;justify-content:center;min-height:300px}.hero-glow{position:absolute;width:270px;height:270px;border-radius:50%;background:linear-gradient(145deg,#c4b5fd,#a5f3fc);filter:blur(1px);opacity:.75}.hero-device{position:absolute;z-index:1;display:grid;place-items:center;border:6px solid #ffffffb0;box-shadow:0 24px 50px #3730a330}.hero-device span{font-size:80px}.device-phone{width:150px;height:240px;border-radius:34px;background:linear-gradient(155deg,#4338ca,#a78bfa);color:#e0e7ff;transform:rotate(12deg) translate(20px,-3px)}.device-phone span{font-size:112px}.device-headphones{width:115px;height:115px;left:8%;top:27%;border-radius:34px;background:linear-gradient(145deg,#fb923c,#f472b6);color:white;transform:rotate(-15deg)}.device-headphones span{font-size:64px}.device-watch{width:84px;height:84px;right:9%;bottom:21%;border-radius:27px;background:linear-gradient(145deg,#06b6d4,#4f46e5);color:white;transform:rotate(13deg)}.device-watch span{font-size:49px}.promo-bubble,.discount-bubble{position:absolute;z-index:3;display:flex;align-items:center;gap:9px;padding:11px 13px;border-radius:14px;background:white;box-shadow:0 15px 32px #0f172a1c}.promo-bubble{top:12%;right:5%}.promo-bubble>span{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:#cffafe;color:#0891b2}.promo-bubble b,.promo-bubble small{display:block}.promo-bubble b{font-size:10px}.promo-bubble small{margin-top:3px;color:#94a3b8;font-size:8px}.discount-bubble{left:9%;bottom:11%;display:block;padding:11px 15px;background:#fb7185;color:white;font-size:8px;font-weight:800;transform:rotate(-6deg)}.discount-bubble b{margin-left:4px;font-size:17px}.discount-bubble small{display:block;margin-top:2px;font-size:7px;letter-spacing:1px}.hero-dots{position:absolute;right:27px;bottom:20px;display:flex;gap:5px}.hero-dots i{width:5px;height:5px;border-radius:50%;background:#a5b4fc}.hero-dots i:first-child{width:18px;border-radius:8px;background:#4f46e5}
    .benefits{display:grid;grid-template-columns:repeat(4,1fr);margin-top:19px;padding:19px 15px;border:1px solid #edf0f7;border-radius:17px;background:white}.benefits>div{display:flex;align-items:center;justify-content:center;gap:11px;border-right:1px solid #edf0f7}.benefits>div:last-child{border:0}.benefits>div>span{color:#6366f1;font-size:24px}.benefits p{margin:0}.benefits b,.benefits small{display:block}.benefits b{font-size:11px}.benefits small{margin-top:4px;color:#94a3b8;font-size:9px}
    .shop-section{padding:76px 0 85px}.section-heading{display:flex;align-items:end;justify-content:space-between}.eyebrow{color:#818cf8;font-size:9px;font-weight:850;letter-spacing:1.6px}.section-heading h2{margin:8px 0 5px;font-size:34px;letter-spacing:-1.6px}.section-heading h2 span{color:#6d52e8}.section-heading p{margin:0;color:#94a3b8;font-size:12px}.sort-select{display:flex;align-items:center;gap:8px;color:#64748b;font-size:11px}.sort-select select{padding:9px 11px;border:1px solid #e2e8f0;border-radius:10px;color:#334155;background:white;font-size:11px;font-weight:700}
    .category-row{display:flex;gap:9px;overflow:auto;padding:26px 0 22px;scrollbar-width:none}.category-row::-webkit-scrollbar{display:none}.category-chip{display:flex;align-items:center;gap:7px;flex:none;padding:9px 13px;border:1px solid #e2e8f0;border-radius:999px;background:white;color:#64748b;font-size:10px;font-weight:750;cursor:pointer}.category-chip>span{font-size:17px}.category-chip.selected{border-color:#4f46e5;background:#4f46e5;color:white;box-shadow:0 6px 15px #4f46e529}
    .product-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.skeleton-card{height:320px;padding:12px;border:1px solid #edf0f7;border-radius:18px;background:white}.skeleton-art,.skeleton-line{background:linear-gradient(90deg,#f1f5f9,#e2e8f0,#f1f5f9);background-size:200% 100%;animation:shimmer 1.3s infinite;border-radius:12px}.skeleton-art{height:190px}.skeleton-line{height:13px;margin:17px 5px 0}.skeleton-line.short{width:55%;margin-top:9px}@keyframes shimmer{to{background-position:-200% 0}}
    .result-summary{display:flex;align-items:center;justify-content:space-between;margin:1px 0 13px;color:#94a3b8;font-size:10px}.result-summary button{display:flex;align-items:center;gap:5px;border:0;background:none;color:#6366f1;font-size:10px;font-weight:750;cursor:pointer}.result-summary button span{font-size:14px}
    .empty-state{padding:70px 20px;text-align:center;border:1px dashed #cbd5e1;border-radius:20px;background:white}.empty-state>span{font-size:48px;color:#a5b4fc}.empty-state h3{margin:12px 0 5px}.empty-state p{margin:0 0 20px;color:#64748b;font-size:13px}
    .store-footer{border-top:1px solid #e2e8f0;background:white}.footer-inner{min-height:88px;display:flex;align-items:center;justify-content:space-between;gap:15px}.footer-inner>span,.footer-inner>a:last-child{color:#94a3b8;font-size:10px}.footer-inner>a:last-child{color:#6366f1;font-weight:700}
    @media(max-width:900px){.hero{padding:38px;grid-template-columns:1.1fr .9fr}.hero-art{transform:scale(.88)}.product-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:680px){.search-bar{max-width:none;height:38px;flex-basis:100%;order:3;margin:0 0 12px}.nav-inner{flex-wrap:wrap;padding-top:10px}.brand{margin-right:auto}.nav-actions{margin-left:0}.hero{grid-template-columns:1fr;margin-top:16px;padding:32px 25px 20px;min-height:unset}.hero-art{min-height:245px;transform:scale(.82);margin-top:-5px}.hero h1{font-size:53px}.hero-content>p{font-size:12px}.hero-dots{display:none}.benefits{grid-template-columns:repeat(2,1fr);gap:17px;padding:17px}.benefits>div{justify-content:flex-start;border:0}.benefits>div>span{font-size:21px}.benefits small{font-size:8px}.shop-section{padding:51px 0}.section-heading{align-items:flex-start;gap:14px;flex-direction:column}.section-heading h2{font-size:29px}.category-row{padding-top:19px}.product-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.footer-inner{padding:17px 0;flex-wrap:wrap}.footer-inner>span{order:3;width:100%}}
  `]
})
export class StoreComponent implements OnInit {
  private readonly productsService = inject(ProductService);
  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchChanges = new Subject<string>();
  readonly productsState = signal<Product[]>([]);
  readonly products = this.productsState.asReadonly();
  readonly allProducts = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly keyword = signal('');
  readonly selectedCategory = signal('');
  readonly sort = signal('featured');
  readonly categories = computed(() => [...new Set(this.allProducts().map(product => product.category))].sort());
  readonly visibleProducts = computed(() => {
    const list = [...this.productsState()];
    switch (this.sort()) {
      case 'low': return list.sort((a, b) => a.price - b.price);
      case 'high': return list.sort((a, b) => b.price - a.price);
      case 'name': return list.sort((a, b) => a.name.localeCompare(b.name));
      default: return list;
    }
  });

  ngOnInit(): void {
    this.loadProducts();
    this.searchChanges.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      switchMap(keyword => this.productsService.search({ keyword: keyword || undefined, category: this.selectedCategory() || undefined }))
    ).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: products => { this.productsState.set(products); this.loading.set(false); },
      error: error => { this.loading.set(false); this.toast.error(this.errorMessage(error, 'Product search failed')); }
    });
  }

  onSearch(event: Event): void {
    const keyword = (event.target as HTMLInputElement).value;
    this.keyword.set(keyword);
    this.loading.set(true);
    this.searchChanges.next(keyword);
  }

  changeSort(event: Event): void { this.sort.set((event.target as HTMLSelectElement).value); }

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
    this.loading.set(true);
    this.productsService.search({ keyword: this.keyword() || undefined, category: category || undefined }).subscribe({
      next: products => { this.productsState.set(products); this.loading.set(false); },
      error: error => { this.loading.set(false); this.toast.error(this.errorMessage(error, 'Could not filter products')); }
    });
  }

  clearFilters(): void {
    this.keyword.set('');
    this.selectedCategory.set('');
    this.loadProducts();
  }

  categoryIcon(category: string): string {
    const value = category.toLowerCase();
    return /phone|mobile/.test(value) ? 'smartphone' : /audio|headphone/.test(value) ? 'headphones' : /tv|computer|laptop/.test(value) ? 'laptop_mac' : /home/.test(value) ? 'blender' : 'devices';
  }

  addToCart(product: Product): void {
    if (!this.auth.isAuthenticated()) {
      this.toast.info('Sign in to add this gadget to your cart.');
      void this.router.navigate(['/login'], { queryParams: { returnUrl: `/products/${product.id}` } });
      return;
    }
    this.cart.add(product.id).subscribe({
      next: () => { this.cart.refresh(); this.toast.success(`${product.name} added to your cart`); },
      error: error => this.toast.error(this.errorMessage(error, 'Could not add this product to your cart'))
    });
  }

  private loadProducts(): void {
    this.loading.set(true);
    this.productsService.getAll().subscribe({
      next: products => { this.allProducts.set(products); this.productsState.set(products); this.loading.set(false); },
      error: error => { this.loading.set(false); this.toast.error(this.errorMessage(error, 'Could not load products from the catalog')); }
    });
  }

  private errorMessage(error: { error?: { error?: string; message?: string } }, fallback: string): string {
    return error.error?.error ?? error.error?.message ?? fallback;
  }
}
