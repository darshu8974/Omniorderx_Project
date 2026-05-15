export interface Inventory {
  inventoryId?: number;
  sku: string;
  locationId: number;
  availableQty?: number;
  reservedQty?: number;
}

export interface Reservation {
  reservationId?: number;
  orderId: number;
  lineId: number;
  sku: string;
  locationId: number;
  quantity: number;
  reservedDate?: string;
  status?: string;
}
