export type ArtistSearchResult = {
  id: number;
  name: string;
  imageUrl: string;
};

type DeezerArtist = {
  id: number;
  name: string;
  picture_medium?: string;
  picture_big?: string;
  picture_small?: string;
};

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim();

  if (!q || q.length < 2) {
    return Response.json({ artists: [] as ArtistSearchResult[] });
  }

  try {
    const res = await fetch(
      `https://api.deezer.com/search/artist?q=${encodeURIComponent(q)}&limit=6`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) {
      return Response.json({ artists: [] });
    }

    const data = (await res.json()) as { data?: DeezerArtist[] };
    const artists: ArtistSearchResult[] = (data.data ?? [])
      .map((a) => ({
        id: a.id,
        name: a.name,
        imageUrl: a.picture_medium || a.picture_big || a.picture_small || "",
      }))
      .filter((a) => a.imageUrl);

    return Response.json({ artists });
  } catch {
    return Response.json({ artists: [] });
  }
}
