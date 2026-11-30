export interface UserSettings {
  id: string;
  name: string;
  createdAt: string;
  onboardingComplete: boolean;

  // Personal
  why: string;                 // Personal motivation
  identityGoal: string;        // 30-day focus

  // Notifications
  notifications: {
    enabled: boolean;
    checkinTime: string;       // "HH:mm"
    mealReminders: boolean;
    workoutReminders: boolean;
    eveningReflection: boolean;
  };

  // Preferences
  preferences: {
    hapticFeedback: boolean;
    darkMode: boolean;
    weekStartsOn: 0 | 1 | 6;   // Sunday, Monday, Saturday
  };
}
