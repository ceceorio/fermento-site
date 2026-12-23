"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Download, Headphones, Pause, Play, RotateCcw, RotateCw, SkipBack, SkipForward, Users } from "lucide-react"

type Capitulo = { id: string; titulo: string; duracao: number; bytes: number; url: string; download: string }
type Dados = {
  narracao: string | null
  creditos: { funcao: string; nome: string }[]
  capitulos: Capitulo[]
  completo: { bytes: number; duracao: number; download: string } | null
}
type Progresso = { capitulo: number; tempo: number }

const VELOCIDADES = [1, 1.25, 1.5, 1.75, 2, 0.75]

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
  return h > 0 ? `${h}h${m > 0 ? ` ${m}min` : ""}` : `${m} min`
}

function megas(bytes: number) {
  return `${Math.max(1, Math.round(bytes / 1048576))} MB`
}

function lerProgresso(chave: string): Progresso | null {
  try {
    const v = JSON.parse(localStorage.getItem(chave) ?? "null")
    return v && typeof v.capitulo === "number" && typeof v.tempo === "number" ? v : null
  } catch {
    return null
  }
}

function gravarProgresso(chave: string, p: Progresso) {
  try {
    localStorage.setItem(chave, JSON.stringify(p))
  } catch {
    /* navegador sem armazenamento: segue sem lembrar */
  }
}

export function AudioLivroPlayer({ slug, titulo, autores, capa }: { slug: string; titulo: string; autores?: string; capa?: string }) {
  const [dados, setDados] = useState<Dados | null>(null)
  const [atual, setAtual] = useState(0)
  const [tocando, setTocando] = useState(false)
  const [tempo, setTempo] = useState(0)
  const [duracao, setDuracao] = useState(0)
  const [velocidade, setVelocidade] = useState(1)
  const [retomar, setRetomar] = useState<Progresso | null>(null)
  const [ouvintes, setOuvintes] = useState<number | null>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const pularPara = useRef<number | null>(null)
  const tocarAoCarregar = useRef(false)
  const contado = useRef(false)
  const chaveProgresso = `audiolivro:${slug}`

  // carrega a lista de capítulos; sem audiolivro no servidor, o componente não aparece
  useEffect(() => {
    let ativo = true
    fetch(`/api/audio/${slug}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: Dados | null) => {
        if (!ativo || !d?.capitulos?.length) return
        setDados(d)
        const p = lerProgresso(chaveProgresso)
        if (p && p.capitulo < d.capitulos.length && (p.capitulo > 0 || p.tempo > 10)) setRetomar(p)
      })
      .catch(() => undefined)
    fetch(`/api/contador/${slug}?tipo=audio`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => ativo && d?.mostrar && setOuvintes(d.total))
      .catch(() => undefined)
    return () => {
      ativo = false
    }
  }, [slug, chaveProgresso])

  const capitulo = dados?.capitulos[atual]

  const contarOuvinte = useCallback(() => {
    if (contado.current) return
    contado.current = true
    fetch(`/api/contador/${slug}?tipo=audio`, { method: "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.mostrar && setOuvintes(d.total))
      .catch(() => undefined)
  }, [slug])

  const irPara = useCallback(
    (indice: number, segundos = 0, tocar = true) => {
      if (!dados || indice < 0 || indice >= dados.capitulos.length) return
      setRetomar(null)
      if (indice === atual && audio.current?.src) {
        audio.current.currentTime = segundos
        if (tocar) void audio.current.play()
        return
      }
      pularPara.current = segundos
      tocarAoCarregar.current = tocar
      setTempo(segundos)
      setDuracao(dados.capitulos[indice].duracao)
      setAtual(indice)
    },
    [dados, atual]
  )

  // troca de capítulo: novo src, posição e play
  useEffect(() => {
    const a = audio.current
    if (!a || !capitulo) return
    if (a.getAttribute("src") !== capitulo.url) {
      a.src = capitulo.url
      a.load()
    }
  }, [capitulo])

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = velocidade
  }, [velocidade, atual])

  const alternar = () => {
    const a = audio.current
    if (!a) return
    if (retomar) {
      irPara(retomar.capitulo, retomar.tempo)
      return
    }
    if (a.paused) void a.play()
    else a.pause()
  }

  const avancar = (seg: number) => {
    const a = audio.current
    if (!a) return
    a.currentTime = Math.min(Math.max(0, a.currentTime + seg), (a.duration || duracao) - 0.5)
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

  return (
    <section id="audiolivro" className="px-4 py-16 md:px-6 border-b border-fermento-border bg-fermento-black scroll-mt-20">
      <div className="container mx-auto max-w-4xl space-y-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-fermento-yellow text-sm font-medium uppercase tracking-wider">
            <Headphones size={18} /> Audiolivro
          </div>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-fermento-white">Ouça o livro</h2>
          <p className="text-fermento-gray">
            {dados.capitulos.length} capítulos · {duracaoLonga(total)}
            {dados.narracao ? ` · Narração: ${dados.narracao}` : ""}
          </p>
          {ouvintes !== null && (
            <p className="inline-flex items-center gap-2 text-sm text-fermento-gray">
              <Users size={16} className="text-fermento-yellow" />
              <span>
                <strong className="text-fermento-white">{ouvintes.toLocaleString("pt-BR")}</strong> pessoas já ouviram este livro
              </span>
            </p>
          )}
        </div>

        {/* PLAYER */}
        <div className="rounded-xl border border-fermento-border bg-fermento-charcoal p-5 md:p-6 space-y-5 shadow-2xl">
          <div className="flex items-center gap-4">
            {capa && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={capa} alt="" className="w-14 h-20 object-cover rounded border border-fermento-border shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-widest text-fermento-yellow">
                Capítulo {atual + 1} de {dados.capitulos.length}
              </p>
              <p className="font-serif text-lg md:text-xl text-fermento-white truncate">{capitulo.titulo}</p>
            </div>
          </div>

          {retomar && (
            <button
              onClick={() => irPara(retomar.capitulo, retomar.tempo)}
              className="w-full text-left rounded-md border border-fermento-yellow/40 bg-fermento-black px-4 py-3 text-sm text-fermento-white hover:border-fermento-yellow"
            >
              Continuar de onde parou: <strong>{dados.capitulos[retomar.capitulo].titulo}</strong> · {relogio(retomar.tempo)}
            </button>
          )}

          <div className="space-y-1">
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(durAtual))}
              step={1}
              value={Math.min(Math.floor(tempo), Math.floor(durAtual))}
              onChange={(e) => {
                const v = Number(e.target.value)
                setTempo(v)
                if (audio.current) audio.current.currentTime = v
              }}
              aria-label="Posição no capítulo"
              className="w-full accent-[#F5C400] h-2 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-fermento-gray tabular-nums">
              <span>{relogio(tempo)}</span>
              <span>-{relogio(Math.max(0, durAtual - tempo))}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setVelocidade(VELOCIDADES[(VELOCIDADES.indexOf(velocidade) + 1) % VELOCIDADES.length])}
              className="w-14 rounded-md border border-fermento-border py-2 text-sm font-bold text-fermento-white tabular-nums hover:border-fermento-yellow"
              aria-label="Velocidade"
            >
              {String(velocidade).replace(".", ",")}x
            </button>
            <div className="flex items-center gap-1 sm:gap-3">
              <button onClick={() => irPara(atual - 1)} disabled={atual === 0} aria-label="Capítulo anterior" className="p-2 text-fermento-white disabled:opacity-30 hover:text-fermento-yellow">
                <SkipBack size={22} />
              </button>
              <button onClick={() => avancar(-15)} aria-label="Voltar 15 segundos" className="relative p-2 text-fermento-white hover:text-fermento-yellow">
                <RotateCcw size={26} />
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold pt-0.5">15</span>
              </button>
              <button
                onClick={alternar}
                aria-label={tocando ? "Pausar" : "Tocar"}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-fermento-yellow text-fermento-black hover:opacity-90"
              >
                {tocando ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" className="ml-1" />}
              </button>
              <button onClick={() => avancar(30)} aria-label="Avançar 30 segundos" className="relative p-2 text-fermento-white hover:text-fermento-yellow">
                <RotateCw size={26} />
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold pt-0.5">30</span>
              </button>
              <button
                onClick={() => irPara(atual + 1)}
                disabled={atual === dados.capitulos.length - 1}
                aria-label="Próximo capítulo"
                className="p-2 text-fermento-white disabled:opacity-30 hover:text-fermento-yellow"
              >
                <SkipForward size={22} />
              </button>
            </div>
            <a href={capitulo.download} aria-label="Baixar este capítulo" className="w-14 flex justify-center py-2 text-fermento-gray hover:text-fermento-yellow">
              <Download size={20} />
            </a>
          </div>

          <audio
            ref={audio}
            preload="metadata"
            className="hidden"
            onLoadedMetadata={(e) => {
              const a = e.currentTarget
              a.playbackRate = velocidade
              if (isFinite(a.duration)) setDuracao(a.duration)
              if (pularPara.current !== null) {
                a.currentTime = pularPara.current
                pularPara.current = null
              }
              if (tocarAoCarregar.current) {
                tocarAoCarregar.current = false
                void a.play()
              }
            }}
            onTimeUpdate={(e) => {
              const t = e.currentTarget.currentTime
              setTempo(t)
              if (Math.floor(t) % 5 === 0) gravarProgresso(chaveProgresso, { capitulo: atual, tempo: t })
            }}
            onPlay={() => {
              setTocando(true)
              setRetomar(null)
              contarOuvinte()
            }}
            onPause={(e) => {
              setTocando(false)
              gravarProgresso(chaveProgresso, { capitulo: atual, tempo: e.currentTarget.currentTime })
            }}
            onEnded={() => {
              if (atual < dados.capitulos.length - 1) irPara(atual + 1)
              else {
                setTocando(false)
                gravarProgresso(chaveProgresso, { capitulo: 0, tempo: 0 })
              }
            }}
          />
        </div>

        {/* CAPÍTULOS */}
        <div className="space-y-3">
          <h3 className="font-serif text-xl text-fermento-white">Capítulos</h3>
          <ol className="divide-y divide-fermento-border rounded-xl border border-fermento-border overflow-hidden">
            {dados.capitulos.map((c, i) => {
              const ativo = i === atual
              return (
                <li key={c.id} className={`flex items-center ${ativo ? "bg-fermento-charcoal" : "bg-fermento-black"}`}>
                  <button
                    onClick={() => (ativo && audio.current?.src ? alternar() : irPara(i))}
                    className="flex flex-1 items-center gap-4 px-4 py-3 text-left min-w-0 hover:bg-fermento-charcoal"
                  >
                    <span className={`w-7 shrink-0 text-sm tabular-nums ${ativo ? "text-fermento-yellow" : "text-fermento-gray"}`}>
                      {ativo && tocando ? <Pause size={16} fill="currentColor" /> : String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`flex-1 truncate ${ativo ? "text-fermento-yellow font-medium" : "text-fermento-white"}`}>{c.titulo}</span>
                    <span className="shrink-0 text-xs text-fermento-gray tabular-nums">{relogio(c.duracao)}</span>
                  </button>
                  <a href={c.download} aria-label={`Baixar ${c.titulo}`} className="px-4 py-3 text-fermento-gray hover:text-fermento-yellow">
                    <Download size={18} />
                  </a>
                </li>
              )
            })}
          </ol>
        </div>

        {dados.completo && (
          <a
            href={dados.completo.download}
            className="inline-flex w-full sm:w-auto items-center justify-center rounded-md border border-fermento-yellow px-6 py-4 text-base font-bold text-fermento-yellow hover:bg-fermento-yellow hover:text-fermento-black"
          >
            <Download className="mr-2 h-5 w-5" /> Baixar o audiolivro completo (MP3 · {megas(dados.completo.bytes)})
          </a>
        )}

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
    </section>
  )
}
