import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Order, OrderStatus } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/orders`;

  placeOrder(): Observable<Order> {
    return this.http.post<Order>(`${this.url}/place`, null);
  }

  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.url);
  }

  getOrderById(orderId: number): Observable<Order> {
    return this.http.get<Order>(`${this.url}/${orderId}`);
  }

  getAllOrdersAdmin(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.url}/admin/all`);
  }

  updateOrderStatus(orderId: number, status: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`${this.url}/${orderId}/status`, JSON.stringify(status), {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }
}
