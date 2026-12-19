"use client"

import { useId, useState } from "react"

/** The "places we clean" chips: the first few show, the rest open with a text button. */
export function IndustryTags({ items, shown = 7, more, less }: { items: string[]; shown?: number; more: string; less: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <ul id={id} className="ct-tags">
      {items.map((item, i) => (
        <li key={item} hidden={!open && i >= shown}>
          {item}
        </li>
      ))}
      <li className="ct-tgl">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          {open ? less : more.replace("{n}", String(items.length - shown))}
        </button>
      </li>
    </ul>
  )
}
