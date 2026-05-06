import { TaggedError } from "better-result";
import type { ZodError } from "zod";

export class NoMatchingRecipes extends TaggedError("NoMatchingRecipes")<Record<string, never>>() {}
export class AllRecipiesShown extends TaggedError("AllRecipiesShown")<Record<string, never>>() {}

export class ParsingFailure extends TaggedError("ParsingFailure")<{
  origin: "request" | "response";
  issues: ZodError["issues"];
}>() {}

export class ApiError extends TaggedError("ApiError")<{
  status: number;
  message: string;
}>() {}

export class NetworkError extends TaggedError("NetworkError")<{
  message: string;
}>() {}

export type AppError =
  | NoMatchingRecipes
  | AllRecipiesShown
  | ParsingFailure
  | ApiError
  | NetworkError;
