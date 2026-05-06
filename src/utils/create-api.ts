import axios from "axios";
import type { z } from "zod";
import { Result } from "better-result";
import { ParsingFailure, NetworkError, ApiError, type AppError } from "../models/errors";

const apiUrl = import.meta.env.VITE_API_URL;

export const apiClient = axios.create({
  baseURL: apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

type ApiConfig<TInput extends z.ZodType, TOutput extends z.ZodType> = {
  method: "get";
  url: string | ((input: z.infer<TInput>) => string);
  input?: TInput;
  output: TOutput;
};

export const createApi = <TInput extends z.ZodType, TOutput extends z.ZodType>(
  config: ApiConfig<TInput, TOutput>,
) => {
  return async (input?: z.infer<TInput>): Promise<Result<z.infer<TOutput>, AppError>> => {
    // Input validation
    let validatedInput: z.infer<TInput> | undefined;
    if (config.input && input) {
      const result = config.input.safeParse(input);
      if (!result.success) {
        return Result.err(
          new ParsingFailure({
            origin: "request",
            issues: result.error.issues,
          }),
        );
      }
      validatedInput = result.data;
    }

    const url =
      typeof config.url === "function"
        ? config.url(validatedInput as z.infer<TInput>)
        : config.url;

    const fetched = await Result.tryPromise({
      try: () => apiClient.get(url),
      catch: (cause): ApiError | NetworkError => {
        if (axios.isAxiosError(cause)) {
          if (cause.response) {
            // server responded with non 2xx status
            return new ApiError({
              status: cause.response.status,
              message: cause.message,
            });
          } else {
            // request never reached the server (DNS, CORS, offline etc)
            return new NetworkError({
              message: cause.message,
            });
          }
        } else {
          // non-axios error -- defensive
          return new NetworkError({
            message: String(cause),
          });
        }
      },
    });

    if (fetched.isErr()) {
      return Result.err(fetched.error);
    }
    const response = fetched.value;

    const result = config.output.safeParse(response.data);
    if (!result.success) {
      return Result.err(
        new ParsingFailure({
          origin: "response",
          issues: result.error.issues,
        }),
      );
    }

    return Result.ok(result.data);
  };
};
