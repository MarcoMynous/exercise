export type AccessTrack = "training" | "cookbook" | "bundle";

export type OnboardingStepKey =
  | "welcome"
  | "goal"
  | "body"
  | "experience"
  | "training"
  | "photo"
  | "complete";

export interface OnboardingData {
  fitnessGoal: string;
  startingWeightKg: string;
  heightCm: string;
  startingWaistCm: string;
  trainingExperience: string;
  trainingLocation: string;
  trainingFrequency: string;
  startingPhotoKey: string;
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

export const FITNESS_GOALS = [
  {
    value: "Lose body fat",
    label: "Lose body fat",
    description: "Reduce body fat at a sustainable pace and feel lighter.",
  },
  {
    value: "Build and shape my body",
    label: "Build and shape my body",
    description: "Build lean strength, shape, and confident definition.",
  },
  {
    value: "Get stronger",
    label: "Get stronger",
    description: "Progress your lifts and build lasting physical strength.",
  },
  {
    value: "Improve my fitness",
    label: "Improve my fitness",
    description: "Elevate stamina, daily energy, and movement quality.",
  },
  {
    value: "Stay consistent",
    label: "Stay consistent",
    description: "Build a calm, realistic routine you can genuinely stick to.",
  },
] as const;

export const EXPERIENCE_LEVELS = [
  {
    value: "beginner",
    number: "01",
    label: "Beginner",
    description: "I'm new or getting back into training.",
    note: "Clear form cues & steady foundational pacing",
  },
  {
    value: "intermediate",
    number: "02",
    label: "Intermediate",
    description: "I've been training fairly consistently.",
    note: "Structured progression & balanced weekly splits",
  },
  {
    value: "experienced",
    number: "03",
    label: "Experienced",
    description: "I'm comfortable with most exercises.",
    note: "Intentional overload & higher training volume",
  },
] as const;

export const TRAINING_LOCATIONS = [
  {
    value: "gym",
    label: "At the gym",
    description: "Full equipment & weights",
  },
  {
    value: "home",
    label: "At home",
    description: "Dumbbells, bands & mat",
  },
  {
    value: "both",
    label: "Both",
    description: "Flexible hybrid routine",
  },
] as const;

export const TRAINING_FREQUENCIES = [
  { value: "2_days", label: "2 days" },
  { value: "3_days", label: "3 days" },
  { value: "4_days", label: "4 days" },
  { value: "5_plus", label: "5+" },
] as const;

/**
 * Returns the active question steps based on purchased access:
 * - Training / Bundle: Goal → Body → Experience → Training → Photo (5 steps)
 * - Cookbook Only: Goal (Optional) (1 concise step)
 */
export function getStepsForTrack(track: AccessTrack): StepMeta[] {
  if (track === "cookbook") {
    return [
      {
        key: "goal",
        numberLabel: "01",
        sidebarTitle: "Your Goal",
        sidebarSubtitle: "Optional nutrition focus",
        eyebrow: "YOUR GOAL",
        optional: true,
      },
    ];
  }

  return [
    {
      key: "goal",
      numberLabel: "01",
      sidebarTitle: "Goal",
      sidebarSubtitle: "What matters most right now",
      eyebrow: "YOUR GOAL",
    },
    {
      key: "body",
      numberLabel: "02",
      sidebarTitle: "Body Details",
      sidebarSubtitle: "Starting baseline (skippable)",
      eyebrow: "BODY DETAILS",
      optional: true,
    },
    {
      key: "experience",
      numberLabel: "03",
      sidebarTitle: "Experience",
      sidebarSubtitle: "Training familiarity",
      eyebrow: "EXPERIENCE",
    },
    {
      key: "training",
      numberLabel: "04",
      sidebarTitle: "Training",
      sidebarSubtitle: "Location & weekly rhythm",
      eyebrow: "TRAINING",
    },
    {
      key: "photo",
      numberLabel: "05",
      sidebarTitle: "Starting Photo",
      sidebarSubtitle: "Private Week 0 entry (optional)",
      eyebrow: "YOUR PROGRESS",
      optional: true,
    },
  ];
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
  // Default to full training experience when no restrictive cookbook-only entitlement is set yet
  return "training";
}
