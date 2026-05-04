import axios from "axios";
import type { z } from "zod";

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
  return async (input?: z.infer<TInput>): Promise<z.infer<TOutput>> => {
    // Input validation
    let validatedInput: z.infer<TInput> | undefined;
    if (config.input && input) {
      const result = config.input.safeParse(input);
      if (!result.success) {
        console.log(result.error.issues);
        throw new Error("Invalid request data"); // TODO: handle with an AppError instead of generic Error
      }
      validatedInput = result.data;
    }

    const url =
      typeof config.url === "function"
        ? config.url(validatedInput as z.infer<TInput>)
        : config.url;

    const request = () => {
      switch (config.method) {
        case "get":
          return apiClient.get(url);
      }
    };

    // Output validation
    const res = await request();
    const result = config.output.safeParse(res.data);
    if (!result.success) {
      console.log(result.error.issues);
      throw new Error("Invalid response data"); // TODO: handle with an AppError instead of generic Error
    }
    return result.data;
  };
};
