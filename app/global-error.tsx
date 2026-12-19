"use client"

// Shown only when a root layout itself fails, so it carries its own document and styles.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null
  const btn = { minHeight: 48, padding: "0 22px", borderRadius: 999, font: "600 15px system-ui, sans-serif", cursor: "pointer" }

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#FAF7F1", color: "#231F1A", font: "16px/1.6 system-ui, sans-serif", padding: 24 }}>
        <title>Something broke | Kinghouse Management</title>
        <main style={{ maxWidth: 560 }}>
          <h1 style={{ font: "500 clamp(36px,6vw,56px)/1.05 Georgia, serif", margin: "0 0 16px" }}>Something broke on this page.</h1>
          <p style={{ color: "#5C5347", margin: "0 0 28px" }}>
            The fault is on our side, not yours. Try again, or go back to the home page.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" onClick={() => retry()} style={{ ...btn, background: "#231F1A", color: "#FAF7F1", border: 0 }}>
              Try again
            </button>
            {/* A full reload on purpose: the root layout that client navigation relies on has failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ ...btn, display: "inline-flex", alignItems: "center", border: "1px solid #E4DED2", background: "#fff", color: "#231F1A", textDecoration: "none" }}>
              Return to home
            </a>
          </div>
          {digest && (
            <p style={{ marginTop: 28, fontSize: 15, color: "#5C5347" }}>
              Reference <b style={{ color: "#231F1A" }}>{digest}</b>
            </p>
          )}
        </main>
      </body>
    </html>
  )
}
