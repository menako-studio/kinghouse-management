// The villa the visitor is looking at, published by the villa detail page so global UI (the floating WhatsApp
// button) can name it in its pre-filled message without importing the villa dataset into every page.

let propertyName: string | undefined
const listeners = new Set<() => void>()

export const currentProperty = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  get: () => propertyName,
  getServer: () => undefined,
  set(name: string | undefined) {
    if (name === propertyName) return
    propertyName = name
    listeners.forEach((listener) => listener())
  },
}
