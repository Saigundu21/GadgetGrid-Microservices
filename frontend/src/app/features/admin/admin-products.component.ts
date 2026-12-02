import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Product, ProductRequest } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { ProductImageComponent } from '../../shared/product-image.component';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CurrencyPipe, ProductImageComponent, ReactiveFormsModule],
  template: `
    <section>
      <header class="page-heading"><div><span class="admin-eyebrow">YOUR CATALOG, YOUR CALL</span><h1>Manage products</h1><p>Add, edit and organize the products your customers love.</p></div><button class="add-product-btn" type="button" (click)="openForm()"><span class="material-symbols-rounded">add</span> Add product</button></header>
      <div class="table-panel">
        <div class="table-toolbar"><div><h2>Product catalog <span>{{ filteredProducts().length }}</span></h2><p>All the gadgets currently in your store.</p></div><label class="table-search"><span class="material-symbols-rounded">search</span><input aria-label="Search products" placeholder="Search products..." [value]="query()" (input)="searchProducts($event)"></label></div>
        @if (loading()) { <div class="rows-loading">@for (s of [1,2,3,4,5];track s){<div></div>}</div> }
        @else if (filteredProducts().length) {
          <div class="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Availability</th><th>Actions</th></tr></thead><tbody>
            @for (product of filteredProducts();track product.id) {
              <tr><td><div class="table-product"><span class="product-mini"><app-product-image [imageUrl]="product.imageUrl" [name]="product.name" [category]="product.category" mode="mini" /></span><span><b>{{ product.name }}</b><small>{{ product.brand }}</small></span></div></td><td><span class="category-tag">{{ product.category }}</span></td><td><b>{{ product.price | currency:'INR':'symbol':'1.0-0' }}</b></td><td>{{ product.stockQuantity }} units</td><td><span class="stock-state" [class.stock-ok]="product.stockQuantity > 5" [class.stock-low]="product.stockQuantity > 0 && product.stockQuantity <= 5" [class.stock-none]="product.stockQuantity === 0"><i></i>{{ product.stockQuantity === 0 ? 'Out of stock' : product.stockQuantity <= 5 ? 'Low stock' : 'In stock' }}</span></td><td><div class="row-actions"><button type="button" aria-label="Edit product" (click)="openForm(product)"><span class="material-symbols-rounded">edit</span></button><button type="button" aria-label="Delete product" class="delete-action" (click)="deleteCandidate.set(product)"><span class="material-symbols-rounded">delete</span></button></div></td></tr>
            }
          </tbody></table></div>
        } @else { <div class="table-empty"><span class="material-symbols-rounded">inventory_2</span><h3>{{ query() ? 'No matching products' : 'Your catalog is empty' }}</h3><p>{{ query() ? 'Try another search term.' : 'Add your first product and start building your store.' }}</p>@if (!query()) { <button type="button" class="add-product-btn" (click)="openForm()">Add your first product</button> }</div> }
      </div>
    </section>
    @if (formOpen()) {
      <div class="modal-backdrop" (click)="dismissForm($event)"><section class="product-modal fade-in" role="dialog" aria-modal="true">
        <header class="modal-heading"><div><span class="modal-eyebrow">{{ editing() ? 'UPDATE YOUR CATALOG' : 'GROW YOUR CATALOG' }}</span><h2>{{ editing() ? 'Edit product' : 'Add a product' }}</h2><p>Give your customers the details they need.</p></div><button type="button" aria-label="Close dialog" (click)="formOpen.set(false)">×</button></header>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="image-editor">
            <label class="image-url-label">Image URL <input class="input-control" formControlName="imageUrl" placeholder="https://… or /images/your-product.jpg"><small>Use a full web URL or a path from the frontend public folder.</small></label>
            <div class="image-preview"><span class="preview-label">LIVE PREVIEW</span><app-product-image [imageUrl]="form.controls.imageUrl.value" [name]="form.controls.name.value || 'Product preview'" [category]="form.controls.category.value" mode="card" /></div>
            <div class="sample-picker"><span>QUICK PICK SAMPLE IMAGE</span><div class="sample-options">@for (sample of sampleImages; track sample.label) { <button type="button" [class.selected]="form.controls.imageUrl.value === sample.url" (click)="selectSampleImage(sample.url)"><span class="material-symbols-rounded">{{ sample.icon }}</span>{{ sample.label }}</button> }</div></div>
          </div>
          <div class="form-grid"><label>Product name <input class="input-control" formControlName="name" placeholder="e.g. Studio headphones"></label><label>Brand <input class="input-control" formControlName="brand" placeholder="e.g. Sony"></label><label>Category <input class="input-control" formControlName="category" placeholder="e.g. Audio"></label><label>Price (₹) <input class="input-control" formControlName="price" type="number" min="0.01" step="0.01" placeholder="0.00"></label><label>Stock quantity <input class="input-control" formControlName="stockQuantity" type="number" min="0" step="1" placeholder="0"></label><label class="wide">Description <textarea class="input-control" formControlName="description" rows="2" placeholder="What makes this gadget special?"></textarea></label><label class="wide">Specifications <textarea class="input-control" formControlName="specs" rows="2" placeholder="Key specs, features or details"></textarea></label></div>
          @if (form.invalid && form.touched) { <p class="form-hint">Name, brand, category, price and stock are required. Price must be greater than zero.</p> }
          @if (formError()) { <p class="form-hint error">{{ formError() }}</p> }
          <footer class="modal-actions"><button type="button" class="cancel-btn" (click)="formOpen.set(false)">Cancel</button><button class="save-btn" type="submit" [disabled]="saving() || form.invalid">@if (saving()) { <span class="spinner"></span> } @else { {{ editing() ? 'Save changes' : 'Create product' }} }</button></footer>
        </form>
      </section></div>
    }
    @if (deleteCandidate(); as product) {
      <div class="modal-backdrop"><section class="delete-modal fade-in" role="alertdialog" aria-modal="true"><div class="delete-icon"><span class="material-symbols-rounded">delete</span></div><h2>Delete this product?</h2><p><b>{{ product.name }}</b> will be removed from your catalog. This action can’t be undone.</p><div class="modal-actions"><button class="cancel-btn" type="button" (click)="deleteCandidate.set(null)">Keep product</button><button class="confirm-delete" type="button" [disabled]="deleting()" (click)="removeProduct(product)">@if (deleting()) { <span class="spinner"></span> } @else { Delete product }</button></div></section></div>
    }
  `,
  styles: [`
    .page-heading{display:flex;align-items:end;justify-content:space-between;margin-bottom:22px}.admin-eyebrow{color:#818cf8;font-size:9px;font-weight:850;letter-spacing:1.5px}.page-heading h1{margin:7px 0 5px;font-size:27px;letter-spacing:-1px}.page-heading p{margin:0;color:#94a3b8;font-size:11px}.add-product-btn{display:flex;align-items:center;gap:6px;padding:10px 14px;border:0;border-radius:10px;background:#4f46e5;color:white;font-size:10px;font-weight:800;cursor:pointer}.add-product-btn>span{font-size:17px}.table-panel{overflow:hidden;border:1px solid #e8edf5;border-radius:16px;background:white}.table-toolbar{display:flex;align-items:center;justify-content:space-between;gap:15px;padding:17px 19px}.table-toolbar h2{margin:0;font-size:13px}.table-toolbar h2 span{display:inline-grid;place-items:center;min-width:20px;height:20px;margin-left:4px;padding:0 6px;border-radius:20px;background:#eef2ff;color:#4f46e5;font-size:9px}.table-toolbar p{margin:4px 0 0;color:#94a3b8;font-size:9px}.table-search{display:flex;align-items:center;gap:8px;width:220px;padding:0 10px;border:1px solid #e2e8f0;border-radius:9px}.table-search>span{color:#94a3b8;font-size:18px}.table-search input{width:100%;height:35px;border:0;outline:0;background:transparent;font-size:10px}.table-wrap{border:0;border-radius:0}table{min-width:800px}th{padding:12px 14px;font-size:8px}td{padding:12px 14px;font-size:9px}.table-product{display:flex;align-items:center;gap:9px}.product-mini{display:block;flex:none;width:38px;height:38px;overflow:hidden;border-radius:10px;background:#eef2ff}.table-product b,.table-product small{display:block}.table-product b{max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px}.table-product small{margin-top:4px;color:#94a3b8;font-size:8px}.category-tag{padding:5px 8px;border-radius:7px;background:#f1f5f9;color:#64748b;font-size:8px;font-weight:700}.stock-state{display:inline-flex;align-items:center;gap:5px;font-size:8px;font-weight:750}.stock-state i{width:6px;height:6px;border-radius:50%;background:#10b981}.stock-ok{color:#047857}.stock-low{color:#b45309}.stock-low i{background:#f59e0b}.stock-none{color:#be123c}.stock-none i{background:#ef4444}.row-actions{display:flex;gap:5px}.row-actions button{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:8px;background:#eef2ff;color:#4f46e5;cursor:pointer}.row-actions button span{font-size:15px}.row-actions .delete-action{background:#fff1f2;color:#e11d48}.table-empty{text-align:center;padding:46px 20px}.table-empty>span{color:#c7d2fe;font-size:42px}.table-empty h3{margin:8px 0;font-size:14px}.table-empty p{margin:0 0 17px;color:#94a3b8;font-size:10px}.rows-loading{padding:8px 15px}.rows-loading div{height:45px;margin:6px 0;border-radius:8px;background:#f1f5f9;animation:pulse 1.2s infinite}@keyframes pulse{50%{opacity:.5}}
    .modal-backdrop{position:fixed;z-index:60;inset:0;display:grid;place-items:center;padding:18px;background:#0f172a8c;backdrop-filter:blur(4px)}.product-modal,.delete-modal{width:min(660px,100%);max-height:calc(100vh - 36px);overflow:auto;padding:23px;border-radius:18px;background:white;box-shadow:0 28px 80px #0f172a35}.modal-heading{display:flex;justify-content:space-between;margin-bottom:18px}.modal-heading button{align-self:flex-start;border:0;background:transparent;color:#94a3b8;font-size:24px;cursor:pointer}.modal-eyebrow{color:#818cf8;font-size:8px;font-weight:850;letter-spacing:1.4px}.modal-heading h2{margin:6px 0 4px;font-size:21px;letter-spacing:-.7px}.modal-heading p{margin:0;color:#94a3b8;font-size:10px}.image-editor{display:grid;grid-template-columns:1fr 190px;gap:13px 15px;margin-bottom:16px;padding:13px;border:1px solid #e8edf5;border-radius:13px;background:#fafbff}.image-url-label{display:grid;align-content:start;gap:6px;color:#475569;font-size:9px;font-weight:750}.image-url-label .input-control{padding:10px 11px;background:white;font-size:10px}.image-url-label small{color:#94a3b8;font-size:8px;font-weight:500}.image-preview{position:relative;grid-row:span 2;height:130px;overflow:hidden;border-radius:10px;background:white}.preview-label{position:absolute;z-index:2;top:7px;left:8px;padding:4px 6px;border-radius:5px;background:#0f172abf;color:white;font-size:7px;font-weight:850;letter-spacing:.8px}.sample-picker{min-width:0}.sample-picker>span{display:block;margin:2px 0 7px;color:#64748b;font-size:7px;font-weight:850;letter-spacing:.8px}.sample-options{display:flex;flex-wrap:wrap;gap:5px}.sample-options button{display:flex;align-items:center;gap:3px;padding:5px 6px;border:1px solid #e2e8f0;border-radius:7px;background:white;color:#64748b;font-size:7px;font-weight:750;cursor:pointer}.sample-options button.selected{border-color:#6366f1;background:#eef2ff;color:#4f46e5}.sample-options button span{font-size:12px}.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}.form-grid label{display:grid;gap:6px;color:#475569;font-size:9px;font-weight:750}.form-grid label.wide{grid-column:span 2}.form-grid .input-control{padding:10px 11px;font-size:10px;resize:vertical}.modal-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:18px}.cancel-btn,.save-btn,.confirm-delete{min-height:37px;padding:0 13px;border:0;border-radius:9px;font-size:10px;font-weight:800;cursor:pointer}.cancel-btn{background:#f1f5f9;color:#475569}.save-btn{min-width:125px;background:#4f46e5;color:white}.save-btn:disabled{opacity:.55}.form-hint{margin:12px 0 0;color:#b45309;font-size:9px}.form-hint.error{color:#be123c}.delete-modal{width:min(410px,100%);text-align:center;padding:28px}.delete-icon{display:grid;place-items:center;width:50px;height:50px;margin:0 auto 13px;border-radius:15px;background:#fff1f2;color:#e11d48}.delete-icon span{font-size:24px}.delete-modal h2{margin:0 0 8px;font-size:19px}.delete-modal p{margin:0;color:#64748b;font-size:10px;line-height:1.7}.delete-modal p b{color:#334155}.delete-modal .modal-actions{justify-content:center}.confirm-delete{background:#e11d48;color:white}.confirm-delete:disabled{opacity:.6}@media(max-width:600px){.page-heading{align-items:flex-start;gap:15px;flex-direction:column}.table-toolbar{align-items:flex-start;flex-direction:column}.table-search{width:100%}.form-grid{grid-template-columns:1fr}.form-grid label.wide{grid-column:span 1}.image-editor{grid-template-columns:1fr}.image-preview{grid-row:auto;height:160px}}
  `]
})
export class AdminProductsComponent implements OnInit {
  private readonly productsService = inject(ProductService);
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly toast = inject(ToastService);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly query = signal('');
  readonly formOpen = signal(false);
  readonly editing = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteCandidate = signal<Product | null>(null);
  readonly formError = signal('');
  readonly filteredProducts = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.products().filter(product => !query || `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(query));
  });
  readonly form = this.fb.group({
    name: ['', Validators.required],
    brand: ['', Validators.required],
    category: ['', Validators.required],
    price: ['', [Validators.required, Validators.min(0.01)]],
    stockQuantity: ['', [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    description: [''],
    specs: [''],
    imageUrl: ['', Validators.maxLength(1000)]
  });
  readonly sampleImages = [
    { label: 'Smartphone', icon: 'smartphone', url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=85' },
    { label: 'Laptop', icon: 'laptop_mac', url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1000&q=85' },
    { label: 'Headphones', icon: 'headphones', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85' },
    { label: 'Smartwatch', icon: 'watch', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85' },
    { label: 'Gaming console', icon: 'sports_esports', url: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=1000&q=85' },
    { label: 'Camera', icon: 'photo_camera', url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=85' },
    { label: 'Tablet', icon: 'tablet_mac', url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1000&q=85' },
    { label: 'Speaker', icon: 'speaker', url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1000&q=85' }
  ];

  ngOnInit(): void { this.loadProducts(); }

  openForm(product?: Product): void {
    this.editing.set(!!product);
    this.editingId.set(product?.id ?? null);
    this.formError.set('');
    this.form.reset(product ? {
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: String(product.price),
      stockQuantity: String(product.stockQuantity),
      description: product.description ?? '',
      specs: product.specs ?? '',
      imageUrl: product.imageUrl ?? ''
    } : { name: '', brand: '', category: '', price: '', stockQuantity: '', description: '', specs: '', imageUrl: '' });
    this.formOpen.set(true);
  }

  selectSampleImage(url: string): void {
    this.form.controls.imageUrl.setValue(url);
  }

  searchProducts(event: Event): void { this.query.set((event.target as HTMLInputElement).value); }

  dismissForm(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.formOpen.set(false);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.formError.set('');
    const values = this.form.getRawValue();
    const payload: ProductRequest = {
      name: values.name.trim(),
      brand: values.brand.trim(),
      category: values.category.trim(),
      price: Number(values.price),
      stockQuantity: Number(values.stockQuantity),
      description: values.description,
      specs: values.specs,
      imageUrl: values.imageUrl.trim() || null
    };
    const id = this.editingId();
    const request = this.editing() && id !== null
      ? this.productsService.update(id, payload)
      : this.productsService.create(payload);
    request.subscribe({
      next: product => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.toast.success(this.editing() ? 'Product updated successfully' : 'Product added to your catalog');
        this.products.update(list => this.editing() ? list.map(existing => existing.id === product.id ? product : existing) : [product, ...list]);
      },
      error: error => { this.saving.set(false); this.formError.set(this.errorMessage(error, 'Could not save this product')); }
    });
  }

  removeProduct(product: Product): void {
    this.deleting.set(true);
    this.productsService.delete(product.id).subscribe({
      next: () => { this.deleting.set(false); this.deleteCandidate.set(null); this.products.update(list => list.filter(item => item.id !== product.id)); this.toast.success(`${product.name} removed from your catalog`); },
      error: error => { this.deleting.set(false); this.toast.error(this.errorMessage(error, 'Could not delete this product')); }
    });
  }

  categoryIcon(category: string): string {
    const value = category.toLowerCase();
    return /phone|mobile/.test(value) ? 'smartphone' : /audio|headphone/.test(value) ? 'headphones' : /laptop|computer|tv/.test(value) ? 'devices' : /home/.test(value) ? 'blender' : 'inventory_2';
  }

  private loadProducts(): void {
    this.loading.set(true);
    this.productsService.getAll().subscribe({
      next: products => { this.products.set(products); this.loading.set(false); },
      error: error => { this.loading.set(false); this.toast.error(this.errorMessage(error, 'Could not load products')); }
    });
  }

  private errorMessage(error: { error?: { error?: string; message?: string } }, fallback: string): string {
    return error.error?.error ?? error.error?.message ?? fallback;
  }
}
