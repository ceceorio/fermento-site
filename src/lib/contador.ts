import { promises as fs } from "fs"
import os from "os"
import path from "path"
import crypto from "crypto"
import { publications } from "@/content/publications"

// Contador de pessoas por publicação.
// Os números ficam num JSON FORA da pasta do site (o deploy faz git reset --hard
// e não pode apagar a contagem). Pasta: FERMENTO_DATA_DIR ou ~/fermento-data no VPS.

export const MINIMO_PARA_MOSTRAR = 100
export const COOKIE_PREFIXO = "fc_leitor_"
const COOKIE_DIAS = 3650

// sha256 da chave privada para ver o número antes de chegar a 100
const CHAVE_HASH = "3d1c7032507862e868a8cf687d58983ea498110c43d2645a5a2437fd83ef50de"

const BOTS = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|curl|wget|python|headless|axios|node-fetch|go-http|lighthouse|monitor/i

type Registro = { total: number; leituras: number; downloads: number; atualizadoEm: string }
type Banco = Record<string, Registro>

export const pasta = process.env.FERMENTO_DATA_DIR || path.join(os.homedir(), "fermento-data")
const arquivo = path.join(pasta, "contadores.json")

let fila: Promise<unknown> = Promise.resolve()
function emFila<T>(tarefa: () => Promise<T>): Promise<T> {
  const proxima = fila.then(tarefa, tarefa)
  fila = proxima.catch(() => undefined)
  return proxima
}

async function ler(): Promise<Banco> {
  try {
    return JSON.parse(await fs.readFile(arquivo, "utf8")) as Banco
  } catch {
    return {}
  }
}

async function gravar(banco: Banco) {
  await fs.mkdir(pasta, { recursive: true })
  const tmp = `${arquivo}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(banco, null, 2))
  await fs.rename(tmp, arquivo)
}

export function publicacaoComContador(slug: string) {
  return publications.find((p) => p.slug === slug && p.contador === true)
}

// Cada publicação tem um contador de leitores e, se tiver audiolivro, um de ouvintes.
// leitura = pessoas que acessaram a página; ebook = pessoas que baixaram o ebook;
// audio = pessoas que ouviram ou baixaram o audiolivro. Cada pessoa conta uma vez em cada um.
export type TipoContagem = "leitura" | "ebook" | "audio"
export function chaveDeContagem(slug: string, tipo: TipoContagem = "leitura") {
  return tipo === "audio" ? `${slug}__audio` : tipo === "ebook" ? `${slug}__ebook` : slug
}
export function tipoDaUrl(valor: string | null): TipoContagem {
  return valor === "audio" ? "audio" : valor === "ebook" ? "ebook" : "leitura"
}

export function ehRobo(userAgent: string | null) {
  return !userAgent || BOTS.test(userAgent)
}

export function nomeCookie(slug: string) {
  return COOKIE_PREFIXO + slug.replace(/[^a-z0-9]/gi, "_")
}

export const cookieOpcoes = {
  maxAge: COOKIE_DIAS * 24 * 60 * 60,
  path: "/",
  sameSite: "lax" as const,
  httpOnly: true,
}

export async function totalDe(slug: string): Promise<number> {
  const banco = await ler()
  return banco[slug]?.total ?? 0
}

// Conta a pessoa uma única vez (o cookie diz se ela já foi contada).
export async function registrar(slug: string, tipo: "leitura" | "download", jaContada: boolean) {
  return emFila(async () => {
    const banco = await ler()
    const r: Registro = banco[slug] ?? { total: 0, leituras: 0, downloads: 0, atualizadoEm: "" }
    if (!jaContada) r.total += 1
    if (tipo === "download") r.downloads += 1
    else if (!jaContada) r.leituras += 1
    r.atualizadoEm = new Date().toISOString()
    banco[slug] = r
    try {
      await gravar(banco)
    } catch (e) {
      console.error("[contador] não consegui gravar", arquivo, e)
    }
    return r
  })
}

export function chaveValida(chave: string | null) {
  if (!chave) return false
  const hash = crypto.createHash("sha256").update(chave).digest("hex")
  return hash === CHAVE_HASH
}

export function respostaPublica(total: number) {
  const mostrar = total >= MINIMO_PARA_MOSTRAR
  return { mostrar, total: mostrar ? total : null }
}

// Redireciona com Location relativo (atrás do nginx o request.url pode vir como localhost).
export function redirecionar(destino: string, status = 302) {
  return new Response(null, { status, headers: { Location: destino, "Cache-Control": "no-store" } })
}
