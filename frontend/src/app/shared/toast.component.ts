import { Component, inject } from '@angular/core';
import { ToastService } from '../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div class="toast-stack">
      @for (toast of service.messages(); track toast.id) {
        <div class="toast-card fade-in" [class.toast-success]="toast.kind === 'success'" [class.toast-error]="toast.kind === 'error'" [class.toast-info]="toast.kind === 'info'">
          <span class="material-symbols-rounded">{{ toast.kind === 'success' ? 'check_circle' : toast.kind === 'error' ? 'error' : 'info' }}</span>
          <span>{{ toast.message }}</span>
          <button type="button" aria-label="Dismiss notification" (click)="service.dismiss(toast.id)">×</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack { position: fixed; z-index: 100; top: 20px; right: 20px; display: grid; gap: 10px; width: min(390px, calc(100vw - 32px)); }
    .toast-card { display: flex; align-items: center; gap: 11px; padding: 14px 15px; color: #0f172a; background: white; border-radius: 14px; box-shadow: 0 16px 40px #0f172a20; font-size: 13px; font-weight: 650; }
    .toast-card > span:first-child { font-size: 21px; }
    .toast-card button { margin-left: auto; border: 0; background: transparent; color: #64748b; font-size: 22px; cursor: pointer; }
    .toast-success > span:first-child { color: #10b981; } .toast-error > span:first-child { color: #ef4444; } .toast-info > span:first-child { color: #4f46e5; }
  `]
})
export class ToastComponent {
  readonly service = inject(ToastService);
}
