import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { rejectCrossOrigin } from "@/lib/security";
import { addUploadedMedia } from "@/lib/cms";
import { readImageUpload } from "@/lib/uploads";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const blocked = rejectCrossOrigin(request);
    if (blocked) return blocked;
    await requireAdminApi();
    const form = await request.formData();
    const alt = String(form.get("alt") ?? "").trim();
    const files = form
      .getAll("files")
      .concat(form.getAll("file"))
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (!files.length) {
      return NextResponse.json(
        { error: "Selecione ao menos uma foto do celular ou do PC." },
        { status: 400 },
      );
    }

    const uploaded = [];
    for (const file of files) {
      const parsed = await readImageUpload(file);
      const media = await addUploadedMedia({
        id: parsed.id,
        alt: alt || file.name,
        contentType: parsed.contentType,
        dataBase64: parsed.dataBase64,
      });
      uploaded.push(media);
    }

    return NextResponse.json({ ok: true, media: uploaded });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }
    console.error("[admin/media/upload]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Falha ao enviar as fotos.",
      },
      { status: 500 },
    );
  }
}
