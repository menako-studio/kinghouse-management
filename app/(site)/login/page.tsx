"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Fingerprint,
} from "lucide-react"

import Image from "next/image"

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
  const [rememberMe, setRememberMe] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    setSuccessMessage(null)

    if (!email.trim() || !password) {
      setErrorMessage("Please enter both administrative email and password.")
      return
    }

    setIsLoading(true)

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setErrorMessage(data.error || "Authentication failed. Invalid administrative credentials.")
        setIsLoading(false)
        return
      }

      setSuccessMessage("Identity verified. Initializing Kinghouse CMS Suite...")

      setTimeout(() => {
        router.push(callbackUrl)
        router.refresh()
      }, 600)
    } catch {
      setErrorMessage("Network error during authorization. Please verify connection and retry.")
      setIsLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-[#19191B] text-white flex flex-col justify-between overflow-hidden selection:bg-brand-gold selection:text-[#19191B] supergraphic-blueprint-charcoal">
      {/* Top Bar Navigation */}
      <header className="relative z-10 px-6 py-6 sm:px-12 flex items-center justify-between border-b border-white/[0.08] backdrop-blur-md">
        <Link href="/" className="group flex items-center space-x-3.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-sandstone/30 bg-brand-charcoal p-1.5 transition-all duration-300 group-hover:scale-105 shadow-xs">
            <Image
              src="/brand/icon-bone.svg"
              alt="Kinghouse Icon"
              width={24}
              height={24}
              className="h-5 w-auto object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-semibold tracking-tight text-white group-hover:text-brand-gold-light transition-colors">
              Kinghouse
            </span>
            <span className="text-[11px] uppercase tracking-[0.25em] text-brand-gold-light -mt-1 font-medium">
              Hospitality Portal
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="text-xs uppercase tracking-widest text-white/70 hover:text-white transition-all flex items-center space-x-2 px-3.5 py-1.5 rounded-full border border-white/10 hover:border-brand-gold/40 bg-white/[0.03] hover:bg-white/[0.08]"
        >
          <span>Exit to Public Site</span>
          <ArrowRight className="h-3 w-3 text-brand-gold-light" />
        </Link>
      </header>

      {/* Main Authentication Section */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-6 sm:p-10 my-4">
        <div className="w-full max-w-md">
          {/* Card Container */}
          <div className="rounded-3xl p-8 sm:p-10 relative overflow-hidden bg-ink border border-white/[0.1] shadow-[0_30px_90px_rgba(0,0,0,0.6)]">
            {/* Top Gold Subtle Border */}
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-brand-gold/50 to-transparent" />

            {/* Protocol Badge Header */}
            <div className="flex items-center justify-between mb-7">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-gold/15 border border-brand-gold/30 text-[11px] font-semibold tracking-wider text-white/90">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-gold-light" />
                <span className="text-brand-gold-light uppercase">
                  MANAGEMENT CMS
                </span>
              </div>
              <div className="flex items-center space-x-1.5 text-[11px] uppercase font-mono tracking-widest text-white/50">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Admin Protected</span>
              </div>
            </div>

            {/* Title & Description */}
            <div className="mb-8 space-y-2">
              <h1 className="text-3xl sm:text-4xl text-white font-semibold tracking-tight">
                CMS Portal Access
              </h1>
              <p className="text-xs text-white/70 leading-relaxed font-sans font-light">
                Secure administrative console for Jabodetabek property distribution, dynamic revenue calibration, and SEO algorithms.
              </p>
            </div>

            {/* Alerts */}
            {errorMessage && (
              <div className="mb-6 p-4 rounded-2xl bg-red-950/40 border border-red-500/30 flex items-start space-x-3 text-red-200 text-xs backdrop-blur-md animate-sana-fade-in">
                <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-6 p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 flex items-start space-x-3 text-emerald-200 text-xs backdrop-blur-md animate-sana-fade-in">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{successMessage}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="login-email" className="block text-xs uppercase tracking-wider font-semibold text-white/80 mb-2">
                  Administrative Email
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/40 group-focus-within:text-brand-gold-light transition-colors">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@kinghousemanagement.com"
                    className="w-full pl-10 pr-4 py-3 bg-white/[0.05] border border-white/10 rounded-2xl text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition-all font-sans"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="login-password" className="block text-xs uppercase tracking-wider font-semibold text-white/80">
                    Master Password
                  </label>
                  <span className="text-xs text-white/60 font-mono">Encrypted Token</span>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/40 group-focus-within:text-brand-gold-light transition-colors">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    id="login-password"
                    autoComplete="current-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••••••"
                    className="w-full pl-10 pr-11 py-3 bg-white/[0.05] border border-white/10 rounded-2xl text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/20 transition-all font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 px-3.5 flex items-center text-white/40 hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center space-x-2.5 cursor-pointer text-xs text-white/70 hover:text-white transition-colors select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded-md border-white/20 bg-white/5 text-bronze focus:ring-0 focus:ring-offset-0 accent-brand-gold"
                  />
                  <span>Persist session for 7 days</span>
                </label>
              </div>

              {/* Submit CTA Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="relative group w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-brand-gold via-brand-gold-light to-brand-gold text-[#19191B] font-semibold text-sm hover:brightness-110 active:scale-[0.99] transition-all duration-200 flex items-center justify-center space-x-2 shadow-[0_10px_30px_rgba(184,147,76,0.25)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#19191B]" />
                    <span>Verifying Session...</span>
                  </>
                ) : (
                  <>
                    <span>Authenticate to Dashboard</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Footer Security Badge */}
          <div className="mt-6 flex items-center justify-center space-x-2 text-xs text-white/50 text-center">
            <Fingerprint className="h-3.5 w-3.5 text-brand-gold-light" />
            <span>Kinghouse Hospitality Group &bull; Secure HMAC-SHA256 Token Auth</span>
          </div>
        </div>
      </main>

      {/* Page Footer */}
      <footer className="relative z-10 px-6 py-4 text-center text-xs text-white/50 border-t border-white/[0.08] backdrop-blur-md">
        <span>Kinghouse Asset Management Suite &bull; Greater Jakarta Region (Jabodetabek)</span>
      </footer>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#19191B] flex items-center justify-center text-white">
          <div className="flex items-center space-x-3 text-brand-gold-light">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-sm font-medium">Loading Kinghouse Portal...</span>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
