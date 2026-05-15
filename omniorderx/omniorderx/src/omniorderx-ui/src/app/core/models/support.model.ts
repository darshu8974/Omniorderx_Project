export interface Notification {
  notificationId?: number;
  userId: number;
  orderId: number;
  message: string;
  category?: string;
  status?: string;
  createdDate?: string;
}

export interface CsaTicket {
  ticketId?: number;
  orderId: number;
  issueType: string;
  notes?: string;
  createdDate?: string;
  status?: string;
}

export interface AnalyticsReport {
  reportId?: number;
  scope: string;
  metrics: string;
  generatedDate?: string;
}

export interface BusinessRule {
  ruleId?: number;
  name: string;
  configJson: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  status?: string;
}
