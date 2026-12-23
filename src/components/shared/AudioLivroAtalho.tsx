"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Headphones } from "lucide-react"

// Botão "Ouvir o audiolivro" que só aparece quando o áudio já está no servidor.
export function AudioLivroAtalho({ slug, className }: { slug: string; className?: string }) {
  const [tem, setTem] = useState(false)
  useEffect(() => {
    let ativo = true
    fetch(`/api/audio/${slug}`, { cache: "no-store" })
      .then((r) => ativo && setTem(r.ok))
      .catch(() => undefined)
    return () => {
      ativo = false
    }
  }, [slug])
  if (!tem) return null
  return (
    <Link href={`/publicacoes/${slug}#audiolivro`} className={className}>
      <Headphones className="mr-2 h-4 w-4" /> Ouvir o audiolivro grátis
    </Link>
  )
}
