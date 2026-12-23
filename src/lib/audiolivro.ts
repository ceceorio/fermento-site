import { promises as fs, createWriteStream, createReadStream } from "fs"
import path from "path"
import { Readable } from "stream"
import { once } from "events"
import { pipeline } from "stream/promises"
import { publications } from "@/content/publications"
import { pasta } from "@/lib/contador"

// Audiolivros ficam no disco do próprio servidor, fora da pasta do site:
//   <pasta de dados>/audiolivros/<slug>/manifest.json + os arquivos de áudio.
// O manifest é escrito pela rota de importação; sem manifest, o player não aparece.

export type Capitulo = {
  id: string
  titulo: string
  arquivo: string
  duracao: number // segundos
  bytes: number
}

export type Manifest = {
  slug: string
  atualizadoEm: string
  narracao?: string
  creditos?: { funcao: string; nome: string }[]
  capitulos: Capitulo[]
  completo?: { arquivo: string; bytes: number; duracao: number }
}

export type CapituloImportacao = { id: string; titulo: string; url: string; duracao: number; arquivo?: string }
export type PedidoImportacao = {
  capitulos: CapituloImportacao[]
  narracao?: string
  creditos?: { funcao: string; nome: string }[]
  gerarCompleto?: boolean
}

const HOSTS_PERMITIDOS = ["drive.usercontent.google.com", "drive.google.com", "docs.google.com", "github.com", "objects.githubusercontent.com", "raw.githubusercontent.com"]
const MIME: Record<string, string> = { ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".aac": "audio/aac", ".ogg": "audio/ogg", ".zip": "application/zip" }

export function publicacaoComAudio(slug: string) {
  return publications.find((p) => p.slug === slug && p.audiolivro === true)
}

export function pastaDoAudiolivro(slug: string) {
  return path.join(pasta, "audiolivros", slug.replace(/[^a-z0-9-]/gi, ""))
}

export function mimeDe(arquivo: string) {
  return MIME[path.extname(arquivo).toLowerCase()] ?? "application/octet-stream"
}

export async function lerManifest(slug: string): Promise<Manifest | null> {
  try {
    const m = JSON.parse(await fs.readFile(path.join(pastaDoAudiolivro(slug), "manifest.json"), "utf8")) as Manifest
    return m.capitulos?.length ? m : null
  } catch {
    return null
  }
}

// Só arquivos listados no manifest podem ser servidos (nada de caminhos arbitrários).
export async function arquivoPermitido(slug: string, arquivo: string) {
  const m = await lerManifest(slug)
  if (!m) return null
  const cap = m.capitulos.find((c) => c.arquivo === arquivo)
  if (cap) return { manifest: m, capitulo: cap, caminho: path.join(pastaDoAudiolivro(slug), arquivo) }
  if (m.completo?.arquivo === arquivo) return { manifest: m, capitulo: null, caminho: path.join(pastaDoAudiolivro(slug), arquivo) }
  return null
}

export function nomeAmigavel(titulo: string, arquivo: string) {
  const base = titulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9 ._-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
  return `${base}${path.extname(arquivo)}`
}

// ---------- importação (o servidor baixa os arquivos sozinho) ----------

type Estado = { rodando: boolean; etapa: string; feitos: number; total: number; erro?: string; inicio?: string; fim?: string }
const estados = new Map<string, Estado>()

export function estadoImportacao(slug: string): Estado {
  return estados.get(slug) ?? { rodando: false, etapa: "parado", feitos: 0, total: 0 }
}

export async function espacoLivre() {
  try {
    await fs.mkdir(pasta, { recursive: true })
    const s = await fs.statfs(pasta)
    return { livreMB: Math.round((s.bavail * s.bsize) / 1048576), totalMB: Math.round((s.blocks * s.bsize) / 1048576) }
  } catch {
    return null
  }
}

function urlValida(u: string) {
  try {
    const url = new URL(u)
    return url.protocol === "https:" && HOSTS_PERMITIDOS.includes(url.hostname)
  } catch {
    return false
  }
}

async function baixar(url: string, destino: string) {
  const r = await fetch(url, { redirect: "follow" })
  if (!r.ok || !r.body) throw new Error(`download falhou (${r.status}) ${url}`)
  const tipo = r.headers.get("content-type") ?? ""
  if (tipo.includes("text/html")) throw new Error(`o link devolveu uma página em vez do arquivo: ${url}`)
  const tmp = `${destino}.parcial`
  await pipeline(Readable.fromWeb(r.body as import("stream/web").ReadableStream), createWriteStream(tmp))
  await fs.rename(tmp, destino)
  return (await fs.stat(destino)).size
}

export function validarPedido(p: PedidoImportacao): string | null {
  if (!p || !Array.isArray(p.capitulos) || p.capitulos.length === 0) return "nenhum capítulo"
  for (const c of p.capitulos) {
    if (!c.id || !c.titulo || !c.url) return "capítulo sem id, título ou url"
    if (!urlValida(c.url)) return `url não permitida: ${c.url}`
    if (c.arquivo && !/^[a-z0-9._-]+$/i.test(c.arquivo)) return `nome de arquivo inválido: ${c.arquivo}`
  }
  return null
}

export function iniciarImportacao(slug: string, pedido: PedidoImportacao) {
  const atual = estados.get(slug)
  if (atual?.rodando) return false
  const estado: Estado = { rodando: true, etapa: "baixando", feitos: 0, total: pedido.capitulos.length, inicio: new Date().toISOString() }
  estados.set(slug, estado)

  ;(async () => {
    const dir = pastaDoAudiolivro(slug)
    await fs.mkdir(dir, { recursive: true })
    const capitulos: Capitulo[] = []
    for (const c of pedido.capitulos) {
      const arquivo = c.arquivo ?? `${c.id.replace(/[^a-z0-9-]/gi, "")}.mp3`
      const bytes = await baixar(c.url, path.join(dir, arquivo))
      capitulos.push({ id: c.id, titulo: c.titulo, arquivo, duracao: Math.round(c.duracao || 0), bytes })
      estado.feitos += 1
    }

    let completo: Manifest["completo"]
    if (pedido.gerarCompleto !== false && capitulos.every((c) => c.arquivo.endsWith(".mp3"))) {
      // MP3 sem cabeçalhos podem ser emendados byte a byte: vira o "audiolivro completo".
      estado.etapa = "montando arquivo completo"
      const destino = path.join(dir, "audiolivro-completo.mp3")
      const tmp = `${destino}.parcial`
      const saida = createWriteStream(tmp)
      for (const c of capitulos) {
        for await (const pedaco of createReadStream(path.join(dir, c.arquivo))) {
          if (!saida.write(pedaco)) await once(saida, "drain")
        }
      }
      await new Promise<void>((ok, falha) => saida.end((e?: Error | null) => (e ? falha(e) : ok())))
      await fs.rename(tmp, destino)
      completo = {
        arquivo: "audiolivro-completo.mp3",
        bytes: (await fs.stat(destino)).size,
        duracao: capitulos.reduce((s, c) => s + c.duracao, 0),
      }
    }

    const manifest: Manifest = {
      slug,
      atualizadoEm: new Date().toISOString(),
      narracao: pedido.narracao,
      creditos: pedido.creditos,
      capitulos,
      completo,
    }
    const tmp = path.join(dir, "manifest.json.tmp")
    await fs.writeFile(tmp, JSON.stringify(manifest, null, 2))
    await fs.rename(tmp, path.join(dir, "manifest.json"))
    estado.etapa = "concluído"
  })()
    .catch((e) => {
      estado.erro = String(e?.message ?? e)
      estado.etapa = "erro"
      console.error("[audiolivro] importação falhou", e)
    })
    .finally(() => {
      estado.rodando = false
      estado.fim = new Date().toISOString()
    })
  return true
}
