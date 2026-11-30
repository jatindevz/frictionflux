import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

/**
 * Tab layout for FrictionFlux
 * Includes: FrictionFlux, Fitness, Friction, and Chatbot
 */
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#38BDF8',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          borderTopWidth: 0,
          elevation: 0,
          height: 60,
          paddingBottom: 10,
          paddingTop: 5,
          backgroundColor: '#0F172A',
          borderTopColor: '#1E293B',
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="frictionflux/index"
        options={{
          title: 'FrictionFlux',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="infinite" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="friction/index"
        options={{
          title: 'Friction',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="shield-checkmark" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="chatbot/index"
        options={{
          title: 'Chatbot',
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <Ionicons name="chatbubble-ellipses" size={size} color={color} />
          ),
        }}
      />

    </Tabs>
  );
}
