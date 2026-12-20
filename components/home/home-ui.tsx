import type { ReactNode } from "react"
import NextLink from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

/** Section heading shared by the homepage blocks (Cormorant, balanced, scales with the viewport). */
export function SectionHeading({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2
      className={cn(
        "font-serif text-[2.5rem] font-medium leading-[1.02] tracking-tight text-balance sm:text-5xl lg:text-[clamp(2.75rem,4.4vw,4rem)]",
        className
      )}
    >
      {children}
    </h2>
  )
}

/** Underlined text link with a small arrow that nudges forward on hover. */
export function LinkArrow({
  href,
  children,
  className,
  external,
}: {
  href: string
  children: ReactNode
  className?: string
  external?: boolean
}) {
  return (
    <NextLink
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "group/la inline-flex min-h-11 max-w-full items-center gap-2 sm:whitespace-nowrap border-b border-current pb-[3px] text-[0.9375rem] font-semibold",
        className
      )}
    >
      {children}
      <ArrowRight
        className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/la:translate-x-1"
        aria-hidden="true"
      />
    </NextLink>
  )
}
