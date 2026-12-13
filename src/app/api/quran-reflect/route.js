// POST /api/quran-reflect: share your reflection on one ayah to QuranReflect, under your own Quran.com
// account. Only runs when you're signed in with Quran.com and ticked "Also post to QuranReflect".
// The reflection is your own words; Rufaqa adds only the ayah it belongs to.
import { NextResponse } from "next/server";
import { connection, userApi } from "@/lib/quranAuth";

const KEY = /^(\d{1,3}):(\d{1,3})$/;

export async function POST(request) {
  const { token, save } = await connection(request);
  if (!token) return save(NextResponse.json({ error: "not_connected" }, { status: 401 }));

  const { verseKey, body } = await request.json().catch(() => ({}));
  const m = KEY.exec(verseKey ?? "");
  const text = typeof body === "string" ? body.trim() : "";
  const chapterId = Number(m?.[1]);
  const verse = Number(m?.[2]);
  if (!m || chapterId < 1 || chapterId > 114 || verse < 1) {
    return save(NextResponse.json({ error: "Not an ayah" }, { status: 400 }));
  }
  if (text.length < 6 || text.length > 1000) {
    return save(NextResponse.json({ error: "too_short" }, { status: 400 }));
  }

  try {
    const data = await userApi(token, "/posts", {
      method: "POST",
      service: "quran-reflect",
      body: {
        post: {
          body: text,
          draft: false,
          references: [{ chapterId, from: verse, to: verse }],
          mentions: [],
        },
      },
    });
    return save(NextResponse.json({ ok: true, id: data.post?.id ?? null }));
  } catch (err) {
    console.error("QuranReflect post:", err.status, err.type, err.message);
    // Signed in before Rufaqa asked for the "post" permission: sign in again to allow it.
    const scope = err.status === 403 || err.type === "insufficient_scope";
    return save(NextResponse.json({ error: scope ? "scope" : "failed" }, { status: 502 }));
  }
}
