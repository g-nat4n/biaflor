import { randomUUID } from "crypto";

const ALLOWED = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_BYTES = 4.5 * 1024 * 1024; // ~4.5MB (limite típico serverless)

export function extensionFor(contentType: string) {
  switch (contentType) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    default:
      return "jpg";
  }
}

export async function readImageUpload(file: File) {
  if (!ALLOWED.has(file.type)) {
    throw new Error("Envie uma imagem JPG, PNG, WEBP ou GIF.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("A imagem deve ter no máximo 4,5 MB.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const id = randomUUID();
  const ext = extensionFor(file.type);
  const filename = `${id}.${ext}`;

  return {
    id,
    filename,
    contentType: file.type || "image/jpeg",
    dataBase64: buffer.toString("base64"),
    size: buffer.length,
  };
}
