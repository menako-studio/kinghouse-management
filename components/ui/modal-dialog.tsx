"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { cn } from "@/lib/utils"

type ModalDialogProps = Omit<React.DialogHTMLAttributes<HTMLDialogElement>, "open" | "onClose"> & {
  /** Called on Esc and backdrop click; the parent unmounts the dialog in response. */
  onClose: () => void
}

/**
 * Native `<dialog>` opened with `showModal()`: top layer (above the z-50 WhatsApp
 * button), inert page behind, Esc closes, focus moves in and returns to the opener.
 * Mount it only while open. The dialog fills the viewport, so its own box is the
 * backdrop: style it as the overlay and put the panel inside.
 */
export function ModalDialog({ onClose, className, children, onClick, ...props }: ModalDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  // Layout effect: open before paint, so the closed dialog never flashes.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog || dialog.open) return
    opener.current = document.activeElement as HTMLElement | null
    dialog.showModal()
  }, [])

  useEffect(() => {
    const dialog = ref.current
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = overflow
      // Browsers only restore focus on close(); the parent unmounts us instead.
      // (Still connected = StrictMode's simulated unmount: keep focus inside.)
      if (!dialog?.isConnected) opener.current?.focus?.()
    }
  }, [])

  return (
    // data-wa-direct: WhatsApp links in here skip the chooser, which would open behind this modal (inert).
    <dialog
      ref={ref}
      data-wa-direct
      {...props}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        onClick?.(e)
        if (e.target === e.currentTarget) onClose()
      }}
      className={cn("fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0", className)}
    >
      {children}
    </dialog>
  )
}
