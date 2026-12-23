import Link from "next/link"
import { menu } from "@/content/navegacao"

const link = "inline-flex min-h-9 items-center transition-colors hover:text-fermento-yellow"

export function Footer() {
  const grupos = menu.filter((g) => g.itens)
  const diretos = menu.filter((g) => g.href)
  return (
    <footer className="w-full border-t border-fermento-border bg-fermento-black py-12 md:py-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1fr_0.9fr_1.2fr_0.8fr_1.3fr]">
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <Link href="/" aria-label="Fermento Cultural, página inicial" className="inline-block opacity-80 transition-opacity hover:opacity-100">
              <span
                aria-hidden="true"
                className="block h-12 w-[124px] bg-fermento-white"
                style={{
                  WebkitMask: "url(/logo_fermento_new.png) -35px -27px / 190px 107px no-repeat",
                  mask: "url(/logo_fermento_new.png) -35px -27px / 190px 107px no-repeat",
                }}
              />
            </Link>
            <p className="max-w-xs text-balance text-sm text-fermento-gray">
              Gestão sociocultural, projetos e territórios criativos, a partir do Rio de Janeiro.
            </p>
          </div>

          {grupos.map((grupo) => (
            <div key={grupo.nome} className="space-y-3">
              <h2 className="font-serif text-lg font-medium text-fermento-white">{grupo.nome}</h2>
              <ul className="text-sm text-fermento-gray">
                {grupo.itens?.map((item) => (
                  <li key={item.href}><Link href={item.href} className={link}>{item.nome}</Link></li>
                ))}
                {grupo.nome === "Projetos" && diretos.map((d) => (
                  <li key={d.nome}><Link href={d.href!} className={link}>{d.nome}</Link></li>
                ))}
              </ul>
            </div>
          ))}

          <div className="space-y-3">
            <h2 className="font-serif text-lg font-medium text-fermento-white">Contato</h2>
            <ul className="text-sm text-fermento-gray">
              <li><a href="mailto:contato@fermentocultural.com.br" className={link}>contato@fermentocultural.com.br</a></li>
              <li><a href="https://wa.me/5521968848686" target="_blank" rel="noopener noreferrer" className={link}>WhatsApp (21) 96884-8686</a></li>
              <li><a href="https://www.instagram.com/fermentocultural_/" target="_blank" rel="noopener noreferrer" className={link}>Instagram</a></li>
            </ul>
          </div>
        </div>

        <p className="mt-12 border-t border-fermento-border pt-8 text-xs text-fermento-gray">
          © {new Date().getFullYear()} Fermento Cultural. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  )
}
