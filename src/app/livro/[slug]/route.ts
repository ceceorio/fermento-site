import { NextRequest } from "next/server"
import { redirecionar } from "@/lib/contador"
import { publications } from "@/content/publications"

export const dynamic = "force-dynamic"

// Link curto para divulgar: fermentocultural.com.br/livro/<atalho>
// Leva para a página da publicação, onde o acesso é contado.
export async function GET(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const pub = publications.find((p) => p.shortLink === slug || p.slug === slug)
  const destino = pub ? `/publicacoes/${pub.slug}` : "/publicacoes"
  return redirecionar(destino, 307)
}
