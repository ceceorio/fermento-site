import { NextRequest } from "next/server"
import { promises as fs } from "fs"
import path from "path"

export const dynamic = "force-dynamic"

// Gera a imagem de prévia (1200x630, JPEG leve) a partir de qualquer imagem de /public.
const cache = new Map<string, Buffer>()

export async function GET(request: NextRequest) {
  const src = request.nextUrl.searchParams.get("src") ?? ""
  const valido = src.startsWith("/") && !src.includes("..") && /\.(jpe?g|png|webp)$/i.test(src)
  if (!valido) return new Response("imagem inválida", { status: 400 })

  const caminho = path.join(process.cwd(), "public", decodeURIComponent(src))
  try {
    let jpeg = cache.get(src)
    if (!jpeg) {
      const original = await fs.readFile(caminho)
      const sharp = (await import("sharp")).default
      jpeg = await sharp(original)
        .resize(1200, 630, { fit: "cover", position: "attention" })
        .jpeg({ quality: 80, mozjpeg: true })
        .toBuffer()
      cache.set(src, jpeg)
    }
    return new Response(new Uint8Array(jpeg), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=604800" },
    })
  } catch {
    // sem sharp ou sem arquivo: entrega a imagem original
    return new Response(null, { status: 302, headers: { Location: src } })
  }
}
