import { describe, expect, test } from "vitest";
import { adaptMealDetail } from "./domain";
import type { RawMealDetail } from "./domain";

const baseRaw: RawMealDetail = {
  idMeal: "52772",
  strMeal: "Teriyaki Chicken Casserole",
  strMealAlternate: null,
  strCategory: "Chicken",
  strArea: "Japanese",
  strCountry: "Japan",
  strInstructions: "Preheat oven...",
  strMealThumb: "https://img/52772.jpg",
  strTags: "Meat,Casserole",
  strYoutube: "https://youtube.com/x",
  strSource: "https://source.example/recipe",
  strImageSource: null,
  strCreativeCommonsConfirmed: null,
  dateModified: null,
  strIngredient1: "Soy Sauce",
  strMeasure1: "3/4 cup",
  strIngredient2: "Water",
  strMeasure2: "1/2 cup",
  strIngredient3: "",
  strMeasure3: "",
  strIngredient4: null,
  strMeasure4: null,
  strIngredient5: null,
  strMeasure5: null,
  strIngredient6: null,
  strMeasure6: null,
  strIngredient7: null,
  strMeasure7: null,
  strIngredient8: null,
  strMeasure8: null,
  strIngredient9: null,
  strMeasure9: null,
  strIngredient10: null,
  strMeasure10: null,
  strIngredient11: null,
  strMeasure11: null,
  strIngredient12: null,
  strMeasure12: null,
  strIngredient13: null,
  strMeasure13: null,
  strIngredient14: null,
  strMeasure14: null,
  strIngredient15: null,
  strMeasure15: null,
  strIngredient16: null,
  strMeasure16: null,
  strIngredient17: null,
  strMeasure17: null,
  strIngredient18: null,
  strMeasure18: null,
  strIngredient19: null,
  strMeasure19: null,
  strIngredient20: null,
  strMeasure20: null,
};

describe("adaptMealDetail", () => {
  test("maps id, title, image, area, category from raw keys", () => {
    const result = adaptMealDetail(baseRaw);
    expect(result.id).toBe("52772");
    expect(result.title).toBe("Teriyaki Chicken Casserole");
    expect(result.image).toBe("https://img/52772.jpg");
    expect(result.area).toBe("Japanese");
    expect(result.category).toBe("Chicken");
    expect(result.sourceUrl).toBe("https://source.example/recipe");
    expect(result.youtubeUrl).toBe("https://youtube.com/x");
  });

  test("flattens 20 ingredient/measure pairs, drops empty and null entries", () => {
    const result = adaptMealDetail(baseRaw);
    expect(result.ingredients).toEqual([
      { name: "Soy Sauce", measure: "3/4 cup" },
      { name: "Water", measure: "1/2 cup" },
    ]);
  });

  test("splits comma-separated tags, trims whitespace", () => {
    const result = adaptMealDetail({ ...baseRaw, strTags: "Meat, Casserole , Spicy" });
    expect(result.tags).toEqual(["Meat", "Casserole", "Spicy"]);
  });

  test("returns empty tags when strTags is null", () => {
    const result = adaptMealDetail({ ...baseRaw, strTags: null });
    expect(result.tags).toEqual([]);
  });
});
