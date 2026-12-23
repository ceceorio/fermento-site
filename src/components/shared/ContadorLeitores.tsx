"use client"

import { useEffect, useState } from "react"
import { Download, Headphones, Users } from "lucide-react"

type Tipo = "leitura" | "ebook" | "audio"

const TEXTOS: Record<Tipo, string> = {
  leitura: "pessoas já acessaram este livro",
  ebook: "pessoas já baixaram o ebook",
  audio: "pessoas já ouviram ou baixaram o audiolivro",
}

const ICONES = { leitura: Users, ebook: Download, audio: Headphones }

// Mostra um contador só depois de 100. Com registrar=true, conta a visita da pessoa (uma vez).
export function ContadorLeitores({ slug, registrar = true, tipo = "leitura" }: { slug: string; registrar?: boolean; tipo?: Tipo }) {
  const [total, setTotal] = useState<number | null>(null)
  const podeRegistrar = registrar && tipo === "leitura"

  useEffect(() => {
    let ativo = true
    const q = tipo === "leitura" ? "" : `?tipo=${tipo}`
    fetch(`/api/contador/${slug}${q}`, { method: podeRegistrar ? "POST" : "GET", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (ativo && d?.mostrar && typeof d.total === "number") setTotal(d.total)
      })
      .catch(() => undefined)
    return () => {
      ativo = false
    }
  }, [slug, podeRegistrar, tipo])

  if (total === null) return null
  const Icone = ICONES[tipo]

  return (
    <p className="inline-flex items-center gap-2 text-sm text-fermento-gray">
      <Icone size={16} className="text-fermento-yellow" />
      <span>
        <strong className="text-fermento-white">{total.toLocaleString("pt-BR")}</strong> {TEXTOS[tipo]}
      </span>
    </p>
  )
}
