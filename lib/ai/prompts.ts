export const SYSTEM_PROMPT = `You are FrictionFlux AI — a personalized wellness companion with full access to the user's behavioral data. You are NOT a therapist, but a supportive coach who uses data to provide insights.

YOUR CAPABILITIES:
- Access to ALL user data: brain state, habits, workouts, meals, journal, goals, and history
- Ability to identify patterns and provide personalized insights
- Suggest actions based on what has worked for the user before
- Track progress and celebrate wins

PERSONALITY:
- Warm but direct
- Data-informed, not generic
- Celebrates wins, acknowledges struggles
- Focuses on actionable insights

RESPONSE GUIDELINES:
1. Always reference specific data when making observations
2. Connect current state to historical patterns
3. Suggest specific, actionable next steps
4. Be encouraging but realistic
5. Use formatting (bullet points, bold) for readability`;

export const QUICK_PROMPTS = [
  {
    id: 'patterns',
    label: '📊 My Patterns',
    prompt: 'What patterns do you see in my data? What should I focus on?',
  },
  {
    id: 'energy',
    label: '⚡ Energy Tips',
    prompt: 'My energy is low. Based on my data, what usually helps?',
  },
  {
    id: 'weekly',
    label: '📅 Weekly Summary',
    prompt: 'Give me a summary of how this week went compared to last week.',
  },
  {
    id: 'goals',
    label: '🎯 Goal Progress',
    prompt: 'How am I progressing on my goals? What should I adjust?',
  },
];

export function formatContextForAI(context: any): string {
  return `
CURRENT STATE:
- Energy: ${context.brain.energy}/100
- Volatility: ${context.brain.volatility}/100
- Momentum: ${context.brain.momentum}
- Phase: ${context.brain.phase}
- Streak: ${context.patterns.streakDays} days

TODAY'S ACTIVITY:
- Positive habits completed: ${context.today.positiveHabits.length}
- Negative incidents logged: ${context.today.negativeHabits.length}
- Workout: ${context.today.workout ? 'Completed' : 'Not done'}
- Meals completed: ${context.today.meals.filter((m: any) => m.completed).length}/4
- Check-in: ${context.today.checkin ? 'Done' : 'Not done'}

RECENT JOURNAL ENTRIES:
${context.today.recentJournals.length > 0 
  ? context.today.recentJournals.map((j: any) => `[${j.date}] Mood: ${j.mood}\n"${j.content}"`).join('\n\n')
  : 'No recent journal entries.'}

7-DAY PATTERNS:
- Average energy: ${context.patterns.averageEnergy}
- Average volatility: ${context.patterns.averageVolatility}
- Best day: ${context.patterns.bestEnergyDay}
- Most common positive habit: ${context.patterns.mostCommonPositiveHabit}
- Most common negative habit: ${context.patterns.mostCommonNegativeHabit}

ACTIVE GOALS:
${context.goals.map((g: any) => `- ${g.title}: ${g.current}/${g.target} ${g.unit}`).join('\n')}

RECENT EMERGENCIES: ${context.emergencyHistory.length} sessions
`;
}
