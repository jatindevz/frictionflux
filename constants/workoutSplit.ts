import { Exercise, WorkoutDay } from '../types/fitness';

export const WORKOUT_SPLIT: WorkoutDay[] = [
  // Sunday (0) - Back + Traps
  {
    dayNumber: 0,
    dayName: "Sunday",
    theme: "Back + Traps",
    exercises: [
      {
        id: "deadlift",
        name: "Deadlift",
        sets: "3",
        reps: "5",
        weight: "120kg",
        notes: "Main Focus",
        isMainLift: true,
      },
      {
        id: "pullups",
        name: "Pull-ups",
        sets: "4",
        reps: "AMRAP",
        notes: "Bodyweight",
      },
      {
        id: "barbellrows",
        name: "Barbell Rows",
        sets: "4",
        reps: "10",
        weight: "100kg",
      },
      {
        id: "latpulldowns",
        name: "Lat Pulldowns",
        sets: "3",
        reps: "12",
      },
      {
        id: "shrugs",
        name: "Shrugs",
        sets: "4",
        reps: "15",
        weight: "80kg",
      },
      {
        id: "facepulls",
        name: "Face Pulls",
        sets: "3",
        reps: "20",
      },
    ],
  },
  // Monday (1) - REST DAY
  {
    dayNumber: 1,
    dayName: "Monday",
    theme: "Rest Day",
    isRestDay: true,
    restMessage: "Recovery = Growth. Focus on sleep & nutrition.",
    exercises: [],
  },
  // Tuesday (2) - Chest + Abs
  {
    dayNumber: 2,
    dayName: "Tuesday",
    theme: "Chest + Abs",
    exercises: [
      {
        id: "inclinedbpress",
        name: "Incline DB Press",
        sets: "4",
        reps: "10",
        weight: "32kg DBs",
        notes: "Upper Chest Focus",
        isMainLift: true,
      },
      {
        id: "flatbench",
        name: "Flat Bench",
        sets: "3",
        reps: "12",
        weight: "100kg",
      },
      {
        id: "dips",
        name: "Dips",
        sets: "3",
        reps: "15",
        notes: "Weighted if possible",
      },
      {
        id: "pushups",
        name: "Pushups",
        sets: "3",
        reps: "Failure",
      },
      {
        id: "hanginglegraises",
        name: "Hanging Leg Raises",
        sets: "4",
        reps: "15",
      },
      {
        id: "plank",
        name: "Plank",
        sets: "3",
        reps: "60s",
      },
    ],
  },
  // Wednesday (3) - Delts
  {
    dayNumber: 3,
    dayName: "Wednesday",
    theme: "Delts",
    exercises: [
      {
        id: "overheadpress",
        name: "Overhead Press",
        sets: "4",
        reps: "10",
        weight: "70kg",
      },
      {
        id: "lateralraises",
        name: "Lateral Raises",
        sets: "6",
        reps: "20",
        weight: "16kg DBs",
        notes: "Priority Exercise",
        isMainLift: true,
      },
      {
        id: "reardeltflys",
        name: "Rear Delt Flys",
        sets: "4",
        reps: "15",
      },
      {
        id: "uprightrows",
        name: "Upright Rows",
        sets: "3",
        reps: "12",
        weight: "60kg",
      },
    ],
  },
  // Thursday (4) - Arms
  {
    dayNumber: 4,
    dayName: "Thursday",
    theme: "Arms",
    exercises: [
      {
        id: "closegripbench",
        name: "Close Grip Bench",
        sets: "4",
        reps: "8",
        weight: "90kg",
        notes: "Thickness & Peak",
        isMainLift: true,
      },
      {
        id: "barbellcurls",
        name: "Barbell Curls",
        sets: "4",
        reps: "12",
        weight: "50kg",
      },
      {
        id: "skullcrushers",
        name: "Skull Crushers",
        sets: "3",
        reps: "12",
        weight: "40kg",
      },
      {
        id: "hammercurls",
        name: "Hammer Curls",
        sets: "3",
        reps: "15",
        weight: "18kg DBs",
      },
      {
        id: "wristcurls",
        name: "Wrist Curls",
        sets: "3",
        reps: "20",
        weight: "20kg",
      },
    ],
  },
  // Friday (5) - Legs
  {
    dayNumber: 5,
    dayName: "Friday",
    theme: "Legs",
    exercises: [
      {
        id: "squats",
        name: "Squats",
        sets: "4",
        reps: "8",
        weight: "80kg",
        notes: "Main Focus",
        isMainLift: true,
      },
      {
        id: "rdls",
        name: "RDLs",
        sets: "4",
        reps: "10",
        weight: "100kg",
      },
      {
        id: "legpress",
        name: "Leg Press/Lunges",
        sets: "3",
        reps: "15",
      },
      {
        id: "calfraises",
        name: "Calf Raises",
        sets: "5",
        reps: "20",
        weight: "100kg",
      },
    ],
  },
  // Saturday (6) - Second Rest Day
  {
    dayNumber: 6,
    dayName: "Saturday",
    theme: "Rest Day",
    isRestDay: true,
    restMessage: "Sleep 8 hours. Plan your week ahead.",
    exercises: [],
  },
];

export const MEAL_PLAN = [
  {
    id: "lunch",
    time: "1:00 PM",
    meal: "Lunch",
    contents: "Rice + Sabji + Dahi",
    focus: "Maximize Carbs",
    icon: "UtensilsCrossed",
  },
  {
    id: "preworkout",
    time: "5:00 PM",
    meal: "Pre-Workout",
    contents: "Peanuts + Banana",
    focus: "Energy source",
    icon: "Zap",
  },
  {
    id: "postworkout",
    time: "8:00 PM",
    meal: "Post-Workout",
    contents: "Milk + Soya Chunks",
    focus: "Protein repair",
    icon: "Droplet",
  },
  {
    id: "dinner",
    time: "8:30 PM",
    meal: "Dinner",
    contents: "Sabji + Dahi only (NO RICE)",
    focus: "Belly fat control",
    icon: "Moon",
  },
];
