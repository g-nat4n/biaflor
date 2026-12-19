import { NextResponse } from "next/server";
import { getMediaFile } from "@/lib/cms";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const media = await getMediaFile(id);
    if (!media?.data_base64) {
      if (
        media?.url &&
        media.url.startsWith("/") &&
        !media.url.startsWith("//") &&
        !media.url.startsWith("/api/media/")
      ) {
        return NextResponse.redirect(new URL(media.url, _request.url));
      }
      return NextResponse.json({ error: "Foto não encontrada." }, { status: 404 });
    }

    const buffer = Buffer.from(media.data_base64, "base64");
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": media.content_type || "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[media/id]", error);
    return NextResponse.json({ error: "Falha ao carregar foto." }, { status: 500 });
  }
}
