/** Two letters, or nothing. */
export const countryCode = (value: unknown) =>
  typeof value === "string" && /^[A-Z]{2}$/.test(value) ? value : undefined;

/**
 * PostHog cannot locate a cookieless visitor, so the site asks itself. Events
 * wait for the answer, hence the timeout: without one they go with no country.
 */
export async function lookUpCountry() {
  try {
    const response = await fetch("/api/country", {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    const { country } = await response.json();
    return countryCode(country);
  } catch {
    return undefined;
  }
}
