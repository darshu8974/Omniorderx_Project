export interface OrderHeader {
  orderId?: number;
  customerId: number;
  channel: string;
  orderDate?: string;
  totalAmount?: number;
  paymentStatus?: string;
  fulfillmentType: string;
  status?: string;
  orderLines?: OrderLine[];
  addresses?: Address[];
}

export interface OrderLine {
  lineId?: number;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineAmount?: number;
  status?: string;
}

export interface Address {
  addressId?: number;
  type: string;
  addressJson: string;
}
