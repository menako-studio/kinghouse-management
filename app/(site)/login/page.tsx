"use client"

import { useRef, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Check, X } from "lucide-react"
import "@/components/villas/villa-catalog.css"
import "@/components/content/remaining.css"

type Phase = "idle" | "loading" | "done"

function greeting() {
  const h = new Date().getHours()
  return h < 11 ? "Good morning" : h < 15 ? "Good afternoon" : h < 19 ? "Good evening" : "Welcome back"
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Only same-site paths: "?callbackUrl=https://evil.example" must not turn login into an open redirect.
  const requestedCallback = searchParams.get("callbackUrl") || ""
  const callbackUrl =
    requestedCallback.startsWith("/") && !requestedCallback.startsWith("//") && !requestedCallback.includes("\\")
      ? requestedCallback
      : "/dashboard"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [capsOn, setCapsOn] = useState(false)
  const [phase, setPhase] = useState<Phase>("idle")
  const [emailError, setEmailError] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [formError, setFormError] = useState("")
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phase !== "idle") return
    setFormError("")
    const trimmed = email.trim()
    const emailMsg = !trimmed ? "Enter your work email." : !/^\S+@\S+\.\S+$/.test(trimmed) ? "That email looks incomplete." : ""
    const passwordMsg = password ? "" : "Enter your password."
    setEmailError(emailMsg)
    setPasswordError(passwordMsg)
    if (emailMsg || passwordMsg) {
      ;(emailMsg ? emailRef : passwordRef).current?.focus()
      return
    }

    setPhase("loading")
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, password }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setFormError(data.error || "Email or password is incorrect. Check them and try again.")
        setPasswordError(" ")
        setPhase("idle")
        passwordRef.current?.focus()
        return
      }

      setPhase("done")
      setTimeout(() => {
        router.push(callbackUrl)
        router.refresh()
      }, 1200)
    } catch {
      setFormError("Network error. Check your connection and try again.")
      setPhase("idle")
    }
  }

  return (
    <main className={`vl ct lg${phase === "done" ? " lg-ok" : ""}`} data-ok={phase === "done" ? "" : undefined}>
      <section className="lg-form">
        <Link className="lg-logo" href="/" aria-label="Kinghouse Management home">
          <Image src="/brand/logo-secondary-charcoal.svg" alt="Kinghouse Management" width={240} height={64} priority style={{ width: "auto" }} />
        </Link>

        <div className="lg-box">
          {/* The greeting follows the visitor's clock, so server and client text may differ. */}
          <p className="lg-greet" suppressHydrationWarning>{greeting()}</p>
          <h1>Staff sign in.</h1>
          <p className="ct-lead">Properties, bookings, pricing and the journal, in one place.</p>

          {formError && (
            <p className="lg-alert" role="alert">
              <X aria-hidden="true" />
              <span>{formError}</span>
            </p>
          )}

          <form className="lg-f" onSubmit={handleSubmit} noValidate>
            <div className="lg-fld" data-bad={emailError ? "" : undefined}>
              <label htmlFor="lge">Email</label>
              <input
                id="lge"
                ref={emailRef}
                type="email"
                autoComplete="username"
                placeholder="name@kinghousemanagement.com"
                value={email}
                aria-invalid={!!emailError}
                aria-describedby={emailError ? "lge-err" : undefined}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setEmailError("")
                }}
              />
              <small id="lge-err" className="lg-err" aria-live="polite">{emailError}</small>
            </div>

            <div className="lg-fld" data-bad={passwordError ? "" : undefined}>
              <label htmlFor="lgp">Password</label>
              <div className="rm-pwf">
                <input
                  id="lgp"
                  ref={passwordRef}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Your password"
                  value={password}
                  aria-invalid={!!passwordError}
                  aria-describedby={passwordError.trim() ? "lgp-err" : undefined}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setPasswordError("")
                  }}
                  onKeyUp={(e) => setCapsOn(e.getModifierState("CapsLock"))}
                  onBlur={() => setCapsOn(false)}
                />
                <button type="button" className="rm-show" aria-pressed={showPassword} onClick={() => setShowPassword((v) => !v)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <small id="lgp-err" className="lg-err" aria-live="polite">{passwordError.trim()}</small>
              {capsOn && <small className="lg-caps">Caps Lock is on</small>}
            </div>

            <button className="lg-btn" type="submit" data-state={phase} aria-busy={phase === "loading"}>
              <span className="lg-bt lg-idle">
                Sign in <ArrowRight aria-hidden="true" />
              </span>
              <span className="lg-bt lg-load">
                <i className="lg-spin" />
                Signing in
              </span>
              <span className="lg-bt lg-done">
                <Check aria-hidden="true" />
                Signed in
              </span>
            </button>
          </form>
        </div>

        <p className="lg-foot">Need access? Ask your manager to add you.</p>
      </section>

      <aside className="lg-art" aria-hidden="true">
        <Image src="/properties/versatile-house/new/VersatileHouse_10_Twin_Bedroom.jpg" alt="" fill priority sizes="(max-width: 1000px) 100vw, 55vw" style={{ objectFit: "cover" }} />
        <span className="lg-ov" />
        <div className="lg-w lg-w1">
          <b>Bookings</b>
          <div className="lg-gantt">
            <i style={{ "--l": "0%", "--w": "46%" } as React.CSSProperties} />
            <i style={{ "--l": "30%", "--w": "58%" } as React.CSSProperties} />
            <i style={{ "--l": "12%", "--w": "34%" } as React.CSSProperties} />
            <i style={{ "--l": "52%", "--w": "40%" } as React.CSSProperties} />
          </div>
        </div>
        <div className="lg-w lg-w2">
          <b>Pricing</b>
          <svg viewBox="0 0 160 56">
            <path d="M2 44 C 24 40, 34 18, 58 24 S 96 46, 116 22 S 146 8, 158 12" />
          </svg>
          <span>Rates follow demand</span>
        </div>
        <div className="lg-w lg-w3">
          <svg viewBox="0 0 44 44">
            <circle cx="22" cy="22" r="18" />
            <circle className="lg-ring" cx="22" cy="22" r="18" />
          </svg>
          <div>
            <b>Journal</b>
            <span>Search score, ready to publish</span>
          </div>
        </div>
        <p className="lg-tag">
          One place for
          <br />
          every stay.
        </p>
        <div className="lg-open">
          <span>Opening your dashboard</span>
          <i />
        </div>
      </aside>
    </main>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="vl lg" aria-busy="true" />}>
      <LoginForm />
    </Suspense>
  )
}
