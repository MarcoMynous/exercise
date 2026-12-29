export type CoachingLevel = "beginner" | "intermediate" | "advanced";

export interface CoachingExercise {
  id: string;
  name: string;
  sets: string;
  reps: string;
  rest: string;
  coachingCue: string;
  figureImage: string;
  demoVideoUrl: string;
}

export interface CoachingDay {
  dayKey: "monday" | "tuesday" | "wednesday" | "thursday" | "friday";
  dayLabel: string;
  focus: string;
  durationMinutes: number;
  exercises: CoachingExercise[];
}

export interface CoachingWeek {
  weekNumber: number;
  title: string;
  subtitle: string;
  days: CoachingDay[];
}

export interface CoachingGuide {
  level: CoachingLevel;
  label: string;
  subtitle: string;
  weeks: CoachingWeek[];
}

const IMG_FULL = "/images/training/figure-fullbody.jpg";
const IMG_LOWER = "/images/training/figure-lower.jpg";
const IMG_CORE = "/images/training/figure-core.jpg";
const VID_2W = "/videos/training/program-2-weeks.mp4";
const VID_8W = "/videos/training/program-8-weeks.mp4";
const VID_COACH = "/videos/training/personal-coaching.mp4";

function buildWeeksForLevel(level: CoachingLevel): CoachingWeek[] {
  const isBeg = level === "beginner";
  const isInt = level === "intermediate";

  const repsSkip = isBeg ? "30x" : isInt ? "50x" : "75x";
  const repsCore = isBeg ? "12 reps" : isInt ? "16 reps" : "20 reps";
  const plankSec = isBeg ? "30 sec" : isInt ? "45 sec" : "60 sec";
  const squatReps = isBeg ? "12 reps" : isInt ? "15 reps" : "18 reps";
  const setCount = isBeg ? "3 sets" : isInt ? "4 sets" : "4 sets";

  const weekThemes = [
    {
      weekNumber: 1,
      title: "Week 1 — Foundation & Rhythm",
      subtitle: "Build consistency, clean form, and steady daily movement.",
    },
    {
      weekNumber: 2,
      title: "Week 2 — Core & Metabolic Flow",
      subtitle: "Increase tempo slightly while keeping your breathing calm.",
    },
    {
      weekNumber: 3,
      title: "Week 3 — Strength & Definition",
      subtitle: "Controlled reps with intentional muscle engagement.",
    },
    {
      weekNumber: 4,
      title: "Week 4 — Peak Conditioning",
      subtitle: "Bring everything together with confident full-body flow.",
    },
  ];

  return weekThemes.map((theme) => {
    const wk = theme.weekNumber;
    return {
      ...theme,
      days: [
        {
          dayKey: "monday",
          dayLabel: "Monday",
          focus: "Cardio & Core Burn",
          durationMinutes: isBeg ? 25 : isInt ? 32 : 40,
          exercises: [
            {
              id: `w${wk}-mon-skipping`,
              name: "Skipping (Jump Rope)",
              sets: setCount,
              reps: repsSkip,
              rest: "30s rest",
              coachingCue:
                "Stay light on the balls of your feet with relaxed shoulders.",
              figureImage: IMG_FULL,
              demoVideoUrl: VID_COACH,
            },
            {
              id: `w${wk}-mon-situps`,
              name: "Sit-Ups",
              sets: setCount,
              reps: repsCore,
              rest: "30s rest",
              coachingCue:
                "Exhale as you curl up; keep your lower back controlled on the way down.",
              figureImage: IMG_CORE,
              demoVideoUrl: VID_2W,
            },
            {
              id: `w${wk}-mon-bicycle`,
              name: "Bicycle Crunches",
              sets: setCount,
              reps: repsCore,
              rest: "30s rest",
              coachingCue:
                "Rotate shoulder toward opposite knee — slow and controlled beats fast.",
              figureImage: IMG_CORE,
              demoVideoUrl: VID_2W,
            },
            {
              id: `w${wk}-mon-plank`,
              name: "Forearm Plank",
              sets: "3 sets",
              reps: plankSec,
              rest: "40s rest",
              coachingCue:
                "Brace your core, squeeze glutes, and keep a straight line from head to heels.",
              figureImage: IMG_CORE,
              demoVideoUrl: VID_COACH,
            },
          ],
        },
        {
          dayKey: "tuesday",
          dayLabel: "Tuesday",
          focus: "Lower Body & Glutes",
          durationMinutes: isBeg ? 28 : isInt ? 35 : 42,
          exercises: [
            {
              id: `w${wk}-tue-squats`,
              name: "Goblet / Bodyweight Squats",
              sets: setCount,
              reps: squatReps,
              rest: "45s rest",
              coachingCue:
                "Sit back into your heels, keep chest proud, drive knees gently outward.",
              figureImage: IMG_LOWER,
              demoVideoUrl: VID_8W,
            },
            {
              id: `w${wk}-tue-lunges`,
              name: "Reverse Lunges",
              sets: setCount,
              reps: `${isBeg ? "10" : isInt ? "12" : "14"} / leg`,
              rest: "40s rest",
              coachingCue:
                "Step back softly and press up through your front heel.",
              figureImage: IMG_LOWER,
              demoVideoUrl: VID_8W,
            },
            {
              id: `w${wk}-tue-glute-bridge`,
              name: "Glute Bridges",
              sets: setCount,
              reps: squatReps,
              rest: "35s rest",
              coachingCue:
                "Pause for 2 seconds at the top and squeeze your glutes without arching your back.",
              figureImage: IMG_LOWER,
              demoVideoUrl: VID_2W,
            },
            {
              id: `w${wk}-tue-donkey-kicks`,
              name: "Donkey Kicks",
              sets: "3 sets",
              reps: "15 / side",
              rest: "30s rest",
              coachingCue:
                "Keep hips square to the mat and drive your heel toward the ceiling.",
              figureImage: IMG_LOWER,
              demoVideoUrl: VID_COACH,
            },
          ],
        },
        {
          dayKey: "wednesday",
          dayLabel: "Wednesday",
          focus: "Active Recovery & Waist Mobility",
          durationMinutes: 20,
          exercises: [
            {
              id: `w${wk}-wed-walk`,
              name: "Brisk Walk or Low-Impact March",
              sets: "1 set",
              reps: isBeg ? "15 min" : "20 min",
              rest: "No rest",
              coachingCue:
                "Keep a steady conversational pace to support recovery and fat burn.",
              figureImage: IMG_FULL,
              demoVideoUrl: VID_2W,
            },
            {
              id: `w${wk}-wed-deadbug`,
              name: "Slow Dead Bugs",
              sets: "3 sets",
              reps: "10 / side",
              rest: "30s rest",
              coachingCue:
                "Press your lower back gently into the floor throughout every rep.",
              figureImage: IMG_CORE,
              demoVideoUrl: VID_COACH,
            },
            {
              id: `w${wk}-wed-stretch`,
              name: "Full Body Mobility Stretch",
              sets: "1 set",
              reps: "8 min",
              rest: "No rest",
              coachingCue:
                "Open hips, hamstrings, and shoulders with slow, deep inhales.",
              figureImage: IMG_FULL,
              demoVideoUrl: VID_COACH,
            },
          ],
        },
        {
          dayKey: "thursday",
          dayLabel: "Thursday",
          focus: "Upper Body & Posture",
          durationMinutes: isBeg ? 25 : isInt ? 32 : 38,
          exercises: [
            {
              id: `w${wk}-thu-pushups`,
              name: isBeg ? "Incline / Knee Push-Ups" : "Push-Ups",
              sets: setCount,
              reps: isBeg ? "10 reps" : isInt ? "12 reps" : "15 reps",
              rest: "40s rest",
              coachingCue:
                "Keep elbows at a 45-degree angle and lower your chest with control.",
              figureImage: IMG_FULL,
              demoVideoUrl: VID_8W,
            },
            {
              id: `w${wk}-thu-rows`,
              name: "Bent-Over Rows (Dumbbells or Bands)",
              sets: setCount,
              reps: squatReps,
              rest: "40s rest",
              coachingCue:
                "Pull elbows back toward your hips and squeeze your shoulder blades.",
              figureImage: IMG_FULL,
              demoVideoUrl: VID_8W,
            },
            {
              id: `w${wk}-thu-shoulder-press`,
              name: "Overhead Shoulder Press",
              sets: "3 sets",
              reps: isBeg ? "10 reps" : "12 reps",
              rest: "40s rest",
              coachingCue:
                "Keep ribs tucked and press smoothly overhead without flaring.",
              figureImage: IMG_FULL,
              demoVideoUrl: VID_COACH,
            },
            {
              id: `w${wk}-thu-tricep`,
              name: "Tricep Dips",
              sets: "3 sets",
              reps: isBeg ? "10 reps" : "14 reps",
              rest: "35s rest",
              coachingCue:
                "Keep shoulders down away from your ears and elbows pointing straight back.",
              figureImage: IMG_FULL,
              demoVideoUrl: VID_2W,
            },
          ],
        },
        {
          dayKey: "friday",
          dayLabel: "Friday",
          focus: "Full Body Conditioning Finisher",
          durationMinutes: isBeg ? 28 : isInt ? 35 : 42,
          exercises: [
            {
              id: `w${wk}-fri-jacks`,
              name: "Jumping Jacks (or Step Jacks)",
              sets: setCount,
              reps: isBeg ? "30 sec" : isInt ? "45 sec" : "60 sec",
              rest: "25s rest",
              coachingCue:
                "Warm up the entire body with crisp, rhythmic arm and leg movement.",
              figureImage: IMG_FULL,
              demoVideoUrl: VID_2W,
            },
            {
              id: `w${wk}-fri-squat-press`,
              name: "Squat to Overhead Reach",
              sets: setCount,
              reps: squatReps,
              rest: "40s rest",
              coachingCue:
                "Drop into a controlled squat, then drive up tall through your core.",
              figureImage: IMG_LOWER,
              demoVideoUrl: VID_8W,
            },
            {
              id: `w${wk}-fri-climbers`,
              name: "Mountain Climbers",
              sets: setCount,
              reps: isBeg ? "20 reps" : isInt ? "30 reps" : "40 reps",
              rest: "35s rest",
              coachingCue:
                "Hands stacked under shoulders; drive knees straight toward chest.",
              figureImage: IMG_CORE,
              demoVideoUrl: VID_COACH,
            },
            {
              id: `w${wk}-fri-leg-raises`,
              name: "Lying Leg Raises",
              sets: "3 sets",
              reps: repsCore,
              rest: "35s rest",
              coachingCue:
                "Lower legs slowly without letting your lower back lift off the mat.",
              figureImage: IMG_CORE,
              demoVideoUrl: VID_COACH,
            },
          ],
        },
      ],
    };
  });
}

export const COACHING_GUIDES: Record<CoachingLevel, CoachingGuide> = {
  beginner: {
    level: "beginner",
    label: "Beginner Workout Guide",
    subtitle:
      "Coach-authored 4-week foundation designed for sustainable fat loss, clean form, and steady confidence.",
    weeks: buildWeeksForLevel("beginner"),
  },
  intermediate: {
    level: "intermediate",
    label: "Intermediate Workout Guide",
    subtitle:
      "Coach-authored 4-week progressive plan balancing strength, waist sculpting, and metabolic conditioning.",
    weeks: buildWeeksForLevel("intermediate"),
  },
  advanced: {
    level: "advanced",
    label: "Advanced Workout Guide",
    subtitle:
      "Coach-authored 4-week high-output training plan with higher volume, tighter rests, and peak conditioning.",
    weeks: buildWeeksForLevel("advanced"),
  },
};

export function getCoachingGuideForLevel(level: CoachingLevel): CoachingGuide {
  return COACHING_GUIDES[level] ?? COACHING_GUIDES.beginner;
}

export function countGuideExercises(guide: CoachingGuide): number {
  return guide.weeks.reduce(
    (weekAcc, w) =>
      weekAcc + w.days.reduce((dayAcc, d) => dayAcc + d.exercises.length, 0),
    0
  );
}
