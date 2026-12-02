import { Component, inject, input, output, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Order } from '../core/models/order.model';
import { Payment } from '../core/models/payment.model';
import { PaymentService } from '../core/services/payment.service';
import { ToastService } from '../core/services/toast.service';

@Component({
  selector: 'app-payment-dialog',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <div class="modal-backdrop" (click)="dismiss($event)">
      <section class="payment-modal fade-in" role="dialog" aria-modal="true" aria-labelledby="payment-title">
        @if (receipt(); as paid) {
          <div class="receipt">
            <div class="receipt-check"><span class="material-symbols-rounded">check</span></div>
            <span class="receipt-eyebrow">PAYMENT CONFIRMED</span><h2 id="payment-title">That’s a wrap!</h2><p>Your order is officially on its way to becoming your new favorite.</p>
            <div class="receipt-ticket">
              <div><small>ORDER</small><b>#GG-{{ order().id }}</b></div><div><small>TRANSACTION</small><b>{{ paid.transactionId || ('TXN-' + paid.id) }}</b></div><div><small>AMOUNT PAID</small><b>{{ paid.amount | currency:'INR':'symbol':'1.0-0' }}</b></div><div><small>PAID VIA</small><b>{{ paid.paymentMethod }}</b></div>
            </div>
            <a class="dialog-primary" routerLink="/orders">View my orders <span class="material-symbols-rounded">arrow_forward</span></a>
            <button type="button" class="later-btn" (click)="complete()">Continue shopping</button>
          </div>
        } @else {
          <button type="button" class="dialog-close" aria-label="Close payment" (click)="close.emit()">×</button>
          <span class="payment-eyebrow">ONE LAST THING</span><h2 id="payment-title">Choose how to pay</h2><p class="payment-subtitle">Order #GG-{{ order().id }} · {{ order().items.length }} {{ order().items.length === 1 ? 'item' : 'items' }}</p>
          <div class="payment-total"><span>Total to pay</span><b>{{ order().totalAmount | currency:'INR':'symbol':'1.0-0' }}</b></div>
          <div class="method-list">
            @for (method of methods; track method.value) {
              <button type="button" class="method-option" [class.chosen]="selectedMethod() === method.value" (click)="selectedMethod.set(method.value)"><span class="method-icon material-symbols-rounded">{{ method.icon }}</span><span><b>{{ method.label }}</b><small>{{ method.note }}</small></span><i [class.checked]="selectedMethod() === method.value"></i></button>
            }
          </div>
          @if (errorMessage()) { <div class="payment-error"><span class="material-symbols-rounded">error</span>{{ errorMessage() }}</div> }
          <button class="dialog-primary" type="button" (click)="pay()" [disabled]="loading()">@if (loading()) { <span class="spinner"></span> } @else { Pay {{ order().totalAmount | currency:'INR':'symbol':'1.0-0' }} <span class="material-symbols-rounded">lock</span> }</button>
          <div class="secure-payment"><span class="material-symbols-rounded">verified_user</span> Secure payment · Your details are protected</div>
          <button type="button" class="later-btn" (click)="close.emit()">Pay later from My Orders</button>
        }
      </section>
    </div>
  `,
  styles: [`
    .modal-backdrop{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:20px;background:#0f172a99;backdrop-filter:blur(5px)}.payment-modal{position:relative;width:min(460px,100%);max-height:calc(100vh - 40px);overflow:auto;padding:29px;border-radius:22px;background:white;box-shadow:0 28px 80px #0f172a40}.dialog-close{position:absolute;top:17px;right:18px;border:0;background:transparent;color:#94a3b8;font-size:25px;cursor:pointer}.payment-eyebrow,.receipt-eyebrow{color:#818cf8;font-size:9px;font-weight:850;letter-spacing:1.55px}.payment-modal h2{margin:8px 0 5px;font-size:24px;letter-spacing:-.9px}.payment-subtitle{margin:0 0 21px;color:#94a3b8;font-size:11px}.payment-total{display:flex;justify-content:space-between;align-items:center;padding:14px 15px;border-radius:13px;background:#f8fafc;color:#64748b;font-size:11px}.payment-total b{color:#0f172a;font-size:18px}.method-list{display:grid;gap:8px;margin:17px 0}.method-option{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #e2e8f0;border-radius:12px;background:white;text-align:left;cursor:pointer}.method-option.chosen{border-color:#6366f1;background:#f5f3ff}.method-icon{display:grid;place-items:center;width:37px;height:37px;border-radius:11px;background:#eef2ff;color:#4f46e5;font-size:20px}.method-option b,.method-option small{display:block}.method-option b{font-size:11px}.method-option small{margin-top:3px;color:#94a3b8;font-size:9px}.method-option i{width:16px;height:16px;margin-left:auto;border:1.5px solid #cbd5e1;border-radius:50%}.method-option i.checked{border:5px solid #4f46e5}.dialog-primary{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:46px;border:0;border-radius:12px;background:#4f46e5;color:white;font-size:12px;font-weight:800;cursor:pointer}.dialog-primary:disabled{opacity:.55;cursor:wait}.dialog-primary span{font-size:17px}.secure-payment{display:flex;justify-content:center;align-items:center;gap:5px;margin:12px 0;color:#94a3b8;font-size:9px}.secure-payment span{color:#10b981;font-size:15px}.later-btn{display:block;margin:11px auto 0;border:0;background:transparent;color:#6366f1;font-size:10px;font-weight:750;cursor:pointer}.payment-error{display:flex;gap:7px;margin:12px 0;padding:10px;border-radius:10px;background:#fff1f2;color:#be123c;font-size:10px}.payment-error span{font-size:15px}.receipt{text-align:center}.receipt-check{display:grid;place-items:center;width:62px;height:62px;margin:0 auto 15px;border-radius:50%;background:#d1fae5;color:#059669;box-shadow:0 0 0 9px #ecfdf5}.receipt-check span{font-size:31px}.receipt h2{margin-top:10px;font-size:29px}.receipt>p{margin:6px auto 21px;max-width:320px;color:#64748b;font-size:11px;line-height:1.6}.receipt-ticket{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:16px;margin-bottom:18px;border:1px dashed #cbd5e1;border-radius:14px;text-align:left}.receipt-ticket small,.receipt-ticket b{display:block}.receipt-ticket small{color:#94a3b8;font-size:8px;letter-spacing:.8px}.receipt-ticket b{margin-top:5px;color:#334155;font-size:10px;overflow-wrap:anywhere}
  `]
})
export class PaymentDialogComponent {
  private readonly payments = inject(PaymentService);
  private readonly toast = inject(ToastService);
  readonly order = input.required<Order>();
  readonly close = output<void>();
  readonly paidEvent = output<Payment>();
  readonly selectedMethod = signal('UPI');
  readonly loading = signal(false);
  readonly receipt = signal<Payment | null>(null);
  readonly errorMessage = signal('');
  readonly methods = [
    { value: 'UPI', label: 'UPI', note: 'Google Pay, PhonePe, Paytm', icon: 'account_balance_wallet' },
    { value: 'CREDIT_CARD', label: 'Credit card', note: 'Visa, Mastercard & more', icon: 'credit_card' },
    { value: 'DEBIT_CARD', label: 'Debit card', note: 'All major debit cards', icon: 'payments' },
    { value: 'NET_BANKING', label: 'Net banking', note: 'All major Indian banks', icon: 'account_balance' }
  ];

  pay(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.payments.processPayment({ orderId: this.order().id, paymentMethod: this.selectedMethod() }).subscribe({
      next: payment => { this.loading.set(false); this.receipt.set(payment); this.paidEvent.emit(payment); this.toast.success('Payment successful. Your order is confirmed!'); },
      error: error => { this.loading.set(false); this.errorMessage.set(error.error?.error ?? error.error?.message ?? 'Payment could not be completed. Please try again.'); }
    });
  }

  complete(): void {
    this.close.emit();
  }

  dismiss(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close.emit();
  }
}
