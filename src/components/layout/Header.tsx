"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, ChevronRight, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { dentroDe, grupoAtivo, menu } from "@/content/navegacao"

export type Migalha = { nome: string; href?: string }

const foco = "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fermento-yellow"

export function Header({ trilha }: { trilha?: Migalha[] }) {
  const atual = usePathname()
  const [aberto, setAberto] = useState<string | null>(null)
  const [celular, setCelular] = useState(false)
  const topo = useRef<HTMLElement>(null)
  const botaoCelular = useRef<HTMLButtonElement>(null)

  // fecha com Esc ou ao clicar fora
  useEffect(() => {
    if (!aberto && !celular) return
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      if (celular) botaoCelular.current?.focus()
      setAberto(null)
      setCelular(false)
    }
    const fora = (e: PointerEvent) => {
      if (!topo.current?.contains(e.target as Node)) setAberto(null)
    }
    document.addEventListener("keydown", tecla)
    document.addEventListener("pointerdown", fora)
    return () => {
      document.removeEventListener("keydown", tecla)
      document.removeEventListener("pointerdown", fora)
    }
  }, [aberto, celular])

  // com o menu do celular aberto, a página de trás não rola
  useEffect(() => {
    document.body.style.overflow = celular ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [celular])

  const fechar = () => {
    setAberto(null)
    setCelular(false)
  }

  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-fermento-yellow focus:px-4 focus:py-3 focus:font-semibold focus:text-fermento-black"
      >
        Pular para o conteúdo
      </a>

      <header ref={topo} className="sticky top-0 z-50 w-full border-b border-fermento-border bg-fermento-black">
        <div className="container mx-auto flex h-16 items-center justify-between gap-6 px-4 md:h-20 md:px-6">
          <Link href="/" onClick={fechar} aria-label="Fermento Cultural, página inicial" className={foco}>
            <span
              aria-hidden="true"
              className="block h-12 w-[124px] bg-fermento-yellow transition-opacity hover:opacity-80"
              style={{
                WebkitMask: "url(/logo_fermento_new.png) -35px -27px / 190px 107px no-repeat",
                mask: "url(/logo_fermento_new.png) -35px -27px / 190px 107px no-repeat",
              }}
            />
          </Link>

          {/* COMPUTADOR */}
          <nav aria-label="Principal" className="hidden items-center gap-7 lg:flex">
            {menu.map((grupo) => {
              const ativo = grupoAtivo(atual, grupo)
              const cor = ativo ? "text-fermento-yellow" : "text-fermento-white/80 hover:text-fermento-white"
              const linha = (
                <span className={`absolute inset-x-0 bottom-0 h-0.5 bg-fermento-yellow ${ativo ? "" : "hidden"}`} />
              )
              if (grupo.href) {
                return (
                  <Link
                    key={grupo.nome}
                    href={grupo.href}
                    onClick={fechar}
                    aria-current={ativo ? "page" : undefined}
                    className={`relative flex h-20 items-center text-[15px] font-medium transition-colors ${cor} ${foco}`}
                  >
                    {grupo.nome}
                    {linha}
                  </Link>
                )
              }
              const estaAberto = aberto === grupo.nome
              return (
                <div
                  key={grupo.nome}
                  className="relative"
                  onPointerEnter={(e) => e.pointerType === "mouse" && setAberto(grupo.nome)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setAberto(null)}
                  onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setAberto(null)}
                >
                  <button
                    type="button"
                    aria-expanded={estaAberto}
                    // com o mouse o menu já abriu ao passar por cima; o clique só alterna no toque e no teclado
                    onClick={(e) => {
                      const mouse = (e.nativeEvent as PointerEvent).pointerType === "mouse"
                      setAberto(estaAberto && !mouse ? null : grupo.nome)
                    }}
                    className={`relative flex h-20 items-center gap-1 text-[15px] font-medium transition-colors ${cor} ${foco}`}
                  >
                    {grupo.nome}
                    <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${estaAberto ? "rotate-180" : ""}`} />
                    {linha}
                  </button>
                  {estaAberto && (
                    <ul className="absolute left-1/2 top-full w-80 -translate-x-1/2 rounded-b-lg border border-t-0 border-fermento-border bg-fermento-charcoal p-2 shadow-2xl">
                      {grupo.itens?.map((item) => {
                        const aqui = dentroDe(atual, item.href) && !(item.href === "/projetos" && atual !== "/projetos")
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={fechar}
                              aria-current={aqui ? "page" : undefined}
                              className="block rounded-md px-4 py-3 transition-colors hover:bg-fermento-black/50 focus-visible:outline-2 focus-visible:outline-fermento-yellow"
                            >
                              <span className={`block font-medium ${aqui ? "text-fermento-yellow" : "text-fermento-white"}`}>{item.nome}</span>
                              {item.detalhe && <span className="mt-0.5 block text-sm text-fermento-gray">{item.detalhe}</span>}
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )
            })}
            <Button asChild>
              <Link href="/contato" onClick={fechar} aria-current={atual === "/contato" ? "page" : undefined}>Contato</Link>
            </Button>
          </nav>

          {/* CELULAR */}
          <button
            ref={botaoCelular}
            type="button"
            onClick={() => setCelular((v) => !v)}
            aria-expanded={celular}
            aria-controls="menu-celular"
            className="-mr-2 flex h-11 items-center gap-2 rounded-md px-2 font-medium text-fermento-white focus-visible:outline-2 focus-visible:outline-fermento-yellow lg:hidden"
          >
            {celular ? "Fechar" : "Menu"}
            {celular ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
          </button>
        </div>

        {celular && (
          <nav
            id="menu-celular"
            aria-label="Principal"
            className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-fermento-border bg-fermento-black px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] md:h-[calc(100dvh-5rem)] md:px-6 lg:hidden"
          >
            <ul className="container mx-auto divide-y divide-fermento-border">
              {menu.map((grupo) => (
                <li key={grupo.nome} className="py-3">
                  {grupo.href ? (
                    <Link
                      href={grupo.href}
                      onClick={fechar}
                      aria-current={grupoAtivo(atual, grupo) ? "page" : undefined}
                      className={`flex min-h-12 items-center font-serif text-2xl ${grupoAtivo(atual, grupo) ? "text-fermento-yellow" : "text-fermento-white"}`}
                    >
                      {grupo.nome}
                    </Link>
                  ) : (
                    <>
                      <p className={`flex min-h-12 items-center font-serif text-2xl ${grupoAtivo(atual, grupo) ? "text-fermento-yellow" : "text-fermento-white"}`}>
                        {grupo.nome}
                      </p>
                      <ul className="pb-2">
                        {grupo.itens?.map((item) => {
                          const aqui = item.href === "/projetos" ? atual === "/projetos" : dentroDe(atual, item.href)
                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onClick={fechar}
                                aria-current={aqui ? "page" : undefined}
                                className={`flex min-h-11 items-center border-l-2 pl-4 ${aqui ? "border-fermento-yellow text-fermento-yellow" : "border-fermento-border text-fermento-white/80"}`}
                              >
                                {item.nome}
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <Button asChild size="lg" className="mt-6 w-full">
              <Link href="/contato" onClick={fechar}>Falar com a Fermento</Link>
            </Button>
          </nav>
        )}
      </header>

      {trilha && trilha.length > 0 && (
        <nav aria-label="Você está em" className="border-b border-fermento-border bg-fermento-black">
          <ol className="container mx-auto flex items-center gap-1.5 overflow-hidden px-4 text-sm md:px-6">
            {[{ nome: "Início", href: "/" }, ...trilha].map((passo, i, todos) => (
              <li key={passo.nome} className={`flex min-h-11 items-center gap-1.5 ${i === todos.length - 1 ? "min-w-0" : "shrink-0"}`}>
                {i > 0 && <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-fermento-gray/60" />}
                {passo.href ? (
                  <Link href={passo.href} className={`flex min-h-11 items-center text-fermento-gray hover:text-fermento-yellow ${foco}`}>{passo.nome}</Link>
                ) : (
                  <span aria-current="page" className="truncate text-fermento-white">{passo.nome}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div id="conteudo" tabIndex={-1} className="outline-none" />
    </>
  )
}
