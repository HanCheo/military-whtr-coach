import type { DailyProtocolTargets } from './protocol';

export type DiningMode = 'dfac' | 'px' | 'home';
export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealOption {
  id: string;
  mode: DiningMode;
  slot: MealSlot;
  name: string;
  portion: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  sodiumMg: number;
  fiberG: number;
  ingredients: string[];
  tip?: string;
}

export const DINING_MODE_LABELS: Record<DiningMode, { label: string; short: string; desc: string }> = {
  dfac: {
    label: 'DFAC / Dining Hall',
    short: 'DFAC',
    desc: 'Zero-cook garrison line picks avoiding heavy gravy, breading, and sodium bombs.',
  },
  px: {
    label: 'Barracks / No-Kitchen PX',
    short: 'PX / Barracks',
    desc: 'Microwave & ready-to-eat commissary staples for single-room barracks.',
  },
  home: {
    label: 'Home Prep',
    short: 'Home Prep',
    desc: 'Simple batch-cooked cuts with controlled seasoning and exact macro scaling.',
  },
};

export const MEAL_BANK: MealOption[] = [
  // === DFAC / DINING HALL (14) ===
  {
    id: 'dfac-b1',
    mode: 'dfac',
    slot: 'breakfast',
    name: 'DFAC Egg White Scramble + Turkey Links & Oatmeal',
    portion: '1 cup egg whites, 2 turkey links, 1 cup plain oats',
    calories: 460,
    proteinG: 42,
    carbsG: 46,
    fatG: 11,
    sodiumMg: 540,
    fiberG: 6,
    ingredients: ['Liquid egg whites (1 cup)', 'Turkey breakfast links (2)', 'Plain oatmeal (1 cup)', 'Black coffee or water'],
    tip: 'Skip the cheese sauce and biscuits; add cinnamon instead of brown sugar.',
  },
  {
    id: 'dfac-b2',
    mode: 'dfac',
    slot: 'breakfast',
    name: 'Hard-Boiled Eggs + Greek Yogurt & Banana',
    portion: '3 boiled eggs, 1 cup plain Greek yogurt, 1 banana',
    calories: 440,
    proteinG: 36,
    carbsG: 38,
    fatG: 15,
    sodiumMg: 290,
    fiberG: 4,
    ingredients: ['Hard-boiled eggs (3)', 'Plain Greek yogurt (1 cup)', 'Banana (1 medium)'],
    tip: 'Zero added sodium from griddle meats—best choice during D-3 to D-1.',
  },
  {
    id: 'dfac-b3',
    mode: 'dfac',
    slot: 'breakfast',
    name: 'Veggie Omelet + Whole-Wheat Toast',
    portion: '3-egg veggie omelet, 1 slice whole-wheat toast, berries',
    calories: 425,
    proteinG: 29,
    carbsG: 36,
    fatG: 18,
    sodiumMg: 460,
    fiberG: 5,
    ingredients: ['Whole eggs (3)', 'Bell peppers & spinach (1 cup)', 'Whole-wheat bread (1 slice)', 'Fresh berries (1/2 cup)'],
  },
  {
    id: 'dfac-l1',
    mode: 'dfac',
    slot: 'lunch',
    name: 'DFAC Grilled Chicken Breast + Steamed Rice & Green Beans',
    portion: '6 oz grilled chicken, 1 cup white rice, 1.5 cups green beans',
    calories: 520,
    proteinG: 52,
    carbsG: 54,
    fatG: 8,
    sodiumMg: 510,
    fiberG: 5,
    ingredients: ['Grilled chicken breast (6 oz)', 'Steamed white rice (1 cup)', 'Steamed green beans (1.5 cups)'],
    tip: 'Ask line server for plain chicken without teriyaki or BBQ glaze.',
  },
  {
    id: 'dfac-l2',
    mode: 'dfac',
    slot: 'lunch',
    name: 'DFAC Baked Salmon + Sweet Potato & Broccoli',
    portion: '6 oz baked salmon, 1 medium sweet potato, 1 cup broccoli',
    calories: 545,
    proteinG: 42,
    carbsG: 41,
    fatG: 21,
    sodiumMg: 420,
    fiberG: 7,
    ingredients: ['Baked salmon fillet (6 oz)', 'Baked sweet potato (1 medium)', 'Steamed broccoli (1 cup)'],
  },
  {
    id: 'dfac-l3',
    mode: 'dfac',
    slot: 'lunch',
    name: 'Bunless Turkey Burgers + Salad Bar Greens',
    portion: '2 grilled turkey patties, 2 cups mixed greens, light vinaigrette',
    calories: 470,
    proteinG: 46,
    carbsG: 18,
    fatG: 22,
    sodiumMg: 590,
    fiberG: 5,
    ingredients: ['Grilled turkey patties (2)', 'Mixed salad greens & cucumber (2 cups)', 'Olive oil vinaigrette (1 tbsp)'],
  },
  {
    id: 'dfac-l4',
    mode: 'dfac',
    slot: 'lunch',
    name: 'Roast Sirloin + Baked Potato (Plain) & Asparagus',
    portion: '6 oz lean sirloin, 1 medium potato, 1 cup asparagus',
    calories: 510,
    proteinG: 47,
    carbsG: 44,
    fatG: 14,
    sodiumMg: 490,
    fiberG: 6,
    ingredients: ['Lean roast sirloin (6 oz)', 'Baked russet potato (1 medium)', 'Steamed asparagus (1 cup)'],
    tip: 'Skip sour cream/butter tubs and au jus gravy.',
  },
  {
    id: 'dfac-d1',
    mode: 'dfac',
    slot: 'dinner',
    name: 'DFAC Herb Chicken + Quinoa & Roasted Carrots',
    portion: '6 oz chicken breast, 1 cup quinoa, 1 cup carrots',
    calories: 510,
    proteinG: 50,
    carbsG: 48,
    fatG: 10,
    sodiumMg: 470,
    fiberG: 7,
    ingredients: ['Herb-roasted chicken breast (6 oz)', 'Cooked quinoa (1 cup)', 'Roasted carrots (1 cup)'],
  },
  {
    id: 'dfac-d2',
    mode: 'dfac',
    slot: 'dinner',
    name: 'DFAC Baked Tilapia + Steamed Rice & Zucchini',
    portion: '7 oz baked tilapia, 1 cup rice, 1.5 cups zucchini',
    calories: 430,
    proteinG: 46,
    carbsG: 45,
    fatG: 6,
    sodiumMg: 380,
    fiberG: 3,
    ingredients: ['Baked tilapia (7 oz)', 'Steamed white rice (1 cup)', 'Steamed zucchini (1.5 cups)'],
    tip: 'Ideal low-residue dinner for D-2 and D-1 before morning tape test.',
  },
  {
    id: 'dfac-d3',
    mode: 'dfac',
    slot: 'dinner',
    name: 'Lean Beef Stir-Fry (Light Sauce) + Rice',
    portion: '5 oz sirloin strips, 1 cup veggies, 1 cup steamed rice',
    calories: 495,
    proteinG: 40,
    carbsG: 52,
    fatG: 12,
    sodiumMg: 680,
    fiberG: 4,
    ingredients: ['Lean beef stir-fry (5 oz)', 'Mixed stir-fry vegetables (1 cup)', 'Steamed white rice (1 cup)'],
  },
  {
    id: 'dfac-d4',
    mode: 'dfac',
    slot: 'dinner',
    name: 'DFAC Grilled Pork Tenderloin + Peas & Rice',
    portion: '6 oz pork tenderloin, 3/4 cup rice, 1 cup green peas',
    calories: 485,
    proteinG: 45,
    carbsG: 46,
    fatG: 11,
    sodiumMg: 460,
    fiberG: 6,
    ingredients: ['Grilled pork tenderloin (6 oz)', 'Steamed rice (3/4 cup)', 'Steamed green peas (1 cup)'],
  },
  {
    id: 'dfac-s1',
    mode: 'dfac',
    slot: 'snack',
    name: 'Whey Protein Shake + Apple',
    portion: '1 scoop whey in water + 1 medium apple',
    calories: 225,
    proteinG: 25,
    carbsG: 26,
    fatG: 2,
    sodiumMg: 140,
    fiberG: 4,
    ingredients: ['Whey isolate powder (1 scoop)', 'Medium apple (1)'],
  },
  {
    id: 'dfac-s2',
    mode: 'dfac',
    slot: 'snack',
    name: '2 Hard-Boiled Eggs + Cucumber Slices',
    portion: '2 large boiled eggs, 1 cup sliced cucumber',
    calories: 165,
    proteinG: 13,
    carbsG: 4,
    fatG: 10,
    sodiumMg: 150,
    fiberG: 1,
    ingredients: ['Hard-boiled eggs (2)', 'Cucumber (1 cup)'],
  },
  {
    id: 'dfac-s3',
    mode: 'dfac',
    slot: 'snack',
    name: 'Low-Fat Cottage Cheese + Pineapple',
    portion: '3/4 cup 2% cottage cheese, 1/2 cup pineapple chunks',
    calories: 205,
    proteinG: 21,
    carbsG: 18,
    fatG: 4,
    sodiumMg: 480,
    fiberG: 1,
    ingredients: ['2% Cottage cheese (3/4 cup)', 'Pineapple chunks (1/2 cup)'],
  },

  // === BARRACKS / NO-KITCHEN PX (14) ===
  {
    id: 'px-b1',
    mode: 'px',
    slot: 'breakfast',
    name: 'Fairlife Core Power 42g + Instant Oats + Banana',
    portion: '1 Core Power Elite, 1 plain instant oat packet, 1 banana',
    calories: 495,
    proteinG: 47,
    carbsG: 62,
    fatG: 6,
    sodiumMg: 410,
    fiberG: 7,
    ingredients: ['Fairlife Core Power 42g (1 bottle)', 'Plain instant oatmeal packets (1)', 'Banana (1 medium)'],
    tip: 'Zero stove needed—mix oats with hot tap or microwave water.',
  },
  {
    id: 'px-b2',
    mode: 'px',
    slot: 'breakfast',
    name: 'PX Microwave Egg Bites + English Muffin',
    portion: '4 egg white bites, 1 whole-wheat English muffin',
    calories: 380,
    proteinG: 34,
    carbsG: 36,
    fatG: 10,
    sodiumMg: 580,
    fiberG: 4,
    ingredients: ['Sous-vide egg white bites (2 packs / 4 bites)', 'Whole-wheat English muffins (1)'],
  },
  {
    id: 'px-b3',
    mode: 'px',
    slot: 'breakfast',
    name: 'Chobani Zero Sugar Cups (2) + Protein Granola',
    portion: '2 Greek yogurt cups + 1/3 cup high-protein granola',
    calories: 340,
    proteinG: 34,
    carbsG: 30,
    fatG: 7,
    sodiumMg: 210,
    fiberG: 4,
    ingredients: ['Plain/Zero-Sugar Greek yogurt cups (2)', 'High-protein granola (1/3 cup)'],
  },
  {
    id: 'px-l1',
    mode: 'px',
    slot: 'lunch',
    name: '2 Tuna Pouches + 90-Sec Jasmine Rice Cup + Avocado',
    portion: '2 light-sodium tuna pouches, 1 rice cup, 1/4 avocado',
    calories: 475,
    proteinG: 41,
    carbsG: 47,
    fatG: 12,
    sodiumMg: 560,
    fiberG: 4,
    ingredients: ['Chunk light tuna pouches (2)', 'Microwave 90-sec jasmine rice cup (1)', 'Avocado (1/4)'],
  },
  {
    id: 'px-l2',
    mode: 'px',
    slot: 'lunch',
    name: 'Skinless Rotisserie Chicken Breast + Bagged Greens',
    portion: '6 oz skinless rotisserie breast, 2 cups bagged salad, 1 roll',
    calories: 465,
    proteinG: 49,
    carbsG: 34,
    fatG: 12,
    sodiumMg: 620,
    fiberG: 4,
    ingredients: ['Commissary rotisserie chicken (skin removed, 6 oz)', 'Bagged Caesar/garden greens (no heavy dressing, 2 cups)', 'Dinner roll (1)'],
  },
  {
    id: 'px-l3',
    mode: 'px',
    slot: 'lunch',
    name: 'PX Healthy Choice Power Bowl + Extra Chicken Strips',
    portion: '1 frozen grilled chicken power bowl + 3 oz precooked chicken',
    calories: 450,
    proteinG: 46,
    carbsG: 38,
    fatG: 11,
    sodiumMg: 690,
    fiberG: 6,
    ingredients: ['Frozen grilled chicken power bowl (1)', 'Pre-cooked grilled chicken strips (3 oz)'],
  },
  {
    id: 'px-l4',
    mode: 'px',
    slot: 'lunch',
    name: 'Low-Sodium Turkey Wrap + Baby Carrots',
    portion: '5 oz oven-roasted turkey, 1 high-fiber wrap, light mustard, carrots',
    calories: 390,
    proteinG: 36,
    carbsG: 38,
    fatG: 9,
    sodiumMg: 680,
    fiberG: 9,
    ingredients: ['Lower-sodium deli turkey breast (5 oz)', 'High-fiber tortilla wrap (1)', 'Baby carrots (1.5 cups)'],
  },
  {
    id: 'px-d1',
    mode: 'px',
    slot: 'dinner',
    name: 'Pre-Cooked Sous-Vide Chicken + Microwave Sweet Potato',
    portion: '6 oz pre-cooked chicken breast, 1 steamable sweet potato, green beans',
    calories: 460,
    proteinG: 50,
    carbsG: 43,
    fatG: 7,
    sodiumMg: 480,
    fiberG: 6,
    ingredients: ['Pre-cooked chicken breast packs (6 oz)', 'Microwave steamable sweet potato (1)', 'Microwave steam-in-bag green beans (1 cup)'],
  },
  {
    id: 'px-d2',
    mode: 'px',
    slot: 'dinner',
    name: '2 Salmon Pouches + 90-Sec Quinoa Cup + Cucumber',
    portion: '2 pink salmon pouches, 1 quinoa/brown rice cup, cucumber',
    calories: 480,
    proteinG: 42,
    carbsG: 44,
    fatG: 13,
    sodiumMg: 530,
    fiberG: 5,
    ingredients: ['Wild salmon pouches (2)', '90-sec quinoa & brown rice cup (1)', 'Sliced cucumber (1 cup)'],
  },
  {
    id: 'px-d3',
    mode: 'px',
    slot: 'dinner',
    name: 'Microwave Beef Sirloin Strips + Rice Cup + Steam Broccoli',
    portion: '5 oz precooked sirloin, 1 jasmine rice cup, 1.5 cups broccoli',
    calories: 485,
    proteinG: 41,
    carbsG: 49,
    fatG: 12,
    sodiumMg: 590,
    fiberG: 4,
    ingredients: ['Pre-cooked beef sirloin strips (5 oz)', '90-sec jasmine rice cup (1)', 'Steam-in-bag broccoli (1.5 cups)'],
  },
  {
    id: 'px-d4',
    mode: 'px',
    slot: 'dinner',
    name: 'Pre-Cooked Chicken + White Rice Cup (D-2 Low-Residue)',
    portion: '6 oz plain precooked chicken, 1 white rice cup, peeled apple',
    calories: 470,
    proteinG: 48,
    carbsG: 54,
    fatG: 6,
    sodiumMg: 430,
    fiberG: 2,
    ingredients: ['Plain pre-cooked chicken breast (6 oz)', '90-sec white rice cup (1)', 'Apple, peeled (1)'],
  },
  {
    id: 'px-s1',
    mode: 'px',
    slot: 'snack',
    name: 'Barebells / Quest Protein Bar + Water',
    portion: '1 protein bar + 16 oz water',
    calories: 200,
    proteinG: 20,
    carbsG: 20,
    fatG: 7,
    sodiumMg: 210,
    fiberG: 3,
    ingredients: ['Protein bar (Barebells or Quest, 1)'],
  },
  {
    id: 'px-s2',
    mode: 'px',
    slot: 'snack',
    name: 'Ready-to-Drink Whey Shake + Almonds',
    portion: '1 Premier/Muscle Milk 30g shake + 14 almonds',
    calories: 260,
    proteinG: 33,
    carbsG: 7,
    fatG: 11,
    sodiumMg: 240,
    fiberG: 2,
    ingredients: ['RTD 30g protein shake (1)', 'Raw unsalted almonds (1 oz pack)'],
  },
  {
    id: 'px-s3',
    mode: 'px',
    slot: 'snack',
    name: 'Oikos Pro Yogurt Cup + Blueberries',
    portion: '1 Oikos Pro 20g cup + 1/2 cup blueberries',
    calories: 185,
    proteinG: 21,
    carbsG: 16,
    fatG: 3,
    sodiumMg: 75,
    fiberG: 3,
    ingredients: ['Oikos Pro 20g yogurt cup (1)', 'Fresh blueberries (1/2 cup)'],
  },

  // === HOME PREP (14) ===
  {
    id: 'home-b1',
    mode: 'home',
    slot: 'breakfast',
    name: 'Egg White & Whole Egg Oats Bowl',
    portion: '4 egg whites, 2 whole eggs, 3/4 cup rolled oats, berries',
    calories: 485,
    proteinG: 39,
    carbsG: 46,
    fatG: 14,
    sodiumMg: 360,
    fiberG: 7,
    ingredients: ['Eggs (2 whole + 4 whites)', 'Rolled oats (3/4 cup dry)', 'Berries (1/2 cup)'],
  },
  {
    id: 'home-b2',
    mode: 'home',
    slot: 'breakfast',
    name: 'High-Protein Whey & Banana Shake + Toast',
    portion: '1.5 scoops whey, 1 banana, 1 cup almond milk, 1 sourdough slice',
    calories: 440,
    proteinG: 41,
    carbsG: 52,
    fatG: 6,
    sodiumMg: 310,
    fiberG: 4,
    ingredients: ['Whey protein powder (1.5 scoops)', 'Banana (1)', 'Unsweetened almond milk (1 cup)', 'Toast (1 slice)'],
  },
  {
    id: 'home-b3',
    mode: 'home',
    slot: 'breakfast',
    name: 'Turkey Bacon, Eggs & Hashbrown Potatoes',
    portion: '3 eggs, 3 slices turkey bacon, 150g diced roasted potato',
    calories: 455,
    proteinG: 34,
    carbsG: 32,
    fatG: 20,
    sodiumMg: 540,
    fiberG: 3,
    ingredients: ['Eggs (3)', 'Reduced-sodium turkey bacon (3 slices)', 'Russet potato (150g)'],
  },
  {
    id: 'home-l1',
    mode: 'home',
    slot: 'lunch',
    name: 'Batch Chicken Breast + Jasmine Rice & Broccoli',
    portion: '6 oz grilled chicken, 1.25 cups jasmine rice, 1.5 cups broccoli',
    calories: 530,
    proteinG: 52,
    carbsG: 58,
    fatG: 7,
    sodiumMg: 340,
    fiberG: 5,
    ingredients: ['Chicken breast (6 oz raw/cooked)', 'Jasmine rice (1.25 cups cooked)', 'Broccoli florets (1.5 cups)'],
  },
  {
    id: 'home-l2',
    mode: 'home',
    slot: 'lunch',
    name: '93/7 Ground Turkey Taco Bowl + Rice & Salsa',
    portion: '6 oz 93/7 turkey, 1 cup rice, 1/3 cup black beans, salsa',
    calories: 535,
    proteinG: 46,
    carbsG: 52,
    fatG: 14,
    sodiumMg: 520,
    fiberG: 7,
    ingredients: ['93/7 lean ground turkey (6 oz)', 'Cooked rice (1 cup)', 'Low-sodium black beans (1/3 cup)', 'Fresh salsa (3 tbsp)'],
  },
  {
    id: 'home-l3',
    mode: 'home',
    slot: 'lunch',
    name: 'Pan-Seared Top Sirloin + Sweet Potato & Asparagus',
    portion: '6 oz top sirloin, 200g sweet potato, 1 cup asparagus',
    calories: 495,
    proteinG: 47,
    carbsG: 42,
    fatG: 14,
    sodiumMg: 310,
    fiberG: 6,
    ingredients: ['Top sirloin steak (6 oz)', 'Sweet potato (200g)', 'Asparagus (1 cup)'],
  },
  {
    id: 'home-l4',
    mode: 'home',
    slot: 'lunch',
    name: 'Lemon Herb Cod + Quinoa & Green Beans',
    portion: '7 oz baked cod, 1 cup quinoa, 1.5 cups green beans, 1 tsp olive oil',
    calories: 430,
    proteinG: 44,
    carbsG: 43,
    fatG: 8,
    sodiumMg: 330,
    fiberG: 7,
    ingredients: ['Cod fillets (7 oz)', 'Quinoa (1 cup cooked)', 'Green beans (1.5 cups)', 'Olive oil (1 tsp)'],
  },
  {
    id: 'home-d1',
    mode: 'home',
    slot: 'dinner',
    name: 'Wild Salmon + Basmati Rice & Zucchini',
    portion: '6 oz salmon, 1 cup basmati rice, 1.5 cups zucchini',
    calories: 545,
    proteinG: 42,
    carbsG: 46,
    fatG: 20,
    sodiumMg: 320,
    fiberG: 3,
    ingredients: ['Wild salmon fillet (6 oz)', 'Basmati rice (1 cup cooked)', 'Zucchini (1.5 cups)'],
  },
  {
    id: 'home-d2',
    mode: 'home',
    slot: 'dinner',
    name: 'Chicken Stir-Fry (Coconut Aminos) + White Rice',
    portion: '6 oz chicken breast, 1.5 cups veggies, 1 tbsp coconut aminos, 1 cup rice',
    calories: 490,
    proteinG: 50,
    carbsG: 52,
    fatG: 7,
    sodiumMg: 390,
    fiberG: 4,
    ingredients: ['Chicken breast (6 oz)', 'Bell peppers & snap peas (1.5 cups)', 'Coconut aminos (1 tbsp)', 'White rice (1 cup)'],
    tip: 'Coconut aminos cut stir-fry sodium by ~70% compared to regular soy sauce.',
  },
  {
    id: 'home-d3',
    mode: 'home',
    slot: 'dinner',
    name: 'Lean Turkey Meatballs + Chickpea Pasta & Marinara',
    portion: '5 oz turkey meatballs, 1.5 cups chickpea pasta, 1/2 cup low-Na marinara',
    calories: 515,
    proteinG: 46,
    carbsG: 48,
    fatG: 14,
    sodiumMg: 540,
    fiberG: 9,
    ingredients: ['93/7 ground turkey (5 oz)', 'Chickpea pasta (2 oz dry)', 'No-salt-added marinara (1/2 cup)'],
  },
  {
    id: 'home-d4',
    mode: 'home',
    slot: 'dinner',
    name: 'Pork Tenderloin + Baby Potatoes & Spinach',
    portion: '6 oz pork tenderloin, 200g baby potatoes, 2 cups wilted spinach',
    calories: 465,
    proteinG: 45,
    carbsG: 42,
    fatG: 11,
    sodiumMg: 320,
    fiberG: 5,
    ingredients: ['Pork tenderloin (6 oz)', 'Baby potatoes (200g)', 'Fresh spinach (2 cups)'],
  },
  {
    id: 'home-s1',
    mode: 'home',
    slot: 'snack',
    name: 'Greek Yogurt + Whey Mix + Berries',
    portion: '3/4 cup 0% Greek yogurt, 1/2 scoop whey, 1/2 cup berries',
    calories: 195,
    proteinG: 31,
    carbsG: 14,
    fatG: 1,
    sodiumMg: 95,
    fiberG: 3,
    ingredients: ['0% Plain Greek yogurt (3/4 cup)', 'Whey protein (1/2 scoop)', 'Berries (1/2 cup)'],
  },
  {
    id: 'home-s2',
    mode: 'home',
    slot: 'snack',
    name: 'Plain Rice Cakes + Cottage Cheese',
    portion: '2 unsalted rice cakes, 3/4 cup low-fat cottage cheese',
    calories: 215,
    proteinG: 21,
    carbsG: 21,
    fatG: 4,
    sodiumMg: 460,
    fiberG: 1,
    ingredients: ['Unsalted rice cakes (2)', 'Low-fat cottage cheese (3/4 cup)'],
  },
  {
    id: 'home-s3',
    mode: 'home',
    slot: 'snack',
    name: 'Evening Casein/Whey + PB Fit',
    portion: '1 scoop protein + 2 tbsp PB Fit in water',
    calories: 190,
    proteinG: 31,
    carbsG: 9,
    fatG: 3,
    sodiumMg: 200,
    fiberG: 2,
    ingredients: ['Protein powder (1 scoop)', 'Powdered peanut butter / PB Fit (2 tbsp)'],
  },
];

const SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export interface DailyMealPlan {
  mode: DiningMode;
  meals: Record<MealSlot, MealOption>;
  totals: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    sodiumMg: number;
    fiberG: number;
  };
  sodiumCompliant: boolean;
}

export function generateDailyMealPlan(
  mode: DiningMode,
  targets: DailyProtocolTargets,
  slotOffsets: Partial<Record<MealSlot, number>> = {},
): DailyMealPlan {
  const meals = {} as Record<MealSlot, MealOption>;

  const slotCalorieShare: Record<MealSlot, number> = {
    breakfast: 0.25,
    lunch: 0.32,
    dinner: 0.31,
    snack: 0.12,
  };

  for (const slot of SLOTS) {
    const candidates = MEAL_BANK.filter((m) => m.mode === mode && m.slot === slot);
    const desiredCal = targets.dailyCalories * slotCalorieShare[slot];

    // Sort candidates by calorie closeness + high-protein density so default picks fit user targets best
    const ranked = [...candidates].sort((a, b) => {
      const aScore = Math.abs(a.calories - desiredCal) - a.proteinG * 2;
      const bScore = Math.abs(b.calories - desiredCal) - b.proteinG * 2;
      return aScore - bScore;
    });

    const offset = slotOffsets[slot] ?? 0;
    const picked = ranked[((offset % ranked.length) + ranked.length) % ranked.length];
    meals[slot] = picked;
  }

  const allMeals = SLOTS.map((s) => meals[s]);
  const totals = allMeals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      proteinG: acc.proteinG + m.proteinG,
      carbsG: acc.carbsG + m.carbsG,
      fatG: acc.fatG + m.fatG,
      sodiumMg: acc.sodiumMg + m.sodiumMg,
      fiberG: acc.fiberG + m.fiberG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, sodiumMg: 0, fiberG: 0 },
  );

  return {
    mode,
    meals,
    totals,
    sodiumCompliant: totals.sodiumMg <= targets.sodiumCeilingMg,
  };
}

export function buildGroceryList(plan: DailyMealPlan): string[] {
  const seen = new Set<string>();
  const items: string[] = [];
  for (const slot of SLOTS) {
    for (const ing of plan.meals[slot].ingredients) {
      if (!seen.has(ing)) {
        seen.add(ing);
        items.push(ing);
      }
    }
  }
  return items;
}

export function formatGroceryListText(plan: DailyMealPlan): string {
  const modeInfo = DINING_MODE_LABELS[plan.mode];
  const items = buildGroceryList(plan);
  return [
    `PassTape — ${modeInfo.label} Daily Meal & Grocery List`,
    `Plan Totals: ${plan.totals.calories} kcal | ${plan.totals.proteinG}g P | ${plan.totals.sodiumMg} mg Na`,
    ``,
    ...SLOTS.map(
      (slot) =>
        `- ${slot.toUpperCase()}: ${plan.meals[slot].name} (${plan.meals[slot].calories} kcal, ${plan.meals[slot].proteinG}g P, ${plan.meals[slot].sodiumMg} mg Na)`,
    ),
    ``,
    `PX / Commissary Shopping List:`,
    ...items.map((item) => `[ ] ${item}`),
  ].join('\n');
}
