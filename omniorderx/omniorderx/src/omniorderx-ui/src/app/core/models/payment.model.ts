export interface PaymentRef {
  paymentRefId?: number;
  orderId: number;
  amount: number;
  mode: string;
  authCode?: string;
  status?: string;
}

export interface Cancellation {
  cancellationId?: number;
  orderId: number;
  lineId?: number;
  reason: string;
  cancelDate?: string;
  status?: string;
}

export interface ReturnRequest {
  returnId?: number;
  orderId: number;
  lineId: number;
  reason: string;
  requestedDate?: string;
  status?: string;
}

export interface RefundRef {
  refundId?: number;
  returnId: number;
  refundAmount: number;
  refundDate?: string;
  status?: string;
}
