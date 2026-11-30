import Colors from "@/constants/colors";
import { MEAL_PLAN } from "@/constants/workoutSplit";
import { getStomachKey, useStore } from "@/store/useStore";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import { Check, Droplet, Moon, UtensilsCrossed, X, Zap } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';


const IconMap: Record<string, React.FC<any>> = {
  UtensilsCrossed,
  Zap,
  Droplet,
  Moon,
};

export default function DietModal() {
  const router = useRouter();
  const [today, setToday] = useState("");
  const completedExercises = useStore((state) => state.completedExercises);
  const toggleStomachVacuum = useStore((state) => state.toggleStomachVacuum);
  const loadData = useStore((state) => state.loadData);

  useEffect(() => {
    const now = new Date();
    setToday(now.toISOString().split("T")[0]);
    loadData();
  }, [loadData]);

  const vacuumDone = completedExercises[getStomachKey(today)] || false;

  const handleToggleVacuum = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await toggleStomachVacuum(today);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <X color={Colors.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Diet Plan</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Daily Goal Section */}
        <LinearGradient
          colors={["#1E293B", "#0F172A"]}
          style={styles.goalSection}
        >
          <Text style={styles.goalLabel}>Daily Goal</Text>
          <TouchableOpacity
            onPress={handleToggleVacuum}
            activeOpacity={0.8}
            style={styles.vacuumButton}
          >
            <LinearGradient
              colors={
                vacuumDone
                  ? ["#38BDF8", "#0284C7"]
                  : ["#1E293B", "#0F172A"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.vacuumGradient}
            >
              <View style={styles.vacuumContent}>
                <Text style={styles.vacuumEmoji}>🌀</Text>
                <View style={styles.vacuumText}>
                  <Text style={styles.vacuumTitle}>Stomach Vacuum</Text>
                  <Text style={styles.vacuumSubtitle}>
                    {vacuumDone ? "Completed Today" : "Tap to complete"}
                  </Text>
                </View>
                <View
                  style={[
                    styles.vacuumCheckbox,
                    vacuumDone && styles.vacuumCheckboxCompleted,
                  ]}
                >
                  {vacuumDone && (
                    <Check size={20} color="#FFF" strokeWidth={3} />
                  )}
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </LinearGradient>

        {/* Meal Timeline */}
        <View style={styles.timelineHeader}>
          <Text style={styles.timelineTitle}>Today&apos;s Fuel Schedule</Text>
        </View>

        <View style={styles.mealContainer}>
          {MEAL_PLAN.map((meal, index) => {
            const Icon = IconMap[meal.icon];
            const isLast = index === MEAL_PLAN.length - 1;

            return (
              <View key={meal.id}>
                <LinearGradient
                  colors={["#1E293B", "#0F172A"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.mealCard}
                >
                  <View style={styles.mealIcon}>
                    {Icon && (
                      <LinearGradient
                        colors={["#38BDF8", "#0284C7"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.iconGradient}
                      >
                        <Icon size={22} color="#FFF" strokeWidth={2} />
                      </LinearGradient>
                    )}
                  </View>

                  <View style={styles.mealContent}>
                    <Text style={styles.mealTime}>{meal.time}</Text>
                    <Text style={styles.mealName}>{meal.meal}</Text>
                    <Text style={styles.mealContents}>{meal.contents}</Text>
                    <View style={styles.focusTag}>
                      <Text style={styles.focusText}>💡 {meal.focus}</Text>
                    </View>
                  </View>
                </LinearGradient>

                {!isLast && <View style={styles.timelineConnector} />}
              </View>
            );
          })}
        </View>

        {/* Nutrition Tips Section */}
        <LinearGradient
          colors={["#1E293B", "#0F172A"]}
          style={styles.tipsSection}
        >
          <Text style={styles.tipsTitle}>🎯 Nutrition Tips</Text>
          <View style={styles.tipsList}>
            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>
                Morning: Drink water on an empty stomach for 30 mins
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>
                Pre-workout: Eat 45 mins before training
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>
                Post-workout: Consume protein within 30 mins
              </Text>
            </View>
            <View style={styles.tipItem}>
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>
                Dinner: NO RICE to control belly fat
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Motivational Footer */}
        <LinearGradient
          colors={["#1E293B", "#0F172A"]}
          style={styles.footer}
        >
          <Text style={styles.footerText}>
            🥗 Eat clean, train hard, grow strong
          </Text>
        </LinearGradient>
        
        {/* Bottom padding */}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 20 : 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  content: {
    flex: 1,
    paddingTop: 0,
  },
  goalSection: {
    padding: 20,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },
  goalLabel: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
    opacity: 0.7,
  },
  vacuumButton: {
    width: "100%",
  },
  vacuumGradient: {
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: '#334155',
  },
  vacuumContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 12,
  },
  vacuumEmoji: {
    fontSize: 28,
  },
  vacuumText: {
    flex: 1,
  },
  vacuumTitle: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 2,
  },
  vacuumSubtitle: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "500",
  },
  vacuumCheckbox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#475569",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0F172A",
  },
  vacuumCheckboxCompleted: {
    borderColor: "#FFF",
    backgroundColor: "#0EA5E9",
  },
  timelineHeader: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  timelineTitle: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "700",
  },
  mealContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  mealCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#334155",
  },
  mealIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  iconGradient: {
    width: 44,
    height: 44,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  mealContent: {
    flex: 1,
  },
  mealTime: {
    color: "#38BDF8",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  mealName: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  mealContents: {
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 8,
    lineHeight: 18,
  },
  focusTag: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(56, 189, 248, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.3)",
  },
  focusText: {
    color: "#38BDF8",
    fontSize: 11,
    fontWeight: "600",
  },
  timelineConnector: {
    width: 2,
    height: 12,
    backgroundColor: "rgba(56, 189, 248, 0.2)",
    marginLeft: 42,
    marginVertical: 0,
  },
  tipsSection: {
    marginHorizontal: 15,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#334155",
  },
  tipsTitle: {
    color: "#38BDF8",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  tipsList: {
    gap: 12,
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  tipBullet: {
    color: "#38BDF8",
    fontSize: 16,
    fontWeight: "700",
    marginTop: -2,
  },
  tipText: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "500",
    flex: 1,
    lineHeight: 18,
  },
  footer: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#334155",
  },
  footerText: {
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "500",
  },
  bottomSpace: {
    height: 40,
  },
});
