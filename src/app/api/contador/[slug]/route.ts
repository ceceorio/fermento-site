import { NextRequest, NextResponse } from "next/server"
import {
  chaveDeContagem,
  chaveValida,
  cookieOpcoes,
  ehRobo,
  nomeCookie,
  publicacaoComContador,
  registrar,
  respostaPublica,
  tipoDaUrl,
  totalDe,
} from "@/lib/contador"

export const dynamic = "force-dynamic"

// GET: consulta. Público só vê o número a partir de 100.
// Com ?chave=<chave privada> mostra o número real a qualquer momento.
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!publicacaoComContador(slug)) return NextResponse.json({ erro: "não encontrado" }, { status: 404 })
  const tipo = tipoDaUrl(request.nextUrl.searchParams.get("tipo"))
  const total = await totalDe(chaveDeContagem(slug, tipo))
  if (chaveValida(request.nextUrl.searchParams.get("chave"))) {
    const leitores = await totalDe(chaveDeContagem(slug, "leitura"))
    const baixaramEbook = await totalDe(chaveDeContagem(slug, "ebook"))
    const ouvintes = await totalDe(chaveDeContagem(slug, "audio"))
    return NextResponse.json({ total, acessaram: leitores, baixaramEbook, ouviramOuBaixaramAudio: ouvintes, publico: respostaPublica(total) }, { headers: { "Cache-Control": "no-store" } })
  }
  return NextResponse.json(respostaPublica(total), { headers: { "Cache-Control": "no-store" } })
}

// POST: registra o acesso da pessoa (uma vez por pessoa) e devolve a resposta pública.
export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!publicacaoComContador(slug)) return NextResponse.json({ erro: "não encontrado" }, { status: 404 })
  const tipo = tipoDaUrl(request.nextUrl.searchParams.get("tipo"))
  // download do ebook só é contado pela rota de download, nunca por aqui
  if (tipo === "ebook") return NextResponse.json({ erro: "use o link de download" }, { status: 400 })
  const chave = chaveDeContagem(slug, tipo)
  const cookie = nomeCookie(chave)
  const jaContada = request.cookies.has(cookie)
  if (ehRobo(request.headers.get("user-agent"))) {
    return NextResponse.json(respostaPublica(await totalDe(chave)))
  }
  const r = await registrar(chave, "leitura", jaContada)
  const res = NextResponse.json(respostaPublica(r.total), { headers: { "Cache-Control": "no-store" } })
  if (!jaContada) res.cookies.set(cookie, "1", cookieOpcoes)
  return res
}
