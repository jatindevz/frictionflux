import { useBrainStore } from '../../store/brainStore';
import { useChatStore } from '../../store/chatStore';
import { useCheckinStore } from '../../store/checkinStore';
import { useCOMBStore } from '../../store/combStore';
import { useEmergencyStore } from '../../store/emergencyStore';
import { useFitnessStore } from '../../store/fitnessStore';
import { useGoalStore } from '../../store/goalStore';
import { useHabitStore } from '../../store/habitStore';
import { useJournalStore } from '../../store/journalStore';
import { useSettingsStore } from '../../store/settingsStore';
import { supabase } from '../supabase';

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function debounce<T extends (...args: any[]) => void>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return ((...args: any[]) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as unknown as T;
}

async function getAuthenticatedUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
  } catch {
    return null;
  }
}

/** Batch upsert helper — splits large arrays into chunks of 500 */
async function batchUpsert(table: string, rows: any[], onConflict?: string) {
  const BATCH_SIZE = 500;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const query = onConflict
      ? supabase.from(table).upsert(batch, { onConflict })
      : supabase.from(table).upsert(batch);
    const { error } = await query;
    if (error) {
      console.error(`Sync ${table} Error (batch ${i}):`, error.message);
      return false;
    }
  }
  return true;
}

// ──────────────────────────────────────────────
// Sync Functions — one per data type
// ──────────────────────────────────────────────

async function syncBrainState(userId: string) {
  const state = useBrainStore.getState();
  const ok = await batchUpsert('brain_states', [{
    user_id: userId,
    energy: state.energy,
    volatility: state.volatility,
    momentum: state.momentum,
    phase: state.phase,
    last_reset: state.lastReset,
    energy_start_of_day: state.energyStartOfDay,
    volatility_start_of_day: state.volatilityStartOfDay,
    updated_at: new Date().toISOString(),
  }], 'user_id');
  if (ok) console.log('✅ brain_states synced');
}

async function syncBrainEvents(userId: string) {
  const state = useBrainStore.getState();
  if (state.todayEvents.length === 0) return;
  const today = state.lastReset;
  const rows = state.todayEvents.map(e => ({
    id: e.id,
    user_id: userId,
    timestamp: e.timestamp,
    type: e.type,
    energy_delta: e.energyDelta,
    volatility_delta: e.volatilityDelta,
    related_id: e.relatedId || null,
    day_context: today,
  }));
  const ok = await batchUpsert('brain_events', rows);
  if (ok) console.log(`✅ brain_events synced (${rows.length} events)`);
}

async function syncBrainDailyLogs(userId: string) {
  const state = useBrainStore.getState();
  if (state.history.length === 0) return;
  const rows = state.history.map(h => ({
    id: h.id,
    user_id: userId,
    date: h.date,
    energy_start: h.energyStart,
    energy_end: h.energyEnd,
    volatility_start: h.volatilityStart,
    volatility_end: h.volatilityEnd,
    momentum_end: h.momentumEnd,
    habit_log_ids: JSON.stringify(h.habitLogs),
    event_count: h.events.length,
  }));
  const ok = await batchUpsert('brain_daily_logs', rows);
  if (ok) console.log(`✅ brain_daily_logs synced (${rows.length} days)`);
}

async function syncHabits(userId: string) {
  const state = useHabitStore.getState();
  if (state.habits.length === 0) return;
  const rows = state.habits.map(h => ({
    id: h.id,
    user_id: userId,
    label: h.label,
    icon: h.icon,
    category: h.category,
    energy_delta: h.energyDelta,
    volatility_delta: h.volatilityDelta,
    color: h.color,
    is_addictive: h.isAddictive || false,
    time_preference: h.timePreference || null,
    is_active: h.isActive,
    created_at: h.createdAt,
    streak: h.streak,
    best_streak: h.bestStreak,
  }));
  const ok = await batchUpsert('habits', rows);
  if (ok) console.log(`✅ habits synced (${rows.length} habits)`);
}

async function syncHabitLogs(userId: string) {
  const state = useHabitStore.getState();
  if (state.logs.length === 0) return;
  const rows = state.logs.map(l => ({
    id: l.id,
    user_id: userId,
    habit_id: l.habitId,
    timestamp: l.timestamp,
    energy_effect: l.energyEffect,
    volatility_effect: l.volatilityEffect,
    notes: l.notes || null,
    day_context: l.dayContext,
  }));
  const ok = await batchUpsert('habit_logs', rows);
  if (ok) console.log(`✅ habit_logs synced (${rows.length} logs)`);
}

async function syncJournalEntries(userId: string) {
  const state = useJournalStore.getState();
  if (state.entries.length === 0) return;
  const rows = state.entries.map(e => ({
    id: e.id,
    user_id: userId,
    timestamp: e.timestamp,
    feeling: e.feeling,
    mood: e.mood || null,
    trigger: e.trigger || null,
    next_action: e.nextAction || null,
    free_text: e.freeText,
    energy_at_time: e.energyAtTime,
    volatility_at_time: e.volatilityAtTime,
    tags: JSON.stringify(e.tags),
  }));
  const ok = await batchUpsert('journal_entries', rows);
  if (ok) console.log(`✅ journal_entries synced (${rows.length} entries)`);
}

async function syncCheckins(userId: string) {
  const state = useCheckinStore.getState();
  if (state.checkins.length === 0) return;
  const rows = state.checkins.map(c => ({
    id: c.id,
    user_id: userId,
    date: c.date,
    timestamp: c.timestamp,
    mood: c.mood,
    energy: c.energy,
    intention: c.intention,
    gratitude: JSON.stringify(c.gratitude),
    energy_at_time: c.energyAtTime,
    volatility_at_time: c.volatilityAtTime,
  }));
  const ok = await batchUpsert('checkins', rows);
  if (ok) console.log(`✅ checkins synced (${rows.length} checkins)`);
}

async function syncWorkoutLogs(userId: string) {
  const state = useFitnessStore.getState();
  if (state.logs.length === 0) return;
  const rows = state.logs.map(l => ({
    id: l.id,
    user_id: userId,
    date: l.date,
    workout_day_id: l.workoutDayId,
    exercises_completed: JSON.stringify(l.exercisesCompleted),
    completed_at: l.completedAt || null,
    energy_effect: l.energyEffect,
    volatility_effect: l.volatilityEffect,
  }));
  const ok = await batchUpsert('workout_logs', rows);
  if (ok) console.log(`✅ workout_logs synced (${rows.length} workouts)`);
}

async function syncMealLogs(userId: string) {
  const state = useFitnessStore.getState();
  if (state.mealLogs.length === 0) return;
  const rows = state.mealLogs.map(l => ({
    id: l.id,
    user_id: userId,
    meal_id: l.mealId,
    date: l.date,
    completed: l.completed,
    completed_at: l.completedAt || null,
  }));
  const ok = await batchUpsert('meal_logs', rows);
  if (ok) console.log(`✅ meal_logs synced (${rows.length} meals)`);
}

async function syncEmergencySessions(userId: string) {
  const state = useEmergencyStore.getState();
  if (state.sessions.length === 0) return;
  const rows = state.sessions.map(s => ({
    id: s.id,
    user_id: userId,
    started_at: s.startedAt,
    ended_at: s.endedAt || null,
    duration: s.duration,
    outcome: s.outcome,
    energy_before: s.energyBefore,
    volatility_before: s.volatilityBefore,
    energy_after: s.energyAfter || null,
    volatility_after: s.volatilityAfter || null,
    technique: s.technique,
    notes: s.notes || null,
  }));
  const ok = await batchUpsert('emergency_sessions', rows);
  if (ok) console.log(`✅ emergency_sessions synced (${rows.length} sessions)`);
}

async function syncChatSessions(userId: string) {
  const state = useChatStore.getState();
  if (state.sessions.length === 0) return;
  const rows = state.sessions.map(s => ({
    id: s.id,
    user_id: userId,
    started_at: s.startedAt,
    context: s.context || null,
  }));
  const ok = await batchUpsert('chat_sessions', rows);
  if (ok) console.log(`✅ chat_sessions synced (${rows.length} sessions)`);
}

async function syncChatMessages(userId: string) {
  const state = useChatStore.getState();
  if (state.sessions.length === 0) return;
  const rows: any[] = [];
  state.sessions.forEach(session => {
    session.messages.forEach(msg => {
      rows.push({
        id: msg.id,
        user_id: userId,
        session_id: session.id,
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp,
        metadata: msg.metadata ? JSON.stringify(msg.metadata) : null,
      });
    });
  });
  if (rows.length === 0) return;
  const ok = await batchUpsert('chat_messages', rows);
  if (ok) console.log(`✅ chat_messages synced (${rows.length} messages)`);
}

async function syncGoals(userId: string) {
  const state = useGoalStore.getState();
  if (state.goals.length === 0) return;
  const rows = state.goals.map(g => ({
    id: g.id,
    user_id: userId,
    title: g.title,
    description: g.description,
    type: g.type,
    target: g.target,
    current: g.current,
    unit: g.unit,
    start_date: g.startDate,
    end_date: g.endDate || null,
    status: g.status,
    created_at: g.createdAt,
  }));
  const ok = await batchUpsert('goals', rows);
  if (ok) console.log(`✅ goals synced (${rows.length} goals)`);
}

async function syncSettings(userId: string) {
  const state = useSettingsStore.getState();
  const ok = await batchUpsert('user_settings', [{
    user_id: userId,
    name: state.settings.name,
    why: state.settings.why,
    identity_goal: state.settings.identityGoal,
    onboarding_complete: state.settings.onboardingComplete,
    notifications: JSON.stringify(state.settings.notifications),
    preferences: JSON.stringify(state.settings.preferences),
    updated_at: new Date().toISOString(),
  }], 'user_id');
  if (ok) console.log('✅ user_settings synced');
}

async function syncCOMBScores(userId: string) {
  const state = useCOMBStore.getState();
  if (state.history.length === 0) return;
  const rows = state.history.map((s, i) => ({
    id: `${userId}-comb-${s.lastCalculated || i}`,
    user_id: userId,
    physical_capability: s.physicalCapability,
    psychological_capability: s.psychologicalCapability,
    physical_opportunity: s.physicalOpportunity,
    social_opportunity: s.socialOpportunity,
    reflective_motivation: s.reflectiveMotivation,
    automatic_motivation: s.automaticMotivation,
    overall: s.overall,
    weakest: s.weakest,
    diagnosis: s.diagnosis,
    calculated_at: s.lastCalculated,
  }));
  const ok = await batchUpsert('comb_scores', rows);
  if (ok) console.log(`✅ comb_scores synced (${rows.length} snapshots)`);
}

// ──────────────────────────────────────────────
// Master Sync — runs all sync functions
// ──────────────────────────────────────────────

async function runFullSync() {
  const user = await getAuthenticatedUser();
  if (!user) {
    console.log('⏭️ Sync skipped — no authenticated user');
    return;
  }
  const userId = user.id;
  console.log('🔄 Running full sync for user:', userId);

  await Promise.allSettled([
    syncBrainState(userId),
    syncBrainEvents(userId),
    syncBrainDailyLogs(userId),
    syncHabits(userId),
    syncHabitLogs(userId),
    syncJournalEntries(userId),
    syncCheckins(userId),
    syncWorkoutLogs(userId),
    syncMealLogs(userId),
    syncEmergencySessions(userId),
    syncChatSessions(userId), // Added sessions sync before messages
    syncChatMessages(userId),
    syncGoals(userId),
    syncSettings(userId),
    syncCOMBScores(userId),
  ]);

  console.log('🏁 Full sync cycle complete');
}

// ──────────────────────────────────────────────
// Initialize — subscribe to ALL stores
// ──────────────────────────────────────────────

export function initializeSyncEngine() {
  console.log('🚀 Initializing Cloud Sync Engine (all stores)...');

  const debouncedSync = debounce(runFullSync, 3000);

  // Subscribe to every store — any change triggers a debounced full sync
  const subscriptions = [
    useBrainStore.subscribe(debouncedSync),
    useHabitStore.subscribe(debouncedSync),
    useJournalStore.subscribe(debouncedSync),
    useFitnessStore.subscribe(debouncedSync),
    useCheckinStore.subscribe(debouncedSync),
    useEmergencyStore.subscribe(debouncedSync),
    useChatStore.subscribe(debouncedSync),
    useGoalStore.subscribe(debouncedSync),
    useCOMBStore.subscribe(debouncedSync),
    useSettingsStore.subscribe(debouncedSync),
  ];

  const initialSyncTimeout = setTimeout(runFullSync, 5000);

  return () => {
    subscriptions.forEach((unsubscribe) => unsubscribe());
    clearTimeout(initialSyncTimeout);
  };
}
