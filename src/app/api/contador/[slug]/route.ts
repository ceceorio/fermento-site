import { NextRequest, NextResponse } from "next/server"
import {
  chaveValida,
  cookieOpcoes,
  ehRobo,
  nomeCookie,
  publicacaoComContador,
  registrar,
  respostaPublica,
  totalDe,
} from "@/lib/contador"

export const dynamic = "force-dynamic"

// GET: consulta. Público só vê o número a partir de 100.
// Com ?chave=<chave privada> mostra o número real a qualquer momento.
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!publicacaoComContador(slug)) return NextResponse.json({ erro: "não encontrado" }, { status: 404 })
  const total = await totalDe(slug)
  if (chaveValida(request.nextUrl.searchParams.get("chave"))) {
    return NextResponse.json({ total, publico: respostaPublica(total) }, { headers: { "Cache-Control": "no-store" } })
  }
  return NextResponse.json(respostaPublica(total), { headers: { "Cache-Control": "no-store" } })
}

// POST: registra o acesso da pessoa (uma vez por pessoa) e devolve a resposta pública.
export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!publicacaoComContador(slug)) return NextResponse.json({ erro: "não encontrado" }, { status: 404 })
  const cookie = nomeCookie(slug)
  const jaContada = request.cookies.has(cookie)
  if (ehRobo(request.headers.get("user-agent"))) {
    return NextResponse.json(respostaPublica(await totalDe(slug)))
  }
  const r = await registrar(slug, "leitura", jaContada)
  const res = NextResponse.json(respostaPublica(r.total), { headers: { "Cache-Control": "no-store" } })
  if (!jaContada) res.cookies.set(cookie, "1", cookieOpcoes)
  return res
}
