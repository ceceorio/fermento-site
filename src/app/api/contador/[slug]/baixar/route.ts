import { NextRequest, NextResponse } from "next/server"
import { existsSync } from "fs"
import path from "path"
import { chaveDeContagem, cookieOpcoes, ehRobo, nomeCookie, publicacaoComContador, redirecionar, registrar } from "@/lib/contador"

export const dynamic = "force-dynamic"

// Link de download contado: conta a pessoa (uma vez) e entrega o arquivo.
// Usa o arquivo do próprio site se ele existir em /public; senão, o espelho no Google Drive.
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const pub = publicacaoComContador(slug)
  if (!pub) return redirecionar("/publicacoes")

  const local = pub.fileUrl && existsSync(path.join(process.cwd(), "public", pub.fileUrl))
  const destino = local ? pub.fileUrl! : pub.downloadMirror
  if (!destino) return redirecionar(`/publicacoes/${slug}`)

  const res = new NextResponse(null, { status: 302, headers: { Location: destino, "Cache-Control": "no-store" } })
  if (!ehRobo(request.headers.get("user-agent"))) {
    // quem baixa também conta como quem acessou o livro
    const cookie = nomeCookie(slug)
    const jaContada = request.cookies.has(cookie)
    await registrar(slug, "download", jaContada)
    if (!jaContada) res.cookies.set(cookie, "1", cookieOpcoes)
    // contador separado: pessoas que baixaram o ebook
    const chaveEbook = chaveDeContagem(slug, "ebook")
    const cookieEbook = nomeCookie(chaveEbook)
    const jaBaixou = request.cookies.has(cookieEbook)
    await registrar(chaveEbook, "download", jaBaixou)
    if (!jaBaixou) res.cookies.set(cookieEbook, "1", cookieOpcoes)
  }
  return res
}
