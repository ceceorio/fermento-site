import { metaPagina } from "@/lib/seo"

export const metadata = metaPagina({
  titulo: "Radar Fermento: editais e oportunidades",
  descricao: "Notícias, editais e oportunidades para quem atua na cultura, no social e na economia criativa.",
  caminho: "/radar",
})

export default function RadarLayout({ children }: { children: React.ReactNode }) {
  return children
}
