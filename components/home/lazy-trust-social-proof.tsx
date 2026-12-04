"use client"

import dynamic from "next/dynamic"

// Below the fold: the carousel code gets its own chunk instead of the home page's initial JS.
// It is still server-rendered, so the testimonials stay in the HTML for search engines.
const TrustSocialProof = dynamic(() => import("./trust-social-proof").then((m) => m.TrustSocialProof))

export function LazyTrustSocialProof() {
  return <TrustSocialProof />
}
