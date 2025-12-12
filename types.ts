export interface IoTLog {
  Timestamp: string;
  Device_ID: string;
  Device_Type: string;
  Location: string;
  Trust_Score: number;
  Request_Frequency: number;
  Previous_Failures: number;
  Risk_Level: 'High' | 'Medium' | 'Low';
  Access_Decision: 'Granted' | 'Denied' | 'Flagged';
}

export interface DashboardMetrics {
  totalDevices: number;
  activeThreats: number;
  averageTrustScore: number;
}
