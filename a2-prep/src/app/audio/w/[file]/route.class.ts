// Recordings of class words, only in the full edition. All others are plain files in public/audio.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function GET(_: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  if (!/^class-[\p{L}\p{N}_-]+\.mp3$/u.test(file)) return new Response(null, { status: 404 });
  try {
    return new Response(await readFile(join(process.cwd(), "class-audio", file)), { headers: { "content-type": "audio/mpeg" } });
  } catch {
    return new Response(null, { status: 404 });
  }
}
