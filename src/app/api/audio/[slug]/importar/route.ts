import { NextRequest, NextResponse } from "next/server"
import { chaveValida } from "@/lib/contador"
import {
  espacoLivre,
  estadoImportacao,
  iniciarImportacao,
  lerManifest,
  publicacaoComAudio,
  validarPedido,
  type PedidoImportacao,
} from "@/lib/audiolivro"

export const dynamic = "force-dynamic"

// Rota privada (precisa da chave): o servidor baixa os capítulos de links do Drive
// e guarda no próprio disco. GET mostra o andamento e o espaço livre.
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!chaveValida(request.nextUrl.searchParams.get("chave"))) return NextResponse.json({ erro: "chave inválida" }, { status: 403 })
  if (!publicacaoComAudio(slug)) return NextResponse.json({ erro: "não encontrado" }, { status: 404 })
  const m = await lerManifest(slug)
  return NextResponse.json(
    { estado: estadoImportacao(slug), disco: await espacoLivre(), capitulosNoServidor: m?.capitulos.length ?? 0, atualizadoEm: m?.atualizadoEm ?? null },
    { headers: { "Cache-Control": "no-store" } }
  )
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!chaveValida(request.nextUrl.searchParams.get("chave"))) return NextResponse.json({ erro: "chave inválida" }, { status: 403 })
  if (!publicacaoComAudio(slug)) return NextResponse.json({ erro: "não encontrado" }, { status: 404 })
  let pedido: PedidoImportacao
  try {
    pedido = (await request.json()) as PedidoImportacao
  } catch {
    return NextResponse.json({ erro: "JSON inválido" }, { status: 400 })
  }
  const problema = validarPedido(pedido)
  if (problema) return NextResponse.json({ erro: problema }, { status: 400 })
  if (!iniciarImportacao(slug, pedido)) return NextResponse.json({ erro: "já tem uma importação rodando" }, { status: 409 })
  return NextResponse.json({ ok: true, estado: estadoImportacao(slug) }, { status: 202 })
}
