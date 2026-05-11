import { z } from "zod";

// --------------------- RAW (API Contract) -------------------
// Primitive Aliases
export const MealId = z.string();
export type MealId = z.infer<typeof MealId>;

export const IngredientName = z.string(); // "Chicken" | "Doner Meat" | "Egg White" | "Eggs" ... 917 possible entries
export type IngredientName = z.infer<typeof IngredientName>;

export const Area = z.string(); // Italian | Iranian etc.
export type Area = z.infer<typeof Area>;

const Country = z.string(); // Italy | Iran etc
type Country = z.infer<typeof Country>;

export const RawCuisine = z.object({
  strArea: Area,
  strCountry: Country,
});
export type RawCuisine = z.infer<typeof RawCuisine>;

export const RawIngredient = z.object({
  idIngredient: z.string(), // 1 | 2 ...
  strIngredient: IngredientName,
  strDescription: z.string().nullable(),
  strThumb: z.url().nullable(), //  "https://www.themealdb.com/images/ingredients/chicken.png",
  strType: z.string().nullable(), // "Drink" | "Fish" | "Legume" | "Sauce" ...
});
export type RawIngredient = z.infer<typeof RawIngredient>;

export const RawMeal = z.object({
  idMeal: MealId,
  strMeal: z.string(),
  strMealThumb: z.string(),
  strArea: Area.nullable(), // the endpoint returns some nullable raw meal (for i=eggs)
  strCountry: Country,
});

export type RawMeal = z.infer<typeof RawMeal>;

export const RawMealDetail = z.object({
  idMeal: MealId,
  strMeal: z.string(),
  strMealAlternate: z.string().nullable(),
  strCategory: z.string(),
  strArea: z.string(),
  strCountry: z.string(),
  strInstructions: z.string(),
  strMealThumb: z.string(),
  strTags: z.string().nullable(), // comma-separated, e.g. "Meat,Casserole"
  strYoutube: z.string().nullable(),
  // 20 flat ingredient columns + 20 flat measure columns:
  strIngredient1: z.string().nullable(),
  strMeasure1: z.string().nullable(),
  strIngredient2: z.string().nullable(),
  strMeasure2: z.string().nullable(),
  strIngredient3: z.string().nullable(),
  strMeasure3: z.string().nullable(),
  strIngredient4: z.string().nullable(),
  strMeasure4: z.string().nullable(),
  strIngredient5: z.string().nullable(),
  strMeasure5: z.string().nullable(),
  strIngredient6: z.string().nullable(),
  strMeasure6: z.string().nullable(),
  strIngredient7: z.string().nullable(),
  strMeasure7: z.string().nullable(),
  strIngredient8: z.string().nullable(),
  strMeasure8: z.string().nullable(),
  strIngredient9: z.string().nullable(),
  strMeasure9: z.string().nullable(),
  strIngredient10: z.string().nullable(),
  strMeasure10: z.string().nullable(),
  strIngredient11: z.string().nullable(),
  strMeasure11: z.string().nullable(),
  strIngredient12: z.string().nullable(),
  strMeasure12: z.string().nullable(),
  strIngredient13: z.string().nullable(),
  strMeasure13: z.string().nullable(),
  strIngredient14: z.string().nullable(),
  strMeasure14: z.string().nullable(),
  strIngredient15: z.string().nullable(),
  strMeasure15: z.string().nullable(),
  strIngredient16: z.string().nullable(),
  strMeasure16: z.string().nullable(),
  strIngredient17: z.string().nullable(),
  strMeasure17: z.string().nullable(),
  strIngredient18: z.string().nullable(),
  strMeasure18: z.string().nullable(),
  strIngredient19: z.string().nullable(),
  strMeasure19: z.string().nullable(),
  strIngredient20: z.string().nullable(),
  strMeasure20: z.string().nullable(),
  strSource: z.string().nullable(),
  strImageSource: z.string().nullable(),
  strCreativeCommonsConfirmed: z.string().nullable(),
  dateModified: z.string().nullable(),
});

export type RawMealDetail = z.infer<typeof RawMealDetail>;

//-------------------- DOMAIN (Clean Shapes) ------------------

export const Cuisine = z.object({
  area: Area,
  country: Country,
});
export type Cuisine = z.infer<typeof Cuisine>;

export const Ingredient = z.object({
  id: z.string(),
  name: IngredientName,
  description: z.string().nullable(),
  image: z.string().nullable(),
  type: z.string().nullable(),
});
export type Ingredient = z.infer<typeof Ingredient>;

export type Meal = {
  id: string;
  title: string;
  image: string;
  area: string | null;
  country: string;
};

export type MealDetail = {
  id: string;
  title: string;
  image: string;
  category: string;
  area: string;
  instructions: string;
  youtubeUrl: string | null;
  sourceUrl: string | null;
  tags: string[];
  ingredients: { name: string; measure: string }[];
  liked?: boolean;
};

export const HistoryEntry = z.object({
  mealId: MealId,
  title: z.string(),
  image: z.url(),
  timestamp: z.number(),
  inputs: z.object({ area: Area, ingredient: IngredientName }),
  liked: z.boolean(),
});
export type HistoryEntry = z.infer<typeof HistoryEntry>;

export const HistoryEntryDraft = HistoryEntry.omit({ timestamp: true });
export type HistoryEntryDraft = z.infer<typeof HistoryEntryDraft>;

export const History = z.array(HistoryEntry);
export type History = z.infer<typeof History>;

//------------------ ADAPTERS (raw -> domain) -----------------

export const adaptCuisine = (raw: RawCuisine): Cuisine => ({
  area: raw.strArea,
  country: raw.strCountry,
});

export const adaptIngredient = (raw: RawIngredient): Ingredient => ({
  id: raw.idIngredient,
  name: raw.strIngredient,
  description: raw.strDescription,
  image: raw.strThumb,
  type: raw.strType,
});

export const adaptMeal = (raw: RawMeal): Meal => ({
  id: raw.idMeal,
  title: raw.strMeal,
  image: raw.strMealThumb,
  area: raw.strArea,
  country: raw.strCountry,
});

export const adaptMealDetail = (raw: RawMealDetail): MealDetail => ({
  id: raw.idMeal,
  title: raw.strMeal,
  image: raw.strMealThumb,
  category: raw.strCategory,
  area: raw.strArea,
  instructions: raw.strInstructions,
  youtubeUrl: raw.strYoutube,
  sourceUrl: raw.strSource,
  tags:
    raw.strTags
      ?.split(",")
      .map((t) => t.trim())
      .filter(Boolean) ?? [],
  ingredients: Array.from({ length: 20 }, (_, i) => i + 1)
    .map((i) => ({
      name: (
        (raw[`strIngredient${i}` as keyof RawMealDetail] as string | null) ?? ""
      ).trim(),
      measure: (
        (raw[`strMeasure${i}` as keyof RawMealDetail] as string | null) ?? ""
      ).trim(),
    }))
    .filter((x) => x.name !== ""),
});

// ----------------Envelope Helpers ---------------------------
export const listOf = <T extends z.ZodType>(item: T) =>
  z.object({ meals: z.array(item) }).transform(({ meals }) => meals);

export const nullableListOf = <T extends z.ZodType>(item: T) =>
  z.object({ meals: z.array(item).nullable() }).transform(({ meals }) => meals ?? []);

export const singleton = <T extends z.ZodType>(item: T) =>
  z
    .object({ meals: z.array(item).nullable() })
    .transform(({ meals }) => meals?.[0] ?? null);

// --------------- COMPOSED SCHEMAS (raw + adapter) --------------

export const CuisineSchema = RawCuisine.transform(adaptCuisine);
export const IngredientSchema = RawIngredient.transform(adaptIngredient);
export const MealSchema = RawMeal.transform(adaptMeal);
export const MealDetailSchema = RawMealDetail.transform(adaptMealDetail);
