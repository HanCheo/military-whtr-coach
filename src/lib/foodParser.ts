export interface FoodDbItem {
  id: string;
  label: string;
  aliases: string[];
  unitLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  sodiumMg: number;
  waterOz?: number;
}

export interface LoggedFoodEntry {
  id: string;
  date: string;
  label: string;
  quantityText: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  sodiumMg: number;
  waterOz: number;
  highSodiumAlert: boolean;
  estimated?: boolean;
  createdAt: string;
}

// 80+ U.S. military DFAC, PX, commissary, and fast-food baseline entries (per standard serving)
export const FOOD_DATABASE: FoodDbItem[] = [
  // Hydration
  { id: 'water-16', label: 'Water (16 oz)', aliases: ['water', '16oz water', 'bottle water', 'bottled water', 'h2o'], unitLabel: '16 oz', calories: 0, proteinG: 0, carbsG: 0, fatG: 0, sodiumMg: 0, waterOz: 16 },
  { id: 'water-32', label: 'Canteen / Nalgene Water (32 oz)', aliases: ['nalgene', 'canteen', '32oz water', 'quart water'], unitLabel: '32 oz', calories: 0, proteinG: 0, carbsG: 0, fatG: 0, sodiumMg: 0, waterOz: 32 },
  { id: 'electrolyte', label: 'Liquid I.V. / Electrolyte Packet', aliases: ['liquid iv', 'electrolyte', 'lmnt', 'drip drop'], unitLabel: '1 packet', calories: 45, proteinG: 0, carbsG: 11, fatG: 0, sodiumMg: 500, waterOz: 16 },
  { id: 'gatorade', label: 'Gatorade / Powerade (20 oz)', aliases: ['gatorade', 'powerade', 'sports drink'], unitLabel: '20 oz', calories: 140, proteinG: 0, carbsG: 36, fatG: 0, sodiumMg: 270, waterOz: 20 },
  { id: 'black-coffee', label: 'Black Coffee / Americano', aliases: ['coffee', 'black coffee', 'americano', 'espresso'], unitLabel: '12 oz', calories: 5, proteinG: 0, carbsG: 0, fatG: 0, sodiumMg: 10, waterOz: 8 },
  { id: 'energy-zero', label: 'Zero-Sugar Energy Drink', aliases: ['monster ultra', 'celsius', 'reign', 'bang', 'ghost', 'energy drink'], unitLabel: '16 oz', calories: 10, proteinG: 0, carbsG: 2, fatG: 0, sodiumMg: 220, waterOz: 8 },
  { id: 'diet-soda', label: 'Diet Soda / Zero Soda', aliases: ['diet coke', 'coke zero', 'diet soda', 'zero soda'], unitLabel: '12 oz', calories: 0, proteinG: 0, carbsG: 0, fatG: 0, sodiumMg: 40, waterOz: 6 },
  { id: 'soda', label: 'Regular Soda (12 oz)', aliases: ['soda', 'coke', 'pepsi', 'sprite', 'mountain dew'], unitLabel: '12 oz', calories: 150, proteinG: 0, carbsG: 39, fatG: 0, sodiumMg: 45, waterOz: 4 },

  // Lean Proteins & DFAC Staples
  { id: 'chicken-breast', label: 'Grilled Chicken Breast (4 oz)', aliases: ['grilled chicken breast', 'chicken breast', 'dfac chicken', 'grilled chicken', 'chicken'], unitLabel: '4 oz', calories: 165, proteinG: 31, carbsG: 0, fatG: 3.5, sodiumMg: 210 },
  { id: 'chicken-thigh', label: 'Roasted Chicken Thigh (4 oz)', aliases: ['chicken thigh', 'thigh'], unitLabel: '4 oz', calories: 220, proteinG: 24, carbsG: 0, fatG: 13, sodiumMg: 280 },
  { id: 'rotisserie-chicken', label: 'Rotisserie Chicken Breast (4 oz)', aliases: ['rotisserie chicken', 'rotisserie'], unitLabel: '4 oz', calories: 175, proteinG: 29, carbsG: 0, fatG: 6, sodiumMg: 390 },
  { id: 'fried-chicken', label: 'Fried Chicken Breast / Tenders', aliases: ['fried chicken', 'chicken tenders', 'chicken strips', 'nuggets'], unitLabel: '1 serving', calories: 380, proteinG: 26, carbsG: 22, fatG: 21, sodiumMg: 890 },
  { id: 'turkey-breast', label: 'Deli / Roasted Turkey Breast (4 oz)', aliases: ['turkey breast', 'deli turkey', 'turkey'], unitLabel: '4 oz', calories: 135, proteinG: 25, carbsG: 2, fatG: 2, sodiumMg: 620 },
  { id: 'ground-turkey', label: 'Lean Ground Turkey 93/7 (4 oz)', aliases: ['ground turkey', 'turkey burger', 'turkey patty'], unitLabel: '4 oz', calories: 170, proteinG: 22, carbsG: 0, fatG: 9, sodiumMg: 140 },
  { id: 'sirloin-steak', label: 'Lean Sirloin Steak (4 oz)', aliases: ['sirloin', 'steak', 'beef', 'roast beef'], unitLabel: '4 oz', calories: 205, proteinG: 28, carbsG: 0, fatG: 9, sodiumMg: 190 },
  { id: 'ground-beef', label: 'Lean Ground Beef 90/10 (4 oz)', aliases: ['ground beef', 'hamburger patty', 'beef patty'], unitLabel: '4 oz', calories: 200, proteinG: 23, carbsG: 0, fatG: 11, sodiumMg: 150 },
  { id: 'pork-chop', label: 'Grilled Pork Chop / Tenderloin (4 oz)', aliases: ['pork chop', 'pork tenderloin', 'pork'], unitLabel: '4 oz', calories: 185, proteinG: 26, carbsG: 0, fatG: 8, sodiumMg: 210 },
  { id: 'salmon', label: 'Baked Salmon (4 oz)', aliases: ['salmon', 'salmon fillet', 'salmon pouch'], unitLabel: '4 oz', calories: 220, proteinG: 24, carbsG: 0, fatG: 13, sodiumMg: 160 },
  { id: 'tilapia', label: 'Baked Tilapia / Cod / White Fish (4 oz)', aliases: ['tilapia', 'cod', 'white fish', 'fish'], unitLabel: '4 oz', calories: 130, proteinG: 26, carbsG: 0, fatG: 2.5, sodiumMg: 150 },
  { id: 'tuna-pouch', label: 'Tuna Pouch / Can (2.6–3 oz)', aliases: ['tuna', 'tuna pouch', 'tuna can', 'starkist'], unitLabel: '1 pouch', calories: 85, proteinG: 19, carbsG: 0, fatG: 0.5, sodiumMg: 260 },
  { id: 'egg-whole', label: 'Whole Egg (Boiled / Scrambled)', aliases: ['egg', 'eggs', 'boiled egg', 'hard boiled egg', 'scrambled egg'], unitLabel: '1 egg', calories: 72, proteinG: 6, carbsG: 0.5, fatG: 5, sodiumMg: 70 },
  { id: 'egg-white', label: 'Egg White', aliases: ['egg white', 'egg whites', 'eggwhite'], unitLabel: '1 white', calories: 17, proteinG: 3.6, carbsG: 0.2, fatG: 0, sodiumMg: 55 },
  { id: 'turkey-sausage', label: 'Turkey Sausage Link / Patty', aliases: ['turkey sausage', 'sausage link', 'sausage patty'], unitLabel: '1 link', calories: 70, proteinG: 6, carbsG: 1, fatG: 4.5, sodiumMg: 220 },
  { id: 'bacon', label: 'Pork Bacon Slice', aliases: ['bacon'], unitLabel: '1 slice', calories: 45, proteinG: 3, carbsG: 0, fatG: 3.5, sodiumMg: 180 },
  { id: 'turkey-bacon', label: 'Turkey Bacon Slice', aliases: ['turkey bacon'], unitLabel: '1 slice', calories: 30, proteinG: 2.5, carbsG: 0, fatG: 2, sodiumMg: 140 },

  // Dairy & Protein Supplements
  { id: 'protein-shake', label: 'Whey / RTD Protein Shake', aliases: ['protein shake', 'whey shake', 'premier protein', 'muscle milk', 'shake'], unitLabel: '1 shake', calories: 160, proteinG: 30, carbsG: 4, fatG: 3, sodiumMg: 190, waterOz: 11 },
  { id: 'whey-scoop', label: 'Whey Protein Powder (1 scoop)', aliases: ['whey', 'protein powder', 'scoop whey', 'whey isolate'], unitLabel: '1 scoop', calories: 120, proteinG: 25, carbsG: 2, fatG: 1, sodiumMg: 120 },
  { id: 'fairlife-42', label: 'Fairlife Core Power 42g', aliases: ['core power', 'fairlife'], unitLabel: '1 bottle', calories: 230, proteinG: 42, carbsG: 8, fatG: 3.5, sodiumMg: 260, waterOz: 14 },
  { id: 'protein-bar', label: 'Protein Bar (Quest / Barebells)', aliases: ['protein bar', 'quest bar', 'barebells', 'clif builder'], unitLabel: '1 bar', calories: 200, proteinG: 20, carbsG: 20, fatG: 7, sodiumMg: 210 },
  { id: 'greek-yogurt', label: 'Plain Greek Yogurt (1 cup / cup)', aliases: ['greek yogurt', 'yogurt', 'oikos', 'chobani'], unitLabel: '1 cup', calories: 130, proteinG: 22, carbsG: 8, fatG: 0, sodiumMg: 80 },
  { id: 'cottage-cheese', label: 'Low-Fat Cottage Cheese (1/2 cup)', aliases: ['cottage cheese'], unitLabel: '1/2 cup', calories: 95, proteinG: 14, carbsG: 4, fatG: 2.5, sodiumMg: 340 },
  { id: 'string-cheese', label: 'Mozzarella String Cheese', aliases: ['string cheese', 'cheese stick', 'mozzarella'], unitLabel: '1 stick', calories: 80, proteinG: 7, carbsG: 1, fatG: 5, sodiumMg: 200 },
  { id: 'milk-skim', label: 'Milk (1% / Skim, 1 cup)', aliases: ['milk', 'skim milk'], unitLabel: '1 cup', calories: 105, proteinG: 8, carbsG: 12, fatG: 2.5, sodiumMg: 110, waterOz: 8 },
  { id: 'almond-milk', label: 'Unsweetened Almond Milk (1 cup)', aliases: ['almond milk'], unitLabel: '1 cup', calories: 35, proteinG: 1, carbsG: 1, fatG: 3, sodiumMg: 160, waterOz: 8 },

  // Grains, Starches & Fruit
  { id: 'white-rice', label: 'Steamed White / Jasmine Rice (1 cup)', aliases: ['white rice', 'jasmine rice', 'rice', 'rice cup', 'steamed rice'], unitLabel: '1 cup', calories: 205, proteinG: 4.3, carbsG: 45, fatG: 0.4, sodiumMg: 5 },
  { id: 'brown-rice', label: 'Steamed Brown Rice (1 cup)', aliases: ['brown rice'], unitLabel: '1 cup', calories: 215, proteinG: 5, carbsG: 45, fatG: 1.8, sodiumMg: 10 },
  { id: 'quinoa', label: 'Cooked Quinoa (1 cup)', aliases: ['quinoa'], unitLabel: '1 cup', calories: 222, proteinG: 8, carbsG: 39, fatG: 3.5, sodiumMg: 13 },
  { id: 'oatmeal', label: 'Oatmeal / Rolled Oats (1 cup cooked)', aliases: ['oatmeal', 'oats', 'instant oats'], unitLabel: '1 cup', calories: 160, proteinG: 6, carbsG: 28, fatG: 3, sodiumMg: 5 },
  { id: 'sweet-potato', label: 'Baked Sweet Potato (1 medium)', aliases: ['sweet potato', 'yam'], unitLabel: '1 medium', calories: 130, proteinG: 3, carbsG: 30, fatG: 0.2, sodiumMg: 45 },
  { id: 'baked-potato', label: 'Baked Russet Potato (1 medium)', aliases: ['baked potato', 'potato', 'mashed potato'], unitLabel: '1 medium', calories: 160, proteinG: 4, carbsG: 37, fatG: 0.2, sodiumMg: 20 },
  { id: 'pasta', label: 'Cooked Pasta (1 cup)', aliases: ['pasta', 'spaghetti', 'macaroni', 'noodles'], unitLabel: '1 cup', calories: 210, proteinG: 7, carbsG: 42, fatG: 1.2, sodiumMg: 15 },
  { id: 'bread-slice', label: 'Whole-Wheat Bread (1 slice)', aliases: ['bread', 'toast', 'wheat bread', 'slice bread'], unitLabel: '1 slice', calories: 85, proteinG: 4, carbsG: 15, fatG: 1, sodiumMg: 140 },
  { id: 'english-muffin', label: 'Whole-Wheat English Muffin', aliases: ['english muffin'], unitLabel: '1 muffin', calories: 130, proteinG: 5, carbsG: 26, fatG: 1, sodiumMg: 210 },
  { id: 'bagel', label: 'Plain Bagel', aliases: ['bagel'], unitLabel: '1 bagel', calories: 270, proteinG: 10, carbsG: 53, fatG: 1.5, sodiumMg: 430 },
  { id: 'tortilla', label: 'Flour / High-Fiber Tortilla Wrap', aliases: ['tortilla', 'wrap'], unitLabel: '1 wrap', calories: 110, proteinG: 5, carbsG: 18, fatG: 2.5, sodiumMg: 240 },
  { id: 'rice-cake', label: 'Unsalted Rice Cake', aliases: ['rice cake', 'rice cakes'], unitLabel: '1 cake', calories: 35, proteinG: 0.7, carbsG: 7.5, fatG: 0.3, sodiumMg: 15 },
  { id: 'banana', label: 'Banana (1 medium)', aliases: ['banana'], unitLabel: '1 medium', calories: 105, proteinG: 1.3, carbsG: 27, fatG: 0.4, sodiumMg: 1 },
  { id: 'apple', label: 'Apple (1 medium)', aliases: ['apple'], unitLabel: '1 medium', calories: 95, proteinG: 0.5, carbsG: 25, fatG: 0.3, sodiumMg: 2 },
  { id: 'berries', label: 'Mixed Berries / Blueberries (1 cup)', aliases: ['berries', 'blueberries', 'strawberries'], unitLabel: '1 cup', calories: 80, proteinG: 1, carbsG: 19, fatG: 0.5, sodiumMg: 2 },
  { id: 'orange', label: 'Orange (1 medium)', aliases: ['orange'], unitLabel: '1 medium', calories: 65, proteinG: 1.3, carbsG: 16, fatG: 0.2, sodiumMg: 0 },

  // Vegetables, Beans & Fats
  { id: 'broccoli', label: 'Steamed Broccoli (1 cup)', aliases: ['broccoli'], unitLabel: '1 cup', calories: 50, proteinG: 3.5, carbsG: 10, fatG: 0.4, sodiumMg: 45 },
  { id: 'green-beans', label: 'Steamed Green Beans (1 cup)', aliases: ['green beans'], unitLabel: '1 cup', calories: 40, proteinG: 2, carbsG: 9, fatG: 0.2, sodiumMg: 15 },
  { id: 'asparagus', label: 'Asparagus (1 cup)', aliases: ['asparagus'], unitLabel: '1 cup', calories: 35, proteinG: 3, carbsG: 6, fatG: 0.2, sodiumMg: 10 },
  { id: 'salad-greens', label: 'Side Salad Greens (2 cups, light)', aliases: ['salad', 'greens', 'spinach', 'mixed greens', 'lettuce'], unitLabel: '2 cups', calories: 35, proteinG: 2, carbsG: 6, fatG: 0.3, sodiumMg: 45 },
  { id: 'veggies', label: 'Steamed Mixed Vegetables (1 cup)', aliases: ['veggies', 'vegetables', 'mixed veggies', 'carrots', 'zucchini', 'corn'], unitLabel: '1 cup', calories: 65, proteinG: 2.5, carbsG: 13, fatG: 0.5, sodiumMg: 65 },
  { id: 'black-beans', label: 'Black Beans (1/2 cup)', aliases: ['black beans', 'beans'], unitLabel: '1/2 cup', calories: 115, proteinG: 7.5, carbsG: 20, fatG: 0.5, sodiumMg: 210 },
  { id: 'avocado', label: 'Avocado (1/2 fruit)', aliases: ['avocado'], unitLabel: '1/2 avocado', calories: 120, proteinG: 1.5, carbsG: 6, fatG: 11, sodiumMg: 5 },
  { id: 'peanut-butter', label: 'Peanut Butter (1 tbsp)', aliases: ['peanut butter', 'pb', 'almond butter'], unitLabel: '1 tbsp', calories: 95, proteinG: 4, carbsG: 3, fatG: 8, sodiumMg: 75 },
  { id: 'almonds', label: 'Almonds / Mixed Nuts (1 oz)', aliases: ['almonds', 'nuts', 'walnuts', 'peanuts'], unitLabel: '1 oz', calories: 165, proteinG: 6, carbsG: 6, fatG: 14, sodiumMg: 10 },
  { id: 'olive-oil', label: 'Olive Oil / Dressing (1 tbsp)', aliases: ['olive oil', 'dressing', 'vinaigrette', 'butter'], unitLabel: '1 tbsp', calories: 115, proteinG: 0, carbsG: 0, fatG: 13, sodiumMg: 85 },

  // PX / Fast-Food / High-Sodium Alert Items
  { id: 'ramen', label: 'Cup Noodles / Instant Ramen (High Na)', aliases: ['ramen', 'cup noodles', 'instant noodles', 'high-sodium alert', 'high sodium'], unitLabel: '1 cup', calories: 380, proteinG: 8, carbsG: 54, fatG: 14, sodiumMg: 1420 },
  { id: 'mre', label: 'Full MRE Entree + Sides', aliases: ['mre', 'ration'], unitLabel: '1 MRE', calories: 1250, proteinG: 40, carbsG: 165, fatG: 46, sodiumMg: 1950 },
  { id: 'beef-jerky', label: 'Beef Jerky (2 oz bag)', aliases: ['beef jerky', 'jerky'], unitLabel: '2 oz', calories: 160, proteinG: 22, carbsG: 6, fatG: 3, sodiumMg: 1020 },
  { id: 'pizza-slice', label: 'Pepperoni Pizza (2 slices)', aliases: ['pizza', 'pepperoni pizza', 'pizza slice'], unitLabel: '2 slices', calories: 580, proteinG: 24, carbsG: 64, fatG: 24, sodiumMg: 1280 },
  { id: 'cheeseburger', label: 'Fast-Food Cheeseburger / Double', aliases: ['cheeseburger', 'burger', 'whopper', 'big mac'], unitLabel: '1 burger', calories: 540, proteinG: 28, carbsG: 42, fatG: 28, sodiumMg: 1090 },
  { id: 'chickfila', label: 'Chicken Sandwich (Fast Food)', aliases: ['chicken sandwich', 'chick-fil-a', 'chick fil a', 'popeyes'], unitLabel: '1 sandwich', calories: 440, proteinG: 28, carbsG: 41, fatG: 19, sodiumMg: 1350 },
  { id: 'burrito-bowl', label: 'Chicken Burrito Bowl (Qdoba/Chipotle)', aliases: ['burrito bowl', 'chipotle', 'qdoba', 'taco bowl'], unitLabel: '1 bowl', calories: 670, proteinG: 44, carbsG: 68, fatG: 24, sodiumMg: 1480 },
  { id: 'burrito', label: 'Fast-Food Breakfast / Bean Burrito', aliases: ['burrito', 'breakfast burrito'], unitLabel: '1 burrito', calories: 580, proteinG: 24, carbsG: 58, fatG: 26, sodiumMg: 1220 },
  { id: 'subway-turkey', label: '6-Inch Turkey Sub', aliases: ['subway', 'sub', 'turkey sub', 'sandwich'], unitLabel: '6-inch', calories: 320, proteinG: 21, carbsG: 44, fatG: 5, sodiumMg: 860 },
  { id: 'teriyaki-bowl', label: 'Panda / PX Teriyaki Chicken Bowl', aliases: ['teriyaki chicken', 'teriyaki', 'panda express', 'orange chicken'], unitLabel: '1 bowl', calories: 650, proteinG: 36, carbsG: 78, fatG: 20, sodiumMg: 1440 },
  { id: 'fries', label: 'Medium French Fries', aliases: ['fries', 'french fries', 'tater tots'], unitLabel: '1 medium', calories: 340, proteinG: 4, carbsG: 44, fatG: 16, sodiumMg: 410 },
  { id: 'wings', label: 'Buffalo Wings (8 pcs)', aliases: ['wings', 'buffalo wings', 'hot wings'], unitLabel: '8 wings', calories: 640, proteinG: 48, carbsG: 10, fatG: 44, sodiumMg: 1580 },
  { id: 'hot-dog', label: 'Hot Dog / Tornados (PX Roller)', aliases: ['hot dog', 'tornado', 'taquito', 'roller'], unitLabel: '1 item', calories: 290, proteinG: 11, carbsG: 24, fatG: 17, sodiumMg: 780 },
  { id: 'frozen-meal', label: 'Frozen Boxed Entree (Stouffers / Banquet)', aliases: ['frozen meal', 'tv dinner', 'hot pocket'], unitLabel: '1 entree', calories: 380, proteinG: 18, carbsG: 44, fatG: 14, sodiumMg: 940 },
  { id: 'canned-soup', label: 'Canned Chicken Noodle / Chunky Soup', aliases: ['soup', 'canned soup', 'chili'], unitLabel: '1 can', calories: 260, proteinG: 15, carbsG: 30, fatG: 8, sodiumMg: 1380 },
  { id: 'chips', label: 'Potato Chips / Doritos (Grab Bag)', aliases: ['chips', 'doritos', 'cheetos', 'lays'], unitLabel: '1 bag', calories: 240, proteinG: 3, carbsG: 25, fatG: 14, sodiumMg: 290 },
  { id: 'pickle', label: 'Dill Pickle Spear / Whole', aliases: ['pickle'], unitLabel: '1 pickle', calories: 15, proteinG: 0, carbsG: 3, fatG: 0, sodiumMg: 790 },
  { id: 'soy-sauce', label: 'Soy Sauce (1 tbsp)', aliases: ['soy sauce'], unitLabel: '1 tbsp', calories: 10, proteinG: 1, carbsG: 1, fatG: 0, sodiumMg: 920 },
  { id: 'hot-sauce', label: 'Hot Sauce (1 tbsp)', aliases: ['hot sauce', 'tabasco', 'franks'], unitLabel: '1 tbsp', calories: 0, proteinG: 0, carbsG: 0, fatG: 0, sodiumMg: 210 },
  { id: 'ranch', label: 'Ranch Dressing (2 tbsp)', aliases: ['ranch'], unitLabel: '2 tbsp', calories: 140, proteinG: 0, carbsG: 2, fatG: 15, sodiumMg: 290 },
  { id: 'sushi-roll', label: 'Grocery California / Spicy Tuna Roll', aliases: ['sushi', 'sushi roll', 'spicy tuna'], unitLabel: '1 roll', calories: 340, proteinG: 14, carbsG: 50, fatG: 9, sodiumMg: 760 },
  { id: 'granola-bar', label: 'Oat / Granola Bar', aliases: ['granola bar', 'nature valley'], unitLabel: '1 bar', calories: 190, proteinG: 4, carbsG: 29, fatG: 7, sodiumMg: 160 },
  { id: 'trail-mix', label: 'Trail Mix (1/3 cup)', aliases: ['trail mix'], unitLabel: '1/3 cup', calories: 210, proteinG: 6, carbsG: 20, fatG: 13, sodiumMg: 110 },
  { id: 'mac-cheese', label: 'DFAC Mac & Cheese (1 cup)', aliases: ['mac and cheese', 'mac & cheese'], unitLabel: '1 cup', calories: 370, proteinG: 14, carbsG: 40, fatG: 17, sodiumMg: 840 },
  { id: 'biscuit-gravy', label: 'DFAC Biscuit & Sausage Gravy', aliases: ['biscuit', 'gravy', 'biscuits and gravy'], unitLabel: '1 serving', calories: 490, proteinG: 13, carbsG: 44, fatG: 29, sodiumMg: 1190 },
  { id: 'pancakes', label: 'DFAC Pancakes (2 medium + syrup)', aliases: ['pancake', 'pancakes', 'waffle'], unitLabel: '2 pancakes', calories: 390, proteinG: 9, carbsG: 68, fatG: 9, sodiumMg: 680 },
];

export interface QuickAddChip {
  id: string;
  label: string;
  parseText: string;
  tone?: 'default' | 'water' | 'warn';
}

export const QUICK_ADD_CHIPS: QuickAddChip[] = [
  { id: 'chip-water', label: '+16oz Water', parseText: '16oz water', tone: 'water' },
  { id: 'chip-chicken', label: '+DFAC Chicken', parseText: '1 grilled chicken breast', tone: 'default' },
  { id: 'chip-shake', label: '+Protein Shake', parseText: '1 protein shake', tone: 'default' },
  { id: 'chip-eggs', label: '+Egg Whites', parseText: '4 egg whites', tone: 'default' },
  { id: 'chip-sodium', label: '+High-Sodium Alert', parseText: '1 ramen cup (High-Na)', tone: 'warn' },
];

function parseQuantity(chunk: string): { qty: number; cleaned: string } {
  const lower = chunk.toLowerCase().trim();
  const wordNums: Record<string, number> = {
    half: 0.5,
    a: 1,
    an: 1,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    double: 2,
  };

  // Handle "16oz water" or "32 oz water" specially
  const ozWaterMatch = lower.match(/^(\d+(?:\.\d+)?)\s*oz\s+(?:of\s+)?water\b/);
  if (ozWaterMatch) {
    const oz = Number(ozWaterMatch[1]);
    return { qty: Math.max(0.25, oz / 16), cleaned: '16oz water' };
  }

  // Handle "2 grilled chicken breasts", "1.5 cups rice", "4 egg whites"
  const numMatch = lower.match(/^(\d+(?:\.\d+)?|\d+\s*\/\s*\d+)\s*(?:x\s*)?(.*)$/);
  if (numMatch) {
    const rawNum = numMatch[1].replace(/\s+/g, '');
    let qty = 1;
    if (rawNum.includes('/')) {
      const [num, den] = rawNum.split('/').map(Number);
      qty = den > 0 ? num / den : 1;
    } else {
      qty = Number(rawNum) || 1;
    }
    return { qty: Math.min(20, Math.max(0.25, qty)), cleaned: numMatch[2].trim() };
  }

  for (const [word, val] of Object.entries(wordNums)) {
    if (lower.startsWith(`${word} `)) {
      return { qty: val, cleaned: lower.slice(word.length + 1).trim() };
    }
  }

  return { qty: 1, cleaned: lower };
}

function stripUnitPrefix(text: string): { text: string; ozScale?: number } {
  const ozMatch = text.match(/^(\d+(?:\.\d+)?)\s*oz\b\s*(.*)$/);
  if (ozMatch) {
    const oz = Number(ozMatch[1]);
    return { text: ozMatch[2].trim(), ozScale: oz };
  }

  const unitStripped = text
    .replace(/^(cups?|scoops?|cans?|pouch(?:es)?|slices?|bottles?|tbsp|tsp|serving|servings|pieces?|pcs|of)\b\s*/i, '')
    .trim();
  return { text: unitStripped || text };
}

function findBestFoodMatch(query: string): FoodDbItem | null {
  const normalized = query.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!normalized) return null;

  let best: { item: FoodDbItem; score: number } | null = null;
  for (const item of FOOD_DATABASE) {
    let itemScore = 0;
    for (const alias of item.aliases) {
      if (normalized === alias) {
        itemScore = Math.max(itemScore, 100 + alias.length);
      } else if (normalized.includes(alias)) {
        itemScore = Math.max(itemScore, 60 + alias.length);
      } else if (alias.includes(normalized) && normalized.length >= 4) {
        itemScore = Math.max(itemScore, 35 + normalized.length);
      }
    }
    if (itemScore > 0 && (!best || itemScore > best.score)) {
      best = { item, score: itemScore };
    }
  }
  return best?.item ?? null;
}

export function parseFoodInput(rawText: string, date: string): LoggedFoodEntry[] {
  const chunks = rawText
    .split(/[\n,;+]+|\band\b/gi)
    .map((c) => c.trim())
    .filter(Boolean);

  const nowIso = new Date().toISOString();
  return chunks.map((chunk, idx) => {
    const { qty, cleaned } = parseQuantity(chunk);
    const { text: stripped } = stripUnitPrefix(cleaned);
    const match = findBestFoodMatch(stripped) ?? findBestFoodMatch(cleaned);

    if (match) {
      // Scale oz-based meat entries naturally when user writes "8 oz chicken"
      let factor = qty;
      const inlineOz = chunk.match(/(\d+(?:\.\d+)?)\s*oz\b/i);
      if (inlineOz && match.unitLabel === '4 oz') {
        factor = Number(inlineOz[1]) / 4;
      }

      const calories = Math.round(match.calories * factor);
      const proteinG = Math.round(match.proteinG * factor);
      const carbsG = Math.round(match.carbsG * factor);
      const fatG = Math.round(match.fatG * factor);
      const sodiumMg = Math.round(match.sodiumMg * factor);
      const waterOz = Math.round((match.waterOz ?? 0) * factor);

      return {
        id: `${date}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        date,
        label: match.label,
        quantityText: chunk,
        calories,
        proteinG,
        carbsG,
        fatG,
        sodiumMg,
        waterOz,
        highSodiumAlert: sodiumMg >= 650,
        createdAt: nowIso,
      };
    }

    // Fallback estimate so unknown items are still tracked transparently
    const fallbackCal = Math.round(220 * qty);
    const fallbackNa = Math.round(350 * qty);
    return {
      id: `${date}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      date,
      label: chunk,
      quantityText: chunk,
      calories: fallbackCal,
      proteinG: Math.round(12 * qty),
      carbsG: Math.round(24 * qty),
      fatG: Math.round(8 * qty),
      sodiumMg: fallbackNa,
      waterOz: 0,
      highSodiumAlert: fallbackNa >= 650,
      estimated: true,
      createdAt: nowIso,
    };
  });
}

export async function parseFoodWithOptionalAi(
  rawText: string,
  date: string,
): Promise<LoggedFoodEntry[]> {
  const endpoint = import.meta.env.VITE_FOOD_AI_ENDPOINT?.trim();
  if (!endpoint) {
    return parseFoodInput(rawText, date);
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: rawText, date }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { items?: LoggedFoodEntry[] };
    if (Array.isArray(data.items) && data.items.length > 0) {
      return data.items;
    }
  } catch {
    // Seamless offline zero-cost fallback
  }

  return parseFoodInput(rawText, date);
}
