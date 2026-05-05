import { TaggedError } from "better-result";

export class NoMatchingRecipes extends TaggedError("NoMatchingRecipes")<{}>() {}
export class AllRecipiesShown extends TaggedError("AllRecipiesShown")<{}>() {}

export type AppError = NoMatchingRecipes | AllRecipiesShown;
