"use client"

import React, { useCallback, useEffect, useRef, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { publications } from '@/content/publications'

const livro = publications.find((p) => p.id === 'ultima-tela-verao')

type Slide = {
  id: string
  title: string
  text: string
  href: string
  cta: string
  client: string
  clientHref: string
  /** cor de fundo enquanto a mídia carrega (ou em volta da arte) */
  color: string
  video?: string
  poster?: string
  image?: string
  /** enquadramento próprio da imagem (classes Tailwind); sem ele, vale o padrão */
  enquadramento?: string
  /** "arte": ilustração que já traz o título e não pode ser cortada */
  layout?: 'arte'
}

// Destaques da home, na ordem em que aparecem. Manter no máximo 5.
const slides: Slide[] = [
  {
    id: 'ultima-tela',
    title: 'A Última Tela de um Verão Carioca',
    text: 'Um romance entre Ipanema e a Ilha da Gigoia. 1º lugar na capital no Edital Literatura do Rio ao RJ. Ebook e audiolivro gratuitos.',
    href: '/publicacoes/a-ultima-tela-de-um-verao-carioca',
    cta: 'Leia ou ouça grátis',
    client: 'Fermento Cultural',
    clientHref: '/sobre',
    color: '#14110f',
    image: livro?.heroImage,
  },
  {
    id: 'batalha-das-divas',
    title: 'Batalha das Divas 3',
    text: 'Duas noites no Imperator, no Méier, com a Turma OK e seus 65 anos de arte transformista.',
    href: '/projetos/batalha-das-divas',
    cta: 'Ver as três edições',
    client: 'Foto: Luciana Meireles',
    clientHref: '/projetos/batalha-das-divas#edicao-3',
    color: '#1c0a04',
    image: '/batalha-das-divas-3/diva-vermelho.jpg',
    // no computador a foto ocupa a direita e se dissolve no fundo, para o rosto não ficar atrás do texto
    enquadramento:
      'w-full object-[34%_top] lg:left-auto lg:right-0 lg:w-[72%] lg:object-[50%_10%] lg:[mask-image:linear-gradient(to_right,transparent,black_35%)]',
  },
  {
    id: 'essas-mulheres',
    title: 'Essas Mulheres',
    text: 'Teatro musical inédito sobre a vida e a obra da letrista Ana Terra, com cantoras-atrizes e banda ao vivo formada só por mulheres.',
    href: '/projetos/essas-mulheres-teatro-musical',
    cta: 'Conhecer o espetáculo',
    client: 'Fermento Cultural',
    clientHref: '/sobre',
    color: '#F0E2D5',
    image: '/essas-mulheres/capa.jpg',
    layout: 'arte',
  },
  {
    id: 'escola-de-musica',
    title: 'Escola de Música da Providência',
    text: 'Formação musical gratuita para 110 jovens do Morro da Providência.',
    href: '/projetos/escola-de-musica-casa-amarela-providencia',
    cta: 'Conhecer a escola',
    client: 'Casa Amarela Providência',
    clientHref: '/projetos/casa-amarela-providencia',
    color: '#2a1606',
    video: '/escola-musica/hero.mp4',
    poster: '/escola-musica/cover.jpg',
  },
  {
    id: 'efemera',
    title: 'A Efêmera Beleza das Flores',
    text: 'Monólogo teatral que dá corpo e voz a Ayodele, mulher negra e periférica, entre o luto e a ancestralidade.',
    href: '/projetos/a-efemera-beleza-das-flores',
    cta: 'Conhecer o espetáculo',
    client: 'Fermento Cultural',
    clientHref: '/sobre',
    color: '#12251c',
    video: '/efemeravideo.mp4',
  },
]

/** Só baixa o vídeo quando o slide aparece pela primeira vez, e pausa quando sai de cena. */
function SlideVideo({ src, poster, active }: { src: string; poster?: string; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (!active) {
      video.pause()
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!video.getAttribute('src')) video.src = src
    video.play().catch(() => {})
  }, [active, src])

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"
    />
  )
}

export function HeroCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 7000, playOnInit: false, stopOnInteraction: true }),
  ])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!emblaApi) return
    const autoplay = emblaApi.plugins().autoplay
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap())
    const onPlay = () => setPlaying(true)
    const onStop = () => setPlaying(false)

    emblaApi.on('select', onSelect).on('reInit', onSelect)
    emblaApi.on('autoplay:play', onPlay).on('autoplay:stop', onStop)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) autoplay?.play()

    return () => {
      emblaApi.off('select', onSelect).off('reInit', onSelect)
      emblaApi.off('autoplay:play', onPlay).off('autoplay:stop', onStop)
    }
  }, [emblaApi])

  const goTo = useCallback((move: 'prev' | 'next' | number) => {
    if (!emblaApi) return
    emblaApi.plugins().autoplay?.stop()
    if (move === 'prev') emblaApi.scrollPrev()
    else if (move === 'next') emblaApi.scrollNext()
    else emblaApi.scrollTo(move)
  }, [emblaApi])

  const togglePlay = useCallback(() => {
    const autoplay = emblaApi?.plugins().autoplay
    if (!autoplay) return
    if (autoplay.isPlaying()) autoplay.stop()
    else autoplay.play()
  }, [emblaApi])

  const claro = slides[selectedIndex]?.layout === 'arte'
  const controle = `flex h-11 w-11 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
    claro
      ? 'border-fermento-black/30 text-fermento-black hover:bg-fermento-black/10 focus-visible:outline-fermento-black'
      : 'border-white/30 bg-black/30 text-white hover:bg-black/60 focus-visible:outline-fermento-yellow'
  }`

  return (
    <section
      aria-roledescription="carrossel"
      aria-label="Destaques da Fermento Cultural"
      className="relative w-full overflow-hidden border-y border-fermento-border bg-fermento-black"
    >
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex touch-pan-y">
          {slides.map((slide, idx) => {
            const active = idx === selectedIndex
            const arte = slide.layout === 'arte'
            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} de ${slides.length}`}
                inert={!active}
                className="relative h-[600px] min-w-0 flex-[0_0_100%] overflow-hidden lg:h-[640px]"
                style={{ backgroundColor: slide.color }}
              >
                {arte ? (
                  <div className="flex h-full flex-col pb-24 lg:container lg:mx-auto lg:flex-row-reverse lg:items-center lg:gap-10 lg:px-6 lg:pb-16">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.image}
                      alt="Ilustração do espetáculo: Ana Terra ao centro, escrevendo, cercada por oito mulheres que cantam"
                      className="mt-8 aspect-[4/3] w-full object-cover sm:aspect-[2/1] sm:max-h-[300px] sm:object-contain lg:mt-0 lg:aspect-[2/1] lg:max-h-none lg:w-[64%]"
                    />
                    <div className="space-y-6 px-6 text-fermento-black lg:w-[36%] lg:px-0">
                      <h2 className="sr-only">{slide.title}</h2>
                      <p className="max-w-md text-base leading-relaxed md:text-lg lg:text-2xl lg:leading-snug">{slide.text}</p>
                      <SlideLinks slide={slide} dark />
                    </div>
                  </div>
                ) : (
                  <>
                    {slide.video && <SlideVideo src={slide.video} poster={slide.poster} active={active} />}
                    {slide.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={slide.image} alt="" className={`absolute inset-0 h-full object-cover ${slide.enquadramento ?? 'w-full object-[82%_center] lg:object-center'}`} />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent lg:bg-gradient-to-r lg:from-black/90 lg:via-black/50" />
                    <div className="container relative mx-auto flex h-full flex-col justify-end px-6 pb-24 lg:justify-center lg:pb-16">
                      <div className="max-w-xl space-y-5 lg:space-y-6">
                        <h2 className="text-balance font-serif text-4xl font-bold leading-[1.05] tracking-tight text-fermento-white md:text-5xl lg:text-6xl">
                          {slide.title}
                        </h2>
                        <p className="max-w-lg text-base leading-relaxed text-fermento-white/90 md:text-lg">{slide.text}</p>
                        <SlideLinks slide={slide} />
                      </div>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-30">
        <div className="container mx-auto flex items-center justify-between px-6">
          <div className="pointer-events-auto -ml-2 flex">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(idx)}
                className="group flex h-11 items-center px-2"
                aria-label={`Ver destaque: ${slide.title}`}
                aria-current={idx === selectedIndex}
              >
                <span
                  className={`h-2 rounded-full transition-all ${
                    idx === selectedIndex
                      ? `w-8 ${claro ? 'bg-fermento-black' : 'bg-fermento-yellow'}`
                      : `w-2 ${claro ? 'bg-fermento-black/35 group-hover:bg-fermento-black' : 'bg-white/50 group-hover:bg-white'}`
                  }`}
                />
              </button>
            ))}
          </div>
          <div className="pointer-events-auto flex gap-2">
            <button type="button" onClick={togglePlay} className={controle} aria-label={playing ? 'Pausar destaques' : 'Passar destaques automaticamente'}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => goTo('prev')} className={controle} aria-label="Destaque anterior">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => goTo('next')} className={controle} aria-label="Próximo destaque">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function SlideLinks({ slide, dark = false }: { slide: Slide; dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <Link
        href={slide.href}
        className={`inline-flex h-12 items-center rounded-md px-6 font-semibold transition-colors ${
          dark
            ? 'bg-fermento-black text-fermento-white hover:bg-fermento-charcoal'
            : 'bg-fermento-yellow text-fermento-black hover:bg-fermento-white'
        }`}
      >
        {slide.cta}
      </Link>
      <Link
        href={slide.clientHref}
        className={`text-sm underline-offset-4 hover:underline ${dark ? 'text-fermento-black/75' : 'text-fermento-white/85'}`}
      >
        {slide.client}
      </Link>
    </div>
  )
}
