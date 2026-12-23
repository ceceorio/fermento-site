import type { Metadata } from "next"

// Prévia de link (WhatsApp, Instagram, Facebook, LinkedIn, X...):
// o título e a imagem mostram O CONTEÚDO da página; "Fermento Cultural" aparece só como nome do site.

export const SITE_URL = "https://www.fermentocultural.com.br"
export const SITE_NOME = "Fermento Cultural"
const IMAGEM_PADRAO = "/hero-banner.png"

export function resumir(texto: string | undefined, max = 190) {
  if (!texto) return undefined
  const limpo = texto.replace(/\s+/g, " ").trim()
  if (limpo.length <= max) return limpo
  const corte = limpo.slice(0, max)
  const fimFrase = corte.lastIndexOf(". ")
  if (fimFrase > max * 0.55) return corte.slice(0, fimFrase + 1)
  return corte.slice(0, corte.lastIndexOf(" ")).replace(/[,;:—–-]$/, "") + "…"
}

// Imagens do próprio site passam pela rota /og, que entrega um JPEG leve 1200x630
// (o WhatsApp ignora imagens pesadas). Imagens de fora vão direto.
export function imagemDePrevia(src?: string) {
  const s = src || IMAGEM_PADRAO
  if (s.startsWith("/")) return { url: `/og?src=${encodeURIComponent(s)}`, width: 1200, height: 630 }
  return { url: s }
}

export function metaPagina(opcoes: {
  titulo: string
  descricao?: string
  imagem?: string
  caminho: string
  tipo?: "website" | "article"
}): Metadata {
  const descricao = resumir(opcoes.descricao)
  const imagem = { ...imagemDePrevia(opcoes.imagem), alt: opcoes.titulo }
  return {
    title: opcoes.titulo,
    description: descricao,
    alternates: { canonical: opcoes.caminho },
    openGraph: {
      title: opcoes.titulo,
      description: descricao,
      url: opcoes.caminho,
      siteName: SITE_NOME,
      locale: "pt_BR",
      type: opcoes.tipo ?? "website",
      images: [imagem],
    },
    twitter: {
      card: "summary_large_image",
      title: opcoes.titulo,
      description: descricao,
      images: [imagem.url],
    },
  }
}
