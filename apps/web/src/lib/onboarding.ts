export type AccessTrack = "training" | "cookbook" | "bundle";

export type OnboardingStepKey =
  | "welcome"
  | "goal_focus"
  | "about_you"
  | "activity_experience"
  | "training_style"
  | "health_allergies"
  | "location_food"
  | "complete";

export interface OnboardingData {
  fitnessGoal: string;
  focusAreas: string[];
  age: string;
  gender: string;
  startingWeightKg: string;
  heightCm: string;
  activityLevel: string;
  trainingExperience: string;
  trainingLocation: string;
  injuriesNotes: string;
  foodAllergies: string;
  locationCountry: string;
  cuisinePreference: string;
  dietaryPreference: string;
  lastCompletedStep: number;
}

export interface StepMeta {
  key: Exclude<OnboardingStepKey, "welcome" | "complete">;
  numberLabel: string;
  sidebarTitle: string;
  sidebarSubtitle: string;
  eyebrow: string;
  optional?: boolean;
}

export const WEIGHT_LOSS_GOAL = {
  value: "Weight Loss",
  label: "Weight Loss",
  description:
    "I want to lose overall body fat, achieve a healthier weight and feel more confident in my body.",
} as const;

export const FOCUS_AREAS = [
  "Tummy / Waist",
  "Back",
  "Arms",
  "Thighs",
  "Glutes",
  "Hips",
  "Overall body definition",
] as const;

export const GENDER_OPTIONS = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

export const ACTIVITY_LEVELS = [
  {
    value: "sedentary",
    label: "Sedentary",
    description: "Little or no exercise right now.",
  },
  {
    value: "lightly_active",
    label: "Lightly active",
    description: "1–2 days a week of movement.",
  },
  {
    value: "moderately_active",
    label: "Moderately active",
    description: "3–4 days a week of exercise.",
  },
  {
    value: "very_active",
    label: "Very active",
    description: "5 or more days a week.",
  },
] as const;

export const EXPERIENCE_LEVELS = [
  {
    value: "beginner",
    number: "01",
    label: "Beginner",
    description: "New to structured workouts or getting back into a routine.",
  },
  {
    value: "intermediate",
    number: "02",
    label: "Intermediate",
    description: "Training fairly consistently and comfortable with core moves.",
  },
  {
    value: "advanced",
    number: "03",
    label: "Advanced",
    description: "Experienced with structured training and higher intensity.",
  },
] as const;

export const TRAINING_LOCATIONS = [
  {
    value: "home",
    label: "Home workouts",
    description: "Minimal equipment from the comfort of home",
  },
  {
    value: "gym",
    label: "Gym workouts",
    description: "Full access to weights & studio machines",
  },
  {
    value: "both",
    label: "A combination of both",
    description: "Flexible mix of home & gym sessions",
  },
] as const;

export const LOCATION_COUNTRIES = [
  "Nigeria",
  "United Kingdom",
  "United States",
  "Canada",
  "Ghana",
  "South Africa",
  "Europe",
  "Other",
] as const;

export const CUISINE_PREFERENCES = [
  {
    value: "nigerian",
    label: "Nigerian & West African",
    description: "Local staples like moi moi, grilled fish, beans, plantain & soups",
  },
  {
    value: "western",
    label: "Western & Continental",
    description: "Oats, chicken bowls, salmon, eggs, salads & wraps",
  },
  {
    value: "mixed",
    label: "Mix of Nigerian & Continental",
    description: "Best of both worlds tailored to what's easy to find",
  },
  {
    value: "mediterranean",
    label: "Mediterranean & Global",
    description: "Lean proteins, olive oil, grains, fresh greens & roasted veggies",
  },
] as const;

export const DIETARY_PREFERENCES = [
  "No restrictions",
  "Halal",
  "Vegetarian",
  "Pescatarian",
  "Dairy-free",
] as const;

export function getAssessmentSteps(): StepMeta[] {
  return [
    {
      key: "goal_focus",
      numberLabel: "01",
      sidebarTitle: "Goal & Focus",
      sidebarSubtitle: "Your target & focus areas",
      eyebrow: "YOUR GOAL & FOCUS",
    },
    {
      key: "about_you",
      numberLabel: "02",
      sidebarTitle: "About You",
      sidebarSubtitle: "Age, gender & measurements",
      eyebrow: "ABOUT YOU",
    },
    {
      key: "activity_experience",
      numberLabel: "03",
      sidebarTitle: "Activity & Level",
      sidebarSubtitle: "Weekly activity & experience",
      eyebrow: "FITNESS LEVEL",
    },
    {
      key: "training_style",
      numberLabel: "04",
      sidebarTitle: "Training Style",
      sidebarSubtitle: "Home, gym or both",
      eyebrow: "TRAINING PREFERENCE",
    },
    {
      key: "health_allergies",
      numberLabel: "05",
      sidebarTitle: "Health & Allergies",
      sidebarSubtitle: "Injuries & food allergies",
      eyebrow: "SAFETY & ALLERGIES",
      optional: true,
    },
    {
      key: "location_food",
      numberLabel: "06",
      sidebarTitle: "Location & Meals",
      sidebarSubtitle: "Where you live & food style",
      eyebrow: "MEAL PERSONALIZATION",
    },
  ];
}

export function normalizeExperienceLevel(
  level?: string | null
): "beginner" | "intermediate" | "advanced" {
  if (level === "intermediate") return "intermediate";
  if (level === "advanced" || level === "experienced") return "advanced";
  return "beginner";
}

export function resolveAccessTrack(entitlementTypes: string[]): AccessTrack {
  const hasTraining = entitlementTypes.some(
    (t) => t === "personal_coaching" || t === "dream_body_program"
  );
  const hasCookbook = entitlementTypes.some(
    (t) => t === "cookbook_full" || t === "single_recipe"
  );

  if (hasTraining && hasCookbook) return "bundle";
  if (hasCookbook && !hasTraining) return "cookbook";
  return "training";
}
