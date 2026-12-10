// GET /api/quran-index: the list of surahs and juz (from the Quran Foundation API), for the browser.
import { getQuranIndex } from "@/lib/quran";

export async function GET() {
  const index = await getQuranIndex();
  return Response.json(index, { headers: { "Cache-Control": "public, max-age=86400" } });
}
