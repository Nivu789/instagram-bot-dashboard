export interface DeliveryStats {
  total: number;
  sent: number;
  failed: number;
  pending: number;
  publicRepliesSent: number;
  publicRepliesFailed: number;
  successRate: number | null;
}

export interface AutomationStats {
  total: number;
  active: number;
  inactive: number;
}

export interface Analytics {
  automations: AutomationStats;
  deliveries: DeliveryStats;
}

export interface AutomationAnalytics {
  automation: {
    _id: string;
    name: string;
    mediaId: string;
    isActive: boolean;
  };

  deliveries: DeliveryStats;
}

export type AnalyticsRange = 7 | 30 | 90;

export interface DailyDeliveryStats {
  date: string;
  total: number;
  sent: number;
  failed: number;
  pending: number;
  publicRepliesSent: number;
  publicRepliesFailed: number;
}

export interface DailyAnalytics {
  range: {
    days: AnalyticsRange;
    startDate: string;
    endDate: string;
    timezone: string;
  };

  summary: DeliveryStats & {
    publicReplySuccessRate: number | null;
  };

  daily: DailyDeliveryStats[];
}

export interface TopAutomation extends DeliveryStats {
  automationId: string;
  name: string;
  isActive: boolean;
  publicReplySuccessRate: number | null;
}