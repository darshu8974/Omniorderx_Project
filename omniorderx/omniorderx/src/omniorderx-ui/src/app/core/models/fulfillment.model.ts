export interface FulfillmentTask {
  taskId?: number;
  orderId: number;
  lineId: number;
  locationId: number;
  taskType: string;
  assignedTo?: string;
  status?: string;
}

export interface FulfillmentEvent {
  eventId?: number;
  orderId: number;
  eventType: string;
  eventTime?: string;
  notes?: string;
}
