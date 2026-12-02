export interface PaymentRequest {
  orderId: number;
  paymentMethod: string;
}

export interface Payment {
  id: number;
  orderId: number;
  userId: string;
  amount: number;
  paymentMethod: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  transactionId: string;
  createdAt: string;
}
