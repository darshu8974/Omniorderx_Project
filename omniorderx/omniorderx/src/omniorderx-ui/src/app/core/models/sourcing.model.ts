export interface SourcingRule {
  ruleId?: number;
  priority: number;
  criteriaJson: string;
  strategy: string;
  status?: string;
}

export interface SourcingDecision {
  decisionId?: number;
  orderId: number;
  lineId: number;
  selectedLocationId: number;
  decisionDate?: string;
}
