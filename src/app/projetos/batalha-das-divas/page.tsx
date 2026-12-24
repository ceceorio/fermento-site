import Image from "next/image"
import { ExternalLink } from "lucide-react"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { NavPagina } from "@/components/shared/NavPagina"
import { metaPagina } from "@/lib/seo"

// Página própria da Batalha das Divas (tem precedência sobre /projetos/[slug]).
// O cartão das listas continua em src/content/projects.ts.

export const metadata = metaPagina({
  titulo: "Batalha das Divas",
  descricao:
    "Três edições de dança, arte drag e performance no Rio: Arena Dicró, na Penha, Ilha da Gigoia e Imperator, no Méier, com a Turma OK. Fotos, premiados e depoimentos.",
  imagem: "/batalha-das-divas-3/finalistas.jpg",
  caminho: "/projetos/batalha-das-divas",
  tipo: "article",
})

const drive = (id: string, largura = 1400) => `https://lh3.googleusercontent.com/d/${id}=w${largura}`

const partes = [
  { id: "edicao-3", nome: "Edição 3" },
  { id: "depoimentos", nome: "Depoimentos" },
  { id: "edicao-2", nome: "Edição 2" },
  { id: "edicao-1", nome: "Edição 1" },
]

// Falas ditas ao microfone no Imperator, transcritas da gravação do evento.
const depoimentos = [
  {
    fala: "Eu não vim aqui para escrever nenhuma história. Essa história já está escrita. O meu dever é preservar essa história, valorizar essa história e levar ela para outras pessoas.",
    quem: "Presidente da Turma OK",
  },
  {
    fala: "A gente não tem strass, não tem ouro, não tem luxo sem vocês. O brilho de tudo são vocês.",
    quem: "Paulete Show, rainha da Turma OK, para a plateia",
  },
  {
    fala: "Não é tão fácil subir aqui no palco. Tudo isso tem uma preparação, tem um corpo à disposição, tem um dinheiro investido, tem um tempo. Eles merecem nossos aplausos.",
    quem: "Integrante do júri",
  },
  {
    fala: "A gente tem talento, a gente tem força e a gente merece um lugar ao sol dentro da cultura.",
    quem: "Integrante do júri, pelo SATED",
  },
  {
    fala: "Eu fico pensando quando eu estava sozinho escrevendo esse projeto. Ele nasce num papel e acaba aqui hoje. Então estou muito feliz por vocês estarem aqui.",
    quem: "Cícero Nogueira, diretor da Fermento Cultural",
  },
]

function Foto({
  src,
  alt,
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
}: {
  src: string
  alt: string
  className?: string
  sizes?: string
}) {
  return (
    <div className={`relative overflow-hidden bg-fermento-charcoal ${className}`}>
      <Image src={src} alt={alt} fill unoptimized={src.startsWith("http")} sizes={sizes} className="object-cover" />
    </div>
  )
}

function Premiados({ lista }: { lista: { lugar: string; nome: string }[] }) {
  return (
    <ol className="divide-y divide-fermento-border border-y border-fermento-border">
      {lista.map(({ lugar, nome }, i) => (
        <li key={lugar} className="flex items-baseline justify-between gap-6 py-4">
          <span className={`font-serif leading-tight ${i === 0 ? "text-3xl text-fermento-yellow md:text-4xl" : "text-2xl text-fermento-white"}`}>
            {nome}
          </span>
          <span className="shrink-0 text-sm text-fermento-gray">{lugar}</span>
        </li>
      ))}
    </ol>
  )
}

function Ficha({ itens }: { itens: [string, string][] }) {
  return (
    <dl className="grid gap-x-10 gap-y-5 border-t border-fermento-border pt-8 text-sm sm:grid-cols-2 lg:grid-cols-3">
      {itens.map(([nome, valor]) => (
        <div key={nome}>
          <dt className="text-fermento-gray">{nome}</dt>
          <dd className="mt-1 leading-relaxed text-fermento-white">{valor}</dd>
        </div>
      ))}
    </dl>
  )
}

function Titulo({ edicao, onde, quando }: { edicao: string; onde: string; quando: string }) {
  return (
    <div>
      <h2 className="text-balance font-serif text-3xl font-bold leading-tight text-fermento-white md:text-5xl">{edicao}</h2>
      <p className="mt-3 text-lg text-fermento-yellow">{onde}</p>
      <p className="text-fermento-gray">{quando}</p>
    </div>
  )
}

function LinkInstagram({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-2 font-medium text-fermento-yellow underline-offset-4 hover:underline"
    >
      {children} <ExternalLink className="h-4 w-4" aria-hidden="true" />
    </a>
  )
}

const largura = "container mx-auto max-w-6xl px-4 md:px-6"
const texto = "space-y-4 text-lg leading-relaxed text-fermento-gray"

export default function BatalhaDasDivasPage() {
  return (
    <>
      <Header trilha={[{ nome: "Projetos", href: "/projetos" }, { nome: "Batalha das Divas" }]} />
      <main className="flex-1">
        <section className="relative flex min-h-[560px] items-end overflow-hidden md:min-h-[680px]">
          <Image
            src={drive("1w-z8SkqqDW4pfJYIQ9l5NeeFPAjaKkqC", 1800)}
            alt="Elenco, júri e convidados da Batalha das Divas 3 reunidos no palco do Imperator"
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-[45%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-fermento-black via-fermento-black/35 to-transparent" />
          <div className={`${largura} relative pb-12 md:pb-16`}>
            <h1 className="font-serif text-5xl font-bold leading-none tracking-tight text-fermento-white md:text-8xl">Batalha das Divas</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-fermento-white md:text-xl">
              Dança, arte drag e performance LGBTQIAPN+ valendo prêmio, palco e aplauso. Três edições, três lugares do Rio: Penha, Ilha da Gigoia e Méier.
            </p>
          </div>
        </section>

        <NavPagina itens={partes} />

        <section id="edicao-3" className="scroll-mt-32 py-16 md:py-24">
          <div className={`${largura} space-y-14`}>
            <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
              <div className="space-y-8">
                <Titulo edicao="Batalha das Divas 3" onde="Imperator – Centro Cultural João Nogueira, Méier" quando="12 e 13 de novembro de 2026" />
                <div className={texto}>
                  <p>
                    A edição mais bonita até aqui teve uma casa convidada à altura: a Turma OK, com 65 anos de arte transformista no Rio de Janeiro. A história dela começou num apartamento, lembrou o apresentador no palco, entre amigos que não podiam bater palma para não chamar a polícia.
                  </p>
                  <p>
                    Em novembro, a palma foi num teatro inteiro. Doze candidatas e candidatos se apresentaram na noite final, com dublagem, canto, dança e figurino, e cerca de 60 pessoas trabalharam para o espetáculo acontecer.
                  </p>
                </div>
              </div>
              <div className="self-end">
                <h3 className="mb-4 text-lg text-fermento-white">Premiação</h3>
                <Premiados
                  lista={[
                    { lugar: "1º lugar", nome: "Akyza Queen" },
                    { lugar: "2º lugar", nome: "Pérola Fênix" },
                    { lugar: "3º lugar", nome: "Chloe V" },
                  ]}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-12">
                <Foto src={drive("1VY4F5Gdn6TQFkToHJvBPmnI7wrWmnEp4", 1600)} alt="Cantor de terno bordado no palco, sob fachos de luz" className="col-span-2 aspect-[3/2] md:col-span-8 md:aspect-auto" sizes="(max-width: 768px) 100vw, 66vw" />
                <Foto src={drive("1xfvlkondnPrpYBUgNeVECiUWkqhFE3fC", 1000)} alt="Artista de túnica preta e dourada gira a capa em cena" className="aspect-[2/3] md:col-span-4" />
                <Foto src="/batalha-das-divas-3/diva-franjas.jpg" alt="Artista em cena com figurino de franjas" className="aspect-[2/3] md:col-span-4 md:aspect-[4/3]" />
                <Foto src="/batalha-das-divas-3/diva-vermelho.jpg" alt="Diva de vestido vermelho no palco" className="aspect-[4/3] md:col-span-4" />
                <Foto src="/batalha-das-divas-3/diva-vestido-preto.jpg" alt="Diva de vestido preto no palco" className="aspect-[4/3] md:col-span-4" />
                <Foto src={drive("1OYD4Mn-tgtTKbAj5GR97r7XXMKgDECAo", 1300)} alt="Candidatas vistas da coxia, de capa e vestido longo, à espera do resultado" className="col-span-2 aspect-[3/2] md:col-span-6" />
                <Foto src={drive("1q2lmgB6k-EoltVmg2Uh-OqcIxwOmK32Y", 1400)} alt="Premiados com seus certificados ao lado do júri" className="col-span-2 aspect-[3/2] md:col-span-6" />
              </div>
              <p className="text-sm text-fermento-gray">Fotos: Luciana Meireles</p>
            </div>

            <Ficha
              itens={[
                ["Realização", "Fermento Cultural"],
                ["Casa convidada", "Turma OK"],
                ["Patrocínio", "Prefeitura da Cidade do Rio de Janeiro / Secretaria Municipal de Cultura, Grupo Ezalpha e M3"],
                ["Mecanismo", "Lei Municipal de Incentivo à Cultura do Rio de Janeiro – Lei do ISS"],
              ]}
            />
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              <LinkInstagram href="https://www.instagram.com/p/DfvqV6clhWL/">Registros da edição 3 no Instagram</LinkInstagram>
              <LinkInstagram href="https://www.instagram.com/p/DfaLGDqxGOg/">Chamada com a Turma OK</LinkInstagram>
            </div>
          </div>
        </section>

        <section id="depoimentos" className="scroll-mt-32 bg-fermento-yellow py-16 text-fermento-black md:py-24">
          <div className={largura}>
            <h2 className="font-serif text-3xl font-bold md:text-5xl">Dito no palco</h2>
            <p className="mt-3 max-w-xl text-lg">Falas ao microfone do Imperator, na terceira edição.</p>
            <figure className="mt-12 max-w-4xl">
              <blockquote className="font-serif text-2xl leading-snug md:text-4xl md:leading-snug">“{depoimentos[0].fala}”</blockquote>
              <figcaption className="mt-5 font-medium">{depoimentos[0].quem}</figcaption>
            </figure>
            <div className="mt-14 grid gap-x-16 gap-y-10 border-t border-fermento-black/25 pt-12 md:grid-cols-2">
              {depoimentos.slice(1).map(({ fala, quem }) => (
                <figure key={quem}>
                  <blockquote className="font-serif text-xl leading-relaxed">“{fala}”</blockquote>
                  <figcaption className="mt-3 text-sm font-medium">{quem}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id="edicao-2" className="scroll-mt-32 py-16 md:py-24">
          <div className={`${largura} space-y-14`}>
            <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
              <Foto
                src={drive("1owQgeBg5vGobj_-iszXVYuBaMWNkw6JW", 1100)}
                alt="Dançarina de calça amarela, braço erguido, diante do painel da Batalha das Divas 2"
                className="aspect-[2/3] max-h-[820px] w-full"
              />
              <div className="space-y-8 self-center">
                <Titulo edicao="Batalha das Divas 2" onde="AKBAR, Ilha da Gigoia" quando="20 e 21 de setembro de 2025" />
                <div className={texto}>
                  <p>
                    A batalha atravessou a lagoa e entrou na programação do Queer Code Festival, com entrada gratuita e intérprete de Libras nos dois dias. No chão, mulheres trans, travestis, mulheres cis e drag queens.
                  </p>
                  <p>
                    Teve vogue, waacking e house de um lado, passinho, bregafunk e samba no pé do outro, e uma categoria aberta a todos os estilos.
                  </p>
                  <p>
                    A noite também foi de reverência. Diego Cazul homenageou Charlotte Wallandra, que homenageou Indianarae Siqueira, da Casa Nem, e coroou a própria mãe.
                  </p>
                </div>
                <Premiados
                  lista={[
                    { lugar: "1º lugar", nome: "Makayla" },
                    { lugar: "2º lugar", nome: "Rothyer Kali" },
                    { lugar: "3º lugar", nome: "Nicky Robert e Jhony" },
                  ]}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Foto src={drive("1MFTTEHRp62BzCT569OMN-tpSDA38YIF_", 1300)} alt="Competidora dança perto do público enquanto o apresentador sorri ao fundo" className="aspect-[4/5]" />
              <Foto src={drive("1asbGc06J16dO0DI7_CvyQiIrLG8hVCox", 1100)} alt="Duas pessoas se abraçam depois de dançar" className="aspect-[4/5]" />
            </div>
            <Ficha
              itens={[
                ["Realização", "Fermento Cultural"],
                ["Patrocínio", "Prefeitura da Cidade do Rio de Janeiro / Secretaria Municipal de Cultura, Grupo Ezalpha e M3"],
                ["Coprodução", "Queerioca, LSA, Casa do Mundo, Instituto Terra Nova, Produtora Diversos e Zany Lab"],
                ["Apoio", "Casa Nem, AKBAR e A Container"],
              ]}
            />
          </div>
        </section>

        <section id="edicao-1" className="scroll-mt-32 border-t border-fermento-border pb-16 md:pb-24">
          <Foto
            src={drive("1i3YCJMkprkzJa1K0U-Iq6iFT5O3rnr15", 1700)}
            alt="Plateia de braços erguidos diante do palco tomado por luz vermelha e fumaça"
            className="aspect-[4/3] w-full md:aspect-[21/9]"
            sizes="100vw"
          />
          <div className={`${largura} space-y-14 pt-12 md:pt-16`}>
            <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
              <Titulo edicao="Batalha das Divas 1" onde="Arena Carioca Dicró, Penha" quando="27 de outubro de 2024" />
              <div className={texto}>
                <p>
                  Tudo começou como baile. A primeira edição foi a Black Ball, em preto e dourado, feita com o coletivo Vozes Pretas na Ballroom e a Casa de Ewá.
                </p>
                <p>
                  Foram 57 apresentações de dança, de uns dois minutos cada, diante de cinco jurados, com DJ e intérprete de Libras. No telão, o Sankofa, símbolo de quem volta ao passado para seguir em frente. No palco, homenagens a quem abriu caminho na cena ballroom.
                </p>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Foto src={drive("12d7ryf6cNve3mhmq1SG2AWXO5Vaiabk1")} alt="Competidoras posam juntas no palco, com a palavra Sankofa no telão" className="aspect-video" />
              <Foto src={drive("1VwmjjpT2Ag9sCYtk7He4g6f7jeU3IRlk")} alt="Troféu erguido no palco diante da plateia" className="aspect-video" />
            </div>
            <Ficha
              itens={[
                ["Realização", "Fermento Cultural"],
                ["Patrocínio", "Prefeitura da Cidade do Rio de Janeiro / Secretaria Municipal de Cultura e M3, pela Lei do ISS"],
                ["Apoio", "Observatório de Favelas, Dona Natureza e Instituto Terra Nova"],
              ]}
            />
            <LinkInstagram href="https://www.instagram.com/p/DBokUsWJMx6/">Fotos da edição 1 no Instagram</LinkInstagram>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
