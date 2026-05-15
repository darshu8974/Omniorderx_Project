export interface Shipment {
  shipmentId?: number;
  orderId: number;
  carrier: string;
  trackingNumber: string;
  shippedDate?: string;
  deliveredDate?: string;
  status?: string;
  trackingEvents?: TrackingEvent[];
}

export interface TrackingEvent {
  trackId?: number;
  eventType: string;
  eventTime?: string;
  location: string;
  remarks?: string;
}
