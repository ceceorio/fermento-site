import { NextRequest, NextResponse } from "next/server"
import { createReadStream, promises as fs } from "fs"
import { Readable } from "stream"
import { arquivoPermitido, mimeDe, nomeAmigavel, publicacaoComAudio } from "@/lib/audiolivro"
import { chaveDeContagem, cookieOpcoes, ehRobo, nomeCookie, registrar } from "@/lib/contador"

export const dynamic = "force-dynamic"

// Entrega o áudio do disco do servidor, com suporte a Range (o player pula para qualquer ponto).
// ?baixar=1 força o download e conta a pessoa como ouvinte.
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string; arquivo: string }> }) {
  const { slug, arquivo: arq } = await params
  const arquivo = decodeURIComponent(arq)
  const pub = publicacaoComAudio(slug)
  if (!pub) return new NextResponse("não encontrado", { status: 404 })
  const ok = await arquivoPermitido(slug, arquivo)
  if (!ok) return new NextResponse("não encontrado", { status: 404 })

  let tamanho: number
  try {
    tamanho = (await fs.stat(ok.caminho)).size
  } catch {
    return new NextResponse("não encontrado", { status: 404 })
  }

  const baixar = request.nextUrl.searchParams.get("baixar") === "1"
  const headers = new Headers({
    "Content-Type": mimeDe(arquivo),
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=86400",
  })
  if (baixar) {
    const titulo = ok.capitulo ? `${pub.title} - ${ok.capitulo.id} - ${ok.capitulo.titulo}` : `${pub.title} - Audiolivro completo`
    const nome = nomeAmigavel(titulo, arquivo)
    headers.set("Content-Disposition", `attachment; filename="${nome}"; filename*=UTF-8''${encodeURIComponent(nome)}`)
  }

  let inicio = 0
  let fim = tamanho - 1
  let status = 200
  const range = request.headers.get("range")
  if (range && !baixar) {
    const m = /bytes=(\d*)-(\d*)/.exec(range)
    if (m) {
      if (m[1] === "" && m[2] !== "") {
        inicio = Math.max(0, tamanho - Number(m[2]))
      } else {
        inicio = Number(m[1] || 0)
        if (m[2] !== "") fim = Math.min(Number(m[2]), tamanho - 1)
      }
      if (inicio > fim || inicio >= tamanho) {
        return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${tamanho}` } })
      }
      status = 206
      headers.set("Content-Range", `bytes ${inicio}-${fim}/${tamanho}`)
    }
  }
  headers.set("Content-Length", String(fim - inicio + 1))

  const corpo = Readable.toWeb(createReadStream(ok.caminho, { start: inicio, end: fim })) as ReadableStream
  const res = new NextResponse(corpo, { status, headers })

  if (baixar && !ehRobo(request.headers.get("user-agent"))) {
    const chave = chaveDeContagem(slug, "audio")
    const cookie = nomeCookie(chave)
    const jaContada = request.cookies.has(cookie)
    await registrar(chave, "download", jaContada)
    if (!jaContada) res.cookies.set(cookie, "1", cookieOpcoes)
  }
  return res
}
