"use client"

import { useEffect, useState } from "react"
import { Users } from "lucide-react"

// Registra o acesso da pessoa (uma vez) e só mostra o número depois de 100.
export function ContadorLeitores({ slug, registrar = true }: { slug: string; registrar?: boolean }) {
  const [total, setTotal] = useState<number | null>(null)

  useEffect(() => {
    let ativo = true
    fetch(`/api/contador/${slug}`, { method: registrar ? "POST" : "GET", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (ativo && d?.mostrar && typeof d.total === "number") setTotal(d.total)
      })
      .catch(() => undefined)
    return () => {
      ativo = false
    }
  }, [slug, registrar])

  if (total === null) return null

  return (
    <p className="inline-flex items-center gap-2 text-sm text-fermento-gray">
      <Users size={16} className="text-fermento-yellow" />
      <span>
        <strong className="text-fermento-white">{total.toLocaleString("pt-BR")}</strong> pessoas já acessaram este livro
      </span>
    </p>
  )
}
