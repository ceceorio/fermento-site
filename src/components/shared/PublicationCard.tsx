import Link from "next/link"
import Image from "next/image"

interface PublicationCardProps {
  slug: string
  title: string
  summary: string
  category: string
  coverImage?: string
  details?: Record<string, string | undefined>
}

export function PublicationCard({ slug, title, summary, category, coverImage, details }: PublicationCardProps) {
  const ano = details?.["Ano"]?.match(/\d{4}/)?.[0]
  return (
    <Link href={`/publicacoes/${slug}`} className="group flex flex-col focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-fermento-yellow">
      {/* capas têm formatos diferentes: ficam inteiras, apoiadas na mesma linha, como numa estante */}
      <div className="flex aspect-[4/5] items-end justify-center border-b-4 border-fermento-border bg-fermento-graphite px-5 pt-6 transition-colors group-hover:border-fermento-yellow">
        {coverImage && (
          <div className="relative h-full w-full">
            <Image
              src={coverImage}
              alt={`Capa de ${title}`}
              fill
              unoptimized={coverImage.startsWith("http")}
              sizes="(max-width: 640px) 50vw, 280px"
              className="object-contain object-bottom"
            />
          </div>
        )}
      </div>
      <h3 className="mt-4 font-serif text-xl font-medium leading-snug text-fermento-white transition-colors group-hover:text-fermento-yellow">{title}</h3>
      <p className="mt-1 text-sm text-fermento-gray">{[category, ano].filter(Boolean).join(", ")}</p>
      <p className="mt-2 hidden text-sm leading-relaxed text-fermento-gray sm:line-clamp-3">{summary}</p>
    </Link>
  )
}
