/**
 * Local services are the default so the app runs before the API exists.
 * Set NEXT_PUBLIC_USE_MOCK=false to construct the API implementations instead.
 * Read the variable directly so Next.js can inline it in the client bundle.
 */
export function localServicesEnabled(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK !== "false";
}
