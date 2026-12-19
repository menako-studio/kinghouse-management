"use client"

import { useId, useState } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import "./accordion.css"

export interface AccordionItem {
  question: string
  answer: string
}

/** Brand FAQ accordion (button + animated panel, not the browser's <details>). One panel open at a time. */
export function Accordion({ items, className, defaultOpen = 0 }: { items: AccordionItem[]; className?: string; /** Index of the panel open at first, or null for all closed. */ defaultOpen?: number | null }) {
  const base = useId()
  const [open, setOpen] = useState<number | null>(defaultOpen)
  return (
    <div className={cn("acc", className)}>
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.question} className="acc-i" data-open={isOpen}>
            <h3 className="acc-t">
              <button
                type="button"
                id={`${base}-h${i}`}
                aria-expanded={isOpen}
                aria-controls={`${base}-p${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="acc-h"
              >
                <span>{item.question}</span>
                <Plus aria-hidden="true" />
              </button>
            </h3>
            <div id={`${base}-p${i}`} role="region" aria-labelledby={`${base}-h${i}`} className="acc-p">
              <div>
                <p>{item.answer}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
