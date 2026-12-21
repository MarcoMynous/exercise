export type EnrollmentState =
  | "open"
  | "limited"
  | "sold_out"
  | "upcoming"
  | "closed";

export interface DreamBodyProgram {
  id: string;
  name: string;
  duration: string;
  description: string;
  level: string;
  cohortStartDate: string;
  priceNgn: number | null;
  enrollmentState: EnrollmentState;
  slotsRemaining?: number;
  maxSlots?: number;
  image: string;
  imageAlt: string;
}

export interface RecipePreview {
  id: string;
  name: string;
  category: string;
  prepTime: string;
  access: "free" | "paid";
  priceNgn?: number;
  image: string;
  imageAlt: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  offering: string;
  quote: string;
  hasBeforeAfter?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CheckoutSelection {
  title: string;
  subtitle: string;
  offerType:
    | "personal_coaching"
    | "dream_body_program"
    | "cookbook_full"
    | "single_recipe"
    | "bundle";
  priceNgn: number | null;
}

export const BRAND = {
  name: "Dream Body",
  tagline: "Movement. Nutrition. Confidence.",
  creatorName: "Your Coach",
  creatorTitle: "Founder & Certified Personal Trainer",
  email: "hello@dreambody.fit",
  instagramUrl: "https://instagram.com",
  tiktokUrl: "https://tiktok.com",
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Personal Coaching", href: "#personal-coaching" },
  { label: "Programs", href: "#programs" },
  { label: "Cookbook", href: "#cookbook" },
  { label: "About", href: "#about" },
] as const;

/**
 * Illustrative program records structured to match the Drizzle `training_programs` schema.
 * In Phase 1+, these are fetched dynamically from PostgreSQL.
 */
export const FEATURED_PROGRAMS: DreamBodyProgram[] = [
  {
    id: "prog-the-reset",
    name: "The Reset",
    duration: "2 Weeks",
    description:
      "A focused two-week structured reset designed to rebuild momentum, establish a steady movement rhythm, and strengthen foundational form.",
    level: "All Levels",
    cohortStartDate: "Next Cohort — Announced by Admin",
    priceNgn: null,
    enrollmentState: "open",
    image: "/images/landing/dream-body-training.png",
    imageAlt: "Strength training session in a warm cream studio",
  },
  {
    id: "prog-the-transformation",
    name: "The Transformation",
    duration: "8 Weeks",
    description:
      "A progressive eight-week training journey with structured weekly splits, exercise demo videos, and cohort accountability from week one to eight.",
    level: "Beginner to Intermediate",
    cohortStartDate: "Limited Cohort Intake",
    priceNgn: null,
    enrollmentState: "limited",
    slotsRemaining: 5,
    maxSlots: 20,
    image: "/images/landing/hero-creator.png",
    imageAlt: "Creator performing intentional strength training in burgundy activewear",
  },
  {
    id: "prog-sculpt-2month",
    name: "Two-Month Sculpt",
    duration: "2 Months",
    description:
      "A dedicated two-month strength and conditioning cohort focused on progressive overload, core stability, and sustainable weekly consistency.",
    level: "Intermediate",
    cohortStartDate: "Upcoming Cohort",
    priceNgn: null,
    enrollmentState: "upcoming",
    image: "/images/landing/dream-body-training.png",
    imageAlt: "Structured workout movement in sunlit studio",
  },
];

/**
 * Illustrative cookbook previews structured to match the Drizzle `recipes` schema.
 * Food photography is never blurred for locked recipes; only protected instructions are gated.
 */
export const FEATURED_RECIPES: RecipePreview[] = [
  {
    id: "rec-berry-oats",
    name: "Berry Overnight Oats",
    category: "Breakfast",
    prepTime: "10 min prep",
    access: "free",
    image: "/images/landing/cookbook-meal.png",
    imageAlt: "Berry overnight oats served in a ceramic bowl on warm linen",
  },
  {
    id: "rec-protein-bowl",
    name: "Protein Power Bowl",
    category: "Lunch",
    prepTime: "20 min",
    access: "paid",
    priceNgn: 3000,
    image: "/images/landing/cookbook-meal.png",
    imageAlt: "Balanced protein power bowl with fresh greens and grains",
  },
  {
    id: "rec-roasted-salmon",
    name: "Roasted Salmon Plate",
    category: "Dinner",
    prepTime: "25 min",
    access: "paid",
    priceNgn: 3000,
    image: "/images/landing/cookbook-meal.png",
    imageAlt: "Herb roasted salmon served on a stoneware plate",
  },
  {
    id: "rec-mediterranean-salad",
    name: "Fresh Mediterranean Salad",
    category: "Lunch",
    prepTime: "15 min",
    access: "free",
    image: "/images/landing/cookbook-meal.png",
    imageAlt: "Fresh Mediterranean salad with herbs and olive oil in natural sunlight",
  },
];

/**
 * Sample testimonials placeholder. Replace with consented member stories before launch,
 * or set to an empty array to cleanly hide the section until genuine stories are published.
 */
export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t-1",
    name: "Member Story Placeholder",
    offering: "Dream Body Program",
    quote:
      "Replace with a verified, consented member reflection focused on strength, consistency, and how structured weekly workouts fit into real life.",
    hasBeforeAfter: true,
  },
  {
    id: "t-2",
    name: "Member Story Placeholder",
    offering: "Personal Coaching",
    quote:
      "Replace with a verified Personal Coaching client story highlighting weekly check-ins, tailored workouts, and steady personal accountability.",
    hasBeforeAfter: false,
  },
  {
    id: "t-3",
    name: "Member Story Placeholder",
    offering: "The Cookbook",
    quote:
      "Replace with a verified member note about making balanced meals enjoyable with simple ingredients and repeatable recipes.",
    hasBeforeAfter: false,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question:
      "What is the difference between Personal Coaching and the Dream Body Program?",
    answer:
      "Personal Coaching is an individualized experience where your training plan is assigned around your personal goals and supported by weekly progress check-ins with coach feedback. The Dream Body Program is a structured, time-bound cohort (such as 2 weeks, 8 weeks, or 2 months) with limited enrollment slots and a set weekly progression.",
  },
  {
    question: "Do I need a gym membership or fitness equipment?",
    answer:
      "Each program and coaching plan specifies whether it is designed for home or gym environments. Many workouts use accessible dumbbells, bands, and a mat, while gym-focused blocks note the equipment needed before you begin.",
  },
  {
    question: "Can beginners join the training programs?",
    answer:
      "Yes. Every published Dream Body Program lists its experience level clearly, and every exercise includes short demonstration videos, sets, repetitions, rest guidance, and coaching notes. Personal Coaching is tailored directly to your current starting point.",
  },
  {
    question: "Can I purchase just the cookbook?",
    answer:
      "Yes. You can unlock the entire 50+ recipe Cookbook with a single one-time payment—no recurring subscription required—even if you are not enrolled in a training program.",
  },
  {
    question: "Can I purchase individual recipes?",
    answer:
      "Yes. Inside your member dashboard, you can try the free preview recipes right away and unlock any individual paid recipe one at a time, or upgrade to the full cookbook whenever you are ready.",
  },
  {
    question: "How do I access my purchases after payment?",
    answer:
      "All payments are processed securely through Paystack. Immediately after payment verification, we send a passwordless magic sign-in link to the email address you used at checkout so you can open your dashboard right away.",
  },
  {
    question: "What happens when a program is fully booked?",
    answer:
      "Dream Body Program cohorts have strictly enforced slot limits. Once all slots are filled, enrollment closes automatically for that intake and you can wait for the next cohort or explore Personal Coaching and the Cookbook.",
  },
  {
    question: "How do weekly coaching check-ins work?",
    answer:
      "Each week inside your Progress tab, you submit a calm structured check-in covering your training consistency, energy, personal metrics, notes, and optional private progress photos. Your coach reviews it and responds directly inside your dashboard.",
  },
  {
    question: "Can I access the platform on my phone?",
    answer:
      "Yes. The entire member experience is designed mobile-first so you can follow exercise demo loops at the gym, time your rest intervals, log workouts, and cook from your recipes comfortably on your phone.",
  },
  {
    question: "What is the refund policy?",
    answer:
      "Because digital training content, recipes, and limited cohort slots are granted immediately upon payment verification, please review the Refund Policy in the footer before purchasing, or reach out via Contact Us with any questions beforehand.",
  },
];

export function formatNgn(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}
