export interface Goal {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  target: number;              // Target count/percentage
  current: number;             // Current progress
  unit: string;                // "times", "%", "days"
  startDate: string;
  endDate?: string;
  status: 'active' | 'completed' | 'abandoned';
  createdAt: string;
}
