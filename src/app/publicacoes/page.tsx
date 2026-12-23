import Link from "next/link"
import { Header } from "@/components/layout/Header"
import { metaPagina } from "@/lib/seo"
import { Footer } from "@/components/layout/Footer"
import { publications } from "@/content/publications"
import { PublicationCard } from "@/components/shared/PublicationCard"
import { AudioLivroAtalho } from "@/components/shared/AudioLivroAtalho"
import { Button } from "@/components/ui/button"

const ARTE = "https://lh3.googleusercontent.com/d/1I7XkzPaUXvIcDCYltyIeVNYYc5IOQ1h5=w1600"

export const metadata = metaPagina({
  titulo: "Publicações: livros grátis para ler e ouvir",
  descricao: "Livros, guias e registros de projetos socioculturais, com leitura e download gratuitos. Inclui A Última Tela de um Verão Carioca e o acervo da Curió Editora.",
  imagem: ARTE,
  caminho: "/publicacoes",
})

export default function PublicacoesPage() {
  const destaque = publications.find((p) => p.id === "ultima-tela-verao")!
  const curio = publications.filter((p) => p.id !== destaque.id)

  return (
    <>
      <Header trilha={[{ nome: "Publicações" }]} />
      <main className="flex-1 flex flex-col">
        <section className="relative overflow-hidden border-b border-fermento-border bg-[#11100e] md:flex md:min-h-[440px] md:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ARTE} alt="" className="aspect-[16/10] w-full object-cover object-right md:absolute md:inset-0 md:aspect-auto md:h-full md:object-center" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-black/70 to-transparent md:block" />
          <div className="container relative mx-auto px-4 py-10 md:px-6 md:py-20">
            <div className="max-w-xl space-y-5">
              <h1 className="font-serif text-5xl font-bold tracking-tight text-fermento-white md:text-6xl">Publicações</h1>
              <p className="text-lg leading-relaxed text-fermento-white/90 md:text-xl">
                {publications.length} livros para ler de graça: romance, fotografia, metodologia e a memória de projetos em favelas e no sistema socioeducativo.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="lancamento" className="px-4 py-14 md:px-6 md:py-20">
          <div className="container mx-auto grid max-w-6xl gap-8 md:grid-cols-[280px_1fr] md:items-center md:gap-14">
            <Link href={`/publicacoes/${destaque.slug}`} className="block w-48 md:w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={destaque.coverImage} alt={`Capa de ${destaque.title}`} width={280} height={420} className="aspect-[2/3] w-full object-cover shadow-2xl" />
            </Link>
            <div className="space-y-5">
              <p className="font-medium text-fermento-yellow">Lançamento</p>
              <h2 id="lancamento" className="text-balance font-serif text-4xl font-bold leading-tight text-fermento-white md:text-5xl">{destaque.title}</h2>
              <p className="max-w-2xl text-lg leading-relaxed text-fermento-gray">
                Romance de Cícero Augusto Nogueira de Brito e Douglas Menezes de Oliveira. 1º lugar na capital, com nota máxima, no Edital Literatura do Rio ao RJ.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild size="lg"><Link href={`/publicacoes/${destaque.slug}`}>Ler o livro grátis</Link></Button>
                <AudioLivroAtalho slug={destaque.slug} className="inline-flex h-12 items-center rounded-sm border border-fermento-yellow px-6 font-medium text-fermento-yellow hover:bg-fermento-yellow hover:text-fermento-black" />
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="curio" className="border-t border-fermento-border px-4 py-14 md:px-6 md:py-20">
          <div className="container mx-auto max-w-6xl space-y-10">
            <div className="max-w-3xl space-y-3">
              <h2 id="curio" className="font-serif text-3xl text-fermento-white md:text-4xl">Curió Editora</h2>
              <p className="text-lg leading-relaxed text-fermento-gray">
                O braço editorial da Fermento Cultural: uma editora social que publica pesquisa, literatura e registros documentais e fotográficos de projetos socioculturais.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
              {curio.map((pub) => (
                <PublicationCard key={pub.id} {...pub} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
