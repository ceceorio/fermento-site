import { NextRequest, NextResponse } from "next/server"
import { lerManifest, publicacaoComAudio } from "@/lib/audiolivro"

export const dynamic = "force-dynamic"

// Lista pública de capítulos do audiolivro (404 enquanto o áudio não estiver no servidor).
export async function GET(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!publicacaoComAudio(slug)) return NextResponse.json({ erro: "não encontrado" }, { status: 404 })
  const m = await lerManifest(slug)
  if (!m) return NextResponse.json({ erro: "audiolivro ainda não disponível" }, { status: 404, headers: { "Cache-Control": "no-store" } })
  const base = `/api/audio/${slug}/arquivo`
  return NextResponse.json(
    {
      isbn: m.isbn ?? null,
      narracao: m.narracao ?? null,
      creditos: m.creditos ?? [],
      capitulos: m.capitulos.map((c) => ({
        id: c.id,
        titulo: c.titulo,
        duracao: c.duracao,
        bytes: c.bytes,
        url: `${base}/${encodeURIComponent(c.arquivo)}`,
        download: `${base}/${encodeURIComponent(c.arquivo)}?baixar=1`,
      })),
      completo: m.completo
        ? { bytes: m.completo.bytes, duracao: m.completo.duracao, download: `${base}/${encodeURIComponent(m.completo.arquivo)}?baixar=1` }
        : null,
    },
    { headers: { "Cache-Control": "no-store" } }
  )
}
