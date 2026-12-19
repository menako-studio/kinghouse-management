"use client"

import { useState } from "react"
import { ExternalLink } from "lucide-react"
import { SlideRow } from "@/components/content/slide-row"
import { AccessGuide, ApplianceGuide, LocalPlace } from "@/lib/guest-guide/types"

interface GuideSectionProps {
  access: AccessGuide
  houseRules: string[]
  appliances: ApplianceGuide[]
  localGuide: LocalPlace[]
}

const TABS = [
  { id: "access", label: "Akses" },
  { id: "appliances", label: "Peralatan" },
  { id: "rules", label: "Aturan rumah" },
  { id: "local", label: "Sekitar" },
] as const

export function GuideSection({ access, houseRules, appliances, localGuide }: GuideSectionProps) {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("access")

  return (
    <div>
      <SlideRow className="ct-tabs rm-tabs" label="Isi panduan">
        {TABS.map((tab) => (
          <button key={tab.id} type="button" className="ct-tab" aria-pressed={active === tab.id} onClick={() => setActive(tab.id)}>
            {tab.label}
          </button>
        ))}
      </SlideRow>

      <div className="rm-panels">
        {active === "access" && (
          <div className="rm-panel">
            <dl className="rm-facts">
              <div>
                <dt>Check-in</dt>
                <dd>{access.checkInTime}</dd>
              </div>
              <div>
                <dt>Check-out</dt>
                <dd>{access.checkOutTime}</dd>
              </div>
            </dl>
            <p className="rm-park">
              <b>Parkir.</b> {access.parkingInfo}
            </p>
            <h3>Cara masuk</h3>
            <p className="rm-pin">{access.smartLockCodeOrPin}</p>
            <ol className="rm-steps">
              {access.accessInstructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        {active === "appliances" && (
          <div className="rm-panel">
            {appliances.map((item) => (
              <div key={item.title} className="rm-pair">
                <h3>{item.title}</h3>
                <ul>
                  {item.instructions.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {active === "rules" && (
          <div className="rm-panel">
            <ol className="rm-steps">
              {houseRules.map((rule) => (
                <li key={rule}>{rule.replace(/^\d+\.\s*/, "")}</li>
              ))}
            </ol>
          </div>
        )}

        {active === "local" && (
          <div className="rm-panel">
            {localGuide.map((place) => (
              <div key={place.name} className="rm-pair">
                <h3>{place.name}</h3>
                <p className="rm-meta">
                  {place.category} · {place.distance}
                </p>
                <p>{place.highlight}</p>
                <a className="vl-link" href={place.mapsUrl} target="_blank" rel="noopener noreferrer">
                  Buka di Google Maps
                  <ExternalLink aria-hidden="true" className="h-4 w-4" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
