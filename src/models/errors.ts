import { TaggedError } from "better-result";
import type { ZodError } from "zod";

export class NoMatchingRecipes extends TaggedError("NoMatchingRecipes")<
  Record<string, never>
>() {}
export class AllRecipiesShown extends TaggedError("AllRecipiesShown")<
  Record<string, never>
>() {}

export type ParsingOrigin = "request" | "response" | "storage";

export class ParsingFailure extends TaggedError("ParsingFailure")<{
  origin: ParsingOrigin;
  issues: ZodError["issues"];
}>() {}

export class ApiError extends TaggedError("ApiError")<{
  status: number;
  message: string;
}>() {}

export class NetworkError extends TaggedError("NetworkError")<{
  message: string;
}>() {}

export class InvalidJSON extends TaggedError("InvalidJSON")<{ message: string }>() {}

export class StorageWriteFailed extends TaggedError("StorageWriteFailed")<{
  key: string;
  cause: unknown;
}>() {}

export type AppError =
  | NoMatchingRecipes
  | AllRecipiesShown
  | ParsingFailure
  | ApiError
  | NetworkError
  | InvalidJSON
  | StorageWriteFailed;
