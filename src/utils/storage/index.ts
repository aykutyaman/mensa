import { z } from "zod";
import { Result } from "better-result";
import {
  InvalidJSON,
  type AppError,
  ParsingFailure,
  type ParsingOrigin,
  StorageWriteFailed,
} from "../../models/errors";

// TODO: write unit test for the functions of this module
export const readStorageItem = <T extends z.ZodType>(
  key: string,
  schema: T,
  origin: ParsingOrigin,
  defaultValue: z.infer<T>,
): Result<z.infer<T>, AppError> => {
  const raw = Result.try(() => localStorage.getItem(key)).unwrapOr(null);

  if (raw === null) return Result.ok(defaultValue);

  return Result.try({
    try: () => JSON.parse(raw) as unknown,
    catch: () => new InvalidJSON({ message: `${key}: not a valid JSON` }),
  }).andThen((result) => {
    const parsed = schema.safeParse(result);
    if (parsed.success) {
      return Result.ok(parsed.data);
    } else {
      return Result.err(
        new ParsingFailure({
          issues: parsed.error.issues,
          origin,
        }),
      );
    }
  });
};

export const removeStorageItem = (key: string): Result<void, StorageWriteFailed> =>
  Result.try({
    try: () => localStorage.removeItem(key),
    catch: (cause) =>
      new StorageWriteFailed({
        cause,
        key,
      }),
  });

export const writeToStorage = <T>(
  key: string,
  value: T,
): Result<void, StorageWriteFailed> =>
  Result.try({
    try: () => localStorage.setItem(key, JSON.stringify(value)),
    catch: (cause) =>
      new StorageWriteFailed({
        cause,
        key,
      }),
  });
