import { searchAddresses } from "@/lib/geocode";

export type AddressSearchResult = {
  id: string;
  label: string;
  lat: number;
  lng: number;
};

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim();

  if (!q || q.length < 2) {
    return Response.json({ addresses: [] as AddressSearchResult[] });
  }

  try {
    const addresses = await searchAddresses(q, 5);
    return Response.json({ addresses });
  } catch {
    return Response.json({ addresses: [] });
  }
}
