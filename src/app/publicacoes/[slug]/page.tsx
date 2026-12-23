import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { publications } from "@/content/publications"
import { notFound } from "next/navigation"
import { BookOpen, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MaximizeButton } from "@/components/shared/MaximizeButton"
import { ContadorLeitores } from "@/components/shared/ContadorLeitores"
import { AudioLivroPlayer } from "@/components/shared/AudioLivroPlayer"
import { AudioLivroAtalho } from "@/components/shared/AudioLivroAtalho"
import Link from "next/link"
import { NavPagina } from "@/components/shared/NavPagina"
import { PublicationCard } from "@/components/shared/PublicationCard"
import { metaPagina } from "@/lib/seo"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const pub = publications.find((p) => p.slug === slug)
  if (!pub) return { title: "Publicação não encontrada" }
  const titulo = pub.audiolivro
    ? `${pub.title} — ebook e audiolivro grátis`
    : pub.fileType === "epub"
      ? `${pub.title} — ebook grátis`
      : pub.title
  return metaPagina({
    titulo,
    descricao: pub.shareDescription || pub.summary,
    imagem: pub.heroImage || pub.coverImage,
    caminho: `/publicacoes/${pub.slug}`,
    tipo: "article",
  })
}

export function generateStaticParams() {
  return publications.map((pub) => ({
    slug: pub.slug,
  }))
}

export default async function PublicationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const publication = publications.find(p => p.slug === slug)
  
  if (!publication) {
    notFound()
  }

  const posicao = publications.indexOf(publication)
  const outras = [1, 2, 3, 4].map((n) => publications[(posicao + n) % publications.length])

  return (
    <>
      <Header trilha={[{ nome: "Publicações", href: "/publicacoes" }, { nome: publication.title }]} />
      <main className="flex-1 flex flex-col">
        <section
          className={
            publication.heroImage
              ? "relative overflow-hidden border-b border-fermento-border bg-fermento-black lg:min-h-[640px] lg:flex lg:items-center"
              : "px-4 py-14 md:py-24 md:px-6 bg-fermento-graphite border-b border-fermento-border"
          }
        >
          {publication.heroImage && (
            <>
              {/* celular: a arte vira uma faixa no topo, recortada no pintor */}
              <div className="relative lg:hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={publication.heroImage} alt="" className="w-full aspect-[4/3] object-cover object-[82%_center]" />
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-fermento-black to-transparent" />
              </div>
              {/* computador: a arte ocupa o fundo inteiro e o texto fica sobre a parte ainda não pintada */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={publication.heroImage} alt="" className="absolute inset-0 hidden h-full w-full object-cover object-center lg:block" />
              <div className="absolute inset-0 hidden bg-gradient-to-r from-fermento-black/85 via-fermento-black/40 to-transparent lg:block" />
            </>
          )}
          <div
            className={
              publication.heroImage
                ? "relative z-10 container mx-auto max-w-4xl px-4 pb-14 -mt-10 md:px-6 lg:mt-0 lg:py-24"
                : "container mx-auto max-w-4xl grid gap-10 lg:grid-cols-[1fr_240px] lg:items-center"
            }
          >
          <div className={publication.heroImage ? "space-y-8 max-w-xl" : "space-y-8 min-w-0"}>
            <div className="flex items-center gap-2 text-fermento-yellow text-sm font-medium uppercase tracking-wider">
              <BookOpen size={18} />
              {publication.category}
            </div>
            
            <h1 className="font-serif text-4xl md:text-6xl font-bold tracking-tight text-fermento-white text-balance [text-shadow:0_2px_24px_rgba(0,0,0,0.6)]">
              {publication.title}
            </h1>

            <div className="flex flex-wrap gap-2 pt-4">
              {publication.tags.map((tag) => (
                <span 
                  key={tag} 
                  className="inline-flex items-center rounded-sm bg-fermento-charcoal px-3 py-1 text-xs font-medium text-fermento-gray border border-fermento-border uppercase tracking-widest"
                >
                  {tag}
                </span>
              ))}
            </div>

            {publication.fileType === "epub" && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-4">
                <a
                  href={publication.contador ? `/api/contador/${publication.slug}/baixar` : publication.fileUrl}
                  className="inline-flex items-center justify-center rounded-md bg-fermento-yellow px-6 py-4 text-base font-bold text-fermento-black hover:opacity-90"
                >
                  <Download className="mr-2 h-5 w-5" /> Baixar o livro grátis (EPUB)
                </a>
                {publication.audiolivro && (
                  <AudioLivroAtalho
                    slug={publication.slug}
                    className="inline-flex items-center justify-center rounded-md border border-fermento-yellow bg-fermento-black/60 backdrop-blur-sm px-6 py-4 text-base font-bold text-fermento-yellow hover:bg-fermento-yellow hover:text-fermento-black"
                  />
                )}
              </div>
            )}

            {publication.contador && (
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
                <ContadorLeitores slug={publication.slug} />
                {publication.fileType === "epub" && <ContadorLeitores slug={publication.slug} tipo="ebook" registrar={false} />}
                {publication.audiolivro && <ContadorLeitores slug={publication.slug} tipo="audio" registrar={false} />}
              </div>
            )}
          </div>

          {/* capa ao lado do título (no celular ela aparece mais abaixo, junto da ficha técnica) */}
          {publication.coverImage && !publication.heroImage && (
            <div className="hidden lg:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={publication.coverImage}
                alt={`Capa do livro ${publication.title}`}
                className="w-full aspect-[2/3] object-cover rounded-lg border border-fermento-border shadow-[0_30px_80px_rgba(0,0,0,0.6)] rotate-[1.5deg] transition-transform duration-500 hover:rotate-0"
              />
            </div>
          )}
          </div>
        </section>

        {publication.audiolivro && (
          <NavPagina
            itens={[
              { id: "audiolivro", nome: "Ouvir" },
              { id: "sobre-o-livro", nome: "Sobre o livro" },
              { id: "baixar", nome: "Baixar o ebook" },
              { id: "outras", nome: "Outros livros" },
            ]}
          />
        )}

        {publication.audiolivro && (
          <AudioLivroPlayer
            slug={publication.slug}
            titulo={publication.title}
            autores={publication.details?.["Autores"]}
            capa={publication.coverImage}
          />
        )}

        <section id="sobre-o-livro" className="scroll-mt-32 px-4 py-14 md:py-20 md:px-6">
          <div className="container mx-auto max-w-6xl">
            <div className="flex flex-col lg:flex-row gap-12">
              {/* Sidebar (Capa e Ficha Técnica) */}
              <aside className="w-full lg:w-1/3 flex-shrink-0 space-y-8">
                {publication.coverImage && (
                  <div className={`relative w-full aspect-[3/4] overflow-hidden rounded-lg border border-fermento-border shadow-2xl bg-fermento-black ${publication.heroImage ? "" : "lg:hidden"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={publication.coverImage} 
                      alt={`Capa do livro ${publication.title}`}
                      className="object-cover w-full h-full"
                    />
                  </div>
                )}
                
                {publication.details && (
                  <div className="bg-fermento-charcoal border border-fermento-border rounded-lg p-6 space-y-4">
                    <h3 className="font-serif text-xl text-fermento-yellow border-b border-fermento-border pb-2">Ficha Técnica</h3>
                    <dl className="space-y-3 text-sm">
                      {Object.entries(publication.details).filter(([, v]) => v !== "Dados em atualização").map(([key, value]) => (
                        <div key={key}>
                          <dt className="text-fermento-gray font-medium">{key}</dt>
                          <dd className="text-fermento-white mt-1 leading-relaxed">{value as string}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </aside>

              {/* Main Content (Resumo e PDF) */}
              <article className="w-full lg:w-2/3 prose prose-invert prose-lg prose-fermento">
                <p className="lead text-xl text-fermento-gray mb-12">
                  {publication.summary}
                </p>
                {publication.fileType === "epub" ? (
                  <div id="baixar" className="not-prose scroll-mt-36 space-y-6 mt-8 p-6 md:p-8 bg-fermento-charcoal border border-fermento-border rounded-lg">
                    <h3 className="font-serif text-2xl text-fermento-white">Baixe o livro gratuitamente</h3>
                    <p className="text-fermento-gray leading-relaxed">
                      eBook em formato EPUB. No iPhone e no iPad, abre direto no app Livros. No Android, use o Google Play Livros ou outro leitor de EPUB. No computador, abre no Livros (Mac), no Calibre ou no Thorium.
                    </p>
                    <Button asChild size="lg" className="w-full sm:w-auto">
                      <a href={publication.contador ? `/api/contador/${publication.slug}/baixar` : publication.fileUrl}>
                        <Download className="mr-2 h-5 w-5" /> Baixar o livro (EPUB)
                      </a>
                    </Button>
                    {publication.shortLink && (
                      <p className="text-sm text-fermento-gray">
                        Compartilhe: <span className="text-fermento-yellow font-medium">fermentocultural.com.br/livro/{publication.shortLink}</span>
                      </p>
                    )}
                    {publication.projectSlug && (
                      <p className="text-sm">
                        <Link href={`/projetos/${publication.projectSlug}`} className="text-fermento-yellow hover:underline">Conheça o projeto →</Link>
                      </p>
                    )}
                    {publication.contentWarning && (
                      <p className="text-xs text-fermento-gray border-t border-fermento-border pt-4">
                        <strong className="text-fermento-white">Aviso de conteúdo:</strong> {publication.contentWarning}
                      </p>
                    )}
                  </div>
                ) : publication.fileUrl ? (
                  <div className="space-y-4 mt-8">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-2xl text-fermento-white m-0">Leitor Digital</h3>
                    </div>
                    <div id="pdf-container" className="w-full h-[600px] md:h-[800px] border border-fermento-border rounded-lg overflow-hidden bg-fermento-charcoal flex items-center justify-center relative">
                      <iframe 
                        src={`${publication.fileUrl}#view=FitH`} 
                        className="absolute inset-0 w-full h-full"
                        title={publication.title}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-4 pt-2">
                      <MaximizeButton targetId="pdf-container" />
                      <Button asChild variant="outline">
                        <a href={publication.fileUrl} download>
                          <Download className="mr-2 h-4 w-4" /> Fazer download do PDF
                        </a>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 bg-fermento-charcoal border border-fermento-border rounded-lg text-center space-y-4">
                    <h3 className="font-serif text-2xl text-fermento-white m-0">Publicação em desenvolvimento</h3>
                    <p className="text-fermento-gray">O conteúdo integral deste material será disponibilizado em breve.</p>
                    <Button disabled variant="outline" className="mt-4">
                      <Download className="mr-2 h-4 w-4" /> Download PDF
                    </Button>
                  </div>
                )}
              </article>
            </div>
          </div>
        </section>

        <section id="outras" className="scroll-mt-32 border-t border-fermento-border px-4 py-14 md:px-6 md:py-20">
          <div className="container mx-auto max-w-6xl space-y-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-serif text-3xl text-fermento-white">Outros livros</h2>
              <Link href="/publicacoes" className="text-fermento-yellow underline-offset-4 hover:underline">Ver todas as publicações</Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
              {outras.map((pub) => (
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
