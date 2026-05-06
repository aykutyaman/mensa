import { describe, test, expect, vi, beforeEach } from "vitest";
import { z } from "zod";
import { apiClient, createApi } from "./create-api";
import { ParsingFailure, NetworkError, ApiError } from "../models/errors";

// -- Two text fixures: one with input schema, onether without
const apiWithInput = createApi({
  method: "get",
  input: z.string(),
  url: (s) => `/test/${s}`,
  output: z.object({ value: z.number() }),
});

const apiNoInput = createApi({
  method: "get",
  url: "/test",
  output: z.object({ value: z.number() }),
});

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("createApi", () => {
  // 1. Happy path
  test("returns OK with parsed data when network and schemas succeed", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { value: 42 } });

    const result = await apiNoInput();
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value).toEqual({ value: 42 });
    }
  });

  // 2. Input parsing fails
  test("returns ParsingFailure when input doesn't match input schema", async () => {
    const spy = vi.spyOn(apiClient, "get");

    const result = await apiWithInput(999 as unknown as string);
    expect(spy).not.toHaveBeenCalled();

    expect(result.isErr()).toBe(true);
    if (result.isErr() && ParsingFailure.is(result.error)) {
      expect(result.error.origin).toBe("request");
    }
  });

  // 3. Network error
  test("returns NetworkError when the request never reaches the server", async () => {
    const networkError = Object.assign(new Error("Network Error"), {
      isAxiosError: true,
    });
    vi.spyOn(apiClient, "get").mockRejectedValue(networkError);

    const result = await apiNoInput();

    expect(result.isErr()).toBe(true);

    if (result.isErr()) {
      expect(NetworkError.is(result.error)).toBe(true);
    }
  });

  // 4. Api Error
  test("returns ApiError when the server responds with the server responds with no 2xx status ", async () => {
    const networkError = Object.assign(new Error("Request failed with status code 404"), {
      isAxiosError: true,
      response: { status: 404 },
    });
    vi.spyOn(apiClient, "get").mockRejectedValue(networkError);

    const result = await apiNoInput();
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(ApiError.is(result.error)).toBe(true);
    }
  });

  // 5. Output parsing fails
  test("returns ParsingFailure when the output doesn't match the output schema", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { value: "42" } });

    const result = await apiNoInput();

    expect(result.isErr()).toBe(true);
    if (result.isErr() && ParsingFailure.is(result.error)) {
      expect(result.error.origin).toBe("response");
    }
  });
});
