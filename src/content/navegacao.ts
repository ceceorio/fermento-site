// Menu do site. Mudou aqui, muda no topo, no celular e no rodapé.
export type ItemMenu = { nome: string; href: string; detalhe?: string }
export type GrupoMenu = { nome: string; href?: string; itens?: ItemMenu[] }

export const menu: GrupoMenu[] = [
  {
    nome: "A Fermento",
    itens: [
      { nome: "Sobre a Fermento", href: "/sobre", detalhe: "Quem somos e como trabalhamos" },
      { nome: "Áreas de atuação", href: "/areas", detalhe: "Os cinco eixos do nosso trabalho" },
      { nome: "Clientes e parceiros", href: "/clientes-e-parceiros", detalhe: "Instituições e projetos em parceria" },
      { nome: "Plataforma Fermento", href: "/sistema-fermento", detalhe: "Nosso sistema de gestão" },
    ],
  },
  {
    nome: "Projetos",
    itens: [
      { nome: "Todos os projetos", href: "/projetos", detalhe: "Próprios, sob gestão e em parceria" },
      { nome: "Casa Amarela Providência", href: "/projetos/casa-amarela-providencia", detalhe: "Instituição sob gestão" },
      { nome: "Can Art Change the World – Brasil", href: "/projetos/can-art-change-the-world-brasil", detalhe: "Instituição sob gestão" },
      { nome: "Instituto Terra Nova", href: "/projetos/instituto-terra-nova", detalhe: "Instituição sob gestão" },
    ],
  },
  { nome: "Em captação", href: "/projetos-em-captacao" },
  { nome: "Publicações", href: "/publicacoes" },
  {
    nome: "Leis e editais",
    itens: [
      { nome: "Leis de incentivo", href: "/leis-de-incentivo", detalhe: "Como patrocinar com imposto" },
      { nome: "Radar Fermento", href: "/radar", detalhe: "Editais, chamadas e notícias do setor" },
    ],
  },
]

/** A página atual está dentro deste endereço? (/projetos não conta para /projetos-em-captacao) */
export function dentroDe(atual: string, href: string) {
  return atual === href || atual.startsWith(`${href}/`)
}

export function grupoAtivo(atual: string, grupo: GrupoMenu) {
  if (grupo.href) return dentroDe(atual, grupo.href)
  return !!grupo.itens?.some((i) => dentroDe(atual, i.href))
}
