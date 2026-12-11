/** Shared rejection for API service methods that are not connected yet. */
export function apiUnavailable(method: string): Promise<never> {
  return Promise.reject(
    new Error(
      `${method} is not available until the API is connected. Leave NEXT_PUBLIC_USE_MOCK unset to use local data.`,
    ),
  );
}
