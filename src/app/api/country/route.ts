import { countryCode } from "@/analytics/country";

// Only what Vercel derives from the address: no IP, no city and nothing stored.
export function GET(request: Request) {
  const country = countryCode(request.headers.get("x-vercel-ip-country"));

  return Response.json(
    { country: country ?? null },
    { headers: { "cache-control": "no-store" } },
  );
}
