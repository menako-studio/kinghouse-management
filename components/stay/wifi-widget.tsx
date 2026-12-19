"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { WifiInfo } from "@/lib/guest-guide/types"
import { trackWiFiCopy } from "@/lib/analytics"

interface WifiWidgetProps {
  wifi: WifiInfo
}

export function WifiWidget({ wifi }: WifiWidgetProps) {
  const [copied, setCopied] = useState<"none" | "pass" | "ssid">("none")

  const copyToClipboard = (text: string, type: "pass" | "ssid") => {
    navigator.clipboard.writeText(text)
    trackWiFiCopy({
      propertyName: wifi.networkName,
      ssid: type === "pass" ? "Password copied" : wifi.networkName,
    })
    setCopied(type)
    setTimeout(() => setCopied("none"), 2000)
  }

  const copyButton = ({ value, type, label }: { value: string; type: "pass" | "ssid"; label: string }) => (
    <button type="button" className="vl-btn vl-btn-line rm-copy" onClick={() => copyToClipboard(value, type)} aria-label={label}>
      {copied === type ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
      <span aria-live="polite">{copied === type ? "Tersalin" : "Salin"}</span>
    </button>
  )

  return (
    <div className="rm-wifi">
      <h2>WiFi</h2>
      <dl>
        <div>
          <dt>Jaringan</dt>
          <dd>
            <span className="rm-pw">{wifi.networkName}</span>
            {copyButton({ value: wifi.networkName, type: "ssid", label: "Salin nama jaringan" })}
          </dd>
        </div>
        <div>
          <dt>Password</dt>
          <dd>
            <span className="rm-pw">{wifi.password}</span>
            {copyButton({ value: wifi.password, type: "pass", label: "Salin password WiFi" })}
          </dd>
        </div>
        <div>
          <dt>Kecepatan</dt>
          <dd>{wifi.speed}</dd>
        </div>
      </dl>
      {wifi.notes && <p>{wifi.notes}</p>}
    </div>
  )
}
