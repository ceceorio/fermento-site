"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Check, Download, Headphones, Loader2, Moon, Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward, Users } from "lucide-react"

type Capitulo = { id: string; titulo: string; duracao: number; bytes: number; url: string; download: string }
type Dados = {
  isbn: string | null
  narracao: string | null
  creditos: { funcao: string; nome: string }[]
  capitulos: Capitulo[]
  completo: { bytes: number; duracao: number; download: string } | null
}
type Progresso = { capitulo: number; tempo: number }

const VELOCIDADES = [1, 1.25, 1.5, 1.75, 2, 0.75]
// timer de sono: minutos, ou -1 = "fim do capítulo"
const TIMERS = [0, 15, 30, 60, -1]

function relogio(seg: number) {
  if (!isFinite(seg) || seg < 0) seg = 0
  const h = Math.floor(seg / 3600)
  const m = Math.floor((seg % 3600) / 60)
  const s = Math.floor(seg % 60)
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`
}

function duracaoLonga(seg: number) {
  const h = Math.floor(seg / 3600)
  const m = Math.round((seg % 3600) / 60)
  return h > 0 ? `${h}h${m > 0 ? String(m).padStart(2, "0") : ""}` : `${m} min`
}

function megas(bytes: number) {
  return `${Math.max(1, Math.round(bytes / 1048576))} MB`
}

function ler<T>(chave: string, padrao: T): T {
  try {
    const v = localStorage.getItem(chave)
    return v ? (JSON.parse(v) as T) : padrao
  } catch {
    return padrao
  }
}

function gravar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    /* navegador sem armazenamento: segue sem lembrar */
  }
}

export function AudioLivroPlayer({ slug, titulo, autores, capa }: { slug: string; titulo: string; autores?: string; capa?: string }) {
  const [dados, setDados] = useState<Dados | null>(null)
  const [atual, setAtual] = useState(0)
  const [iniciado, setIniciado] = useState(false)
  const [tocando, setTocando] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [tempo, setTempo] = useState(0)
  const [duracao, setDuracao] = useState(0)
  const [velocidade, setVelocidade] = useState(1)
  const [timer, setTimer] = useState(0)
  const [timerFim, setTimerFim] = useState<number | null>(null)
  const [agora, setAgora] = useState(0)
  const [retomar, setRetomar] = useState<Progresso | null>(null)
  const [ouvidos, setOuvidos] = useState<string[]>([])
  const [ouvintes, setOuvintes] = useState<number | null>(null)
  const [playerVisivel, setPlayerVisivel] = useState(true)
  const audio = useRef<HTMLAudioElement>(null)
  const cartao = useRef<HTMLDivElement>(null)
  const pularPara = useRef<number | null>(null)
  const contado = useRef(false)
  const chaveProgresso = `audiolivro:${slug}`
  const chaveOuvidos = `audiolivro:${slug}:ouvidos`

  // carrega a lista de capítulos; sem audiolivro no servidor, o componente não aparece
  useEffect(() => {
    let ativo = true
    fetch(`/api/audio/${slug}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: Dados | null) => {
        if (!ativo || !d?.capitulos?.length) return
        setDados(d)
        setDuracao(d.capitulos[0].duracao)
        setOuvidos(ler<string[]>(chaveOuvidos, []))
        const p = ler<Progresso | null>(chaveProgresso, null)
        if (p && typeof p.capitulo === "number" && p.capitulo < d.capitulos.length && (p.capitulo > 0 || p.tempo > 10)) {
          setRetomar(p)
          setAtual(p.capitulo)
          setTempo(p.tempo)
          setDuracao(d.capitulos[p.capitulo].duracao)
          pularPara.current = p.tempo
        }
      })
      .catch(() => undefined)
    fetch(`/api/contador/${slug}?tipo=audio`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => ativo && d?.mostrar && setOuvintes(d.total))
      .catch(() => undefined)
    return () => {
      ativo = false
    }
  }, [slug, chaveProgresso, chaveOuvidos])

  // mini-player aparece quando o player principal sai da tela
  useEffect(() => {
    const el = cartao.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const obs = new IntersectionObserver(([e]) => setPlayerVisivel(e.isIntersecting), { threshold: 0.15 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [dados])

  const capitulo = dados?.capitulos[atual]

  const contarOuvinte = useCallback(() => {
    if (contado.current) return
    contado.current = true
    fetch(`/api/contador/${slug}?tipo=audio`, { method: "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.mostrar && setOuvintes(d.total))
      .catch(() => undefined)
  }, [slug])

  const marcarOuvido = useCallback(
    (id: string) => {
      setOuvidos((lista) => {
        if (lista.includes(id)) return lista
        const nova = [...lista, id]
        gravar(chaveOuvidos, nova)
        return nova
      })
    },
    [chaveOuvidos]
  )

  // carrega o capítulo só quando a pessoa der play (nada é baixado antes disso)
  const carregarETocar = useCallback(
    (indice: number, segundos: number) => {
      const a = audio.current
      if (!a || !dados) return
      const c = dados.capitulos[indice]
      setIniciado(true)
      setRetomar(null)
      if (a.getAttribute("src") !== c.url) {
        pularPara.current = segundos
        a.src = c.url
        a.load()
      } else {
        a.currentTime = segundos
      }
      setCarregando(true)
      void a.play().catch(() => setCarregando(false))
    },
    [dados]
  )

  const irPara = useCallback(
    (indice: number, segundos = 0) => {
      if (!dados || indice < 0 || indice >= dados.capitulos.length) return
      setAtual(indice)
      setTempo(segundos)
      setDuracao(dados.capitulos[indice].duracao)
      carregarETocar(indice, segundos)
    },
    [dados, carregarETocar]
  )

  const alternar = () => {
    const a = audio.current
    if (!a) return
    if (!iniciado || !a.getAttribute("src")) {
      carregarETocar(atual, retomar?.tempo ?? tempo)
      return
    }
    if (a.paused) void a.play()
    else a.pause()
  }

  const avancar = (seg: number) => {
    const a = audio.current
    if (!a || !iniciado) return
    a.currentTime = Math.min(Math.max(0, a.currentTime + seg), (a.duration || duracao) - 0.5)
  }

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = velocidade
  }, [velocidade, atual])

  // timer de sono
  useEffect(() => {
    if (!timerFim) return
    const id = setInterval(() => {
      setAgora(Date.now())
      if (Date.now() >= timerFim) {
        audio.current?.pause()
        setTimer(0)
        setTimerFim(null)
      }
    }, 1000)
    return () => clearInterval(id)
  }, [timerFim])

  const trocarTimer = () => {
    const proximo = TIMERS[(TIMERS.indexOf(timer) + 1) % TIMERS.length]
    setTimer(proximo)
    setAgora(Date.now())
    setTimerFim(proximo > 0 ? Date.now() + proximo * 60000 : null)
  }

  // tela de bloqueio / fones / central de controle
  useEffect(() => {
    if (!capitulo || typeof navigator === "undefined" || !("mediaSession" in navigator)) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: capitulo.titulo,
      artist: autores ?? "",
      album: titulo,
      artwork: capa ? [{ src: capa, sizes: "1000x1500", type: "image/jpeg" }] : [],
    })
    const acoes: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", () => void audio.current?.play()],
      ["pause", () => audio.current?.pause()],
      ["seekbackward", () => avancar(-15)],
      ["seekforward", () => avancar(30)],
      ["previoustrack", () => irPara(atual - 1)],
      ["nexttrack", () => irPara(atual + 1)],
    ]
    for (const [acao, fn] of acoes) {
      try {
        navigator.mediaSession.setActionHandler(acao, fn)
      } catch {
        /* ação não suportada */
      }
    }
  })

  if (!dados || !capitulo) return null

  const total = dados.capitulos.reduce((s, c) => s + c.duracao, 0)
  const durAtual = duracao || capitulo.duracao
  const pct = durAtual > 0 ? Math.min(100, (tempo / durAtual) * 100) : 0
  const ouvidosCount = ouvidos.length
  const restanteTimer = timerFim ? Math.max(0, Math.round((timerFim - agora) / 1000)) : 0
  const rotuloTimer = timer === -1 ? "Fim do cap." : timer > 0 ? relogio(restanteTimer) : "Timer"

  const botaoPlay = (tamanho: "g" | "p") => (
    <button
      onClick={alternar}
      aria-label={tocando ? "Pausar" : "Tocar"}
      className={`flex shrink-0 items-center justify-center rounded-full bg-fermento-yellow text-fermento-black transition hover:opacity-90 active:scale-95 ${
        tamanho === "g" ? "h-[72px] w-[72px]" : "h-11 w-11"
      }`}
    >
      {carregando && tocando ? (
        <Loader2 size={tamanho === "g" ? 30 : 20} className="animate-spin" />
      ) : tocando ? (
        <Pause size={tamanho === "g" ? 32 : 20} fill="currentColor" />
      ) : (
        <Play size={tamanho === "g" ? 32 : 20} fill="currentColor" className="ml-1" />
      )}
    </button>
  )

  return (
    <section id="audiolivro" className="px-4 py-16 md:px-6 border-b border-fermento-border bg-fermento-black scroll-mt-20">
      <div className="container mx-auto max-w-4xl space-y-8">
        {/* CABEÇALHO */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-fermento-yellow text-sm font-medium uppercase tracking-wider">
            <Headphones size={18} /> Audiolivro gratuito
          </div>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-fermento-white">Ouça o livro inteiro</h2>
          <p className="text-fermento-gray">
            {dados.capitulos.length} faixas · {duracaoLonga(total)} de leitura
            {dados.narracao ? ` · Narração: ${dados.narracao}` : ""}
          </p>
          {ouvintes !== null && (
            <p className="inline-flex items-center gap-2 text-sm text-fermento-gray">
              <Users size={16} className="text-fermento-yellow" />
              <span>
                <strong className="text-fermento-white">{ouvintes.toLocaleString("pt-BR")}</strong> pessoas já ouviram ou baixaram o audiolivro
              </span>
            </p>
          )}
        </div>

        {/* PLAYER PRINCIPAL */}
        <div ref={cartao} className="rounded-2xl border border-fermento-border bg-fermento-charcoal p-5 md:p-7 space-y-6 shadow-2xl">
          <div className="flex items-center gap-4">
            {capa && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={capa} alt="" className="w-16 h-24 object-cover rounded-md border border-fermento-border shrink-0 shadow-lg" />
            )}
            <div className="min-w-0 space-y-1">
              <p className="text-xs uppercase tracking-widest text-fermento-yellow">
                Faixa {atual + 1} de {dados.capitulos.length}
              </p>
              <p className="font-serif text-xl md:text-2xl leading-snug text-fermento-white">{capitulo.titulo}</p>
            </div>
          </div>

          {retomar && !iniciado && (
            <button
              onClick={() => irPara(retomar.capitulo, retomar.tempo)}
              className="flex w-full items-center gap-3 rounded-xl border border-fermento-yellow/50 bg-fermento-black px-4 py-3 text-left text-sm text-fermento-white hover:border-fermento-yellow"
            >
              <Play size={18} className="shrink-0 text-fermento-yellow" fill="currentColor" />
              <span>
                Continuar de onde você parou: <strong>{dados.capitulos[retomar.capitulo].titulo}</strong>, em {relogio(retomar.tempo)}
              </span>
            </button>
          )}

          {/* barra de progresso */}
          <div className="space-y-2">
            <div className="relative h-6 flex items-center">
              <div className="absolute inset-x-0 h-1.5 rounded-full bg-fermento-border" />
              <div className="absolute left-0 h-1.5 rounded-full bg-fermento-yellow" style={{ width: `${pct}%` }} />
              <input
                type="range"
                min={0}
                max={Math.max(1, Math.floor(durAtual))}
                step={1}
                value={Math.min(Math.floor(tempo), Math.floor(durAtual))}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  setTempo(v)
                  if (audio.current && iniciado) audio.current.currentTime = v
                  else pularPara.current = v
                }}
                aria-label="Posição na faixa"
                className="player-range absolute inset-x-0 w-full cursor-pointer"
              />
            </div>
            <div className="flex justify-between text-xs text-fermento-gray tabular-nums">
              <span>{relogio(tempo)}</span>
              <span>-{relogio(Math.max(0, durAtual - tempo))}</span>
            </div>
          </div>

          {/* controles principais */}
          <div className="flex items-center justify-center gap-2 sm:gap-5">
            <button onClick={() => irPara(atual - 1)} disabled={atual === 0} aria-label="Faixa anterior" className="p-2.5 text-fermento-white disabled:opacity-25 hover:text-fermento-yellow">
              <SkipBack size={24} />
            </button>
            <button onClick={() => avancar(-15)} aria-label="Voltar 15 segundos" className="relative p-2.5 text-fermento-white hover:text-fermento-yellow">
              <RotateCcw size={30} />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold pt-0.5">15</span>
            </button>
            {botaoPlay("g")}
            <button onClick={() => avancar(30)} aria-label="Avançar 30 segundos" className="relative p-2.5 text-fermento-white hover:text-fermento-yellow">
              <RotateCw size={30} />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold pt-0.5">30</span>
            </button>
            <button
              onClick={() => irPara(atual + 1)}
              disabled={atual === dados.capitulos.length - 1}
              aria-label="Próxima faixa"
              className="p-2.5 text-fermento-white disabled:opacity-25 hover:text-fermento-yellow"
            >
              <SkipForward size={24} />
            </button>
          </div>

          {/* controles secundários */}
          <div className="grid grid-cols-3 gap-2 border-t border-fermento-border pt-4 text-sm">
            <button
              onClick={() => setVelocidade(VELOCIDADES[(VELOCIDADES.indexOf(velocidade) + 1) % VELOCIDADES.length])}
              className="flex flex-col items-center gap-1 rounded-lg py-2 text-fermento-white hover:bg-fermento-black"
              aria-label="Mudar velocidade"
            >
              <span className="font-bold tabular-nums">{String(velocidade).replace(".", ",")}x</span>
              <span className="text-[11px] text-fermento-gray">Velocidade</span>
            </button>
            <button
              onClick={trocarTimer}
              className={`flex flex-col items-center gap-1 rounded-lg py-2 hover:bg-fermento-black ${timer !== 0 ? "text-fermento-yellow" : "text-fermento-white"}`}
              aria-label="Timer para pausar"
            >
              <span className="flex items-center gap-1 font-bold tabular-nums">
                <Moon size={14} /> {timer === 0 ? "Desligado" : rotuloTimer}
              </span>
              <span className="text-[11px] text-fermento-gray">Timer de sono</span>
            </button>
            <a href={capitulo.download} className="flex flex-col items-center gap-1 rounded-lg py-2 text-fermento-white hover:bg-fermento-black" aria-label="Baixar esta faixa">
              <Download size={18} />
              <span className="text-[11px] text-fermento-gray">Baixar faixa</span>
            </a>
          </div>

        </div>

          <audio
            ref={audio}
            preload="none"
            className="hidden"
            onLoadedMetadata={(e) => {
              const a = e.currentTarget
              a.playbackRate = velocidade
              if (isFinite(a.duration)) setDuracao(a.duration)
              if (pularPara.current !== null) {
                a.currentTime = pularPara.current
                pularPara.current = null
              }
            }}
            onWaiting={() => setCarregando(true)}
            onPlaying={() => setCarregando(false)}
            onTimeUpdate={(e) => {
              const t = e.currentTarget.currentTime
              setTempo(t)
              if (Math.floor(t) % 5 === 0) gravar(chaveProgresso, { capitulo: atual, tempo: t })
              if (durAtual - t < 15) marcarOuvido(capitulo.id)
            }}
            onPlay={() => {
              setTocando(true)
              contarOuvinte()
            }}
            onPause={(e) => {
              setTocando(false)
              setCarregando(false)
              gravar(chaveProgresso, { capitulo: atual, tempo: e.currentTarget.currentTime })
            }}
            onEnded={() => {
              marcarOuvido(capitulo.id)
              if (timer === -1) {
                setTocando(false)
                setTimer(0)
                gravar(chaveProgresso, { capitulo: Math.min(atual + 1, dados.capitulos.length - 1), tempo: 0 })
                return
              }
              if (atual < dados.capitulos.length - 1) irPara(atual + 1)
              else {
                setTocando(false)
                gravar(chaveProgresso, { capitulo: 0, tempo: 0 })
              }
            }}
          />

        {/* FAIXAS */}
        <div className="space-y-3">
          <div className="flex items-end justify-between gap-4">
            <h3 className="font-serif text-xl text-fermento-white">Faixas</h3>
            {ouvidosCount > 0 && (
              <p className="text-xs text-fermento-gray">
                {ouvidosCount} de {dados.capitulos.length} ouvidas
              </p>
            )}
          </div>
          <ol className="divide-y divide-fermento-border rounded-2xl border border-fermento-border overflow-hidden">
            {dados.capitulos.map((c, i) => {
              const ativo = i === atual
              const ouvido = ouvidos.includes(c.id)
              return (
                <li key={c.id} className={`relative flex items-center ${ativo ? "bg-fermento-charcoal" : "bg-fermento-black"}`}>
                  {ativo && iniciado && <div className="absolute left-0 bottom-0 h-0.5 bg-fermento-yellow" style={{ width: `${pct}%` }} />}
                  <button
                    onClick={() => (ativo && iniciado ? alternar() : irPara(i))}
                    className="flex flex-1 items-center gap-3 px-4 py-3.5 text-left min-w-0 hover:bg-fermento-charcoal"
                    aria-label={`Tocar ${c.titulo}`}
                  >
                    <span className={`flex w-7 shrink-0 justify-center text-sm tabular-nums ${ativo ? "text-fermento-yellow" : "text-fermento-gray"}`}>
                      {ativo && tocando ? (
                        <span className="flex items-end gap-0.5 h-4" aria-hidden>
                          <span className="w-1 bg-fermento-yellow animate-pulse h-2" />
                          <span className="w-1 bg-fermento-yellow animate-pulse h-4 [animation-delay:150ms]" />
                          <span className="w-1 bg-fermento-yellow animate-pulse h-3 [animation-delay:300ms]" />
                        </span>
                      ) : ouvido && !ativo ? (
                        <Check size={16} className="text-fermento-yellow/70" />
                      ) : (
                        String(i + 1).padStart(2, "0")
                      )}
                    </span>
                    <span className={`flex-1 leading-snug ${ativo ? "text-fermento-yellow font-medium" : ouvido ? "text-fermento-gray" : "text-fermento-white"}`}>
                      {c.titulo}
                    </span>
                    <span className="shrink-0 text-xs text-fermento-gray tabular-nums">{relogio(c.duracao)}</span>
                  </button>
                  <a href={c.download} aria-label={`Baixar ${c.titulo}`} className="self-stretch flex items-center px-4 text-fermento-gray hover:text-fermento-yellow">
                    <Download size={18} />
                  </a>
                </li>
              )
            })}
          </ol>
        </div>

        {/* DOWNLOAD COMPLETO + DADOS */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          {dados.completo && (
            <a
              href={dados.completo.download}
              className="inline-flex items-center justify-center rounded-xl border border-fermento-yellow px-6 py-4 text-base font-bold text-fermento-yellow hover:bg-fermento-yellow hover:text-fermento-black"
            >
              <Download className="mr-2 h-5 w-5" /> Baixar o audiolivro completo
              <span className="ml-2 font-normal opacity-80">MP3 · {megas(dados.completo.bytes)}</span>
            </a>
          )}
          {dados.isbn && <p className="text-xs text-fermento-gray">ISBN do audiolivro: {dados.isbn}</p>}
        </div>

        {dados.creditos.length > 0 && (
          <dl className="grid gap-3 sm:grid-cols-2 text-sm">
            {dados.creditos.map((c) => (
              <div key={c.funcao + c.nome}>
                <dt className="text-fermento-gray">{c.funcao}</dt>
                <dd className="text-fermento-white">{c.nome}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* MINI-PLAYER FIXO (aparece quando o player principal sai da tela) */}
      {iniciado && !playerVisivel && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-fermento-border bg-fermento-charcoal/95 backdrop-blur pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(0,0,0,0.5)]">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-fermento-border">
            <div className="h-full bg-fermento-yellow" style={{ width: `${pct}%` }} />
          </div>
          <div className="container mx-auto max-w-4xl flex items-center gap-3 px-4 py-2.5">
            <button
              onClick={() => cartao.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
              aria-label="Abrir o player"
            >
              {capa && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={capa} alt="" className="h-11 w-8 shrink-0 rounded object-cover" />
              )}
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-fermento-white">{capitulo.titulo}</span>
                <span className="block text-xs text-fermento-gray tabular-nums">
                  {relogio(tempo)} / {relogio(durAtual)}
                </span>
              </span>
            </button>
            <button onClick={() => avancar(-15)} aria-label="Voltar 15 segundos" className="relative p-2 text-fermento-white">
              <RotateCcw size={24} />
              <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold pt-0.5">15</span>
            </button>
            {botaoPlay("p")}
          </div>
        </div>
      )}
    </section>
  )
}
