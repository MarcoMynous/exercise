import type { GroceryCategory, MealPlanDay } from "@atelier/db";

export interface MealPlanProfileInput {
  age: number | null;
  gender: string | null;
  weightKg: number | null;
  heightCm: number | null;
  activityLevel: string | null;
  fitnessGoal: string | null;
  focusAreas: string[];
  foodAllergies: string | null;
  locationCountry: string | null;
  cuisinePreference: string | null;
  dietaryPreference: string | null;
}

export interface CookbookMatchCandidate {
  slug: string;
  title: string;
  priceNgn: number;
}

export interface GeneratedMealPlanResult {
  source: "gemini_ai" | "smart_fallback";
  dailyCalorieTarget: number;
  dailyProteinGrams: number;
  planSummary: string;
  days: MealPlanDay[];
  groceryList: GroceryCategory[];
}

function estimateTargets(profile: MealPlanProfileInput): {
  calories: number;
  protein: number;
} {
  const weight = profile.weightKg && profile.weightKg > 35 ? profile.weightKg : 72;
  const height = profile.heightCm && profile.heightCm > 120 ? profile.heightCm : 165;
  const age = profile.age && profile.age >= 15 ? profile.age : 28;
  const isMale = profile.gender === "male";

  const bmr = 10 * weight + 6.25 * height - 5 * age + (isMale ? 5 : -161);
  const multiplier =
    profile.activityLevel === "very_active"
      ? 1.55
      : profile.activityLevel === "moderately_active"
        ? 1.42
        : profile.activityLevel === "lightly_active"
          ? 1.32
          : 1.2;

  const tdee = bmr * multiplier;
  // Gentle, sustainable weight-loss deficit (~350 kcal), safe floor 1,400 kcal
  const calories = Math.max(1400, Math.min(2300, Math.round((tdee - 350) / 50) * 50));
  const protein = Math.max(85, Math.min(160, Math.round(weight * 1.5)));
  return { calories, protein };
}

function attachCookbookMatches(
  days: MealPlanDay[],
  recipes: CookbookMatchCandidate[]
): MealPlanDay[] {
  if (recipes.length === 0) return days;

  return days.map((day) => ({
    ...day,
    meals: day.meals.map((meal) => {
      const lowerTitle = meal.title.toLowerCase();
      const matched = recipes.find((r) => {
        const words = r.title
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length >= 4);
        const hits = words.filter((w) => lowerTitle.includes(w));
        return hits.length >= 2 || lowerTitle.includes(r.title.toLowerCase());
      });

      if (matched) {
        return {
          ...meal,
          cookbookSlug: matched.slug,
          cookbookTitle: matched.title,
          cookbookPriceNgn: matched.priceNgn,
        };
      }
      return meal;
    }),
  }));
}

async function tryGeminiMealPlan(
  profile: MealPlanProfileInput,
  targets: { calories: number; protein: number },
  recipes: CookbookMatchCandidate[]
): Promise<GeneratedMealPlanResult | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const country = profile.locationCountry || "Nigeria";
  const cuisine = profile.cuisinePreference || "mixed";
  const allergies = profile.foodAllergies || "None";
  const dietary = profile.dietaryPreference || "No restrictions";
  const cookbookTitles = recipes.slice(0, 12).map((r) => r.title);

  const prompt = `You are a certified nutrition meal planner for a luxury weight-loss personal coaching app called Dream Body.
Generate a direct, prescriptive 7-day weight-loss meal plan AND categorized weekly grocery list tailored specifically to this member:
- Location / Country: ${country} (CRITICAL: ONLY use ingredients easily found in ${country})
- Preferred Cuisine Style: ${cuisine}
- Dietary Preference: ${dietary}
- Food Allergies to STRICTLY EXCLUDE: ${allergies}
- Daily Target: ~${targets.calories} kcal, ~${targets.protein}g protein
- Goal: Sustainable weight loss

Optional Cookbook dishes you may naturally include when culturally relevant (do NOT force them if they don't fit the cuisine or allergies): ${cookbookTitles.join(", ") || "Berry Overnight Oats, Protein Power Bowl, Salmon & Greens"}.

Return STRICT JSON with this exact shape:
{
  "planSummary": "2-sentence warm, direct summary explaining how this plan fits their location, portions, and weight-loss goal.",
  "days": [
    {
      "day": "Monday",
      "focus": "High-Protein Start",
      "meals": [
        {
          "mealType": "Breakfast",
          "title": "Dish name",
          "portion": "Exact household & gram measurements (e.g. 150g grilled chicken, 1 cup steamed veggies)",
          "calories": 420,
          "proteinGrams": 32,
          "prepNote": "1 short practical line (no full cookbook instructions)"
        }
      ]
    }
  ],
  "groceryList": [
    {
      "category": "Proteins",
      "items": [{ "name": "Chicken breast", "quantity": "1 kg" }]
    }
  ]
}
Include 7 days (Monday through Sunday), each with Breakfast, Lunch, Dinner, and Snack. Keep meal titles appetizing and portions crystal clear.`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.6,
          },
        }),
        signal: AbortSignal.timeout(20_000),
      }
    );

    if (!res.ok) return null;
    const json = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = JSON.parse(rawText) as {
      planSummary?: string;
      days?: MealPlanDay[];
      groceryList?: GroceryCategory[];
    };

    if (!Array.isArray(parsed.days) || parsed.days.length < 3) return null;

    return {
      source: "gemini_ai",
      dailyCalorieTarget: targets.calories,
      dailyProteinGrams: targets.protein,
      planSummary:
        parsed.planSummary ||
        `Personalized ${country} weight-loss meal guide calibrated to ~${targets.calories} kcal and ${targets.protein}g protein daily.`,
      days: attachCookbookMatches(parsed.days, recipes),
      groceryList: Array.isArray(parsed.groceryList) ? parsed.groceryList : [],
    };
  } catch {
    return null;
  }
}

function buildSmartFallbackPlan(
  profile: MealPlanProfileInput,
  targets: { calories: number; protein: number },
  recipes: CookbookMatchCandidate[]
): GeneratedMealPlanResult {
  const country = profile.locationCountry || "Nigeria";
  const cuisine = profile.cuisinePreference || (country === "Nigeria" ? "nigerian" : "western");
  const dietary = (profile.dietaryPreference || "No restrictions").toLowerCase();
  const allergiesLower = (profile.foodAllergies || "").toLowerCase();

  const isVeg = dietary.includes("vegetarian");
  const isDairyFree = dietary.includes("dairy") || allergiesLower.includes("dairy") || allergiesLower.includes("milk");
  const noNuts = allergiesLower.includes("peanut") || allergiesLower.includes("nut") || allergiesLower.includes("groundnut");
  const noFish = allergiesLower.includes("fish") || allergiesLower.includes("shellfish") || allergiesLower.includes("salmon");

  const proteinMain = isVeg
    ? "Spiced Tofu & Lentils"
    : noFish
      ? "Grilled Chicken Breast"
      : "Grilled Titus Fish / Chicken";

  const yogurtOrFruit = isDairyFree
    ? "1 cup fresh pawpaw & chia seeds (1 tbsp)"
    : "150g plain Greek yogurt with berries";

  const snackNuts = noNuts
    ? "1 medium apple + 2 tbsp roasted pumpkin seeds"
    : "1 medium apple + 15g roasted almonds";

  const nigerianDays: MealPlanDay[] = [
    {
      day: "Monday",
      focus: "Clean Energy & High Protein",
      meals: [
        {
          mealType: "Breakfast",
          title: "Moi Moi & Light Pap (Akamu)",
          portion: "1 medium wrap Moi Moi (160g) + 1 small cup unsweetened pap",
          calories: 390,
          proteinGrams: 22,
          prepNote: "Steam moi moi with minimal oil; sweeten pap with a dash of cinnamon.",
        },
        {
          mealType: "Lunch",
          title: "Grilled Chicken & Garden Egg Stew with Brown Rice",
          portion: "150g skinless grilled chicken + 1/2 cup cooked rice + 1 cup steamed greens",
          calories: 510,
          proteinGrams: 42,
          prepNote: "Measure rice cooked; fill half the plate with steamed ugwu or spinach.",
        },
        {
          mealType: "Snack",
          title: "Fresh Fruit & Crunch",
          portion: snackNuts,
          calories: 190,
          proteinGrams: 5,
          prepNote: "Keep hydrated with 500ml water alongside your snack.",
        },
        {
          mealType: "Dinner",
          title: noFish ? "Pepper Soup (Lean Chicken)" : "Light Fish Pepper Soup & Steamed Veggies",
          portion: "180g lean protein + 1.5 cups broth + 1 cup sautéed cabbage & carrots",
          calories: 430,
          proteinGrams: 38,
          prepNote: "Light, warm, and easy to digest at least 2 hours before bed.",
        },
      ],
    },
    {
      day: "Tuesday",
      focus: "Waist-Friendly Fiber & Lean Protein",
      meals: [
        {
          mealType: "Breakfast",
          title: "Berry Overnight Oats",
          portion: `45g rolled oats + 1 scoop protein or ${yogurtOrFruit}`,
          calories: 380,
          proteinGrams: 26,
          prepNote: "Prep the night before for a zero-stress morning.",
        },
        {
          mealType: "Lunch",
          title: "Okra Soup with Lean Protein & Small Swallow",
          portion: `1.5 cups fresh okra soup + 150g ${proteinMain} + 1 small fist (100g) oat fufu`,
          calories: 520,
          proteinGrams: 38,
          prepNote: "Use minimal palm oil (1 tsp) and plenty of fresh okra.",
        },
        {
          mealType: "Snack",
          title: "Cucumber & Boiled Eggs",
          portion: isVeg ? "1 cup sliced cucumber + 3 tbsp hummus" : "1 whole cucumber + 2 boiled eggs",
          calories: 185,
          proteinGrams: 13,
          prepNote: "Sprinkle with black pepper and a pinch of sea salt.",
        },
        {
          mealType: "Dinner",
          title: "Roasted Plantain & Grilled Chicken Salad",
          portion: "1/2 medium roasted plantain (80g) + 150g grilled chicken + 2 cups mixed greens",
          calories: 440,
          proteinGrams: 36,
          prepNote: "Dress with lemon juice, black pepper, and 1 tsp olive oil.",
        },
      ],
    },
    {
      day: "Wednesday",
      focus: "Midweek Metabolic Reset",
      meals: [
        {
          mealType: "Breakfast",
          title: "Veggie Omelette & Boiled Sweet Potato",
          portion: isVeg ? "150g scrambled tofu + 100g sweet potato" : "2 whole eggs + 2 egg whites + 100g boiled sweet potato",
          calories: 380,
          proteinGrams: 28,
          prepNote: "Load the omelette with tomatoes, onions, and bell peppers.",
        },
        {
          mealType: "Lunch",
          title: "Protein Power Bowl",
          portion: `150g ${proteinMain} + 1/2 cup cooked quinoa or brown rice + 1.5 cups crisp salad`,
          calories: 510,
          proteinGrams: 40,
          prepNote: "Keep dressing light — lemon, herbs, and 1 tsp olive oil.",
        },
        {
          mealType: "Snack",
          title: "Watermelon & Mint Bowl",
          portion: "2 cups cubed watermelon + fresh mint",
          calories: 140,
          proteinGrams: 2,
          prepNote: "Refreshing mid-afternoon hydration boost.",
        },
        {
          mealType: "Dinner",
          title: "Efo Riro (Light Oil) & Grilled Turkey",
          portion: "1.5 cups spinach efo riro + 150g grilled lean turkey or tofu",
          calories: 460,
          proteinGrams: 40,
          prepNote: "No swallow at night — keep dinner high-protein and veggie-forward.",
        },
      ],
    },
    {
      day: "Thursday",
      focus: "Sustained Energy & Satiety",
      meals: [
        {
          mealType: "Breakfast",
          title: "Greek Yogurt & Chia Parfait",
          portion: yogurtOrFruit,
          calories: 340,
          proteinGrams: 22,
          prepNote: "Top with cinnamon for steady morning blood sugar.",
        },
        {
          mealType: "Lunch",
          title: "Honey Beans (Ewa) & Grilled Fish",
          portion: `1 cup cooked beans (180g) + 140g ${noFish ? "grilled chicken" : "grilled croaker fish"} + 1 cup cabbage slaw`,
          calories: 540,
          proteinGrams: 39,
          prepNote: "Slow-digesting carbs that keep you full for hours.",
        },
        {
          mealType: "Snack",
          title: "Carrots & Light Crunch",
          portion: snackNuts,
          calories: 180,
          proteinGrams: 5,
          prepNote: "Portion out in advance rather than eating from the pack.",
        },
        {
          mealType: "Dinner",
          title: "Stir-Fried Veggies & Lean Beef Strips",
          portion: `150g ${isVeg ? "mushrooms & tofu" : "lean beef strips"} + 2 cups broccoli, peppers & green beans`,
          calories: 430,
          proteinGrams: 36,
          prepNote: "Quick 10-minute wok stir-fry with ginger and garlic.",
        },
      ],
    },
    {
      day: "Friday",
      focus: "High-Protein Finish",
      meals: [
        {
          mealType: "Breakfast",
          title: "Moi Moi & Fresh Fruit",
          portion: "1 medium wrap Moi Moi (160g) + 1 small orange",
          calories: 360,
          proteinGrams: 21,
          prepNote: "Pair with green tea or black coffee.",
        },
        {
          mealType: "Lunch",
          title: "Suya-Spiced Chicken & Cucumber Salad",
          portion: `160g ${isVeg ? "spiced chickpeas & tofu" : "lean chicken breast"} + 2 cups crisp salad + 1/2 cup boiled yam (90g)`,
          calories: 510,
          proteinGrams: 42,
          prepNote: "Use dry yaji spice without excess oil.",
        },
        {
          mealType: "Snack",
          title: "Pawpaw & Lime",
          portion: "1.5 cups fresh pawpaw + squeeze of lime",
          calories: 130,
          proteinGrams: 2,
          prepNote: "Great natural digestive enzymes.",
        },
        {
          mealType: "Dinner",
          title: noFish ? "Herb-Roasted Chicken & Greens" : "Salmon & Greens",
          portion: `160g ${noFish ? "herb-roasted chicken" : "baked salmon or mackerel"} + 2 cups roasted green beans & spinach`,
          calories: 470,
          proteinGrams: 39,
          prepNote: "Bake at 190°C for 16 minutes with garlic and lemon.",
        },
      ],
    },
    {
      day: "Saturday",
      focus: "Weekend Balance",
      meals: [
        {
          mealType: "Breakfast",
          title: "Plantain & Egg Frittata",
          portion: isVeg ? "80g baked plantain + 150g spiced tofu" : "80g baked ripe plantain + 2 eggs + 2 egg whites + peppers",
          calories: 410,
          proteinGrams: 26,
          prepNote: "Bake instead of frying to save 200+ calories.",
        },
        {
          mealType: "Lunch",
          title: "Light Jollof Rice & Grilled Chicken",
          portion: "3/4 cup cooked Jollof rice (130g) + 160g grilled chicken + 1.5 cups coleslaw (no heavy mayo)",
          calories: 540,
          proteinGrams: 41,
          prepNote: "Enjoy your favorite dish with smart portion control.",
        },
        {
          mealType: "Snack",
          title: "Light Afternoon Refresh",
          portion: yogurtOrFruit,
          calories: 190,
          proteinGrams: 12,
          prepNote: "Keeps evening cravings calm.",
        },
        {
          mealType: "Dinner",
          title: "Clear Vegetable & Chicken Soup",
          portion: `150g ${isVeg ? "lentils & tofu" : "shredded chicken"} + 2 cups mixed vegetable broth`,
          calories: 380,
          proteinGrams: 34,
          prepNote: "Light, nourishing weekend dinner.",
        },
      ],
    },
    {
      day: "Sunday",
      focus: "Prep & Reset",
      meals: [
        {
          mealType: "Breakfast",
          title: "Berry Overnight Oats",
          portion: "45g oats + berries + 1 tbsp chia seeds",
          calories: 370,
          proteinGrams: 22,
          prepNote: "Calm Sunday morning start.",
        },
        {
          mealType: "Lunch",
          title: "Ofada Rice & Ayamase (Light Oil) with Lean Beef",
          portion: "1/2 cup cooked Ofada rice + 150g lean beef + 1 cup steamed greens",
          calories: 530,
          proteinGrams: 38,
          prepNote: "Skim excess oil from sauce before serving.",
        },
        {
          mealType: "Snack",
          title: "Fresh Fruit Plate",
          portion: "1 cup pineapple & watermelon",
          calories: 140,
          proteinGrams: 2,
          prepNote: "Use Sunday evening to prep Monday's breakfast.",
        },
        {
          mealType: "Dinner",
          title: "Grilled Fish & Steamed Broccoli",
          portion: `170g ${noFish ? "grilled chicken" : "grilled fish"} + 2 cups steamed broccoli & carrots`,
          calories: 420,
          proteinGrams: 38,
          prepNote: "Season with herbs, garlic, and fresh lemon.",
        },
      ],
    },
  ];

  const westernDays: MealPlanDay[] = [
    {
      day: "Monday",
      focus: "Clean Energy & High Protein",
      meals: [
        {
          mealType: "Breakfast",
          title: "Berry Overnight Oats",
          portion: `45g rolled oats + ${yogurtOrFruit} + 1 tbsp chia seeds`,
          calories: 385,
          proteinGrams: 26,
          prepNote: "Prep the night before for an effortless morning.",
        },
        {
          mealType: "Lunch",
          title: "Protein Power Bowl",
          portion: `150g ${proteinMain} + 1/2 cup cooked quinoa + 2 cups mixed greens + 1/4 avocado`,
          calories: 510,
          proteinGrams: 42,
          prepNote: "Dress with lemon juice, black pepper, and 1 tsp olive oil.",
        },
        {
          mealType: "Snack",
          title: "Crisp Apple & Crunch",
          portion: snackNuts,
          calories: 185,
          proteinGrams: 5,
          prepNote: "Pair with herbal tea or 500ml water.",
        },
        {
          mealType: "Dinner",
          title: noFish ? "Herb-Roasted Chicken & Greens" : "Salmon & Greens",
          portion: `160g ${noFish ? "chicken breast" : "baked salmon"} + 2 cups roasted asparagus & broccoli + 100g baby potatoes`,
          calories: 470,
          proteinGrams: 39,
          prepNote: "Roast on one sheet pan at 200°C for 18 minutes.",
        },
      ],
    },
    {
      day: "Tuesday",
      focus: "Lean Protein & Steady Satiety",
      meals: [
        {
          mealType: "Breakfast",
          title: "Spinach & Egg White Scramble with Sourdough",
          portion: isVeg ? "150g spiced tofu + 1 slice sourdough" : "2 whole eggs + 2 egg whites + 1 cup spinach + 1 slice sourdough",
          calories: 375,
          proteinGrams: 29,
          prepNote: "Cook with a light mist of olive oil spray.",
        },
        {
          mealType: "Lunch",
          title: "Mediterranean Turkey & Cucumber Wrap",
          portion: `150g ${isVeg ? "chickpeas & feta" : "lean turkey breast"} + 1 whole-wheat wrap + 1.5 cups crisp salad`,
          calories: 480,
          proteinGrams: 38,
          prepNote: "Use 1 tbsp hummus instead of mayo.",
        },
        {
          mealType: "Snack",
          title: "Light Protein Cup",
          portion: yogurtOrFruit,
          calories: 190,
          proteinGrams: 16,
          prepNote: "Keeps afternoon energy steady.",
        },
        {
          mealType: "Dinner",
          title: "Lemon Herb Chicken & Zucchini Noodles",
          portion: `160g ${isVeg ? "grilled halloumi or tofu" : "chicken breast"} + 2 cups zucchini & cherry tomatoes + 1 tsp olive oil`,
          calories: 430,
          proteinGrams: 40,
          prepNote: "Light, flavorful, and ready in 15 minutes.",
        },
      ],
    },
    {
      day: "Wednesday",
      focus: "Midweek Metabolic Reset",
      meals: [
        {
          mealType: "Breakfast",
          title: "Green Protein Smoothie Bowl",
          portion: "1 cup spinach + 1/2 frozen banana + 1 scoop protein + 1/2 cup berries",
          calories: 360,
          proteinGrams: 28,
          prepNote: "Blend with cold water or unsweetened almond milk.",
        },
        {
          mealType: "Lunch",
          title: "Grilled Chicken & Roasted Sweet Potato Salad",
          portion: `150g ${proteinMain} + 120g roasted sweet potato + 2 cups arugula & cucumber`,
          calories: 500,
          proteinGrams: 40,
          prepNote: "Finish with balsamic vinegar and cracked pepper.",
        },
        {
          mealType: "Snack",
          title: "Cucumber & Hummus",
          portion: "1 cup cucumber slices + 3 tbsp hummus",
          calories: 160,
          proteinGrams: 6,
          prepNote: "Crisp, savory afternoon bridge.",
        },
        {
          mealType: "Dinner",
          title: "Lean Stir-Fry with Broccoli & Snap Peas",
          portion: `150g ${isVeg ? "extra-firm tofu" : "lean beef or chicken strips"} + 2 cups mixed stir-fry veggies + 1/3 cup brown rice`,
          calories: 465,
          proteinGrams: 38,
          prepNote: "Use low-sodium soy sauce, ginger, and garlic.",
        },
      ],
    },
    {
      day: "Thursday",
      focus: "Fiber & Glow",
      meals: [
        {
          mealType: "Breakfast",
          title: "Berry Overnight Oats",
          portion: "45g oats + berries + 1 tbsp chia seeds",
          calories: 380,
          proteinGrams: 24,
          prepNote: "Consistent high-fiber start.",
        },
        {
          mealType: "Lunch",
          title: "Lentil & Roasted Vegetable Bowl",
          portion: "1 cup cooked green lentils + 100g grilled chicken or tofu + 1.5 cups roasted peppers & courgette",
          calories: 510,
          proteinGrams: 36,
          prepNote: "Season with smoked paprika and cumin.",
        },
        {
          mealType: "Snack",
          title: "Fruit & Crunch",
          portion: snackNuts,
          calories: 185,
          proteinGrams: 5,
          prepNote: "Stay on top of your 2.5L daily water goal.",
        },
        {
          mealType: "Dinner",
          title: noFish ? "Baked Turkey Meatballs & Greens" : "Baked Cod & Roasted Green Beans",
          portion: `170g ${noFish ? "lean turkey" : "white fish"} + 2 cups green beans + 100g mashed sweet potato`,
          calories: 440,
          proteinGrams: 38,
          prepNote: "Simple, satisfying evening plate.",
        },
      ],
    },
    {
      day: "Friday",
      focus: "High-Protein Finish",
      meals: [
        {
          mealType: "Breakfast",
          title: "Avocado & Egg Toast",
          portion: isVeg ? "1 slice whole-grain toast + 1/4 avocado + 100g chickpeas" : "1 slice whole-grain toast + 1/4 avocado + 2 poached eggs",
          calories: 390,
          proteinGrams: 22,
          prepNote: "Add chili flakes and lemon zest.",
        },
        {
          mealType: "Lunch",
          title: "Protein Power Bowl",
          portion: `160g ${proteinMain} + 1/2 cup cooked quinoa + 2 cups crunchy greens`,
          calories: 515,
          proteinGrams: 42,
          prepNote: "Great fuel before your Friday finisher workout.",
        },
        {
          mealType: "Snack",
          title: "Fresh Berries & Mint",
          portion: "1.5 cups mixed berries",
          calories: 110,
          proteinGrams: 2,
          prepNote: "Antioxidant-rich light snack.",
        },
        {
          mealType: "Dinner",
          title: noFish ? "Grilled Chicken Fajita Bowl" : "Salmon & Greens",
          portion: `160g ${noFish ? "spiced chicken" : "salmon"} + 2 cups sautéed peppers, onions & greens`,
          calories: 470,
          proteinGrams: 39,
          prepNote: "Skip heavy sour cream; use fresh lime and cilantro.",
        },
      ],
    },
    {
      day: "Saturday",
      focus: "Weekend Balance",
      meals: [
        {
          mealType: "Breakfast",
          title: "Banana Oat Pancakes (Light)",
          portion: "40g blended oats + 1/2 banana + 2 egg whites + berries",
          calories: 390,
          proteinGrams: 24,
          prepNote: "Weekend brunch that keeps you right on track.",
        },
        {
          mealType: "Lunch",
          title: "Grilled Chicken Caesar-Style Salad",
          portion: `160g ${isVeg ? "crispy chickpeas & tofu" : "grilled chicken"} + 2.5 cups romaine + 1 tbsp light yogurt dressing`,
          calories: 480,
          proteinGrams: 40,
          prepNote: "Skip croutons or keep to a small sprinkle.",
        },
        {
          mealType: "Snack",
          title: "Afternoon Boost",
          portion: yogurtOrFruit,
          calories: 185,
          proteinGrams: 14,
          prepNote: "Prevents late-night snacking.",
        },
        {
          mealType: "Dinner",
          title: "Tuscan Herb Chicken & Spinach Skillet",
          portion: `160g ${isVeg ? "white beans & tofu" : "chicken breast"} + 2 cups baby spinach & cherry tomatoes`,
          calories: 430,
          proteinGrams: 38,
          prepNote: "One-pan dinner with garlic and Italian herbs.",
        },
      ],
    },
    {
      day: "Sunday",
      focus: "Prep & Reset",
      meals: [
        {
          mealType: "Breakfast",
          title: "Veggie Frittata & Fruit",
          portion: isVeg ? "150g tofu scramble + 1 cup berries" : "2 eggs + 2 egg whites + peppers + 1 cup berries",
          calories: 365,
          proteinGrams: 26,
          prepNote: "Calm Sunday fuel.",
        },
        {
          mealType: "Lunch",
          title: "Roast Chicken, Sweet Potato & Greens",
          portion: `160g ${isVeg ? "lentil loaf" : "roast chicken breast"} + 130g roasted sweet potato + 2 cups steamed greens`,
          calories: 510,
          proteinGrams: 40,
          prepNote: "Classic Sunday plate with clean portions.",
        },
        {
          mealType: "Snack",
          title: "Apple & Cinnamon",
          portion: snackNuts,
          calories: 180,
          proteinGrams: 5,
          prepNote: "Prep Monday's overnight oats tonight.",
        },
        {
          mealType: "Dinner",
          title: "Light Roasted Tomato & Herb Soup with Protein",
          portion: `1.5 cups tomato soup + 140g ${isVeg ? "chickpeas" : "shredded chicken"}`,
          calories: 410,
          proteinGrams: 34,
          prepNote: "Warm, light finish to the week.",
        },
      ],
    },
  ];

  const days =
    cuisine === "nigerian"
      ? nigerianDays
      : cuisine === "mixed"
        ? [
            nigerianDays[0],
            westernDays[1],
            nigerianDays[2],
            westernDays[3],
            nigerianDays[4],
            westernDays[5],
            nigerianDays[6],
          ]
        : westernDays;

  const groceryList: GroceryCategory[] =
    cuisine === "nigerian" || cuisine === "mixed"
      ? [
          {
            category: "Proteins",
            items: isVeg
              ? [
                  { name: "Extra-firm tofu", quantity: "800g" },
                  { name: "Brown / honey beans (for moi moi & ewa)", quantity: "1 kg" },
                  { name: "Red or green lentils", quantity: "500g" },
                ]
              : [
                  { name: "Skinless chicken breast", quantity: "1.2 kg" },
                  { name: noFish ? "Lean turkey breast" : "Titus / Croaker fish or salmon", quantity: "800g" },
                  { name: "Eggs", quantity: "1 crate (12–18)" },
                  { name: "Honey beans (for moi moi & ewa)", quantity: "500g" },
                ],
          },
          {
            category: "Fresh Produce & Greens",
            items: [
              { name: "Ugwu / fresh spinach (efo)", quantity: "3 large bunches" },
              { name: "Fresh okra, cabbage & carrots", quantity: "1 pack each" },
              { name: "Cucumbers, tomatoes, onions & bell peppers", quantity: "1 week supply" },
              { name: "Ripe plantain & sweet potatoes", quantity: "2 plantains + 500g sweet potatoes" },
              { name: "Pawpaw, watermelon, apples & limes", quantity: "Assorted" },
            ],
          },
          {
            category: "Pantry & Smart Carbs",
            items: [
              { name: "Rolled oats & chia seeds", quantity: "500g oats + 150g chia" },
              { name: "Brown rice or Ofada rice", quantity: "500g" },
              { name: "Unsweetened pap (akamu)", quantity: "1 small tub" },
              { name: "Olive oil, garlic, ginger & dry yaji spice", quantity: "Pantry staples" },
            ],
          },
        ]
      : [
          {
            category: "Proteins",
            items: isVeg
              ? [
                  { name: "Extra-firm tofu", quantity: "900g" },
                  { name: "Green lentils & chickpeas", quantity: "3 cans / 600g" },
                  { name: isDairyFree ? "Plant protein powder" : "Plain Greek yogurt", quantity: "1 tub" },
                ]
              : [
                  { name: "Skinless chicken breast", quantity: "1.2 kg" },
                  { name: noFish ? "Lean turkey breast" : "Salmon or white fish fillets", quantity: "700g" },
                  { name: "Eggs", quantity: "18 eggs" },
                  { name: isDairyFree ? "Plant protein powder" : "Plain Greek yogurt", quantity: "1 large tub" },
                ],
          },
          {
            category: "Fresh Produce",
            items: [
              { name: "Baby spinach, romaine & arugula", quantity: "3 large bags" },
              { name: "Broccoli, asparagus, green beans & courgette", quantity: "1 week supply" },
              { name: "Cucumbers, cherry tomatoes & bell peppers", quantity: "1 week supply" },
              { name: "Mixed berries, apples, lemons & avocados", quantity: "Assorted" },
            ],
          },
          {
            category: "Pantry & Smart Carbs",
            items: [
              { name: "Rolled oats & chia seeds", quantity: "500g oats + 150g chia" },
              { name: "Quinoa & sweet potatoes", quantity: "400g quinoa + 600g sweet potatoes" },
              { name: "Whole-grain wraps & sourdough", quantity: "1 pack each" },
              { name: "Olive oil, hummus, herbs & low-sodium soy sauce", quantity: "Pantry staples" },
            ],
          },
        ];

  return {
    source: "smart_fallback",
    dailyCalorieTarget: targets.calories,
    dailyProteinGrams: targets.protein,
    planSummary: `Tailored for ${country} (${cuisine} style) to support sustainable weight loss at ~${targets.calories} kcal and ${targets.protein}g protein per day${
      profile.foodAllergies && profile.foodAllergies !== "None"
        ? `, strictly avoiding ${profile.foodAllergies}`
        : ""
    }.`,
    days: attachCookbookMatches(days, recipes),
    groceryList,
  };
}

export async function generatePersonalizedMealPlan(
  profile: MealPlanProfileInput,
  recipes: CookbookMatchCandidate[]
): Promise<GeneratedMealPlanResult> {
  const targets = estimateTargets(profile);
  const geminiResult = await tryGeminiMealPlan(profile, targets, recipes);
  if (geminiResult) return geminiResult;
  return buildSmartFallbackPlan(profile, targets, recipes);
}
