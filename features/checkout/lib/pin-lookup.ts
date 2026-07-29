/**
 * Indian PIN → city/state lookup.
 *
 * Progressive enhancement only: a miss reveals the fields. Never blocks
 * checkout. District is used as city when present (matches how Indians
 * typically write shipping addresses).
 */
export type PinLookupResult = {
  city: string;
  state: string;
};

type PostalApiOffice = {
  District?: string | null;
  Block?: string | null;
  State?: string | null;
  Name?: string | null;
};

type PostalApiResponse = Array<{
  Status?: string;
  PostOffice?: PostalApiOffice[] | null;
}>;

export async function lookupIndianPin(
  pin: string,
): Promise<PinLookupResult | null> {
  if (!/^\d{6}$/.test(pin)) return null;

  try {
    const response = await fetch(
      `https://api.postalpincode.in/pincode/${pin}`,
      { next: { revalidate: 60 * 60 * 24 * 30 } },
    );
    if (!response.ok) return null;
    const payload = (await response.json()) as PostalApiResponse;
    const entry = payload[0];
    if (!entry || entry.Status !== "Success" || !entry.PostOffice?.length) {
      return null;
    }
    const office = entry.PostOffice[0];
    if (!office) return null;
    const city =
      office.District?.trim() ||
      office.Block?.trim() ||
      office.Name?.trim() ||
      "";
    const state = office.State?.trim() || "";
    if (!city || !state) return null;
    return { city, state };
  } catch {
    return null;
  }
}
