import { Meal } from '../types';

export const MEAL_PLAN: Meal[] = [
  {
    id: 'm1',
    time: '08:00',
    name: 'Breakfast',
    contents: 'Oatmeal with berries and protein powder',
    focus: 'Sustained energy',
    icon: '🥣',
  },
  {
    id: 'm2',
    time: '13:00',
    name: 'Lunch',
    contents: 'Chicken/Tofu salad with avocado',
    focus: 'Clean protein',
    icon: '🥗',
  },
  {
    id: 'm3',
    time: '17:00',
    name: 'Snack',
    contents: 'Greek yogurt or handful of nuts',
    focus: 'Metabolic fuel',
    icon: '🥜',
  },
  {
    id: 'm4',
    time: '20:00',
    name: 'Dinner',
    contents: 'Grilled fish/Legumes with steamed vegetables',
    focus: 'Recovery',
    icon: '🍽️',
  },
];
