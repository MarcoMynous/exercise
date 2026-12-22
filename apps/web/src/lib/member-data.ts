export interface ExerciseItem {
  id: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  coachingNote: string;
  image: string;
}

export interface WorkoutItem {
  id: string;
  dayNumber: number;
  weekNumber: number;
  title: string;
  durationMinutes: number;
  difficulty: string;
  equipment: string;
  status: "completed" | "up_next" | "upcoming" | "rest";
  image: string;
  description: string;
  exercises: ExerciseItem[];
}

export interface RecipeItem {
  slug: string;
  name: string;
  category: "Breakfast" | "Lunch" | "Dinner" | "Snacks" | "Smoothies";
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  description: string;
  access: "free" | "unlocked" | "locked";
  priceNgn?: number;
  image: string;
  ingredients: string[];
  steps: { title: string; instruction: string; timerMinutes?: number }[];
  coachNote: string;
}

export const WORKOUT_SCHEDULE: WorkoutItem[] = [
  {
    id: "full-body-strength",
    dayNumber: 1,
    weekNumber: 3,
    title: "Full Body Strength",
    durationMinutes: 40,
    difficulty: "Intermediate",
    equipment: "Dumbbells, exercise mat",
    status: "completed",
    image: "/images/landing/hero-creator.jpg",
    description:
      "A balanced compound session targeting full-body stability, posture, and controlled strength.",
    exercises: [
      {
        id: "ex-1",
        name: "Dumbbell Romanian Deadlift",
        sets: 4,
        reps: "10–12",
        restSeconds: 60,
        coachingNote:
          "Hinge softly at the hips, keep your chest proud, and glide the dumbbells close to your shins.",
        image: "/images/landing/dream-body-training.jpg",
      },
      {
        id: "ex-2",
        name: "Standing Overhead Press",
        sets: 3,
        reps: "10",
        restSeconds: 60,
        coachingNote:
          "Brace your core gently before pressing overhead; lower with a 2-second controlled tempo.",
        image: "/images/landing/hero-creator.jpg",
      },
      {
        id: "ex-3",
        name: "Reverse Lunge to Knee Drive",
        sets: 3,
        reps: "10 / side",
        restSeconds: 45,
        coachingNote:
          "Step back with control and press through your front heel to rise steadily.",
        image: "/images/landing/dream-body-training.jpg",
      },
    ],
  },
  {
    id: "lower-body-strength",
    dayNumber: 2,
    weekNumber: 3,
    title: "Lower Body Strength",
    durationMinutes: 35,
    difficulty: "Intermediate",
    equipment: "Dumbbells (medium to heavy), mat",
    status: "up_next",
    image: "/images/landing/dream-body-training.jpg",
    description:
      "Intentional glute, hamstring, and quad work built around controlled tempo and steady form.",
    exercises: [
      {
        id: "lb-1",
        name: "Tempo Goblet Squat",
        sets: 4,
        reps: "12",
        restSeconds: 60,
        coachingNote:
          "Lower for a slow count of 3, pause lightly at the bottom, and drive smoothly through your heels.",
        image: "/images/landing/dream-body-training.jpg",
      },
      {
        id: "lb-2",
        name: "B-Stance Romanian Deadlift",
        sets: 3,
        reps: "10 / side",
        restSeconds: 60,
        coachingNote:
          "Keep 80% of your weight in the front leg; feel a clean stretch along your hamstring.",
        image: "/images/landing/hero-creator.jpg",
      },
      {
        id: "lb-3",
        name: "Elevated Glute Bridge",
        sets: 4,
        reps: "15",
        restSeconds: 45,
        coachingNote:
          "Tuck your ribs slightly and hold the top squeeze for one full breath on every rep.",
        image: "/images/landing/dream-body-training.jpg",
      },
      {
        id: "lb-4",
        name: "Lateral Lunge Pulse",
        sets: 3,
        reps: "12 / side",
        restSeconds: 45,
        coachingNote:
          "Sit back into your working hip while keeping the opposite leg straight and grounded.",
        image: "/images/landing/hero-creator.jpg",
      },
    ],
  },
  {
    id: "rest-recovery-w3d3",
    dayNumber: 3,
    weekNumber: 3,
    title: "Rest & Recovery",
    durationMinutes: 0,
    difficulty: "Restorative",
    equipment: "None",
    status: "rest",
    image: "/images/landing/hero-creator.jpg",
    description: "Take time for yourself. Light walking, hydration, and mobility.",
    exercises: [],
  },
  {
    id: "upper-body-sculpt",
    dayNumber: 4,
    weekNumber: 3,
    title: "Upper Body Strength",
    durationMinutes: 35,
    difficulty: "Intermediate",
    equipment: "Light to medium dumbbells, mat",
    status: "upcoming",
    image: "/images/landing/hero-creator.jpg",
    description:
      "Posture-focused back, shoulder, and arm strength designed for clean control.",
    exercises: [
      {
        id: "ub-1",
        name: "Single-Arm Bent-Over Row",
        sets: 3,
        reps: "12 / side",
        restSeconds: 45,
        coachingNote: "Draw your elbow toward your hip rather than shrugging your shoulder.",
        image: "/images/landing/hero-creator.jpg",
      },
      {
        id: "ub-2",
        name: "Floor Chest Press",
        sets: 3,
        reps: "12",
        restSeconds: 60,
        coachingNote: "Keep elbows at a comfortable 45-degree angle and press evenly.",
        image: "/images/landing/dream-body-training.jpg",
      },
    ],
  },
  {
    id: "core-conditioning",
    dayNumber: 5,
    weekNumber: 3,
    title: "Core & Conditioning",
    durationMinutes: 30,
    difficulty: "All Levels",
    equipment: "Exercise mat",
    status: "upcoming",
    image: "/images/landing/dream-body-training.jpg",
    description:
      "Deep core stability paired with low-impact conditioning intervals.",
    exercises: [
      {
        id: "cc-1",
        name: "Dead Bug Hold & Reach",
        sets: 3,
        reps: "10 / side",
        restSeconds: 45,
        coachingNote: "Keep your lower back softly pressed into the mat throughout.",
        image: "/images/landing/dream-body-training.jpg",
      },
    ],
  },
];

export const COOKBOOK_RECIPES: RecipeItem[] = [
  {
    slug: "berry-overnight-oats",
    name: "Berry Overnight Oats",
    category: "Breakfast",
    prepMinutes: 10,
    cookMinutes: 0,
    servings: 1,
    calories: 320,
    proteinG: 24,
    carbsG: 42,
    fatG: 7,
    description:
      "Creamy vanilla chia oats layered with fresh berries and Greek yogurt for effortless mornings.",
    access: "free",
    image: "/images/landing/cookbook-meal.jpg",
    ingredients: [
      "50g rolled oats",
      "1 tbsp chia seeds",
      "120g plain Greek yogurt",
      "120ml unsweetened almond milk",
      "1/2 scoop vanilla protein (optional)",
      "75g mixed fresh berries",
      "1 tsp raw honey",
    ],
    steps: [
      {
        title: "Combine the dry base",
        instruction:
          "Add rolled oats, chia seeds, and vanilla protein to a glass jar or ceramic bowl and stir evenly.",
      },
      {
        title: "Whisk in creamy liquids",
        instruction:
          "Pour in Greek yogurt, almond milk, and honey. Stir thoroughly until no dry pockets remain.",
      },
      {
        title: "Chill overnight",
        instruction:
          "Cover and refrigerate for at least 6 hours or overnight so the chia thickens naturally.",
      },
      {
        title: "Top & serve",
        instruction:
          "Finish with fresh berries and a light drizzle of honey right before serving.",
      },
    ],
    coachNote:
      "Prep two jars on Sunday night so your busiest weekday mornings already have 24g of protein waiting.",
  },
  {
    slug: "protein-power-bowl",
    name: "Protein Power Bowl",
    category: "Lunch",
    prepMinutes: 10,
    cookMinutes: 10,
    servings: 1,
    calories: 440,
    proteinG: 34,
    carbsG: 38,
    fatG: 16,
    description:
      "Herb-marinated chicken breast over warm quinoa, sliced avocado, cucumber, and lemon olive dressing.",
    access: "unlocked",
    image: "/images/landing/cookbook-meal.jpg",
    ingredients: [
      "150g lean chicken breast, sliced",
      "100g cooked tri-color quinoa",
      "1/2 ripe avocado, sliced",
      "1 cup baby spinach & rocket",
      "1/2 cucumber, diced",
      "1 tbsp extra-virgin olive oil + fresh lemon juice",
      "1 tsp smoked paprika, sea salt & cracked pepper",
    ],
    steps: [
      {
        title: "Season the chicken",
        instruction:
          "Toss sliced chicken with paprika, olive oil, sea salt, and black pepper.",
      },
      {
        title: "Sear until golden",
        instruction:
          "Cook in a warm skillet over medium heat for 4–5 minutes per side until cooked through and tender.",
        timerMinutes: 8,
      },
      {
        title: "Assemble the bowl",
        instruction:
          "Layer warm quinoa and fresh greens, top with seared chicken, cucumber, and avocado, then squeeze fresh lemon over top.",
      },
    ],
    coachNote:
      "Swap chicken for grilled tofu or chickpeas anytime you want a plant-forward lunch.",
  },
  {
    slug: "grilled-salmon-greens",
    name: "Grilled Salmon & Greens",
    category: "Dinner",
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 1,
    calories: 410,
    proteinG: 38,
    carbsG: 18,
    fatG: 20,
    description:
      "Golden herb-crusted salmon fillet paired with tender charred greens and warm citrus vinaigrette.",
    access: "locked",
    priceNgn: 3000,
    image: "/images/landing/cookbook-meal.jpg",
    ingredients: [],
    steps: [],
    coachNote: "",
  },
  {
    slug: "morning-green-smoothie",
    name: "Morning Green Smoothie",
    category: "Smoothies",
    prepMinutes: 5,
    cookMinutes: 0,
    servings: 1,
    calories: 270,
    proteinG: 22,
    carbsG: 30,
    fatG: 6,
    description:
      "Crisp spinach, frozen pineapple, ginger, and creamy protein blended into a refreshing post-workout glass.",
    access: "locked",
    priceNgn: 3000,
    image: "/images/landing/cookbook-meal.jpg",
    ingredients: [],
    steps: [],
    coachNote: "",
  },
  {
    slug: "cinnamon-almond-bites",
    name: "Cinnamon Almond Bites",
    category: "Snacks",
    prepMinutes: 12,
    cookMinutes: 0,
    servings: 6,
    calories: 145,
    proteinG: 7,
    carbsG: 14,
    fatG: 7,
    description:
      "No-bake oat, almond butter, and warm Ceylon cinnamon bites for calm afternoon energy.",
    access: "free",
    image: "/images/landing/cookbook-meal.jpg",
    ingredients: [
      "100g rolled oats",
      "65g smooth almond butter",
      "2 tbsp raw honey",
      "1 tsp Ceylon cinnamon",
      "Pinch of flaky sea salt",
    ],
    steps: [
      {
        title: "Mix together",
        instruction:
          "Stir oats, almond butter, honey, cinnamon, and sea salt in a bowl until a cohesive dough forms.",
      },
      {
        title: "Roll & chill",
        instruction:
          "Roll into 6 even bites and chill in the fridge for 20 minutes to set.",
        timerMinutes: 20,
      },
    ],
    coachNote: "Store in an airtight container for up to 5 days.",
  },
];

export const EXPLORE_COACHING_TIERS = [
  {
    id: "coaching-monthly",
    name: "Personal Coaching — 1 Month",
    duration: "4 Weeks",
    description:
      "Individualized workout plan assigned to your dashboard plus weekly check-ins with direct coach feedback.",
    priceNgn: 75000,
  },
  {
    id: "coaching-12week",
    name: "Personal Coaching — 12-Week Block",
    duration: "12 Weeks",
    description:
      "Three-month progressive coaching partnership with tailored adjustments and 12 weekly check-ins.",
    priceNgn: 195000,
  },
] as const;

export const EXPLORE_COHORTS = [
  {
    id: "cohort-reset",
    name: "The Reset",
    duration: "2 Weeks",
    startDate: "Next Cohort Open",
    slotsRemaining: 11,
    maxSlots: 25,
    status: "open" as const,
    priceNgn: 20000,
  },
  {
    id: "cohort-dream-body-8w",
    name: "Dream Body Program",
    duration: "8 Weeks",
    startDate: "Active Cohort · Week 3",
    slotsRemaining: 5,
    maxSlots: 20,
    status: "purchased" as const,
    priceNgn: 45000,
  },
  {
    id: "cohort-sculpt-2m",
    name: "Two-Month Sculpt",
    duration: "2 Months",
    startDate: "Enrollment Opening Soon",
    slotsRemaining: 0,
    maxSlots: 20,
    status: "upcoming" as const,
    priceNgn: 55000,
  },
] as const;

export function getWorkoutById(id: string): WorkoutItem | undefined {
  return WORKOUT_SCHEDULE.find((w) => w.id === id);
}

export function getRecipeBySlug(slug: string): RecipeItem | undefined {
  return COOKBOOK_RECIPES.find((r) => r.slug === slug);
}
