"use client"

import { useEffect, useState } from "react"

/** Atalhos dentro de uma página longa, com a parte atual marcada enquanto a pessoa rola. */
export function NavPagina({ itens }: { itens: { id: string; nome: string }[] }) {
  const [atual, setAtual] = useState<string | null>(null)

  useEffect(() => {
    const marcar = () => {
      let achado: string | null = null
      for (const { id } of itens) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < 220) achado = id
      }
      setAtual(achado)
    }
    marcar()
    window.addEventListener("scroll", marcar, { passive: true })
    return () => window.removeEventListener("scroll", marcar)
  }, [itens])

  return (
    <nav aria-label="Nesta página" className="sticky top-16 z-40 border-b border-fermento-border bg-fermento-charcoal md:top-20">
      <ul className="container mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 md:px-6">
        {itens.map(({ id, nome }) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={atual === id ? "true" : undefined}
              className={`flex min-h-12 items-center border-b-2 text-sm font-medium transition-colors ${
                atual === id ? "border-fermento-yellow text-fermento-yellow" : "border-transparent text-fermento-white/80 hover:text-fermento-white"
              }`}
            >
              {nome}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
