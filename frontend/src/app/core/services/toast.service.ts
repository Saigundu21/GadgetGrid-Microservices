import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  kind: ToastKind;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly queueState = signal<ToastMessage[]>([]);
  readonly messages = this.queueState.asReadonly();
  private nextId = 0;

  success(message: string): void { this.push('success', message); }
  error(message: string): void { this.push('error', message); }
  info(message: string): void { this.push('info', message); }

  dismiss(id: number): void {
    this.queueState.update(messages => messages.filter(message => message.id !== id));
  }

  private push(kind: ToastKind, message: string): void {
    const id = ++this.nextId;
    this.queueState.update(messages => [...messages, { id, kind, message }]);
    window.setTimeout(() => this.dismiss(id), 4200);
  }
}
