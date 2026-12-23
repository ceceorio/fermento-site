import Link from "next/link"
import { Header } from "@/components/layout/Header"
import { metaPagina } from "@/lib/seo"
import { Footer } from "@/components/layout/Footer"
import { siteContent } from "@/content/site"
import { projects } from "@/content/projects"
import { Button } from "@/components/ui/button"

export const metadata = metaPagina({
  titulo: "Clientes e parceiros",
  descricao: "Instituições, empresas e organizações que constroem projetos culturais e sociais com a Fermento Cultural.",
  caminho: "/clientes-e-parceiros",
})

const blocos = [
  { titulo: "Instituições sob gestão", texto: "Organizações que contam com a Fermento na gestão estratégica e institucional.", papel: "Instituições sob Gestão" },
  { titulo: "Projetos em parceria", texto: "Trabalhos feitos com produtoras, equipamentos culturais e organizações.", papel: "Projetos em Parceria" },
]

export default function ClientesParceirosPage() {
  return (
    <>
      <Header trilha={[{ nome: "Clientes e parceiros" }]} />
      <main className="flex-1 flex flex-col">
        <section className="px-4 py-14 md:py-24 md:px-6 bg-fermento-graphite border-b border-fermento-border">
          <div className="container mx-auto max-w-4xl space-y-6">
            <h1 className="font-serif text-5xl md:text-6xl font-bold tracking-tight text-fermento-white">Clientes e parceiros</h1>
            <p className="text-xl md:text-2xl text-fermento-gray font-medium leading-relaxed">{siteContent.clientes.text}</p>
          </div>
        </section>

        <section className="px-4 py-14 md:py-20 md:px-6">
          <div className="container mx-auto max-w-4xl space-y-16">
            {blocos.map((bloco) => (
              <div key={bloco.papel} className="space-y-6">
                <div className="space-y-2">
                  <h2 className="font-serif text-3xl md:text-4xl text-fermento-white">{bloco.titulo}</h2>
                  <p className="text-lg text-fermento-gray">{bloco.texto}</p>
                </div>
                <ul className="divide-y divide-fermento-border border-y border-fermento-border">
                  {projects.filter((p) => p.fermentoRole === bloco.papel).sort((a, b) => Number(!!a.discreto) - Number(!!b.discreto)).map((p) => (
                    <li key={p.id}>
                      <Link href={`/projetos/${p.slug}`} className="group block py-6">
                        <span className="font-serif text-2xl text-fermento-white transition-colors group-hover:text-fermento-yellow">{p.title}</span>
                        <span className="mt-2 line-clamp-2 leading-relaxed text-fermento-gray">{p.summary}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <Button asChild size="lg"><Link href="/contato">Fazer um projeto com a Fermento</Link></Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
